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

// 按官方适用对象独立分组。渠道商仅可使用点金计划。
const groups = [
  ['点金计划', /^goldPlan\./, 5, true],
  ['投放计划', /^deliveryPlans\./, 5, false],
  [
    '商品券与图片',
    /^productCoupons\.((create|update|get|deactivate)$|(media|callbacks|imageTasks)\.)/,
    9,
    false,
  ],
  ['批次与批次组', /^productCoupons\.(stocks|stockBundles)\./, 15, false],
  ['用户券与用户券组', /^productCoupons\.(users|userBundles)\./, 11, false],
] as const

test('C6 直连商户无投放和商品券入口，六种伙伴身份共获准 50 次、拒绝 220 次', async () => {
  const direct = new WeChatPay(config)
  for (const name of ['goldPlan', 'deliveryPlans', 'productCoupons'])
    assert(!(name in direct.marketing), name)
  assert.deepEqual(
    [...partnerTypes],
    ['service_provider', 'platform', 'channel', 'bank', 'payment_institution', 'clearing'],
  )
  let approved = 0
  let denied = 0
  for (const [title, pattern, count, channel] of groups) {
    const selected = contracts.filter(({ id }) =>
      pattern.test(id.replace(/^v3\.(partner\.)?marketing\./, '')),
    )
    assert.equal(selected.length, count, title)
    for (const op of selected) {
      const { id } = op
      assert.equal(op.role, 'partner', id)
      assert.deepEqual(
        op.partnerTypes,
        channel ? ['service_provider', 'channel'] : ['service_provider'],
        id,
      )
      const row = routes.find((r) => r.id === id && r.variant === 'default')
      assert(row, id)
      for (const partnerType of partnerTypes) {
        const label = id + ' ' + partnerType
        const allowed = partnerType === 'service_provider' || (channel && partnerType === 'channel')
        const requests: TransportRequest[] = []
        const observed: string[] = []
        const client = new PartnerClient({
          ...config,
          partnerType,
          onRequest(event: RequestDetails) {
            observed.push(event.operation)
          },
          transport: {
            async send(req: TransportRequest) {
              requests.push(req)
              return successfulResponse(row, op.status)
            },
          },
        })
        const work = run(client, id, row.params)
        if (allowed) {
          assert.deepEqual(await work, expectedResponse(row), label)
          assert.equal(requests.length, 1, label)
          const req = requests[0]!
          assert.equal(req.method, op.method, label)
          assert.equal(req.target, row.target, label)
          if (row.multipart) {
            const meta = Buffer.from(JSON.stringify(row.body))
            assert(req.body?.includes(meta), label)
            verifyRequest({ ...req, body: meta }, config.mchId)
          } else verifyRequest(req, config.mchId)
          approved++
        } else {
          await assert.rejects(work, PermissionError, label)
          denied++
        }
        // 点金计划不能把签名方当子商户，投放回调路径仅由 SDK 注入。
        // 用户券 appid 由业务指定，不能省略或使用签名方配置自动补齐。
        for (const patch of [
          { mchid: '1999999998' },
          { sp_mchid: config.mchId },
          { sp_mchid: '1999999998' },
          { sp_appid: 'wxOther' },
          { sub_mchid: config.mchId },
          { sub_appid: 'wxOther' },
          { appid: 'appid' in row.params ? undefined : 'wxOther' },
        ])
          await assert.rejects(
            run(client, id, { ...row.params, ...patch }),
            allowed ? RequestValidationError : PermissionError,
            label + ' ' + Object.keys(patch)[0],
          )
        assert.equal(requests.length, Number(allowed), label)
        assert.deepEqual(observed, allowed ? [id] : [], label)
      }
    }
  }
  assert.deepEqual({ approved, denied }, { approved: 50, denied: 220 })
})
