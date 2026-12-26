import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  RequestValidationError,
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

const groups = [
  ['支付分', /^payScore\.orders\./, 6, 6],
  ['高速手机免密', /^mobilePlus\.(contracts|orders)\./, 6, 6],
  ['支付分停车', /^parking\.(entries|services|orders)\./, 4, 4],
  ['停车缴费', /^parking\.reminders\./, 0, 10],
  ['支付分与交通退款', /^(payScore|parking|mobilePlus)\.refunds\./, 6, 6],
] as const
for (const [title, pattern, merchant, partner] of groups) {
  test(title + '逐条校验直连与六种伙伴身份，拒绝越权及签名方覆盖', async () => {
    const selected = contracts.filter((c) => pattern.test(c.id.replace(/^v3\.(?:partner\.)?/, '')))
    assert.equal(selected.filter((c) => c.role === 'merchant').length, merchant)
    assert.equal(selected.filter((c) => c.role === 'partner').length, partner)
    assert(!('reminders' in new WeChatPay(config).parking))
    for (const op of selected) {
      const row = routes.find((s) => s.id === op.id && s.variant === 'default')!
      const direct = op.role === 'merchant'
      const reminder = op.id.includes('parking.reminders.')
      const allowed = reminder ? ['service_provider', 'platform'] : ['service_provider']
      assert.deepEqual(op.partnerTypes, direct ? undefined : allowed)
      for (const identity of direct ? [undefined] : partnerTypes) {
        const label = op.id + ' ' + identity
        const permitted = identity === undefined || allowed.includes(identity)
        const sent: TransportRequest[] = []
        const clientConfig = {
          ...config,
          transport: {
            async send(req: TransportRequest) {
              sent.push(req)
              return successfulResponse(row, op.status)
            },
          },
        }
        const client =
          identity === undefined
            ? new WeChatPay(clientConfig)
            : new PartnerClient({ ...clientConfig, partnerType: identity })
        const task = run(client, op.id, row.params)
        if (permitted) {
          assert.deepEqual(await task, expectedResponse(row), label)
          assert.equal(sent[0]!.target, row.target, label)
          verifyRequest(sent[0]!)
        } else await assert.rejects(task, PermissionError, label)
        for (const injection of [
          { mchid: '123' },
          { sp_mchid: '123' },
          { sp_appid: 'wxother' },
          { sub_mchid: config.mchId },
        ]) {
          await assert.rejects(
            run(client, op.id, { ...row.params, ...injection }),
            permitted ? RequestValidationError : PermissionError,
            label + ' ' + Object.keys(injection)[0],
          )
        }
        assert.equal(sent.length, permitted ? 1 : 0, label)
      }
    }
  })
}
