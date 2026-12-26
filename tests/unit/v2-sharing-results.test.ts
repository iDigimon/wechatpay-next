import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  parseV2SharingReceivers,
  ResponseValidationError,
  SignatureError,
  V2APIError,
} from '../../src/v2/index.js'
import type { Fields } from '../../src/v2/xml.js'
import { base, clientFor, config, xml } from '../v2-helpers.js'

const order = { transaction_id: '4200000000000000000000000001', out_order_no: 'SHARE01' }
const shared = { ...order, order_id: '3000000000000000000000000001' }
const result = { ...base, ...shared, status: 'FINISHED' }
const merchant = { mch_id: config.mchId, nonce_str: 'server', return_code: 'SUCCESS' }
const query = { ...merchant, result_code: 'SUCCESS', ...shared, status: 'FINISHED' }
const receiver = { type: 'MERCHANT_ID', account: '1900000002' } as const
const share = { amount: 59, description: '供应商分账 & 费用' }
const person = {
  type: 'PERSONAL_OPENID',
  account: 'open-02',
  amount: 25,
  description: '员工',
} as const
const request = { ...order, receivers: [{ ...receiver, ...share }, person] }
const credited = {
  ...share,
  type: receiver.type,
  receiver_account: receiver.account,
  receiver_mchid: receiver.account,
  result: 'SUCCESS',
  finish_time: '2026-12-01T12:34:56.123+08:00',
  detail_id: '36011111111111111111111',
}
const closed = {
  type: person.type,
  receiver_account: person.account,
  amount: person.amount,
  description: person.description,
  result: 'CLOSED',
  fail_reason: 'NO_RELATION',
  finish_time: '2026-12-01T12:35:00Z',
  detail_id: '36011111111111111111112',
}
const row = {
  ...receiver,
  ...share,
  result: 'SUCCESS',
  finish_time: '20261201123456',
  detail_id: credited.detail_id,
}

function reply(fields: Fields) {
  return clientFor(xml(fields, 'HMAC-SHA256'))
}

test('单次和多次分账核对全部明细，按账号匹配而非数组位置，保留签名原文', async () => {
  for (const method of ['profitSharing', 'multiProfitSharing'] as const) {
    const receivers = JSON.stringify([closed, credited], null, 2)
    const data = await reply({ ...result, receivers }).secapi.pay[method](request)
    assert.equal(data.receivers, receivers)
    const details = parseV2SharingReceivers(data)
    assert.equal(details[0]?.account, person.account)
    assert.equal(details[0]?.fail_reason, 'NO_RELATION')
    assert.equal(details[1]?.detail_id, credited.detail_id)
    assert.equal(details[1]?.amount, 59)
    assert.equal(details[1]?.account, receiver.account)
    assert.equal(details[1]?.finish_time, credited.finish_time)
    for (const rows of [
      [],
      [closed],
      [credited, credited],
      [credited, { ...closed, detail_id: credited.detail_id }],
      [credited, { ...closed, receiver_mchid: receiver.account }],
      [credited, { ...closed, receiver_account: 'someone-else' }],
      [credited, { ...closed, amount: 24 }],
      [credited, { ...closed, description: 'another' }],
      [credited, { ...closed, result: 'PENDING', fail_reason: undefined }],
      [credited, { ...closed, type: 'PERSONAL_SUB_OPENID' }],
      [closed, { ...credited, receiver_mchid: config.mchId }],
      [closed, { ...credited, receiver_mchid: undefined }],
      [closed, { ...credited, account: '1900000003' }],
      [closed, { ...credited, finish_time: '20260229T123456' }],
      [closed, { ...credited, amount: undefined, description: undefined }],
    ]) {
      await assert.rejects(
        reply({ ...result, receivers: JSON.stringify(rows) }).secapi.pay[method](request),
        ResponseValidationError,
      )
    }
  }
})

test('多次分账可给本商户，处理中可先返回部分明细，待分账明细无需完成时间', async () => {
  const self = { ...receiver, account: config.mchId }
  const detail = {
    ...credited,
    receiver_mchid: self.account,
    receiver_account: self.account,
    result: 'PENDING',
    finish_time: undefined,
  }
  const receivers = JSON.stringify([detail])
  const data = await reply({
    ...result,
    receivers,
    status: 'PROCESSING',
  }).secapi.pay.multiProfitSharing({
    ...order,
    receivers: [{ ...self, ...share }, person],
  })
  assert.equal(parseV2SharingReceivers(data)[0]?.result, 'PENDING')
  const pending = await reply({
    ...result,
    receivers: '[]',
    status: 'PROCESSING',
  }).secapi.pay.profitSharing(request)
  assert.deepEqual(parseV2SharingReceivers(pending), [])
})

test('查分账及完结使用商户号与原始单号，查询明细可缺少成对的金额与描述', async () => {
  const item = { ...row, amount: undefined, description: undefined }
  const data = await reply({ ...query, receivers: JSON.stringify([item]) }).pay.profitSharingQuery(
    order,
  )
  const [found] = parseV2SharingReceivers(data)
  assert.equal(found?.account, receiver.account)
  assert.equal(found?.amount, undefined)
  const complete = { ...row, account: config.mchId, description: '解冻剩余金额' }
  const finish = await reply({
    ...query,
    receivers: JSON.stringify([complete]),
  }).pay.profitSharingQuery(order)
  assert.deepEqual(parseV2SharingReceivers(finish), [complete])
  const failed = { ...row, result: 'CLOSED', fail_reason: 'INVALID_REQUEST' }
  const failure = await reply({
    ...query,
    receivers: JSON.stringify([failed]),
  }).pay.profitSharingQuery(order)
  assert.equal(parseV2SharingReceivers(failure)[0]?.result, 'CLOSED')
  assert.throws(() => parseV2SharingReceivers({ ...data, receivers: '{' }), ResponseValidationError)
  for (const patch of [
    { mch_id: '1' },
    { appid: config.appId },
    { sub_mch_id: '2' },
    { transaction_id: 'other' },
    { out_order_no: 'other' },
    { order_id: 'x'.repeat(65) },
    { status: 'NEW' },
  ])
    await assert.rejects(
      reply({ ...query, receivers: data.receivers, ...patch }).pay.profitSharingQuery(order),
      ResponseValidationError,
    )
})

test('分账查单拒绝无效 JSON、越界金额、重复明细、非法完成时间与矛盾的明细状态', async () => {
  const valid = JSON.stringify([row])
  const malformed = [
    '{',
    '{}',
    '[]',
    '[1]',
    '[null]',
    valid + ' '.repeat(10240),
    valid.replace('59', '59.0000000000000000000001'),
    JSON.stringify(
      Array.from({ length: 51 }, (_, i) => ({ ...row, detail_id: String(i), account: String(i) })),
    ),
    JSON.stringify([row, { ...row, detail_id: 'D1' }]),
    JSON.stringify([
      row,
      { ...row, detail_id: 'D1', account: '3', amount: Number.MAX_SAFE_INTEGER },
    ]),
  ]
  for (const patch of [
    { type: 'unknown' },
    { account: 'invalid' },
    { account: undefined },
    { amount: '59' },
    { amount: 0 },
    { amount: 1.5 },
    { amount: 1e20 },
    { amount: undefined },
    { description: undefined },
    { description: ' ' },
    { result: 'PENDING' },
    { result: 'UNKNOWN' },
    { finish_time: '20260229123456' },
    { finish_time: undefined },
    { fail_reason: 'NO_RELATION' },
    { result: 'CLOSED', fail_reason: '  ' },
    { detail_id: 123 },
    { detail_id: '' },
  ])
    malformed.push(JSON.stringify([{ ...row, ...patch }]))
  for (const receivers of malformed) {
    await assert.rejects(
      reply({ ...query, receivers }).pay.profitSharingQuery(order),
      ResponseValidationError,
    )
  }
})

test('验签优先于分账 JSON 解析，失败码与错误对象不透传原始内容', async () => {
  const fields = { ...query, receivers: 'private-value' }
  for (const algorithm of ['MD5', undefined]) {
    await assert.rejects(
      clientFor(xml(fields, algorithm)).pay.profitSharingQuery(order),
      SignatureError,
    )
  }
  await assert.rejects(
    reply({
      ...query,
      result_code: 'FAIL',
      err_code: 'PARAM_ERROR',
      err_code_des: 'private-value',
    }).pay.profitSharingQuery(order),
    (error) => {
      assert.ok(error instanceof V2APIError)
      assert.equal(error.stage, 'result_code')
      assert.equal(error.code, 'PARAM_ERROR')
      assert.equal(error.signed, true)
      assert.doesNotMatch(JSON.stringify(error), /private-value/)
      return true
    },
  )
})

test('添加与删除接收方按类型及账号匹配，拒绝 JSON 错误及错配的回显', async () => {
  const added = { ...receiver, relation_type: 'SUPPLIER', name: '示例供应商' } as const
  for (const payload of [
    ' ',
    '{',
    '[]',
    'null',
    JSON.stringify({ ...receiver, account: '1' }),
    JSON.stringify({ ...receiver, type: 'PERSONAL_OPENID' }),
    JSON.stringify(receiver) + ' '.repeat(2048),
  ]) {
    const { pay } = reply({ ...base, receiver: payload })
    await assert.rejects(pay.profitSharingAddReceiver({ receiver: added }), ResponseValidationError)
    await assert.rejects(pay.profitSharingRemoveReceiver({ receiver }), ResponseValidationError)
  }
  const raw = JSON.stringify(receiver, null, 2)
  assert.equal(
    (await reply({ ...base, receiver: raw }).pay.profitSharingAddReceiver({ receiver: added }))
      .receiver,
    raw,
  )
})

test('完结分账核对交易单号与商户分账单号，待分账金额允许零分、拒绝非整数字符串', async () => {
  for (const patch of [
    { transaction_id: 'other' },
    { out_order_no: 'other' },
    { order_id: 'x'.repeat(65) },
  ]) {
    await assert.rejects(
      reply({ ...base, ...shared, return_msg: 'OK', ...patch }).secapi.pay.profitSharingFinish({
        ...order,
        description: '分账完结',
      }),
      ResponseValidationError,
    )
  }
  const lookup = { transaction_id: order.transaction_id }
  const amounts = { ...merchant, ...lookup, unsplit_amount: '0' }
  assert.equal((await reply(amounts).pay.profitSharingOrderAmountQuery(lookup)).unsplit_amount, '0')
  for (const unsplit_amount of ['1e3', '1.5', '-1', '9007199254740992']) {
    await assert.rejects(
      reply({ ...amounts, unsplit_amount }).pay.profitSharingOrderAmountQuery(lookup),
      ResponseValidationError,
    )
  }
  for (const patch of [
    { result_code: 'unknown' },
    { appid: config.appId },
    { error_code: 'SYSTEMERROR' },
    { transaction_id: 'other' },
  ]) {
    await assert.rejects(
      reply({ ...amounts, ...patch }).pay.profitSharingOrderAmountQuery(lookup),
      ResponseValidationError,
    )
  }
})

const byMerchant = { out_order_no: shared.out_order_no, out_return_no: 'R01' }
const byWeChat = { order_id: shared.order_id, out_return_no: 'R01' }
const reversal = {
  return_account_type: 'MERCHANT_ID',
  return_account: receiver.account,
  return_amount: 20,
  description: '退回分账款',
} as const
const receipt = {
  ...merchant,
  appid: config.appId,
  ...byMerchant,
  ...byWeChat,
  ...reversal,
  return_amount: '20',
  return_no: 'WX-RETURN',
  result: 'SUCCESS',
  finish_time: '20261201123456',
}

test('分账回退按两个原单入口核对金额、账号、描述及原单号，处理中的回退可暂缺完成时间', async () => {
  const { finish_time: _, ...pending } = receipt
  for (const id of [byMerchant, byWeChat]) {
    const params = { ...id, ...reversal }
    assert.equal(
      (await reply({ ...pending, result: 'PROCESSING' }).secapi.pay.profitSharingReturn(params))
        .finish_time,
      undefined,
    )
    assert.equal((await reply(receipt).secapi.pay.profitSharingReturn(params)).result, 'SUCCESS')
    const failed = await reply({
      ...receipt,
      result: 'FAILED',
      fail_reason: 'TIME_OUT_CLOSED',
    }).pay.profitSharingReturnQuery(id)
    assert.equal(failed.fail_reason, 'TIME_OUT_CLOSED')
    for (const patch of [
      { return_amount: '21' },
      { return_account: '1900000003' },
      { description: 'other' },
    ])
      await assert.rejects(
        reply({ ...receipt, ...patch }).secapi.pay.profitSharingReturn(params),
        ResponseValidationError,
      )
    for (const patch of [
      { ...id, ...('order_id' in id ? { order_id: 'another' } : { out_order_no: 'another' }) },
      { out_return_no: 'another' },
      { return_account: config.mchId },
      { return_account_type: 'PERSONAL_OPENID' },
      { return_account: 'bad' },
      { return_amount: '-1' },
      { return_amount: '0' },
      { return_amount: '1.1' },
      { return_no: '1'.repeat(65) },
      { order_id: '1'.repeat(65) },
      { out_order_no: '!' },
      { description: '字'.repeat(81) },
      { finish_time: '20260229123456' },
      { result: 'UNKNOWN' },
      { fail_reason: 'TIME_OUT_CLOSED' },
      { fail_reason: ' ', result: 'FAILED' },
    ]) {
      const methods = reply({ ...receipt, ...patch })
      await assert.rejects(methods.secapi.pay.profitSharingReturn(params), ResponseValidationError)
      await assert.rejects(methods.pay.profitSharingReturnQuery(id), ResponseValidationError)
    }
    await assert.rejects(reply(pending).pay.profitSharingReturnQuery(id), ResponseValidationError)
  }
})

test('分账回退平台错误按 return_code 与 error_code 传达，签名错误优先抛出', async () => {
  const failed = { return_code: 'FAIL', error_code: 'NOTENOUGH', error_msg: 'private-value' }
  await assert.rejects(reply(failed).pay.profitSharingReturnQuery(byMerchant), (error) => {
    assert.ok(error instanceof V2APIError)
    assert.equal(error.signed, true)
    assert.equal(error.stage, 'return_code')
    assert.equal(error.code, 'NOTENOUGH')
    assert.doesNotMatch(JSON.stringify(error), /private-value/)
    return true
  })
  await assert.rejects(
    clientFor(xml(failed, 'MD5')).pay.profitSharingReturnQuery(byMerchant),
    SignatureError,
  )
})
