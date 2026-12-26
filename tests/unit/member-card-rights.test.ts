import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  WeChatPay,
  PartnerClient,
  RequestValidationError,
  ConnectionError,
} from '../../src/index.js'
import { config, reply, verifyRequest } from '../helpers.js'
import { updateCardPoints } from '../../examples/member-card-rights.js'

const card = { code: 'u+2', card_id: 'C1', out_request_no: 'C20261226' }
const points = { before_bonus_value: 90, bonus_value: 50, add_bonus_value: -40 }
test('微信会员卡权益使用独立的路径和单号，允许负变更，通知选项不会重置余额', async () => {
  let sent = 0
  for (const Client of [WeChatPay, PartnerClient]) {
    const client = new Client({
      ...config,
      transport: {
        async send(req) {
          sent++
          verifyRequest(req)
          assert.equal(req.method, 'PATCH')
          assert.equal(req.target, '/v3/marketing/membercard-open/cards/C1/codes/u%2B2/rights')
          assert.deepEqual(JSON.parse(req.body!.toString()), {
            out_request_no: card.out_request_no,
            ...points,
          })
          return reply(null, 204)
        },
      },
    })
    await assert.rejects(
      updateCardPoints(client, card, 90, 50, async () => false),
      /先核对/,
    )
    await updateCardPoints(client, card, 90, 50, async (record) => {
      record.bonus_value = 1
      return true
    })
  }
  assert.equal(sent, 2)
})
test('拒绝空操作、混入名片字段、不一致的积分、无效头像和不能签名的路径', async () => {
  let sent = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        sent++
        return reply(null, 204)
      },
    },
  })
  for (const bad of [
    {},
    { need_inform_bonus: false },
    { ...points, add_bonus_value: 40 },
    { bonus_value: 1.1 },
    { add_bonus_value: -2147483649 },
    { bonus_value: 1, brand_id: '101' },
    { bonus_value: 1, code: '../a' },
    { bonus_value: 0, out_request_no: 'a?' },
    { guide: { staff_name: '甲', head_image_url: 'http://img.example.com/pic' } },
    {
      guide: {
        staff_name: '甲',
        head_image_url: 'https://img.example.com/pic',
        phone_number: '1'.repeat(14),
      },
    },
  ])
    await assert.rejects(
      client.marketing.memberCardOpen.cards.codes.rights({ ...card, ...bad } as never),
      RequestValidationError,
    )
  assert.equal(sent, 0)
})
test('权益 PATCH 断线后不自动重放', async () => {
  let calls = 0
  const client = new PartnerClient({
    ...config,
    maxRetries: 2,
    transport: {
      async send() {
        calls++
        throw new ConnectionError('rights')
      },
    },
  })
  await assert.rejects(
    client.marketing.memberCardOpen.cards.codes.rights({ ...card, member_price_word: '会员价' }),
    ConnectionError,
  )
  assert.equal(calls, 1)
})
