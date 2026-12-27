import assert from 'node:assert/strict'
import test from 'node:test'
import {
  Client,
  Credentials,
  HTTPError,
  OrderAPI,
  PapayContractAPI,
  PapayRefundAPI,
  PartnerClient,
  PartnerOrderAPI,
  PartnerPapayContractAPI,
  PartnerPapayRefundAPI,
  PartnerRefundAPI,
  PayV2Client,
  RefundAPI,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  ToolAPI,
  validateV2Bill,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import {
  auth_code,
  base,
  config,
  digest,
  ok,
  order,
  paid,
  prepay,
  purchase,
  xml,
} from '../v2-helpers.js'

const credentials = new Credentials(config)
const child = { sub_mch_id: '1900000222' }
const contract = {
  plan_id: '123',
  contract_code: 'MEMBER01',
  request_serial: '9223372036854775807',
  contract_display_account: '会员 A+B',
  notify_url: 'https://merchant.example/contract',
}
const h5 = { ...contract, clientip: '2001:db8::1' }
const redirect = {
  ...ok,
  redirect_url: 'https://payapp.weixin.qq.com/papay/entrustweb?ticket=test',
}

test('V2 传输返回 URL 时核对域名、路径和 H5 签约原始查询串，不向错误对象传递签名', async () => {
  let rewrite = (url: string) => url
  let cancelled = 0
  const transport = {
    async send({ origin, target, method }: V2TransportRequest) {
      const get = method === 'GET'
      const data = get
        ? xml(redirect)
        : xml(
            target.startsWith('/face/')
              ? { ...base, authinfo: 'auth' }
              : { ...base, ...order, trade_state: 'NOTPAY' },
            'MD5',
          )
      const url = origin + target
      const received = rewrite(url)
      const response = new Response(
        received === url
          ? data
          : new ReadableStream({
              cancel() {
                cancelled++
              },
            }),
      )
      return Object.defineProperty(response, 'url', { value: received })
    },
  }
  const client = new Client({ credentials, transport })
  const partner = new PartnerClient({ credentials, transport })
  const legacy = new PayV2Client({ ...config, transport })
  const operations = [
    () => new OrderAPI(client).query(order),
    () => legacy.pay.orderQuery(order),
    () =>
      new ToolAPI(client).faceAuthInfo({
        store_id: 'S1',
        store_name: '门店',
        device_id: 'D1',
        rawdata: 'synthetic',
      }),
    () => new PapayContractAPI(client).h5EntrustWeb(h5),
    () => new PartnerPapayContractAPI(partner).h5EntrustWeb({ ...h5, ...child }),
  ]
  for (const call of operations) await call()
  for (const change of [
    (url: string) => url.replace(/^https:\/\/[^/]+/, 'https://other.example'),
    (url: string) => url.replace('.com/', '.com/other/'),
    (url: string) => url + '&other=1',
  ]) {
    rewrite = change
    for (const call of operations)
      await assert.rejects(
        call(),
        (error) => error instanceof HTTPError && !JSON.stringify(error).includes('sign='),
      )
  }
  assert.equal(cancelled, operations.length * 3)
})

test('H5 只接受原始签名地址或标准 Request 序列化结果，保持签名和查询顺序', async () => {
  const input = { ...h5, contract_display_account: "D'Angelo" }
  let change = (url: string) => url
  const transport = {
    async send({ origin, target }: V2TransportRequest) {
      const raw = origin + target
      const serialized = new Request(raw).url
      assert.match(raw, /contract_display_account=D'Angelo/)
      assert.equal(serialized, raw.replace("D'Angelo", 'D%27Angelo'))
      const fields = Object.fromEntries(new URL(serialized).searchParams)
      assert.equal(fields.sign, digest(fields, 'HMAC-SHA256'))
      return Object.defineProperty(new Response(xml(redirect)), 'url', {
        value: change(serialized),
      })
    },
  }
  const api = new PapayContractAPI(new Client({ credentials, transport }))
  assert.equal((await api.h5EntrustWeb(input)).redirect_url, redirect.redirect_url)
  const legacy = new PayV2Client({ ...config, transport })
  assert.equal((await legacy.papay.h5EntrustWeb(input)).redirect_url, redirect.redirect_url)
  change = (url) => url.replace('D%27Angelo', 'D%2527Angelo')
  await assert.rejects(api.h5EntrustWeb(input), HTTPError)
  change = (url) => url.replace(/\?([^&]+)&([^&]+)/, '?$2&$1')
  await assert.rejects(api.h5EntrustWeb(input), HTTPError)
})

test('V2 支付及签约请求在发送前拒绝本机网卡标识和零端口回调地址', async () => {
  let sent = false
  const client = new Client({
    credentials,
    transport: {
      async send() {
        sent = true
        return new Response()
      },
    },
  })
  const api = new OrderAPI(client)
  await assert.rejects(
    api.create({ ...prepay, spbill_create_ip: 'fe80::1%lo0' }),
    RequestValidationError,
  )
  await assert.rejects(
    api.create({ ...prepay, notify_url: 'https://merchant.example:0/payment' }),
    RequestValidationError,
  )
  await assert.rejects(
    new PapayContractAPI(client).h5EntrustWeb({ ...h5, clientip: 'fe80::1%lo0' }),
    RequestValidationError,
  )
  assert.equal(sent, false)
})

test('V2 纯签约允许无签名 H5 回包，拒绝只有算法声明或与申请不符的回显字段', async () => {
  let response = xml(redirect)
  const api = new PapayContractAPI(
    new Client({
      credentials,
      transport: {
        async send() {
          return new Response(response)
        },
      },
    }),
  )
  assert.equal((await api.h5EntrustWeb(h5)).redirect_url, redirect.redirect_url)
  response = xml({ ...redirect, sign_type: 'HMAC-SHA256' })
  await assert.rejects(api.h5EntrustWeb(h5), SignatureError)
  response = xml({ ...redirect, sign_type: 'HMAC-SHA256' }, 'HMAC-SHA256')
  assert.equal((await api.h5EntrustWeb(h5)).redirect_url, redirect.redirect_url)
  for (const field of [
    'contract_code',
    'plan_id',
    'request_serial',
    'contract_display_account',
    'nonce_str',
  ]) {
    const patch = { [field]: 'x'.repeat(33) }
    response = xml({ ...redirect, ...patch })
    await assert.rejects(api.h5EntrustWeb(h5), ResponseValidationError)
    response = xml({ ...base, pre_entrustweb_id: 'app123', ...patch }, 'MD5')
    await assert.rejects(api.preEntrustWeb(contract), ResponseValidationError)
  }
})

test('普通商品明细兼容对象、分组数组和原始 JSON，逐组校验金额及数量，单品优惠仍要求对象', async () => {
  const sent: Fields[] = []
  const transport = {
    async send({ body, target }: V2TransportRequest) {
      const { fields } = parseXml(body)
      sent.push(fields)
      const result =
        target === '/pay/micropay'
          ? { ...paid, trade_type: 'MICROPAY' }
          : { prepay_id: 'wx123', trade_type: 'JSAPI' }
      return new Response(xml({ ...base, ...result, ...(fields.sub_mch_id ? child : {}) }, 'MD5'))
    },
  }
  const merchant = new OrderAPI(new Client({ credentials, transport }))
  const partner = new PartnerOrderAPI(new PartnerClient({ credentials, transport }))
  const legacy = new PayV2Client({ ...config, transport })
  const item = { goods_id: 'A', quantity: 1, price: 0, goods_category: '茶<&>' }
  const group = { cost_price: 2147483647, goods_detail: [item] }
  const micro = { ...purchase, auth_code }
  for (const detail of [group, [group], JSON.stringify([group], null, 2)]) {
    await merchant.create({ ...prepay, detail })
    await partner.create({ ...prepay, ...child, detail })
    await merchant.microPay({ ...micro, detail })
    await partner.microPay({ ...micro, ...child, detail })
    if (!Array.isArray(detail)) await legacy.pay.unifiedOrder({ ...prepay, detail })
    for (const fields of sent.splice(0)) {
      assert.equal(fields.detail, typeof detail === 'string' ? detail : JSON.stringify(detail))
      assert.equal(fields.sign, digest(fields))
    }
  }
  for (const bad of [
    [],
    [{}],
    [group, { ...group, cost_price: -1 }],
    [group, { goods_detail: [] }],
    ...[{ quantity: 0 }, { quantity: false }, { price: 1.1 }, { price: 2147483648 }].map(
      (patch) => [group, { goods_detail: [patch] }],
    ),
    { goods_detail: [{ price: null }] },
  ]) {
    for (const detail of [bad, JSON.stringify(bad)]) {
      await assert.rejects(merchant.create({ ...prepay, detail } as never), RequestValidationError)
      await assert.rejects(
        partner.microPay({ ...micro, ...child, detail } as never),
        RequestValidationError,
      )
    }
  }
  await assert.rejects(
    merchant.create({ ...prepay, version: '1.0', detail: JSON.stringify([group]) }),
    RequestValidationError,
  )
  await assert.rejects(
    partner.create({ ...prepay, ...child, scene_info: JSON.stringify([group]) }),
    RequestValidationError,
  )
  assert.equal(sent.length, 0)
})

function sessions(response: () => Fields) {
  const transport = {
    async send({ body }: V2TransportRequest) {
      const { fields } = parseXml(body)
      return new Response(
        xml({ ...base, ...response(), ...(fields.sub_mch_id ? child : {}) }, 'MD5'),
      )
    },
  }
  return {
    client: new Client({ credentials, transport }),
    partner: new PartnerClient({ credentials, transport }),
  }
}

test('支付结果仅在优惠券金额和类型齐全时，按下标扣除非现金券核对结算金额', async () => {
  const fields: Fields = {
    ...paid,
    trade_state: 'SUCCESS',
    coupon_count: '2',
    coupon_type_1: 'CASH',
    coupon_fee_0: '7',
    coupon_fee_1: '3',
    coupon_type_0: 'NO_CASH',
    settlement_total_fee: '93',
  }
  const { client, partner } = sessions(() => fields)
  const direct = new OrderAPI(client)
  const sub = new PartnerOrderAPI(partner)
  for (const call of [() => direct.query(order), () => sub.query({ ...child, ...order })]) {
    fields.settlement_total_fee = '93'
    fields.coupon_type_0 = 'NO_CASH'
    assert.equal((await call()).settlement_total_fee, '93')
    fields.settlement_total_fee = '100'
    await assert.rejects(call(), ResponseValidationError)
    delete fields.coupon_type_0
    assert.equal((await call()).settlement_total_fee, '100')
  }
})

test('直连和服务商的普通、代扣退款查询核对完整合计与成功时间，允许分页及未完成退款', async () => {
  const refund = {
    ...order,
    transaction_id: 'TX1',
    total_fee: '100',
    cash_fee: '90',
    refund_count: '1',
    total_refund_count: '1',
    refund_fee: '50',
    refund_fee_0: '50',
    refund_id_0: 'R1',
    out_refund_no_0: 'OUT1',
    refund_status_0: 'SUCCESS',
    refund_success_time_0: '2026-12-11 10:19:00',
  }
  let fields: Fields = refund
  const { client, partner } = sessions(() => fields)
  const params = { ...order, ...child }
  for (const call of [
    () => new RefundAPI(client).query(order),
    () => new PapayRefundAPI(client).query(order),
    () => new PartnerRefundAPI(partner).query(params),
    () => new PartnerPapayRefundAPI(partner).query(params),
  ]) {
    fields = refund
    assert.equal((await call()).refund_count, '1')
    for (const patch of [
      { refund_fee: '51' },
      { refund_status_0: 'PROCESSING' },
      { refund_success_time_0: '2026-02-30 10:19:00' },
    ]) {
      fields = { ...refund, ...patch }
      await assert.rejects(call(), ResponseValidationError)
    }
    fields = { ...refund, total_refund_count: '2', refund_fee: '51' }
    assert.equal((await call()).refund_fee, '51')
    delete fields.refund_success_time_0
    delete fields.total_refund_count
    fields.refund_status_0 = 'PROCESSING'
    assert.equal((await call()).refund_count, '1')
  }
})

test('资金账单可选核对拒绝缺失流水号和非法余额，允许负余额', async () => {
  const rows = [
    '记账时间,微信支付业务单号,资金流水单号,收支类型,收支金额（元）,账户结余（元）',
    '2026-12-01 01:00:00,WX1,FLOW1,收入,1.23,-0.01',
    '资金流水总笔数,收入笔数,收入金额,支出笔数,支出金额',
    '1,1,1.23,0,0',
  ].join('\n')
  await validateV2Bill('fundFlow', Buffer.from(rows))
  for (const bad of [rows.replace('FLOW1', ''), rows.replace('-0.01', 'invalid')])
    await assert.rejects(validateV2Bill('fundFlow', Buffer.from(bad)), ResponseValidationError)
})
