import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PayV2Client,
  RequestValidationError,
  V2APIError,
  type V2Operation,
} from '../../src/v2/index.js'
import { validateParams } from '../../src/v2/params.js'
import { parseXml } from '../../src/v2/xml.js'
import { config, digest } from '../v2-helpers.js'

const order = { transaction_id: 'TX01', out_order_no: 'P_1-|*@' }
const merchant = { type: 'MERCHANT_ID', account: '1900000109' } as const
const person = { type: 'PERSONAL_OPENID', account: 'openid' } as const
const store = { ...merchant, relation_type: 'STORE', name: '测试商户' }
const share = { ...merchant, amount: 100, description: '代售费' }
const personal = { ...share, ...person, name: '测试姓名' }
const returned = {
  return_account_type: 'MERCHANT_ID',
  return_account: merchant.account,
  return_amount: 50,
  description: '退货',
  out_return_no: 'R_1-|*@',
}

function reject(name: V2Operation, input: unknown, field: string) {
  assert.throws(
    () => validateParams(name, input, config.mchId),
    (e: unknown) =>
      e instanceof RequestValidationError && e.operation === 'v2.' + name && e.field === field,
  )
}

test('V2 单次分账不允许自己接收，多次可以释放给本商户。按接收方类型与账号去重', () => {
  const self = { ...share, account: config.mchId }
  const input = { ...order, receivers: [self, personal] }
  reject('secapi.pay.profitSharing', input, 'receivers.0.account')
  assert.equal(
    validateParams('secapi.pay.multiProfitSharing', input, config.mchId).receivers,
    JSON.stringify(input.receivers),
  )
  for (const name of ['secapi.pay.profitSharing', 'secapi.pay.multiProfitSharing'] as const) {
    const mixed = [share, { ...personal, account: share.account }]
    assert.equal(
      validateParams(name, { ...order, receivers: mixed }, config.mchId).receivers,
      JSON.stringify(mixed),
    )
    reject(name, { ...order, receivers: [share, { ...share, amount: 1 }] }, 'receivers.1.account')
    reject(name, { ...order, receivers: [personal, personal] }, 'receivers.1.account')
    reject(
      name,
      { ...order, receivers: [personal, { ...share, amount: Number.MAX_SAFE_INTEGER }] },
      'receivers.1.amount',
    )
  }
})

test('V2 分账按发送的 UTF-8 JSON 验证接收方计数、金额、姓名和描述', () => {
  const name = 'secapi.pay.profitSharing'
  const receivers = Array.from({ length: 50 }, (_, i) => ({ ...share, account: String(i + 1) }))
  assert.equal(validateParams(name, { ...order, receivers }).receivers, JSON.stringify(receivers))
  for (const invalid of [
    [],
    {},
    null,
    JSON.stringify(receivers),
    [...receivers, share],
    receivers.map((r) => ({ ...r, description: '茶'.repeat(80) })),
  ])
    reject(name, { ...order, receivers: invalid }, 'receivers')
  for (const amount of [0, -1, 1.25, Number.MAX_SAFE_INTEGER + 1, '1'])
    reject(name, { ...order, receivers: [{ ...share, amount }] }, 'receivers.0.amount')
  for (const [extra, field] of [
    [{ type: 'PERSONAL_SUB_OPENID' }, 'type'],
    [{ account: 'bad' }, 'account'],
    [{ ...person, account: 'x'.repeat(65) }, 'account'],
    [{ name: '商户名' }, 'name'],
    [{ ...person, name: '名'.repeat(65) }, 'name'],
    [{ description: '描'.repeat(81) }, 'description'],
    [{ description: ' ' }, 'description'],
  ] as const)
    reject(name, { ...order, receivers: [{ ...share, ...extra }] }, 'receivers.0.' + field)
  reject(name, { ...order, receivers: [{ ...share, relation_type: 'USER' }] }, 'receivers.0')
  reject(name, { ...order, receivers: [null] }, 'receivers.0')
  const item = { ...personal, name: '名'.repeat(64), description: '描'.repeat(80) }
  assert.equal(
    validateParams(name, { ...order, receivers: [item] }).receivers,
    JSON.stringify([item]),
  )
})

test('V2 先签名有序接收方 JSON，XML 转义后仍可还原特殊字符与原始签名', async () => {
  const receivers = [Object.freeze({ ...personal, description: '配送费 & <订单> ]]>' }), share]
  const sent: Buffer[] = []
  const client = new PayV2Client({
    ...config,
    certificateTransport: {
      async send({ body }) {
        sent.push(body)
        return new Response('<xml><return_code>FAIL</return_code></xml>')
      },
    },
  })
  await assert.rejects(client.secapi.pay.profitSharing({ ...order, receivers }), V2APIError)
  assert.equal(sent.length, 1)
  assert.match(sent[0]!.toString(), /配送费 &amp; &lt;订单&gt; \]\]&gt;/)
  const { fields } = parseXml(sent[0]!)
  assert.equal(fields.receivers, JSON.stringify(receivers))
  assert.equal(fields.sign, digest(fields, 'HMAC-SHA256'))
})

test('V2 添加分账接收方按类型要求商户全称、个人可选姓名和自定义关系，删除仅填账号及类型', () => {
  const add = 'pay.profitSharingAddReceiver'
  const remove = 'pay.profitSharingRemoveReceiver'
  const custom = { ...person, relation_type: 'CUSTOM', custom_relation: '人'.repeat(10) }
  for (const receiver of [store, custom, { ...person, relation_type: 'USER', name: '甲' }]) {
    assert.equal(validateParams(add, { receiver }).receiver, JSON.stringify(receiver))
    reject(remove, { receiver }, 'receiver')
  }
  for (const receiver of [merchant, person])
    assert.equal(validateParams(remove, { receiver }).receiver, JSON.stringify(receiver))
  reject(add, { receiver: { ...merchant, relation_type: 'STORE' } }, 'receiver.name')
  reject(add, { receiver: { ...store, name: 'x'.repeat(1025) } }, 'receiver.name')
  reject(add, { receiver: { ...store, name: '名'.repeat(700) } }, 'receiver')
  reject(add, { receiver: { ...store, relation_type: 'UNKNOWN' } }, 'receiver.relation_type')
  for (const receiver of [
    { ...custom, custom_relation: '人'.repeat(11) },
    { ...person, relation_type: 'CUSTOM' },
    { ...store, custom_relation: '店铺' },
  ])
    reject(add, { receiver }, 'receiver.custom_relation')
  for (const name of [add, remove] as const) {
    reject(name, { receiver: JSON.stringify(store) }, 'receiver')
    reject(name, { receiver: null }, 'receiver')
    reject(
      name,
      { receiver: { ...(name === add ? store : merchant), account: 'bad' } },
      'receiver.account',
    )
  }
})

test('V2 分账查询与完结按操作限制单号和说明，回退标识二选一且仅可由其他商户回退', () => {
  const finish = { ...order, description: '完成' }
  assert.deepEqual(validateParams('secapi.pay.profitSharingFinish', finish), finish)
  reject('secapi.pay.profitSharingFinish', order, 'description')
  reject(
    'secapi.pay.profitSharingFinish',
    { ...finish, description: '文'.repeat(81) },
    'description',
  )
  reject('pay.profitSharingQuery', { ...order, out_order_no: 'bad!' }, 'out_order_no')
  reject('pay.profitSharingQuery', { ...order, out_order_no: 'a'.repeat(65) }, 'out_order_no')
  reject('pay.profitSharingOrderAmountQuery', { transaction_id: '1'.repeat(33) }, 'transaction_id')
  reject('pay.profitSharingOrderAmountQuery', order, 'params')
  const create = 'secapi.pay.profitSharingReturn'
  const get = 'pay.profitSharingReturnQuery'
  for (const name of [create, get] as const) {
    const base = name === create ? returned : { out_return_no: returned.out_return_no }
    for (const id of [{ order_id: 'W01' }, { out_order_no: order.out_order_no }])
      assert.equal(
        validateParams(name, { ...base, ...id }, config.mchId).out_return_no,
        returned.out_return_no,
      )
    reject(name, base, 'order_id|out_order_no')
    reject(name, { ...base, order_id: 'W01', out_order_no: 'P01' }, 'order_id|out_order_no')
    reject(name, { ...base, order_id: 'W01', out_return_no: 'bad#' }, 'out_return_no')
    reject(name, { ...base, order_id: '1'.repeat(65) }, 'order_id')
  }
  const request = { ...returned, order_id: 'W01' }
  reject(create, { ...request, return_account: config.mchId }, 'return_account')
  reject(create, { ...request, return_account: 'openid' }, 'return_account')
  reject(create, { ...request, return_account_type: 'PERSONAL_OPENID' }, 'return_account_type')
  for (const return_amount of [0, 1.1, '1', Number.MAX_SAFE_INTEGER + 1])
    reject(create, { ...request, return_amount }, 'return_amount')
})

test('V2 分账拒绝错身份和未通过校验的请求，错误不泄露原始参数且不访问传输层', async () => {
  let calls = 0
  const transport = {
    async send() {
      calls++
      throw new Error()
    },
  }
  const api = new PayV2Client({
    ...config,
    transport,
    certificateTransport: transport,
  })
  const wrong = { ...order, sub_mch_id: merchant.account }
  const sent = [
    api.secapi.pay.profitSharing({ ...order, receivers: [{ ...share, account: config.mchId }] }),
    api.secapi.pay.multiProfitSharing({ ...order, receivers: [personal, personal] }),
    api.pay.profitSharingQuery(wrong),
    api.secapi.pay.profitSharingFinish({ ...wrong, description: '完结' }),
    api.pay.profitSharingOrderAmountQuery(wrong),
    api.pay.profitSharingAddReceiver({ receiver: { ...store, account: 'bad' } } as never),
    api.pay.profitSharingRemoveReceiver({ receiver: store }),
    api.secapi.pay.profitSharingReturn({
      ...returned,
      order_id: 'W01',
      return_account: config.mchId,
    } as never),
    api.pay.profitSharingReturnQuery({ ...wrong, out_return_no: 'R01' }),
  ]
  await Promise.all(
    sent.map((call) =>
      assert.rejects(call, (error: unknown) => {
        assert(error instanceof RequestValidationError)
        assert.doesNotMatch(
          JSON.stringify(error),
          /测试姓名|测试商户|1900000|openid|0123456789abcdef/,
        )
        return true
      }),
    ),
  )
  assert.equal(calls, 0)
})
