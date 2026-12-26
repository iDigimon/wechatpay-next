import { readFileSync } from 'node:fs'
import { createHash, createHmac } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { PayV2Client, type V2Operation } from '../src/v2/index.js'
import type { Fields } from '../src/v2/xml.js'

export const config = {
  mchId: '1900000001',
  appId: 'wxExample',
  apiV2Key: '0123456789abcdef'.repeat(2),
}
export const identity = { appid: config.appId, mch_id: config.mchId }
export const ok = { return_code: 'SUCCESS', result_code: 'SUCCESS' }
export const base = { ...ok, ...identity, nonce_str: 'server' }
export const order = { out_trade_no: 'ORDER123' }
export const paid = {
  ...order,
  transaction_id: 'TX100',
  total_fee: '100',
  openid: 'payer',
  cash_fee: '90',
  trade_type: 'JSAPI',
}
export const refund = { ...order, out_refund_no: 'REF01', total_fee: 100, refund_fee: 50 }
export const purchase = { ...order, total_fee: 100, spbill_create_ip: '127.0.0.1', body: '茶<&>😀' }
export const auth_code = '120000000000000000'
export const prepay = {
  ...purchase,
  trade_type: 'JSAPI' as const,
  openid: 'payer',
  notify_url: 'https://merchant.example/pay',
}
export const packet = {
  mch_billno: 'B123',
  re_openid: 'payer',
  total_amount: 200,
  wishing: '祝福',
  act_name: '活动',
  remark: '备注',
}
export const customs = { customs: 'NINGBO', mch_customs_no: 'C001', ...order }
export const payment = {
  partner_trade_no: 'WORK01',
  openid: 'payer',
  amount: 100,
  desc: '付款',
  check_name: 'NO_CHECK',
  spbill_create_ip: '127.0.0.1',
  ww_msg_type: 'NORMAL_MSG',
  act_name: '活动',
}
export const packetResult = {
  wxappid: config.appId,
  mch_id: config.mchId,
  mch_billno: 'B123',
  total_amount: '200',
  re_openid: 'payer',
  send_listid: 'S1',
}
export const packetQuery = {
  mch_id: config.mchId,
  mch_billno: 'B123',
  detail_id: 'D1',
  status: 'RECEIVED',
  total_amount: '200',
}

// 测试端独立排序并签名，响应包含 SDK 未声明的扩展字段。
export function digest(fields: Fields, algorithm = 'MD5', key = config.apiV2Key) {
  const parts = Object.entries(fields)
    .filter(([k, v]) => k !== 'sign' && v !== '')
    .map(([k, v]) => [k, v] as const)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => k + '=' + v)
  const text = parts.join('&') + '&key=' + key
  const hash = algorithm === 'MD5' ? createHash('md5') : createHmac('sha256', key)
  return hash.update(text).digest('hex').toUpperCase()
}
export function xml(fields: Fields, algorithm?: string, extra = '') {
  const values = algorithm ? { ...fields, sign: digest(fields, algorithm) } : fields
  return (
    '<xml>' +
    Object.entries(values)
      .map(([k, v]) => '<' + k + '><![CDATA[' + v + ']]></' + k + '>')
      .join('') +
    extra +
    '</xml>'
  )
}
function fixture<T>(file: string): T[] {
  return readFileSync(new URL('./fixtures/' + file, import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
}

type SharingOperation = Extract<V2Operation, `profitSharing.${string}` | 'tools.shortUrl'>
export const sharingSamples = fixture<{ name: SharingOperation; params: object; success: Fields }>(
  'v2-sharing.jsonl',
)
type PapayOperation = Extract<V2Operation, `papay.${string}`>
export const papaySamples = fixture<{
  name: PapayOperation
  params: object
  success: Fields
  invalid: object
  failure: Fields
}>('v2-papay.jsonl')
type LegacyOperation = Extract<
  V2Operation,
  `bankTransfers.${string}` | 'redPackets.sendMiniProgram'
>
type LegacySample<N> = {
  name: N
  params: Record<string, unknown>
  success: Fields
  failure: Fields
  invalid: Record<string, unknown>
}
export const bankSamples =
  fixture<LegacySample<Extract<LegacyOperation, `bankTransfers.${string}`>>>(
    'v2-bank-transfers.jsonl',
  )
export const miniSamples = fixture<
  LegacySample<'redPackets.sendMiniProgram' | 'redPackets.get'> & { wire: Fields }
>('v2-mini-red-packet.jsonl')
type Sample = [object, Fields | Buffer, ('signed' | 'optional' | 'file')?]
const samples: Record<V2Operation, Sample> = {
  ...(Object.fromEntries<Sample>(
    [...bankSamples, ...miniSamples.filter((s) => s.name === 'redPackets.sendMiniProgram')].map(
      ({ name, params, success }) => [name, [params, success, 'optional']],
    ),
  ) as Record<LegacyOperation, Sample>),
  ...(Object.fromEntries<Sample>(
    papaySamples.map(({ name, params, success }) => [
      name,
      [params, success, name === 'papay.h5' ? 'optional' : 'signed'],
    ]),
  ) as Record<PapayOperation, Sample>),
  ...(Object.fromEntries<Sample>(
    sharingSamples.map(({ name, params, success }) => [name, [params, success]]),
  ) as Record<SharingOperation, Sample>),
  'transactions.prepay': [prepay, { ...base, prepay_id: 'wx123', trade_type: 'JSAPI' }],
  'transactions.get': [order, { ...base, ...order, trade_state: 'NOTPAY' }],
  'transactions.micropay': [
    { ...purchase, auth_code },
    { ...base, ...paid, trade_type: 'MICROPAY' },
  ],
  'transactions.close': [order, base],
  'transactions.reverse': [order, base],
  'refunds.create': [
    refund,
    { ...base, ...paid, refund_id: '5001', refund_fee: '50', out_refund_no: 'REF01' },
  ],
  'refunds.get': [
    { out_refund_no: 'REF01' },
    {
      ...base,
      ...paid,
      refund_count: '1',
      out_refund_no_0: 'REF01',
      refund_id_0: '5001',
      refund_status_0: 'SUCCESS',
      refund_fee_0: '50',
    },
  ],
  'bills.trade': [{ bill_date: '20261201' }, Buffer.from('交易时间,订单号\n1,2'), 'file'],
  'bills.fundFlow': [
    { bill_date: '20261201', account_type: 'Basic', tar_type: 'GZIP' },
    gzipSync('记账时间,金额\n1,2'),
    'file',
  ],
  'tools.authCodeToOpenId': [{ auth_code }, { ...base, openid: 'payer' }],
  'reports.submit': [
    {
      interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total',
      user_ip: '127.0.0.1',
      trades: [{ ...order, begin_time: '20261201123456', end_time: '20261201123457', state: 'OK' }],
    },
    ok,
    'optional',
  ],
  'redPackets.send': [
    { ...packet, total_num: 1, send_name: '商户', client_ip: '127.0.0.1' },
    { ...ok, ...packetResult },
    'optional',
  ],
  'redPackets.get': [{ mch_billno: 'B123' }, { ...ok, ...packetQuery }, 'optional'],
  'work.redPackets.send': [packet, { ...ok, ...packetResult }],
  'work.redPackets.get': [{ mch_billno: 'B123' }, { ...ok, ...packetQuery }],
  'work.payments.create': [
    payment,
    { ...base, partner_trade_no: 'WORK01', payment_no: 'P1', payment_time: '2026-12-01' },
    'optional',
  ],
  'work.payments.get': [
    { partner_trade_no: 'WORK01' },
    { ...base, partner_trade_no: 'WORK01', detail_id: 'D1', status: 'SUCCESS' },
    'optional',
  ],
  'customs.declare': [
    { ...customs, transaction_id: 'TX100' },
    { ...ok, ...identity, ...order, transaction_id: 'TX100', state: 'SUBMITTED' },
  ],
  'customs.get': [
    { ...order, customs: 'NINGBO' },
    {
      ...ok,
      ...identity,
      transaction_id: 'TX100',
      count: '1',
      verify_department: 'UNIONPAY',
      verify_department_trade_id: 'T0001',
      customs_0: 'NINGBO',
      state_0: 'SUBMITTED',
      modify_time_0: '20261201123456',
      cert_check_result_0: 'UNCHECKED',
    },
  ],
  'customs.redeclare': [
    customs,
    { ...ok, ...identity, ...order, transaction_id: 'TX100', state: 'SUBMITTED' },
  ],
  'face.getAuthInfo': [
    { store_id: 'S1', store_name: '门店', device_id: 'D1', rawdata: 'synthetic' },
    { ...identity, return_code: 'SUCCESS', nonce_str: 'server', authinfo: 'AUTH' },
  ],
}

export const v2Contracts = fixture<{
  name: V2Operation
  path: string
  origin?: string
  cert: boolean
  algorithm: 'select' | 'MD5' | 'HMAC-SHA256'
  profile: string
  method?: 'GET'
  format?: 'xml'
  singleCode?: true
  required: string[]
}>('v2-contracts.jsonl')
export const examples = Object.fromEntries(
  v2Contracts.map(({ name, path, cert }) => [name, [path, cert, ...samples[name]]]),
) as Record<V2Operation, [string, boolean, ...Sample]>

export function clientFor(body: string, status = 200) {
  const transport = {
    async send() {
      return new Response(body, { status })
    },
  }
  return new PayV2Client({ ...config, transport, certificateTransport: transport })
}
