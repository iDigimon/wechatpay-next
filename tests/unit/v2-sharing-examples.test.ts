import assert from 'node:assert/strict'
import { test } from 'node:test'
import { finishV2, returnV2, shareV2 } from '../../examples/v2-profit-sharing.js'
import { shortenNativeLink } from '../../examples/v2-short-url.js'
import { PayV2Client, V2APIError, type V2TransportRequest } from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, sharingSamples, v2Contracts, xml } from '../v2-helpers.js'

const order = { transaction_id: '4200000000000000000000000001', out_order_no: 'SHARE01' }
const request = {
  ...order,
  receivers: [{ type: 'MERCHANT_ID', account: '1900000109', amount: 75, description: '门店分成' }],
} as const
const reversal = {
  out_order_no: 'SHARE01',
  out_return_no: 'RETURN01',
  return_account_type: 'MERCHANT_ID',
  return_account: '1900000109',
  return_amount: 25,
  description: '部分退货',
} as const
const sample = (name: string) => sharingSamples.find((s) => s.name === name)!.success
const amount = {
  ...sample('pay.profitSharingOrderAmountQuery'),
  transaction_id: order.transaction_id,
  unsplit_amount: '75',
}
const query = sample('pay.profitSharingQuery')
const returned = sample('pay.profitSharingReturnQuery')

function scenario(replies: (Fields | 'disconnect')[]) {
  const sent: { name: string; fields: Fields }[] = []
  const transport = {
    async send({ target, body }: V2TransportRequest) {
      const name = v2Contracts.find((route) => route.path === target)!.name
      sent.push({ name, fields: parseXml(body).fields })
      const reply = replies.shift()!
      if (reply === 'disconnect') throw new Error('connection lost')
      return new Response(xml(reply, name === 'tools.shortUrl' ? 'MD5' : 'HMAC-SHA256'))
    },
  }
  return {
    sent,
    client: new PayV2Client({ ...config, transport, certificateTransport: transport }),
  }
}

test('分账示例先核对可用余额，连接中断按原单查证，已保存的单据只查不写', async () => {
  const { client, sent } = scenario([amount, 'disconnect', query, query])
  const result = await shareV2(client, 'createMulti', request, 'submit')
  assert(result.state === 'finished')
  assert.equal(result.details[0]!.amount, 75)
  assert.deepEqual(await shareV2(client, 'createMulti', request, 'query'), result)
  assert.deepEqual(
    sent.map((s) => s.name),
    [
      'pay.profitSharingOrderAmountQuery',
      'secapi.pay.multiProfitSharing',
      'pay.profitSharingQuery',
      'pay.profitSharingQuery',
    ],
  )
  for (const { fields } of sent.slice(1)) {
    assert.equal(fields.out_order_no, order.out_order_no)
    assert.equal(fields.transaction_id, order.transaction_id)
  }
  const insufficient = scenario([{ ...amount, unsplit_amount: '74' }])
  await assert.rejects(shareV2(insufficient.client, 'create', request, 'submit'), /剩余待分金额/)
  assert.equal(insufficient.sent.length, 1)
})

test('分账示例区分处理中、明细不符与平台拒绝，缺少金额不确认入账', async () => {
  const waiting = { ...sample('secapi.pay.profitSharing'), status: 'PROCESSING', receivers: '[]' }
  const { client } = scenario([
    amount,
    waiting,
    { ...query, status: 'PROCESSING', receivers: '[]' },
    query,
    amount,
    { return_code: 'FAIL', err_code: 'NOAUTH' },
  ])
  assert.deepEqual(await shareV2(client, 'create', request, 'submit'), { state: 'pending' })
  await assert.rejects(shareV2(client, 'create', { ...order, receivers: [] }, 'query'), /明细/)
  await assert.rejects(shareV2(client, 'create', request, 'submit'), V2APIError)
  const detail = {
    type: 'MERCHANT_ID',
    account: '1900000109',
    result: 'SUCCESS',
    finish_time: '20261201123456',
    detail_id: '36000001',
  }
  const missing = scenario([{ ...query, receivers: JSON.stringify([detail]) }])
  await assert.rejects(shareV2(missing.client, 'create', request, 'query'), /明细/)
})

test('完结与回退示例不重放，保留原单号并检查回退金额与微信单号', async () => {
  const finish = {
    transaction_id: '4200000000000000000000000002',
    out_order_no: 'FINISH02',
    description: '分账完成',
  }
  const done = {
    ...query,
    transaction_id: finish.transaction_id,
    out_order_no: finish.out_order_no,
    order_id: '3000000000000000000000000003',
    receivers: JSON.stringify([
      {
        type: 'MERCHANT_ID',
        account: config.mchId,
        amount: 20,
        description: finish.description,
        result: 'SUCCESS',
        detail_id: '36000002',
        finish_time: '20261201123457',
      },
    ]),
  }
  const { client, sent } = scenario([
    'disconnect',
    done,
    { ...returned, result: 'PROCESSING' },
    returned,
    returned,
    { ...returned, return_amount: '30' },
    { ...returned, result: 'PROCESSING' },
    { ...returned, return_no: 'OTHER' },
  ])
  assert.equal((await finishV2(client, finish, 'submit')).out_order_no, finish.out_order_no)
  assert.equal((await returnV2(client, reversal, 'submit')).result, 'SUCCESS')
  const { out_order_no: _, ...byId } = reversal
  await returnV2(client, { ...byId, order_id: returned.order_id! }, 'query')
  assert.deepEqual(
    sent.map((s) => s.name),
    [
      'secapi.pay.profitSharingFinish',
      'pay.profitSharingQuery',
      'secapi.pay.profitSharingReturn',
      'pay.profitSharingReturnQuery',
      'pay.profitSharingReturnQuery',
    ],
  )
  assert.equal(sent[1]!.fields.out_order_no, finish.out_order_no)
  assert.equal(sent[3]!.fields.out_return_no, reversal.out_return_no)
  assert.equal(sent[4]!.fields.order_id, returned.order_id)
  await assert.rejects(returnV2(client, reversal, 'query'), /回退结果/)
  await assert.rejects(returnV2(client, reversal, 'submit'), /回退结果/)
})

test('短链示例只向调用方返回转换后的二维码链接', async () => {
  const { client } = scenario([sample('tools.shortUrl')])
  assert.equal(
    await shortenNativeLink(client, 'weixin://wxpay/bizpayurl?pr=abc123'),
    'weixin://wxpay/s/abc123',
  )
})
