import assert from 'node:assert/strict'
import { test } from 'node:test'
import { constants, privateDecrypt, publicEncrypt } from 'node:crypto'
import {
  APIError,
  ConfigurationError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type RequestDetails,
  type TransferCreateParams,
  type TransferLaunchParams,
  type TransportRequest,
} from '../../src/index.js'
import {
  submitOrCheckTransfer,
  cancelOrCheckTransfer,
  type SavedTransfer,
} from '../../examples/transfers.js'
import { config, lines, reply, routes, run, v, verifyRequest } from '../helpers.js'

const sample = (action: string) =>
  routes.find((r) => r.id === 'v3.transfers.' + action && r.variant === 'default')!
const payload = sample('create').params as TransferCreateParams
const accepted = sample('create').success!
const pending = sample('getByOutBillNo').success!
const canceling = sample('cancel').success!
const { out_bill_no } = payload
const transfer_bill_no = String(pending.transfer_bill_no)
const { appId: _app, ...noApp } = config
const oaep = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' }

test('转账只限普通商户，发起前核对身份、双单号、金额、回调、报备和收款样式', async () => {
  let calls = 0
  const transport = {
    async send() {
      calls++
      return reply(accepted)
    },
  }
  const pay = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, transport })
  assert(!('fundApp' in partner))
  assert(!('transfer' in partner.frontend))
  await assert.rejects(
    new WeChatPay({ ...noApp, transport }).fundApp.mchTransfer.transferBills.create(payload),
    ConfigurationError,
  )
  for (const patch of [
    { appid: v.appId },
    { mch_id: v.mchId },
    { sub_mchid: '123' },
    { openid: '' },
    { transfer_scene_id: '' },
    { out_bill_no: 'abc-1' },
    { out_bill_no: 'o'.repeat(33) },
    { out_bill_no: '订单' },
    { out_bill_no: '../x' },
    { transfer_amount: 0 },
    { transfer_amount: 0.1 },
    { transfer_amount: NaN },
    { transfer_amount: Number.MAX_SAFE_INTEGER + 1 },
    { transfer_amount: 200000 },
    { transfer_amount: 200001, user_name: ' ' },
    { user_name: '名'.repeat(72) },
    { notify_url: 'http://example.test' },
    { notify_url: 'https://example.test/a?q=1' },
    { transfer_remark: '字'.repeat(33) },
    { transfer_remark: '😃' },
    { user_recv_perception: '未支持' },
    { transfer_scene_report_infos: [] },
    { transfer_scene_report_infos: undefined },
    { transfer_scene_report_infos: payload.transfer_scene_report_infos.slice(0, 1) },
    { transfer_scene_report_infos: Array(2).fill(payload.transfer_scene_report_infos[0]) },
    {
      transfer_scene_id: '1006',
      transfer_scene_report_infos: [{ info_type: 'x'.repeat(16), info_content: '1' }],
    },
    {
      transfer_scene_id: '1006',
      transfer_scene_report_infos: [{ info_type: 'x', info_content: '1'.repeat(33) }],
    },
    { user_recv_style: { type: 'RED_PACKET' }, transfer_amount: 20001 },
    { user_recv_style: { type: 'UNKNOWN' } },
  ])
    await assert.rejects(
      pay.fundApp.mchTransfer.transferBills.create({ ...payload, ...patch } as never),
      RequestValidationError,
    )
  for (const input of [
    {},
    { out_bill_no, transfer_bill_no },
    { out_bill_no: 'bad!' },
    { transfer_bill_no: '' },
    { transfer_bill_no: '..' },
    { transfer_bill_no: 'bad/no' },
    { transfer_bill_no: 'bad\\no' },
    { transfer_bill_no: 'w'.repeat(65) },
    { out_bill_no, appid: v.appId },
  ]) {
    await assert.rejects(run(pay, 'v3.transfers.getByOutBillNo', input), RequestValidationError)
    await assert.rejects(run(pay, 'v3.transfers.cancel', input), RequestValidationError)
  }
  await assert.rejects(
    pay.fundApp.mchTransfer.transferBills.cancel({ transfer_bill_no } as never),
    RequestValidationError,
  )
  assert.equal(calls, 0)
})

test('转账实名阈值按分计算，姓名独立加密后签名，原参数及请求日志不泄露', async () => {
  const sent: TransportRequest[] = [],
    logs: RequestDetails[] = []
  const pay = new WeChatPay({
    ...config,
    onRequest(e) {
      logs.push(e)
    },
    transport: {
      async send(r) {
        sent.push(r)
        return reply(accepted)
      },
    },
  })
  const user_name = '测试姓名'
  const input = { ...payload, user_name, transfer_amount: 200000 }
  const { create } = pay.fundApp.mchTransfer.transferBills
  await create(input)
  await create({
    ...payload,
    transfer_amount: 199999,
    user_recv_perception: '',
    user_recv_style: { type: 'CONFIRM_PAGE' },
  })
  await create({ ...payload, transfer_amount: 20000, user_recv_style: { type: 'RED_PACKET' } })
  assert.equal(input.user_name, user_name)
  const request = sent[0]!
  verifyRequest(request)
  const body = JSON.parse(request.body!.toString())
  assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
  assert(!request.body!.toString().includes(user_name))
  assert.equal(
    privateDecrypt(
      { key: v.platformPrivateKey, ...oaep },
      Buffer.from(body.user_name, 'base64'),
    ).toString(),
    user_name,
  )
  assert(!Object.hasOwn(JSON.parse(sent[1]!.body!.toString()), 'user_name'))
  assert.equal(logs.length, 3)
  for (const secret of [
    user_name,
    body.user_name,
    out_bill_no,
    payload.openid,
    payload.transfer_remark,
    accepted.package_info,
  ])
    assert(!JSON.stringify(logs).includes(String(secret)))
})

test('按两种单号查转账均校验商户号、应用、原标识和签名后的姓名解密', async () => {
  const user_name = publicEncrypt(
    { key: v.merchantPublicKey, ...oaep },
    Buffer.from('收款人'),
  ).toString('base64')
  let response = { ...pending, user_name }
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(response)
      },
    },
  })
  for (const key of [{ out_bill_no }, { transfer_bill_no }]) {
    response = { ...pending, user_name }
    assert.equal((await client.fundApp.mchTransfer.transferBills.get(key)).user_name, '收款人')
    for (const patch of [
      { mch_id: '123' },
      { appid: 'wxOther' },
      { sub_mchid: '123' },
      key.out_bill_no ? { out_bill_no: 'other' } : { transfer_bill_no: 'other' },
      { transfer_amount: -1 },
      { transfer_amount: 2.1 },
      { create_time: '2026' },
      { update_time: 'wrong' },
      { user_name: '明文' },
      {
        user_name: publicEncrypt(
          { key: v.merchantPublicKey, ...oaep },
          Buffer.from([0xff]),
        ).toString('base64'),
      },
    ]) {
      response = { ...pending, user_name, ...patch }
      await assert.rejects(
        client.fundApp.mchTransfer.transferBills.get(key),
        ResponseValidationError,
      )
    }
  }
  const byWechat = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        assert.match(req.target, /transfer-bill-no\/WX%2B123%3F%23$/)
        return reply({ ...pending, transfer_bill_no: 'WX+123?#', state: 'FUTURE', extra: 1 })
      },
    },
  })
  assert.equal(
    (await byWechat.fundApp.mchTransfer.transferBills.get({ transfer_bill_no: 'WX+123?#' })).state,
    'FUTURE',
  )
})

test('只有待确认响应可以给出调起参数，撤销请求无正文并核对原单', async () => {
  let response: unknown
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (req.target.endsWith('/cancel')) {
          assert.equal(req.body, undefined)
          assert.equal(req.headers['Content-Type'], undefined)
        }
        return reply(response)
      },
    },
  })
  for (const patch of [
    { out_bill_no: 'wrong' },
    { state: 'SUCCESS' },
    { package_info: undefined },
    { package_info: '' },
    { transfer_bill_no: '' },
  ]) {
    response = { ...accepted, ...patch }
    await assert.rejects(
      pay.fundApp.mchTransfer.transferBills.create(payload),
      ResponseValidationError,
    )
  }
  for (const patch of [
    { state: 'SUCCESS' },
    { out_bill_no: 'wrong' },
    { update_time: 'invalid' },
  ]) {
    response = { ...canceling, ...patch }
    await assert.rejects(
      pay.fundApp.mchTransfer.transferBills.cancel({ out_bill_no }),
      ResponseValidationError,
    )
  }
})

type Vector = {
  purpose: string
  platform: 'android' | 'ios' | 'harmony' | 'jsapi'
  package_info: string
  expected: unknown
}
for (const row of lines<Vector>('transfer-launches')) {
  test('本地调起 ' + row.purpose + ' ' + row.platform + ' 商户身份固定，原生参数只编码一次', () => {
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send() {
          throw new Error('不应发送')
        },
      },
    })
    const { transfer } = pay.frontend
    const { platform, package_info } = row
    if (platform === 'jsapi') {
      for (const channel of ['jsapi', 'miniapp'] as const)
        assert.deepEqual(transfer({ channel, package_info }), row.expected)
    } else assert.deepEqual(transfer({ channel: 'app', platform, package_info }), row.expected)
  })
}
test('调起拒绝商户覆盖、未支持平台、空串、控制字符和访问器', () => {
  const { transfer } = new WeChatPay(config).frontend
  const input = { channel: 'jsapi', package_info: 'abc' } as const
  assert.throws(() => new WeChatPay(noApp).frontend.transfer(input), ConfigurationError)
  for (const patch of [
    { package_info: '' },
    { package_info: 'a'.repeat(1025) },
    { package_info: 'a\nb' },
    { mchId: '999' },
    { appId: 'wxOther' },
    { channel: 'h5' },
    { channel: 'app' },
    { channel: 'app', platform: 'win' },
    { platform: 'ios' },
  ]) {
    assert.throws(
      () => transfer({ ...input, ...patch } as TransferLaunchParams),
      RequestValidationError,
    )
  }
  assert.throws(
    () =>
      transfer({
        channel: 'miniapp',
        get package_info(): string {
          throw new Error('getter')
        },
      }),
    RequestValidationError,
  )
})

test('首次转账保存受理记录，按原单查验身份、金额和状态，终态不再调起', async () => {
  let response = pending
  const sent: string[] = []
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        sent.push(req.method)
        return reply(req.method === 'POST' ? accepted : response)
      },
    },
  })
  const saved: SavedTransfer = { params: payload }
  let persisted = 0
  const persist = async (record: NonNullable<SavedTransfer['confirmation']>) => {
    persisted++
    saved.confirmation = record
  }
  const first = await submitOrCheckTransfer(pay, saved, true, persist)
  assert.equal(first.launch?.package, accepted.package_info)
  response = { ...pending, state: 'SUCCESS' }
  assert.equal((await submitOrCheckTransfer(pay, saved, true, persist)).launch, undefined)
  assert.deepEqual(sent, ['POST', 'GET', 'GET'])
  for (const patch of [
    { transfer_amount: 126 },
    { transfer_remark: '不同' },
    { openid: 'wrong' },
    { transfer_bill_no: 'other' },
  ]) {
    response = { ...pending, ...patch }
    await assert.rejects(submitOrCheckTransfer(pay, saved, false, persist), ResponseValidationError)
  }
  assert.equal(persisted, 1)
})

test('提交超时只查原转账单号，查不到或用户尚未确认时，不换号、不伪造调起参数', async () => {
  const sent: TransportRequest[] = []
  const pay = new WeChatPay({
    ...config,
    maxRetries: 3,
    timeout: 1000,
    transport: {
      async send(req) {
        sent.push(req)
        if (req.method === 'POST') return new Promise<Response>(() => {})
        if (sent.length === 2) return reply({ code: 'NOT_FOUND', message: '尚未查到' }, 404)
        return reply(pending)
      },
    },
  })
  const never = async () => assert.fail('超时未取得受理信息')
  await assert.rejects(submitOrCheckTransfer(pay, { params: payload }, true, never), APIError)
  assert.equal(
    (await submitOrCheckTransfer(pay, { params: payload }, false, never)).launch,
    undefined,
  )
  assert.deepEqual(
    sent.map((x) => x.method),
    ['POST', 'GET', 'GET'],
  )
  for (const r of sent.slice(1)) assert.equal(r.target, sample('getByOutBillNo').target)
})

test('仅用户确认前的三种状态允许撤销，撤销中转为付款成功时保留真实终态', async () => {
  for (const initial of [
    'ACCEPTED',
    'PROCESSING',
    'WAIT_USER_CONFIRM',
    'TRANSFERING',
    'CANCELING',
    'FAIL',
    'FUTURE',
  ]) {
    const calls: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          calls.push(req.method)
          if (req.method === 'POST') return reply(canceling)
          return reply({ ...pending, state: calls.length === 1 ? initial : 'SUCCESS' })
        },
      },
    })
    const result = await cancelOrCheckTransfer(pay, { params: payload }, true)
    const sent = ['ACCEPTED', 'PROCESSING', 'WAIT_USER_CONFIRM'].includes(initial)
    assert.equal(result.state, sent ? 'SUCCESS' : initial)
    assert.deepEqual(calls, sent ? ['GET', 'POST', 'GET'] : ['GET'])
  }
})

test('撤销受理与断连后查询最终结果，成功、已撤销或补查任务均不再撤销', async () => {
  for (const disconnected of [true, false]) {
    let status = 'WAIT_USER_CONFIRM'
    const calls: string[] = []
    const pay = new WeChatPay({
      ...config,
      maxRetries: 2,
      transport: {
        async send(req) {
          calls.push(req.method)
          if (req.method === 'POST') {
            status = 'CANCELLED'
            if (disconnected) throw new Error('网络异常')
            return reply(canceling)
          }
          return reply({ ...pending, state: status })
        },
      },
    })
    const saved = { params: payload }
    await cancelOrCheckTransfer(pay, saved, false)
    assert.equal((await cancelOrCheckTransfer(pay, saved, true)).state, 'CANCELLED')
    await cancelOrCheckTransfer(pay, saved, true)
    status = 'SUCCESS'
    await cancelOrCheckTransfer(pay, saved, true)
    assert.deepEqual(calls, ['GET', 'GET', 'POST', 'GET', 'GET', 'GET'])
  }
})

test('商户单号已存在只查原单，业务拒绝保留原错误', async () => {
  for (const code of ['ALREADY_EXISTS', 'NOT_ENOUGH']) {
    const methods: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          methods.push(req.method)
          if (req.method === 'POST')
            return reply({ code, message: '平台拒绝' }, code === 'NOT_ENOUGH' ? 403 : 400)
          return reply({ ...pending, state: 'SUCCESS' })
        },
      },
    })
    const call = submitOrCheckTransfer(pay, { params: payload }, true, async () => assert.fail())
    if (code === 'NOT_ENOUGH') {
      await assert.rejects(call, APIError)
      assert.deepEqual(methods, ['POST'])
    } else {
      assert.equal((await call).row.state, 'SUCCESS')
      assert.deepEqual(methods, ['POST', 'GET'])
    }
  }
})
