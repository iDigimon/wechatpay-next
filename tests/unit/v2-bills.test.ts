import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import {
  AbortError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  validateV2Bill,
  V2APIError,
} from '../../src/v2/index.js'
import { config } from '../v2-helpers.js'

function client(bytes: Buffer, headers: Record<string, string> = {}) {
  const transport = {
    async send() {
      return new Response(Uint8Array.from(bytes), { headers })
    },
  }
  return new PayV2Client({
    ...config,
    transport,
    certificateTransport: transport,
  })
}
const trade = [
  '\uFEFF交易时间,商户号,微信订单号,商户订单号,应结订单金额,退款金额,充值券退款金额,手续费,订单金额,申请退款金额',
  '`2026-12-01 01:00:00,`1900000001,`WX1,`T1,`1.05,`0,`0,`0.03,`1.20,`0',
  '`2026-12-01 02:00:00,`1900000001,`WX1,`T1,`0,`0.40,`0.20,`-0.01,`0,`0.50',
  '总交易单数,应结订单总金额,退款总金额,充值券退款总金额,手续费总金额,订单总金额,申请退款总金额',
  '`2,`1.05,`0.40,`0.20,`0.02,`1.20,`0.50',
].join('\r\n')
const funds = [
  '记账时间,微信支付业务单号,资金流水单号,业务名称,业务类型,收支类型,收支金额（元）,账户结余（元）,资金变更提交申请人,备注,业务凭证号',
  '`2026-12-01 01:00:00,`WX1,`A,`交易,`交易,`收入,`1.20,`1.20,`system,`,`T1',
  '`2026-12-01 02:00:00,`WX2,`B,`退款,`退款,`支出,`0.50,`0.70,`system,`,`REF1',
  '资金流水总笔数,收入笔数,收入金额,支出笔数,支出金额',
  '`2.0,`1.0,`1.20,`1.0,`0.50',
  '',
].join('\n')
const day = { bill_date: '20261201' }
const compressed = { ...day, tar_type: 'GZIP' as const }

test('资金账单核对文件或解压原文的完整摘要，响应头只返回通过核对的值', async () => {
  const raw = Buffer.from(funds)
  const gzip = gzipSync(raw)
  const digest = (data: Buffer) => 'SHA=' + createHash('sha1').update(data).digest('hex')
  const params = { ...day, account_type: 'Basic' as const }
  for (const [bytes, options] of [
    [raw, params],
    [gzip, { ...compressed, ...params }],
  ] as const) {
    const absent = await client(bytes).pay.downloadFundFlow(options).withResponse()
    assert.equal(absent.response.headers.get('digest'), null)
    for (const value of [digest(bytes), digest(raw).toUpperCase()]) {
      const pay = client(bytes, { Digest: value, 'Set-Cookie': 'private' })
      const { data, response } = await pay.pay.downloadFundFlow(options).withResponse()
      assert.deepEqual(data, bytes)
      assert.deepEqual([...response.headers], [['digest', value]])
    }
    for (const value of [
      '',
      'SHA=bad',
      'private',
      digest(raw.subarray(0, -1)),
      digest(raw) + ', ' + digest(raw),
    ]) {
      await assert.rejects(client(bytes, { Digest: value }).pay.downloadFundFlow(options), {
        name: 'ResponseValidationError',
        operation: 'v2.pay.downloadFundFlow',
      })
    }
  }
  const xml = Buffer.from(
    '<xml><return_code>FAIL</return_code><error_code>20001</error_code></xml>',
  )
  await assert.rejects(client(xml, { Digest: 'bad' }).pay.downloadFundFlow(params), V2APIError)
  const other = await client(Buffer.from(trade), { Digest: digest(raw) })
    .pay.downloadBill(day)
    .withResponse()
  assert.equal(other.response.headers.get('digest'), null)
})

test('大账单分批校验时让出事件循环，支持取消并继续校验尾部汇总', async () => {
  const [header, row, , summary] = funds.split('\n')
  const bytes = Buffer.from(
    [header, (row + '\n').repeat(2000) + summary, '2000,2000,2400,0,0'].join('\n'),
  )
  let yielded = false
  const tick = nextTurn().then(() => {
    yielded = true
  })
  await validateV2Bill('fundFlow', bytes)
  assert.equal(yielded, true)
  await tick
  const controller = new AbortController()
  setImmediate(() => controller.abort(new Error('private')))
  const options = { signal: controller.signal }
  await assert.rejects(validateV2Bill('fundFlow', bytes, options), {
    name: 'AbortError',
    operation: 'v2.bills.validate',
    message: '调用已取消',
  })
  await assert.rejects(validateV2Bill('fundFlow', gzipSync(bytes), options), AbortError)
  await assert.rejects(
    validateV2Bill('fundFlow', bytes, { signal: {} as AbortSignal }),
    RequestValidationError,
  )
  await assert.rejects(
    validateV2Bill('fundFlow', Buffer.from(bytes.toString().replace('2400,0,0', '2399,0,0'))),
    ResponseValidationError,
  )
})

test('下载检查当前账单种类和压缩格式，原始字节保持不变，兼容历史交易表头', async () => {
  const legacy = Buffer.from(
    '交易时间,公众账号ID,商户号,总金额,企业红包金额\n2026-12-01 00:00:01,wxExample,1900000001,1,0',
  )
  assert.deepEqual(await client(legacy).pay.downloadBill(day), legacy)
  const bytes = gzipSync(funds)
  assert.deepEqual(
    await client(bytes).pay.downloadFundFlow({ ...compressed, account_type: 'Basic' }),
    bytes,
  )
  await assert.rejects(client(bytes).pay.downloadBill(compressed), ResponseValidationError)
  await assert.rejects(client(gzipSync(trade)).pay.downloadBill(day), ResponseValidationError)
  await assert.rejects(
    client(Buffer.from(trade)).pay.downloadBill(compressed),
    ResponseValidationError,
  )
})

test('HTTP 200 拒绝含逗号的错误文本、伪造 GZIP、截断和校验和错误，仍能识别 XML 业务错误', async () => {
  const failure = 'upstream failure, try later'
  const fake = Buffer.alloc(18)
  fake.set([31, 139, 8])
  const bytes = gzipSync(trade)
  const badChecksum = Buffer.from(bytes)
  badChecksum.writeUInt32LE(0, bytes.length - 8)
  for (const data of [fake, bytes.subarray(0, -2), badChecksum, gzipSync(failure)])
    await assert.rejects(client(data).pay.downloadBill(compressed), ResponseValidationError)
  for (const text of [failure, '交易时间,\n', '交易时间,商户号\n'])
    await assert.rejects(client(Buffer.from(text)).pay.downloadBill(day), ResponseValidationError)
  const xml = Buffer.from(
    '<xml><return_code>FAIL</return_code><error_code>20001</error_code></xml>',
  )
  await assert.rejects(client(xml).pay.downloadBill(compressed), V2APIError)
})

test('可选账单校验核对明细、统计行和每项汇总，支持 BOM、CRLF、负手续费和整数小数写法', async () => {
  await validateV2Bill('trade', Buffer.from(trade))
  await validateV2Bill('fundFlow', gzipSync(funds))
  const successful = [
    '交易时间,商户号,微信订单号,商户订单号,应结订单金额,手续费,订单金额',
    '2026-12-01 01:00:00,1900000001,WX1,T1,1.05,0.01,1.20',
    '总交易单数,应结订单总金额,退款总金额,充值券退款总金额,手续费总金额,订单总金额,申请退款总金额',
    '1,1.05,0,0,0.01,1.20,0',
  ].join('\n')
  await validateV2Bill('trade', gzipSync(successful))
  for (const invalid of [
    trade.replace('微信订单号', '商户号'),
    trade.replace('申请退款金额', '金额'),
    trade.replace('2026-12-01', '2026-13-01'),
    trade.replace('T1,', 'T1,x,'),
    trade.split('总交易单数')[0]!,
    trade.replace('订单总金额,申请退款总金额', '订单总金额,总计'),
    trade.replace('`2,', '`1,'),
    trade.replace('`0.02', '`0.01'),
    trade.replace('`1.05', '`1.051'),
    trade.replace('`0.40', '`-0.40'),
    trade.slice(0, trade.lastIndexOf(',')),
    trade + '\nother',
  ])
    await assert.rejects(validateV2Bill('trade', Buffer.from(invalid)), ResponseValidationError)
  for (const invalid of [
    funds.replace('资金流水单号', '流水'),
    funds.replace('收入,', '交易,'),
    funds.replace('2.0,', '2.1,'),
    funds.replace('1.0,', '0.0,'),
    funds.replace('0.50,', '0.51,'),
    funds.replace('1.20,', '1.21,'),
    trade,
  ])
    await assert.rejects(validateV2Bill('fundFlow', gzipSync(invalid)), ResponseValidationError)
})

test('校验原文和解压结果使用同一字节上限，拒绝无效上限', async () => {
  const size = Buffer.byteLength(funds)
  for (const bytes of [Buffer.from(funds), gzipSync(funds)]) {
    await validateV2Bill('fundFlow', bytes, { maxOutputBytes: size })
    await assert.rejects(
      validateV2Bill('fundFlow', bytes, { maxOutputBytes: size - 1 }),
      ResponseValidationError,
    )
  }
  const options = { maxOutputBytes: size, unknown: true }
  await assert.rejects(validateV2Bill('trade', Buffer.from(trade), options), RequestValidationError)
  await assert.rejects(
    validateV2Bill('trade', Buffer.from(trade), {
      get maxOutputBytes(): number {
        throw new Error()
      },
    }),
    RequestValidationError,
  )
  for (const maxOutputBytes of [0, -1, 1.1, NaN, Infinity])
    await assert.rejects(
      validateV2Bill('trade', Buffer.from(trade), { maxOutputBytes }),
      RequestValidationError,
    )
})
