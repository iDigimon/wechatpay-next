import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ExamplePapayCharge } from '../../examples/v2-papay.js'
import { ExamplePapayCycle } from '../../examples/papay-notify.js'
import WeChatPay from '../../src/index.js'
import { PayV2Client, V2APIError } from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config as v3, reply } from '../helpers.js'
import { base, config, identity, paid, papaySamples, xml } from '../v2-helpers.js'

const binding = {
  ...identity,
  openid: 'member1',
  contract_id: 'Wx15463511252015071056489715',
  plan_id: '123',
  contract_code: 'MEMBER01',
  request_serial: '9223372036854775807',
}
const order = {
  contract_id: binding.contract_id,
  out_trade_no: 'PAP01',
  total_fee: 100,
  notify_url: 'https://merchant.example/papay',
  body: '月卡',
}
const contract = papaySamples.find((s) => s.name === 'papay.queryContract')!.success
const accepted = {
  ...base,
  out_trade_no: order.out_trade_no,
  trade_type: 'PAP',
  total_fee: '100',
  trade_state: 'ACCEPT',
}
const success = { ...paid, ...accepted, openid: binding.openid, trade_state: 'SUCCESS' }
function client({
  get = contract,
  charge = () => base,
  query = accepted,
}: { get?: Fields; charge?: () => Fields; query?: Fields } = {}) {
  const sent: Fields[] = []
  const pay = new PayV2Client({
    ...config,
    transport: {
      async send({ target, body }) {
        const fields = parseXml(body).fields
        if (target === '/papay/querycontract') {
          assert.equal(fields.contract_id, binding.contract_id)
          return new Response(xml(get, 'MD5'))
        }
        if (target === '/pay/pappayapply') {
          sent.push(fields)
          return new Response(xml(charge(), 'MD5'))
        }
        assert.equal(target, '/pay/orderquery')
        assert.equal(fields.out_trade_no, order.out_trade_no)
        return new Response(xml(query, 'MD5'))
      },
    },
  })
  return { pay, sent }
}

test('扣款示例绑定用户和协议，拒绝未授权、解约中途到达和旧签约序列号', async () => {
  assert.throws(
    () => new ExamplePapayCharge(binding, { ...order, contract_id: 'wrong' }, 'automatic'),
    /不匹配/,
  )
  for (const patch of [
    { contract_state: '1' },
    { contract_state: '9' },
    { plan_id: '456' },
    { contract_code: 'OTHER' },
    { request_serial: '99' },
    { openid: 'another' },
  ]) {
    const { pay, sent } = client({ get: { ...contract, ...patch } })
    await assert.rejects(
      new ExamplePapayCharge(binding, order, 'automatic').submit(pay),
      /签约状态/,
    )
    assert.equal(sent.length, 0)
  }
  const { pay, sent } = client()
  const charge = new ExamplePapayCharge(binding, order, 'automatic')
  const inFlight = charge.submit(pay)
  charge.revoke()
  await assert.rejects(inFlight, /已撤销/)
  await assert.rejects(charge.submit(pay), /已撤销/)
  assert.equal(sent.length, 0)
})

test('同一周期并发只提交一笔快照。受理后可查 ACCEPT，解约后仍可核对原单 SUCCESS', async () => {
  const { pay, sent } = client()
  const copy = { ...order }
  const charge = new ExamplePapayCharge(binding, copy, 'automatic')
  copy.total_fee++
  const attempts = await Promise.allSettled([charge.submit(pay), charge.submit(pay)])
  assert.equal(attempts.filter((v) => v.status === 'fulfilled').length, 1)
  assert.equal(sent.length, 1)
  assert.equal(sent[0]!.total_fee, '100')
  assert.equal(sent[0]!.out_trade_no, order.out_trade_no)
  assert.equal((await charge.recover(pay)).trade_state, 'ACCEPT')
  charge.revoke()
  assert.equal(
    (await charge.recover(client({ query: success }).pay)).transaction_id,
    success.transaction_id,
  )
  for (const patch of [
    { contract_id: 'other' },
    { trade_type: 'APP' },
    { openid: 'wrong' },
    { total_fee: '101' },
  ])
    await assert.rejects(
      charge.recover(client({ query: { ...success, ...patch } }).pay),
      /身份或金额不符/,
    )
})

test('扣款请求断线、ORDER_ACCEPTED、SYSTEMERROR 后仅凭原单补查，不自动重发', async () => {
  for (const err_code of [undefined, 'ORDER_ACCEPTED', 'SYSTEMERROR']) {
    const { pay, sent } = client({
      charge: () => {
        if (!err_code) throw new Error('connection lost')
        return { ...base, result_code: 'FAIL', err_code }
      },
    })
    const charge = new ExamplePapayCharge(binding, order, 'automatic')
    await assert.rejects(charge.submit(pay), (error) =>
      err_code ? error instanceof V2APIError && error.code === err_code : error instanceof Error,
    )
    await assert.rejects(charge.submit(pay), /查原单/)
    assert.equal((await charge.recover(pay)).trade_state, 'ACCEPT')
    assert.equal(sent.length, 1)
  }
})

test('独立预扣费模式在通知成功、等待期结束且金额符合时才发 V2 扣款', async () => {
  const { pay, sent } = client()
  const cycle = new ExamplePapayCycle({
    contract_id: order.contract_id,
    estimated_amount: { amount: 100 },
  })
  const charge = new ExamplePapayCharge(binding, order, cycle)
  const when = (day: number) => () => new Date('2026-12-0' + day + 'T08:00:00+08:00')
  await assert.rejects(charge.submit(pay, when(1)), /未确认/)
  await cycle.notify(
    new WeChatPay({
      ...v3,
      transport: {
        async send() {
          return reply(null, 204)
        },
      },
    }),
    { contract_id: order.contract_id, contract_state: '0', mode: 'pre_notify', charge: 'ready' },
    when(1)(),
  )
  await assert.rejects(charge.submit(pay, when(2)), /可扣费期/)
  const excess = new ExamplePapayCharge(binding, { ...order, total_fee: 101 }, cycle)
  await assert.rejects(excess.submit(pay, when(3)), /金额/)
  assert.equal(sent.length, 0)
  await charge.submit(pay, when(3))
  assert.equal(sent.length, 1)
})
