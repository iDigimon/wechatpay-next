import { test } from 'node:test'
import assert from 'node:assert/strict'
import { privateDecrypt, createHash } from 'node:crypto'
import {
  ConfigurationError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  V2APIError,
  type RequestDetails,
  type V2Operation,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { v } from '../helpers.js'
import { parseXml } from '../../src/v2/xml.js'
import { v2Routes } from '../../src/generated/v2.js'
import {
  bankSamples,
  miniSamples,
  clientFor,
  config,
  digest,
  examples,
  sharingSamples,
  v2Contracts,
  xml,
} from '../v2-helpers.js'

function lookup(pay: PayV2Client, name: V2Operation) {
  return name.split('.').reduce((node, k) => Reflect.get(node, k), pay as object) as (
    p: object,
  ) => import('../../src/index.js').APIPromise<unknown>
}
// 银行卡付款必须使用同一客户端从证书通道取回的原始公钥响应。
const keyRow = bankSamples.find((s) => s.name === 'risk.getPublicKey')!
function keyReply(req: V2TransportRequest) {
  assert.equal(req.origin, 'https://fraud.mch.weixin.qq.com')
  assert.equal(req.target, '/risk/getpublickey')
  return new Response(xml(keyRow.success))
}
async function withKey(pay: PayV2Client, name: V2Operation, params: object) {
  return name === 'mmpaysptrans.payBank'
    ? { ...params, public_key: await pay.risk.getPublicKey() }
    : params
}
for (const { name, algorithm: policy, profile, method: verb, origin } of v2Contracts) {
  test('V2 ' + name + ' 路由、证书隔离、签名和响应', async () => {
    const [path, cert, params, success, format = 'signed'] = examples[name]
    const requests: { r: V2TransportRequest; certified: boolean }[] = []
    const operations: string[] = []
    const algorithm =
      name === 'papay.h5EntrustWeb' ? 'HMAC-SHA256' : policy === 'select' ? 'MD5' : policy
    const expected = Buffer.isBuffer(success) ? success : { ...success, future: 'A&B' }
    const transport = (certified: boolean) => ({
      async send(r: V2TransportRequest) {
        if (name === 'mmpaysptrans.payBank' && r.target === '/risk/getpublickey') {
          assert(certified)
          return keyReply(r)
        }
        requests.push({ r, certified })
        return new Response(
          Buffer.isBuffer(expected)
            ? new Uint8Array(expected)
            : xml(expected, format === 'signed' ? algorithm : undefined),
        )
      },
    })
    const pay = new PayV2Client({
      ...config,
      workSecret: 'test-work',
      transport: transport(false),
      certificateTransport: transport(true),
      onRequest({ operation }) {
        operations.push(operation)
      },
    })
    const method = lookup(pay, name)
    const call = method(await withKey(pay, name, params))
    assert.deepEqual(
      await call,
      format === 'signed' && !Buffer.isBuffer(expected)
        ? { ...expected, sign: digest(expected, algorithm) }
        : expected,
    )
    assert.equal((await call.withResponse()).data, await call)
    assert.equal(requests.length, 1)
    assert.equal(operations.at(-1), 'v2.' + name)
    const { r, certified } = requests[0]!
    assert.equal(
      r.origin,
      origin ??
        (name.startsWith('face.')
          ? 'https://payapp.weixin.qq.com'
          : 'https://api.mch.weixin.qq.com'),
    )
    assert.equal(r.target.split('?')[0], path)
    assert.equal(r.method, verb ?? 'POST')
    assert.equal(certified, cert)
    const fields =
      verb === 'GET'
        ? Object.fromEntries(new URL(r.origin + r.target).searchParams)
        : parseXml(r.body).fields
    if (name === 'tools.shortUrl') {
      const { long_url } = params as { long_url: string }
      assert.equal(fields.long_url, encodeURIComponent(long_url))
      assert.notEqual(fields.sign, digest(fields, algorithm))
      fields.long_url = long_url
    }
    assert.equal(fields.sign, digest(fields, algorithm))
    assert.equal(fields.mch_id, config.mchId)
    if (profile === 'merchantOnly') {
      assert.equal(fields.appid, undefined)
      assert.equal(fields.wxappid, undefined)
    } else
      assert.equal(
        fields[profile === 'redPacket' || profile === 'workRedPacket' ? 'wxappid' : 'appid'],
        config.appId,
      )
    if (profile === 'papayContract' || profile === 'papayEntrust')
      assert.equal(fields.version, '1.0')
    if (profile === 'papayEntrust') assert.match(fields.timestamp!, /^\d{10}$/)
    if (profile === 'customs' || profile === 'papayEntrust' || profile === 'papayContract')
      assert.equal(fields.nonce_str, undefined)
    else if (name === 'risk.getPublicKey' || name === 'mmpaysptrans.queryBank')
      assert.match(fields.nonce_str!, /^[a-f0-9]{31}$/)
    else assert.match(fields.nonce_str!, /^[a-f0-9]{32}$/)
    if (name === 'risk.getPublicKey') assert.equal(fields.sign_type, 'MD5')
    if (name === 'mmpaymkttransfers.sendMiniProgramHb') {
      const { sign, nonce_str, ...wire } = fields
      assert(sign && nonce_str)
      assert.deepEqual(wire, miniSamples.find((s) => s.name === name)!.wire)
    }
    for (const [k, value] of Object.entries(params)) {
      if (name === 'mmpaysptrans.payBank' && (k === 'bank_no' || k === 'true_name')) {
        assert.equal(fields[k], undefined)
        const clear = privateDecrypt(
          { key: v.platformPrivateKey, oaepHash: 'sha1' },
          Buffer.from(fields['enc_' + k]!, 'base64'),
        )
        assert.equal(clear.toString(), value)
      } else
        assert.equal(fields[k], typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
    if (policy === 'HMAC-SHA256') assert.equal(fields.sign_type, 'HMAC-SHA256')
    if (name === 'face.getWxPayFaceAuthInfo') assert.equal(fields.version, '1')
    if (
      name === 'mmpaymkttransfers.promotion.payWwSpTrans2Pocket' ||
      name === 'mmpaymkttransfers.sendWorkWxRedPack'
    ) {
      const message =
        name === 'mmpaymkttransfers.promotion.payWwSpTrans2Pocket'
          ? 'amount=100&appid=wxExample&desc=付款&mch_id=1900000001&nonce_str=' +
            fields.nonce_str +
            '&openid=payer&partner_trade_no=WORK01&ww_msg_type=NORMAL_MSG'
          : 'act_name=活动&mch_billno=B123&mch_id=1900000001&nonce_str=' +
            fields.nonce_str +
            '&re_openid=payer&total_amount=200&wxappid=wxExample'
      assert.equal(
        fields.workwx_sign,
        createHash('md5')
          .update(message + '&secret=test-work')
          .digest('hex')
          .toUpperCase(),
      )
    }
    assert(!r.body.toString().includes(config.apiV2Key))
  })
}
test('V2 每个方法均有独立端点样例', () =>
  assert.deepEqual(Object.keys(v2Routes).sort(), Object.keys(examples).sort()))

test('V2 公开方法逐段对应请求路径，不保留旧入口', () => {
  const client = new PayV2Client(config)
  for (const { name, path } of v2Contracts) {
    assert.equal('/' + name.toLowerCase().replaceAll('.', '/'), path.replace(/[-_]/g, ''), name)
    assert.equal(typeof lookup(client, name), 'function', name)
  }
  for (const old of [
    'v2',
    'transactions',
    'refunds',
    'bills',
    'reports',
    'redPackets',
    'work',
    'customs',
    'profitSharing',
    'bankTransfers',
  ]) {
    assert(!(old in client), old)
  }
  for (const old of ['preEntrust', 'h5', 'contractOrder', 'apply', 'terminate', 'get']) {
    assert(!(old in client.papay), old)
  }
  assert(!('getAuthInfo' in client.face))
})

const sharingAndShortUrl = v2Contracts.filter(
  ({ path }) => path.includes('profitsharing') || path === '/tools/shorturl',
)

test('V2 分账和短链每条路由各有一组独立请求及成功回包', () => {
  assert.deepEqual(
    sharingSamples.map(({ name }) => name).sort(),
    sharingAndShortUrl.map(({ name }) => name).sort(),
  )
})

for (const { name, required, singleCode, algorithm: policy } of v2Contracts) {
  const [, , params, success, format = 'signed'] = examples[name]
  if (Buffer.isBuffer(success)) continue
  const algorithm = policy === 'select' ? 'MD5' : policy
  test('V2 ' + name + ' 删除任一必填响应字段均拒绝交付', async () => {
    const fields = [...required, 'return_code']
    if (name !== 'face.getWxPayFaceAuthInfo' && !singleCode) fields.push('result_code')
    for (const field of fields) {
      assert(Object.hasOwn(success, field), field)
      const missing = { ...success }
      delete missing[field]
      const transport = {
        async send(req: V2TransportRequest) {
          if (name === 'mmpaysptrans.payBank' && req.target === '/risk/getpublickey')
            return keyReply(req)
          return new Response(xml(missing, format === 'signed' ? algorithm : undefined))
        },
      }
      const pay = new PayV2Client({
        ...config,
        workSecret: 'test-work',
        transport,
        certificateTransport: transport,
      })
      await assert.rejects(
        lookup(pay, name)(await withKey(pay, name, params)),
        ResponseValidationError,
        field,
      )
    }
  })
}

for (const { name, cert, profile, singleCode, algorithm: policy } of sharingAndShortUrl) {
  const [, , params, success] = examples[name]
  assert(!Buffer.isBuffer(success))
  const algorithm = policy === 'select' ? 'MD5' : policy
  const invoke = (body: string) => lookup(clientFor(body), name)(params)
  test('V2 ' + name + ' 拒绝缺签、算法不符和签名正确但身份不符的回包', async () => {
    const other = algorithm === 'MD5' ? 'HMAC-SHA256' : 'MD5'
    for (const body of [
      xml(success),
      xml(success, other),
      xml({ ...success, sign_type: other }, algorithm),
    ])
      await assert.rejects(invoke(body), SignatureError)
    for (const field of ['mch_id', 'nonce_str', ...(profile === 'merchantOnly' ? [] : ['appid'])]) {
      const missing = { ...success }
      delete missing[field]
      await assert.rejects(invoke(xml(missing, algorithm)), ResponseValidationError)
    }
    for (const patch of [
      { mch_id: '1900000200' },
      { appid: 'wxOther' },
      { sub_mch_id: '1900000201' },
    ]) {
      await assert.rejects(
        invoke(xml({ ...success, ...patch }, algorithm)),
        ResponseValidationError,
      )
    }
  })
  test('V2 ' + name + ' 平台失败按协议识别状态层级并隐藏错误描述', async () => {
    const secret = 'private-error-text'
    const failure = singleCode
      ? { return_code: 'FAIL', error_code: 'SYSTEMERROR', error_msg: secret }
      : {
          return_code: 'SUCCESS',
          result_code: 'FAIL',
          mch_id: config.mchId,
          ...(profile === 'merchantOnly' ? {} : { appid: config.appId }),
          nonce_str: 'server',
          err_code: 'SYSTEMERROR',
          err_code_des: secret,
        }
    for (const signWith of singleCode ? [algorithm, undefined] : [algorithm]) {
      await assert.rejects(invoke(xml(failure, signWith)), (error) => {
        assert(error instanceof V2APIError)
        assert.equal(error.operation, 'v2.' + name)
        assert.equal(error.stage, singleCode ? 'return_code' : 'result_code')
        assert.equal(error.signed, Boolean(signWith))
        assert.equal(error.code, 'SYSTEMERROR')
        assert(!JSON.stringify(error).includes(secret))
        return true
      })
    }
    if (!singleCode) await assert.rejects(invoke(xml(failure)), SignatureError)
    await assert.rejects(invoke(xml({ ...failure, sign: 'bad' })), SignatureError)
  })
  test('V2 ' + name + ' 不接受覆盖身份或签名，缺证书不降级发送', async () => {
    let sent = 0
    const transport = {
      async send() {
        sent++
        return new Response()
      },
    }
    const invoke = lookup(
      new PayV2Client({ ...config, transport, certificateTransport: transport }),
      name,
    )
    for (const patch of [
      { appid: 'wxOther' },
      { mch_id: '1900000200' },
      { sub_mch_id: '1900000201' },
      { sign_type: 'MD5' },
      { sign: 'bad' },
    ]) {
      await assert.rejects(invoke({ ...params, ...patch }), RequestValidationError)
    }
    if (cert)
      await assert.rejects(
        lookup(new PayV2Client({ ...config, transport }), name)(params),
        ConfigurationError,
      )
    assert.equal(sent, 0)
  })
}

test('V2 分账所有写操作超时均只发一次，观测事件不含请求或凭据', async () => {
  const events: RequestDetails[] = []
  const paths: string[] = []
  const transport = {
    send(request: V2TransportRequest) {
      paths.push(request.target)
      return new Promise<Response>((_, reject) => {
        request.signal.addEventListener('abort', () => reject(request.signal.reason), {
          once: true,
        })
      })
    },
  }
  const pay = new PayV2Client({
    ...config,
    timeout: 200,
    transport,
    certificateTransport: transport,
    onRequest(event) {
      events.push(event)
    },
  })
  const writes = sharingAndShortUrl.filter(({ path, cert }) => cert || path.endsWith('receiver'))
  assert.equal(writes.length, 6)
  await Promise.all(
    writes.map(({ name }) => assert.rejects(lookup(pay, name)(examples[name][2]), TimeoutError)),
  )
  assert.deepEqual(paths.sort(), writes.map(({ path }) => path).sort())
  assert.deepEqual(
    events.map(({ operation }) => operation).sort(),
    writes.map(({ name }) => 'v2.' + name).sort(),
  )
  for (const { operation: _operation, durationMs, ...rest } of events) {
    assert(durationMs >= 0)
    assert.deepEqual(rest, { protocol: 'v2', attempt: 1 })
  }
})
