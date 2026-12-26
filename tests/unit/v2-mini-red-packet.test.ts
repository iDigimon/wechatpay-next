import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sendMiniRedPacket, queryMiniRedPacket } from '../../examples/v2-mini-red-packet.js'
import { systemSources } from '../../src/auth/shared.js'
import {
  ConfigurationError,
  ConnectionError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  V2APIError,
  type RequestDetails,
  type V2Params,
  type V2RedPacketLaunch,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, clientFor, digest, xml } from '../v2-helpers.js'
import { lines } from '../helpers.js'

type Packet = V2Params<'mmpaymkttransfers.sendMiniProgramHb'>
type Sample<Params> = {
  params: Params
  success: Fields
  wire: Fields
  failure: Fields
  invalid: object
}
const [send, query] = lines('v2-mini-red-packet') as [
  Sample<Packet>,
  Sample<V2Params<'mmpaymkttransfers.getHbInfo'>>,
]
const [launch] = lines('v2-mini-red-packet-launches') as [
  { timestamp: number; nonce: string; result: V2RedPacketLaunch },
]
const payload = send.success.package!
const sent = xml(send.success)
const invalid = RequestValidationError
const conflict = /原单不一致/
const sendPath = '/mmpaymkttransfers/sendminiprogramhb'
const queryPath = '/mmpaymkttransfers/gethbinfo'

function setup(answer: (request: V2TransportRequest) => string | Promise<string>) {
  const requests: V2TransportRequest[] = []
  const logs: RequestDetails[] = []
  const pay = new PayV2Client({
    ...config,
    signType: 'HMAC-SHA256',
    onRequest(details) {
      logs.push(details)
    },
    transport: {
      async send() {
        assert.fail('红包请求必须有商户证书')
      },
    },
    certificateTransport: {
      async send(request) {
        requests.push(request)
        return new Response(await answer(request))
      },
    },
  })
  return { pay, requests, logs }
}

test('小程序红包发放和普通红包共用查询使用证书和 MD5，身份和固定字段不可由通用支付配置覆盖', async () => {
  const { pay, requests, logs } = setup((req) =>
    req.target === sendPath ? sent : xml(query.success, 'MD5'),
  )
  const { sendMiniProgramHb, getHbInfo } = pay.mmpaymkttransfers
  const pending = sendMiniProgramHb(send.params)
  assert.deepEqual(await pending, send.success)
  assert.equal((await pending.withResponse()).data, await pending)
  assert.deepEqual(await getHbInfo(query.params), {
    ...query.success,
    sign: digest(query.success, 'MD5'),
  })
  assert.equal(requests.length, 2)
  for (const [i, row] of [send, query].entries()) {
    const { target, origin, method, body } = requests[i]!
    assert.equal(target, i === 0 ? sendPath : queryPath)
    assert.equal(method, 'POST')
    assert.equal(origin, 'https://api.mch.weixin.qq.com')
    const { sign, nonce_str, ...wire } = parseXml(body).fields
    assert.deepEqual(wire, row.wire)
    assert.match(nonce_str!, /^[a-f0-9]{32}$/)
    assert.equal(sign, digest({ ...row.wire, nonce_str: nonce_str! }, 'MD5'))
  }
  assert.equal(logs.length, 2)
  assert.doesNotMatch(JSON.stringify(logs), /祝福|mini-user|sendid|package|1900000001/)
  const plain = new PayV2Client(config)
  await assert.rejects(plain.mmpaymkttransfers.sendMiniProgramHb(send.params), ConfigurationError)
  await assert.rejects(plain.mmpaymkttransfers.getHbInfo(query.params), ConfigurationError)
})

test('领取使用独立向量核对大小写、签名字段、URL 编码和小写 MD5，拒绝伪造或跨客户端重用', async (t) => {
  t.mock.method(systemSources, 'now', () => launch.timestamp)
  t.mock.method(systemSources, 'nonce', () => launch.nonce)
  const { pay, requests } = setup(() => sent)
  const result = await pay.mmpaymkttransfers.sendMiniProgramHb(send.params)
  const { redPacket } = pay.frontend
  assert.deepEqual(await redPacket(result), launch.result)
  assert.equal(decodeURIComponent(launch.result.package), payload)
  assert(launch.result.package.length > 256)
  await assert.rejects(redPacket({ ...result }), invalid)
  await assert.rejects(clientFor(sent).frontend.redPacket(result), invalid)
  result.package = payload + '&sign=next'
  await assert.rejects(redPacket(result), invalid)
  result.package = payload
  result.re_openid = 'other'
  await assert.rejects(redPacket(result), invalid)
  Object.defineProperty(result, 're_openid', { get: () => assert.fail('不读取访问器') })
  await assert.rejects(redPacket(result), invalid)
  assert.equal(requests.length, 1)
})

test('领取保留原始 package 的扩展字段和顺序，编码一次，收到红包后超过 24 小时禁止调起', async (t) => {
  let time = launch.timestamp
  t.mock.method(systemSources, 'now', () => time)
  const original = 'extra=a+b%2Bc/==&' + payload
  const pay = clientFor(xml({ ...send.success, package: original }, 'MD5'))
  const result = await pay.mmpaymkttransfers.sendMiniProgramHb(send.params)
  time += 86_399
  const actual = await pay.frontend.redPacket(result)
  assert.equal(actual.package, encodeURIComponent(original))
  assert.equal(
    actual.paySign,
    digest(
      {
        appId: config.appId,
        timeStamp: String(time),
        nonceStr: actual.nonceStr,
        package: actual.package,
      },
      'MD5',
    ).toLowerCase(),
  )
  time++
  await assert.rejects(pay.frontend.redPacket(result), invalid)
  time = launch.timestamp - 1
  await assert.rejects(pay.frontend.redPacket(result), invalid)
})

test('商户号、真实日期、订单流水、场景、发放人数、通知方式和小程序字段校验先于发送', async () => {
  const { pay, requests } = setup(() => assert.fail('不可发送无效参数'))
  for (const patch of [
    send.invalid,
    { total_amount: 20001 },
    { total_amount: 0 },
    { total_amount: 0.1 },
    { total_amount: 2147483648 },
    { mch_billno: '1900000001202613320000000001' },
    { mch_billno: '1999999999202612260000000001' },
    { mch_billno: '190000000120261226000000000a' },
    { mch_billno: '190000000120261226000000001' },
    { scene_id: 'PRODUCT_9' },
    { sub_mch_id: '1900000002' },
    { wxappid: config.appId },
    { sign_type: 'MD5' },
    { client_ip: '127.0.0.1' },
    { total_num: 2 },
    { notify_way: 'MINI_PROGRAM_JSAPI' },
    { send_name: 'a'.repeat(33) },
    { remark: 'r'.repeat(257) },
    { re_openid: 'x'.repeat(33) },
    { wishing: '祝福😀' },
    { act_name: '' },
  ])
    await assert.rejects(
      pay.mmpaymkttransfers.sendMiniProgramHb({ ...send.params, ...patch } as Packet),
      invalid,
    )
  await assert.rejects(
    pay.mmpaymkttransfers.getHbInfo({ ...query.params, ...query.invalid }),
    invalid,
  )
  assert.equal(requests.length, 0)
})

test('默认 1 至 200 元含边界，超出时须指定 PRODUCT_1 至 PRODUCT_8', async () => {
  const { pay, requests } = setup((req) => {
    const fields = parseXml(req.body).fields
    return xml({ ...send.success, total_amount: fields.total_amount! })
  })
  for (const total_amount of [100, 20000])
    await pay.mmpaymkttransfers.sendMiniProgramHb({ ...send.params, total_amount })
  for (let i = 1; i <= 8; i++) {
    const scene_id = ('PRODUCT_' + i) as NonNullable<Packet['scene_id']>
    await pay.mmpaymkttransfers.sendMiniProgramHb({
      ...send.params,
      total_amount: i % 2 ? 99 : 20001,
      scene_id,
    })
    assert.equal(parseXml(requests.at(-1)!.body).fields.scene_id, scene_id)
  }
  assert.equal(requests.length, 10)
})

test('小程序发放回包校验金额、领取人、小程序、微信单号及原始 package 内的身份', async () => {
  for (const patch of [
    { wxappid: 'wxOther' },
    { mch_id: '999' },
    { mch_billno: 'other' },
    { total_amount: '300' },
    { re_openid: 'other' },
    { send_listid: 'a'.repeat(33) },
    { package: '' },
    { package: 'bad package' },
    { package: encodeURIComponent(payload) },
    { package: payload.replace(config.mchId, '123') },
    { package: payload.replace(config.appId, 'wxOther') },
    { package: payload + '&appid=' + config.appId },
    { package: payload.replace('&sign=', '&not_sign=') },
  ])
    await assert.rejects(
      clientFor(xml({ ...send.success, ...patch })).mmpaymkttransfers.sendMiniProgramHb(
        send.params,
      ),
      ResponseValidationError,
    )
  await assert.rejects(
    clientFor(xml({ ...send.success, sign: 'invalid' })).mmpaymkttransfers.sendMiniProgramHb(
      send.params,
    ),
    SignatureError,
  )
  for (const row of [send, query]) {
    const pay = clientFor(xml(row.failure))
    const call =
      row === send
        ? pay.mmpaymkttransfers.sendMiniProgramHb(send.params)
        : pay.mmpaymkttransfers.getHbInfo(query.params)
    await assert.rejects(
      call,
      (error) =>
        error instanceof V2APIError &&
        error.code === row.failure.err_code &&
        !error.signed &&
        !JSON.stringify(error).includes('private'),
    )
  }
})

test('示例成功时只生成领取参数，超时、业务不明或查无记录时保留原单，不换单、不重放', async () => {
  const ok = setup(() => sent)
  const result = await sendMiniRedPacket(ok.pay, send.params)
  assert.equal(result.source, 'sent')
  assert.equal(result.send_listid, send.success.send_listid)
  assert.equal(result.launch.package, encodeURIComponent(payload))
  assert.equal(ok.requests.length, 1)
  const closed = setup(() => {
    throw new Error('socket closed')
  })
  await assert.rejects(closed.pay.mmpaymkttransfers.sendMiniProgramHb(send.params), ConnectionError)
  assert.equal(closed.requests.length, 1)
  for (const disconnect of [true, false]) {
    const { pay, requests } = setup((req) => {
      if (req.target === queryPath) return xml(query.success)
      if (disconnect) throw new Error('socket closed')
      return xml(send.failure)
    })
    assert.deepEqual(await sendMiniRedPacket(pay, send.params), {
      source: 'query',
      detail_id: send.success.send_listid,
      status: 'RECEIVED',
    })
    assert.deepEqual(
      requests.map((req) => req.target),
      [sendPath, queryPath],
    )
    assert(requests.every((req) => parseXml(req.body).fields.mch_billno === send.params.mch_billno))
  }
  const pending = setup(() => xml({ ...send.failure, err_code: 'PROCESSING' }))
  assert.deepEqual(await sendMiniRedPacket(pending.pay, send.params), {
    source: 'pending',
    queryAfterMinutes: 20,
  })
  assert.equal(pending.requests.length, 1)
  const missing = setup((req) => xml(req.target === queryPath ? query.failure : send.failure))
  assert.deepEqual(await sendMiniRedPacket(missing.pay, send.params), {
    source: 'pending',
    queryAfterMinutes: 5,
  })
  assert.deepEqual(
    missing.requests.map((req) => req.target),
    [sendPath, queryPath],
  )
  const bad = setup(() => '<xml/>')
  await assert.rejects(sendMiniRedPacket(bad.pay, send.params), ResponseValidationError)
  assert.equal(bad.requests.length, 1)
})

test('发放超时只查询原单，前端未收到领取凭据时禁止直接换单重发', async () => {
  const paths: string[] = []
  const pay = new PayV2Client({
    ...config,
    timeout: 300,
    certificateTransport: {
      async send(req) {
        paths.push(req.target)
        if (req.target === sendPath) return new Promise<Response>(() => {})
        return new Response(xml({ ...query.success, status: 'SENDING' }))
      },
    },
  })
  assert.deepEqual(await sendMiniRedPacket(pay, send.params), {
    source: 'query',
    detail_id: send.success.send_listid,
    status: 'SENDING',
  })
  assert.deepEqual(paths, [sendPath, queryPath])
})

test('共用红包查询保留 hblist 和完整状态，示例核对原单、总额、人数、退款额及实际领取人', async () => {
  const saved = { ...send.params, send_listid: send.success.send_listid! }
  const item =
    '<hbinfo><openid>mini-user</openid><amount>250</amount><rcv_time>2026-12-26 09:01:00</rcv_time></hbinfo>'
  function lookup(patch: Fields, items = '') {
    const extra = items ? '<hblist>' + items + '</hblist>' : ''
    return clientFor(xml({ ...query.success, ...patch }, undefined, extra))
  }
  const result = await lookup({}, item).mmpaymkttransfers.getHbInfo(query.params)
  assert.equal(result.hblist?.[0]?.openid, send.params.re_openid)
  assert.equal((await queryMiniRedPacket(lookup({}, item), saved)).source, 'query')
  for (const status of ['SENDING', 'SENT', 'FAILED', 'RECEIVED', 'RFUND_ING', 'REFUND']) {
    const refund_amount = status === 'RFUND_ING' || status === 'REFUND' ? '250' : '0'
    const value = await queryMiniRedPacket(lookup({ status, refund_amount }), saved)
    assert.equal(value.source, 'query')
    assert.equal(value.status, status)
  }
  for (const change of [
    { total_amount: '999' },
    { total_num: '2' },
    { hb_type: 'GROUP' },
    { send_type: 'UPLOAD' },
    { send_time: '' },
    { refund_amount: '250', status: 'RECEIVED' },
    { detail_id: 'other' },
    { refund_amount: '500', status: 'REFUND' },
  ])
    await assert.rejects(queryMiniRedPacket(lookup(change as Fields), saved), conflict)
  for (const invalid of [
    item + item,
    item.replace('mini-user', 'other'),
    item.replace('250', '300'),
    item.replace('2026-12-26 09:01:00', ''),
  ])
    await assert.rejects(queryMiniRedPacket(lookup({}, invalid), saved), conflict)
  await assert.rejects(queryMiniRedPacket(lookup({ status: 'REFUND_ING' }), saved), /未知红包状态/)
  await assert.rejects(
    queryMiniRedPacket(lookup({ mch_billno: 'wrong' }), saved),
    ResponseValidationError,
  )
})
