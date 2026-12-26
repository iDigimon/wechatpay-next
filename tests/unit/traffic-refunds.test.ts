import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type TransportRequest,
} from '../../src/index.js'
import { config, routes, run, reply, verifyRequest } from '../helpers.js'

const products = ['payScore', 'parking', 'mobilePlus'] as const
for (const partner of [false, true]) {
  const prefix = partner ? 'v3.partner.' : 'v3.'
  const Client = partner ? PartnerClient : WeChatPay
  const sub = partner ? { sub_mchid: '1900000002' } : {}
  const fields = {
    ...sub,
    transaction_id: '42000000000000001',
    out_refund_no: 'R202612260001',
    amount: { total: 100, refund: 80, currency: 'CNY' as const },
  }
  test(prefix + '支付分按扣款交易号退款，禁止把服务订单号当作交易单号', async () => {
    let calls = 0
    const client = new Client({
      ...config,
      transport: {
        async send() {
          calls++
          throw Error('unexpected')
        },
      },
    })
    const { transaction_id, ...rest } = fields
    for (const bad of [
      ...(partner
        ? []
        : [
            { ...fields, out_refund_no: 'R*1' },
            {
              ...fields,
              goods_detail: [
                {
                  merchant_goods_id: '中文',
                  unit_price: 80,
                  refund_amount: 80,
                  refund_quantity: 1,
                },
              ],
            },
          ]),
      rest,
      { ...rest, out_trade_no: 'S20261226' },
      { ...rest, out_order_no: 'S20261226' },
      { ...fields, out_order_no: 'S20261226' },
      { ...fields, transaction_id: transaction_id.repeat(2) },
      { ...fields, amount: { total: 5, refund: 6, currency: 'CNY' } },
      { ...fields, amount: { ...fields.amount, from: [{ account: 'AVAILABLE', amount: 70 }] } },
      { ...fields, amount: { ...fields.amount, currency: 'USD' } },
      ...(partner
        ? [{ ...fields, sub_mchid: undefined }]
        : [
            { ...fields, amount: { total: 5, refund: 5 } },
            { ...fields, funds_account: 'UNSETTLED' },
          ]),
    ])
      await assert.rejects(
        run(client, prefix + 'payScore.refunds.create', bad),
        RequestValidationError,
      )
    await assert.rejects(
      run(client, prefix + 'refunds.create', { ...fields, amount: { total: 100, refund: 80 } }),
      RequestValidationError,
    )
    assert.equal(calls, 0)
  })
  for (const product of products) {
    const id = prefix + product + '.refunds.'
    const create = routes.find((r) => r.id === id + 'create' && r.variant === 'default')!
    const get = routes.find((r) => r.id === id + 'get' && r.variant === 'default')!
    test(id + '原退款单号补查，与受理结果核对交易、退款单和实际金额', async () => {
      const sent: TransportRequest[] = []
      const client = new Client({
        ...config,
        transport: {
          async send(req: TransportRequest) {
            verifyRequest(req)
            sent.push(req)
            return reply(req.method === 'POST' ? create.success : get.success)
          },
        },
      })
      const accepted = (await run(client, create.id, create.params)) as Record<string, unknown>
      const done = (await run(client, get.id, {
        ...sub,
        out_refund_no: accepted.out_refund_no,
      })) as Record<string, unknown>
      for (const key of ['transaction_id', 'out_trade_no', 'out_refund_no', 'refund_id', 'amount'])
        assert.deepEqual(done[key], accepted[key])
      assert.equal(accepted.status, 'PROCESSING')
      assert.equal(done.status, 'SUCCESS')
      assert.equal(sent[1]!.target, get.target)
      const currency = JSON.parse(sent[0]!.body!.toString()).amount.currency
      assert.equal(currency, product === 'payScore' && partner ? undefined : 'CNY')
    })
    test(id + '拒收错商户、错交易和错金额，缺资金账户仅适用于直连支付分', async () => {
      for (const row of [create, get]) {
        const result = row.success!
        const wrong = [
          { out_refund_no: 'R-MISMATCH' },
          { status: 'SUCCESS', success_time: undefined },
          { status: 'PROCESSING', success_time: '2026-12-26T11:00:00+08:00' },
          { create_time: '2026-02-30T11:00:00+08:00' },
          { status: 'SUCCESS', success_time: '2026-12-24T10:01:00+08:00' },
          { amount: { ...(result.amount as object), refund_fee: 501 } },
          { amount: { ...(result.amount as object), payer_refund: 200 } },
          ...(product === 'payScore' ? [{ refund_id: 'R42' }] : []),
          partner ? { sub_mchid: '1999999999' } : { mchid: '1999999999' },
          partner ? { sp_mchid: '1999999999' } : { sub_mchid: '1999999999' },
          ...(row === create
            ? [
                { transaction_id: 'OTHER' },
                { amount: { ...(result.amount as object), total: 1800 } },
              ]
            : []),
          ...(partner || product !== 'payScore' ? [{ funds_account: undefined }] : []),
        ]
        for (const patch of wrong) {
          const client = new Client({
            ...config,
            transport: {
              async send() {
                return reply({ ...result, ...patch })
              },
            },
          })
          await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
        }
      }
    })
  }
}
