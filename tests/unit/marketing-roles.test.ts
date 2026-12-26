import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  type PartnerType,
  type RequestDetails,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, contracts, expectedResponse, routes, run, successfulResponse } from '../helpers.js'

// 按官方正文的「支持商户」独立列出资格。营销图片虽挂在 /favor/ 下，权限与代金券不同。
const groups: { resource: RegExp; count: number; allowed: PartnerType[]; title: string }[] = [
  {
    title: '代金券及明细下载',
    resource: /^marketing\.favor\./,
    count: 15,
    allowed: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
  },
  {
    title: '委托营销及商家券',
    resource: /^marketing\.(partnerships|busiFavor)\./,
    count: 5,
    allowed: ['service_provider', 'channel'],
  },
  {
    title: '营销图片、智慧商圈及支付即服务',
    resource: /^(marketing\.media|businessCircle|smartGuide)\./,
    count: 9,
    allowed: ['service_provider'],
  },
]

function wrongIdentities(id: string, params: Record<string, unknown>) {
  const other = '1900000199'
  const invalid: Record<string, unknown>[] = [
    { ...params, mchid: other },
    { ...params, sp_mchid: other },
  ]
  if (/^v3\.partner\.(businessCircle|smartGuide)\./.test(id)) {
    const { sub_mchid: _, ...missing } = params
    invalid.push(missing, { ...params, sub_mchid: config.mchId })
  } else invalid.push({ ...params, sub_mchid: other })
  if (id.includes('.marketing.favor.coupons.'))
    invalid.push({ ...params, appid: 'wxother12345678' })
  if (id === 'v3.partner.marketing.busiFavor.stocks.create') {
    const { belong_merchant: _, ...missing } = params
    invalid.push(missing, { ...params, belong_merchant: config.mchId })
  } else if (/\.marketing\.(favor|busiFavor)\.stocks\.create$/.test(id))
    invalid.push({ ...params, belong_merchant: other })
  return invalid
}

for (const { title, resource, count, allowed } of groups) {
  test('C4 ' + title + '按直连和六种伙伴资格区分，身份错误时零发送', async () => {
    const selected = contracts.filter(({ id }) =>
      resource.test(id.replace(/^v3\.(partner\.)?/, '')),
    )
    const direct = selected.filter(({ id }) => !id.startsWith('v3.partner.'))
    const partner = selected.filter(({ id }) => id.startsWith('v3.partner.'))
    assert.equal(direct.length, count)
    assert.equal(partner.length, count)
    assert.deepEqual(
      partner.map(({ id }) => id).sort(),
      direct.map(({ id }) => id.replace(/^v3\./, 'v3.partner.')).sort(),
    )
    for (const contract of selected) {
      const { id } = contract
      const isPartner = id.startsWith('v3.partner.')
      assert.equal(contract.role, isPartner ? 'partner' : 'merchant', id)
      assert.deepEqual(
        contract.partnerTypes?.toSorted(),
        isPartner ? allowed.toSorted() : undefined,
        id,
      )
      const row = routes.find((r) => r.id === id && r.variant === 'default')
      assert(row, id)
      for (const partnerType of isPartner ? partnerTypes : [undefined]) {
        const label = id + ' ' + (partnerType ?? 'merchant')
        let sent = 0
        const observed: string[] = []
        const options = {
          ...config,
          onRequest(event: RequestDetails) {
            observed.push(event.operation)
          },
          transport: {
            async send() {
              sent++
              return successfulResponse(row, contract.status)
            },
          },
        }
        const client = partnerType
          ? new PartnerClient({ ...options, partnerType })
          : new WeChatPay(options)
        const permitted = !partnerType || allowed.includes(partnerType)
        const result = run(client, id, row.params)
        if (permitted) assert.deepEqual(await result, expectedResponse(row), label)
        else await assert.rejects(result, PermissionError, label)
        for (const params of wrongIdentities(id, row.params))
          await assert.rejects(
            run(client, id, params),
            permitted ? RequestValidationError : PermissionError,
            label,
          )
        assert.equal(sent, Number(permitted), label)
        assert.deepEqual(observed, permitted ? [id] : [], label)
      }
    }
  })
}
