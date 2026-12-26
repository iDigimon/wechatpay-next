import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import {
  config,
  contracts,
  expectedResponse,
  routes,
  run,
  successfulResponse,
  verifyRequest,
} from '../helpers.js'

// 按官方资料独立分组。会员权益另有同路径直连入口，品牌管理与会员卡模板仅普通服务商可用。
const groups = [
  ['品牌入驻', /^brand\.applications\./, 4],
  ['品牌门店与授权', /^brand\.(stores|authorities)\./, 8],
  ['商家名片与交易连接', /^brand\.cards\./, 10],
  ['连锁品牌分账', /^brand\.profitSharing\./, 9],
  ['会员模板、用户卡、动态和积分', /^brand\.members\./, 16],
  ['微信会员卡权益', /^marketing\.memberCards\.setRights$/, 1],
] as const

function invalidIdentities(id: string, params: Record<string, unknown>) {
  const other = '1999999998'
  // 入驻可复用有收单关系的子商户。入驻和分账的业务身份都不能冒用签名方商户号。
  const invalid = [
    { mchid: other },
    { sp_mchid: other },
    { sp_appid: 'wxOther' },
    { sub_mchid: config.mchId },
    { brand_mchid: config.mchId },
  ]
  return [
    ...invalid.map((fields) => ({ ...params, ...fields })),
    ...(id.includes('.profitSharing.') ? [{ ...params, appid: 'wxOther' }] : []),
    ...(id.endsWith('.memberCards.setRights')
      ? [
          { ...params, brand_id: '7123' },
          { ...params, user_card_code: 'C1234' },
        ]
      : []),
  ]
}

for (const [title, pattern, count] of groups) {
  test('C5 ' + title + '按直连与全部伙伴资格逐一验签，未开通身份和冒用签名商户零发送', async () => {
    const selected = contracts.filter(({ id }) => pattern.test(id.replace(/^v3\.(partner\.)?/, '')))
    assert.equal(selected.filter((r) => r.role === 'partner').length, count)
    assert.equal(
      selected.filter((r) => r.role === 'merchant').length,
      pattern.test('marketing.memberCards.setRights') ? 1 : 0,
    )
    for (const op of selected) {
      const { id } = op
      const partner = id.startsWith('v3.partner.')
      assert.equal(op.role, partner ? 'partner' : 'merchant')
      assert.deepEqual(op.partnerTypes, partner ? ['service_provider'] : undefined, id)
      const row = routes.find((r) => r.id === id && r.variant === 'default')
      assert(row, id)
      for (const partnerType of partner ? partnerTypes : [undefined]) {
        const label = id + ' ' + (partnerType ?? 'merchant')
        const allowed = partnerType === undefined || partnerType === 'service_provider'
        const requests: TransportRequest[] = []
        const observed: string[] = []
        const options = {
          ...config,
          onRequest(event: RequestDetails) {
            observed.push(event.operation)
          },
          transport: {
            async send(req: TransportRequest) {
              requests.push(req)
              return successfulResponse(row, op.status)
            },
          },
        }
        const client = partnerType
          ? new PartnerClient({ ...options, partnerType })
          : new WeChatPay(options)
        const work = run(client, id, row.params)
        if (allowed) {
          assert.deepEqual(await work, expectedResponse(row), label)
          assert.equal(requests.length, 1, label)
          verifyRequest(requests[0]!, config.mchId)
          assert.equal(requests[0]!.target, row.target, label)
        } else await assert.rejects(work, PermissionError, label)
        for (const invalid of invalidIdentities(id, row.params))
          await assert.rejects(
            run(client, id, invalid),
            allowed ? RequestValidationError : PermissionError,
            label,
          )
        assert.equal(requests.length, Number(allowed), label)
        assert.deepEqual(observed, allowed ? [id] : [], label)
      }
    }
  })
}
