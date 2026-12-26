import assert from 'node:assert/strict'
import { publicEncrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  WeChatPay,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type LegacyBatchCreateParams,
} from '../../src/index.js'
import { checkBatchItem, submitBatchOnce, readBatchReceipt } from '../../examples/legacy-batches.js'
import { config, reply, routes, run, v } from '../helpers.js'

const row = (method: string, variant = 'default') =>
  routes.find((r) => r.id === 'v3.transferBatches.' + method && r.variant === variant)!
const order = row('create').params as LegacyBatchCreateParams
const [first, second] = order.transfer_detail_list
const detail = row('getDetailByBatchId')
const lookup = row('getByBatchId')
const batch = lookup.success!.transfer_batch as Record<string, unknown>
const items = lookup.success!.transfer_detail_list as Record<string, unknown>[]
const { out_batch_no } = order
function client(...answers: unknown[]) {
  return new WeChatPay({
    ...config,
    transport: {
      async send() {
        assert(answers.length, '不应重发')
        return reply(answers.shift())
      },
    },
  })
}

test('存量批次仅直连，校验商家号段、实名范围和累计金额笔数，不发出无效申请', async () => {
  assert(!('transferBatches' in new PartnerClient(config)))
  const pay = client()
  const { user_name: _name, ...unnamed } = first!
  const one = {
    ...order,
    total_num: 1,
    transfer_detail_list: [unnamed],
    total_amount: unnamed.transfer_amount,
  }
  for (const params of [
    { ...one, total_amount: 9, transfer_detail_list: [{ ...unnamed, transfer_amount: 9 }] },
    {
      ...one,
      total_amount: 2_000_001,
      transfer_detail_list: [{ ...first!, transfer_amount: 2_000_001 }],
    },
    { ...order, out_batch_no: 'BAD-ID' },
    { ...order, total_num: 1 },
    { ...order, total_amount: 1 },
    { ...order, transfer_detail_list: [first!, first!] },
    { ...order, transfer_detail_list: [first!, { ...second!, out_detail_no: 'bad/2' }] },
    { ...order, transfer_detail_list: [unnamed, second!] },
    { ...one, total_amount: 29, transfer_detail_list: [{ ...first!, transfer_amount: 29 }] },
    {
      ...one,
      total_amount: 200000,
      transfer_detail_list: [{ ...unnamed, transfer_amount: 200000 }],
    },
    {
      ...order,
      total_num: 1001,
      total_amount: 10010,
      transfer_detail_list: Array.from({ length: 1001 }, (_, i) => ({
        ...unnamed,
        out_detail_no: String(i),
        transfer_amount: 10,
      })),
    },
  ])
    await assert.rejects(pay.transferBatches.create(params), RequestValidationError)
  for (const [transfer_amount, entry] of [
    [10, unnamed],
    [29, unnamed],
    [2000000, first!],
    [30, first!],
    [199999, unnamed],
    [200000, first!],
  ] as const)
    assert.deepEqual(
      await submitBatchOnce(client(row('create').success), {
        ...one,
        total_amount: transfer_amount,
        transfer_detail_list: [{ ...entry, transfer_amount }],
      }),
      row('create').success,
    )
})

test('查询区分两套单号，明细必选状态并且每页 20 到 100 条，企业付款回单不得混用批次号', async () => {
  const pay = client()
  for (const patch of [
    { limit: 19 },
    { limit: 101 },
    { offset: -1 },
    { detail_status: undefined },
    { need_query_detail: false },
    { out_batch_no },
  ]) {
    await assert.rejects(
      run(pay, lookup.id, { ...lookup.params, ...patch }),
      RequestValidationError,
    )
  }
  for (const extra of [{ offset: 0 }, { limit: 20 }]) {
    await assert.rejects(
      run(pay, lookup.id, { out_batch_no, need_query_detail: false, ...extra }),
      RequestValidationError,
    )
  }
  for (const params of [
    { batch_id: '1', out_detail_no: '1' },
    { out_batch_no, detail_id: '1' },
    { batch_id: '1' },
  ])
    await assert.rejects(run(pay, detail.id, params), RequestValidationError)
  for (const accept_type of ['TRANSFER_TO_POCKET', 'TRANSFER_TO_BANK', 'BATCH_TRANSFER']) {
    const get = row('receipts.getDetail')
    await assert.rejects(
      run(pay, get.id, {
        out_detail_no: '1',
        accept_type,
        ...(accept_type === 'BATCH_TRANSFER' ? {} : { out_batch_no }),
      }),
      RequestValidationError,
    )
  }
})

test('验签后还需绑定查询标识、批次归属、分页及明细状态，兼容历史三千笔', async () => {
  async function invalid(sample: typeof lookup, body: unknown) {
    await assert.rejects(run(client(body), sample.id, sample.params), ResponseValidationError)
  }
  for (const patch of [
    { batch_id: 'x' },
    { mchid: '1234567890' },
    { appid: 'wx9999999999999999' },
    { total_num: 3001 },
    { batch_status: 'PROCESSING' },
    { success_amount: 81 },
    { success_num: 3 },
    { success_num: 0, fail_num: 2 },
    { success_num: 0, fail_num: 2, success_amount: 0, fail_amount: 180 },
    { success_num: 2, fail_num: 0, success_amount: 180, fail_amount: 0 },
    { close_reason: 'X' },
  ])
    await invalid(lookup, { ...lookup.success, transfer_batch: { ...batch, ...patch } })
  for (const list of [
    [items[0], items[0]],
    [items[0], { ...items[1], out_detail_no: items[0]!.out_detail_no }],
  ])
    await invalid(lookup, { transfer_batch: batch, transfer_detail_list: list })
  await invalid({ ...lookup, params: { ...lookup.params, offset: 1 } }, lookup.success)
  const failed = row('getByOutBatchNo', 'failed')
  await invalid({ ...failed, params: { ...failed.params, offset: 1 } }, failed.success)
  await invalid(row('getByOutBatchNo'), lookup.success)
  await invalid(row('getByOutBatchNo', 'failed'), lookup.success)
  for (const patch of [
    { detail_id: '2' },
    { batch_id: '1' },
    { mchid: '1234567890' },
    { appid: 'wx9999999999999999' },
    { fail_reason: 'ACCOUNT_FROZEN' },
    { user_name: 'plaintext' },
  ])
    await invalid(detail, { ...detail.success, ...patch })
  for (const [action, patch] of [
    ['create', { out_batch_no: 'wrong' }],
    ['receipts.get', { out_batch_no: 'wrong' }],
    ['receipts.applyDetail', { out_detail_no: 'wrong' }],
    ['receipts.getDetail', { accept_type: 'TRANSFER_TO_BANK' }],
  ] as const) {
    const sample = row(action)
    await invalid(sample, { ...sample.success, ...patch })
  }
  await invalid(lookup, { ...lookup.success, mch_id: config.mchId })
  await invalid(lookup, { ...lookup.success, sp_mchid: config.mchId })
  await invalid(lookup, { transfer_batch: { ...batch, sub_appid: config.appId } })
  await invalid(lookup, {
    transfer_batch: batch,
    transfer_detail_list: [{ ...items[0], sub_mchid: config.mchId }],
  })
  await invalid(row('receipts.get'), {
    ...row('receipts.get').success,
    appid: 'wx9999999999999999',
  })
  await invalid(row('create'), { ...row('create').success, mchid: '9999999999' })
  await invalid(detail, { ...detail.success, detail_status: 'FAIL' })
  const futureReason = { ...detail.success, detail_status: 'FAIL', fail_reason: 'NEW_REASON' }
  assert.deepEqual(await run(client(futureReason), detail.id, detail.params), futureReason)
  const history = {
    transfer_batch: {
      ...batch,
      batch_type: 'WEB',
      total_num: 3000,
      success_num: 2999,
      total_amount: 3079,
      success_amount: 2999,
    },
  }
  assert.deepEqual(
    await client(history).transferBatches.get({ out_batch_no, need_query_detail: false }),
    history,
  )
})

test('回传姓名在验证后解密，原单复查分别处理成功、失败、未完成和金额错配', async () => {
  const encrypted = (s: string) =>
    publicEncrypt(v.merchantPublicKey, Buffer.from(s)).toString('base64')
  const name = encrypted(first!.user_name!)
  const paid = await client({ ...detail.success, user_name: name }).transferBatches.getDetail({
    batch_id: '103000000001',
    detail_id: '104000000001',
  })
  assert.equal(paid.user_name, first!.user_name)
  const summary = { transfer_batch: batch }
  for (const [item, source, status] of [
    [first!, detail, 'SUCCESS'],
    [second!, row('getDetailByOutBatchNo'), 'FAIL'],
  ] as const)
    assert.equal(
      await checkBatchItem(
        client(summary, { ...source.success, user_name: encrypted(item.user_name!) }),
        order,
        item.out_detail_no,
      ),
      status,
    )
  for (const patch of [
    {},
    { user_name: encrypted('其他姓名') },
    { user_name: name, transfer_amount: 1 },
    { user_name: name, batch_id: 'other' },
  ]) {
    await assert.rejects(
      checkBatchItem(client(summary, { ...detail.success, ...patch }), order, first!.out_detail_no),
      /明细/,
    )
  }
  const { appId: _app, ...noApp } = config
  const replies = [summary, { ...detail.success, user_name: name, appid: 'wx9999999999999999' }]
  await assert.rejects(
    checkBatchItem(
      new WeChatPay({
        ...noApp,
        transport: {
          async send() {
            return reply(replies.shift())
          },
        },
      }),
      order,
      first!.out_detail_no,
    ),
    /明细/,
  )
  const pending = { transfer_batch: { ...batch, batch_status: 'PROCESSING' } }
  assert.equal(await checkBatchItem(client(pending), order, first!.out_detail_no), 'PROCESSING')
  await assert.rejects(checkBatchItem(client(), order, 'missing'), /未知/)
  await assert.rejects(
    checkBatchItem(client(summary), { ...order, total_amount: 1 }, first!.out_detail_no),
    /汇总/,
  )
  await assert.rejects(
    checkBatchItem(
      client(summary, { ...detail.success, openid: 'different' }),
      order,
      first!.out_detail_no,
    ),
    /明细/,
  )
  assert.equal(
    await readBatchReceipt(client(row('receipts.apply').success), out_batch_no),
    undefined,
  )
})
