import assert from 'node:assert/strict'
import { test } from 'node:test'
import { constants, privateDecrypt, publicEncrypt } from 'node:crypto'
import {
  APIError,
  ConfigurationError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import {
  checkTransferWithAuthorization,
  closeAuthorization,
  requestAuthorization,
  transferToAuthorizedUser,
} from '../../examples/transfer-authorization.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const sample = (operation: string, variant = 'default') =>
  routes.find((r) => r.id === 'v3.transfers.' + operation && r.variant === variant)!
const detail = (variant = 'default') => sample('authorizations.get', variant).success!
const out_authorization_no = 'Auth2026122601'
const authorization_id = 'A20261226000101'
const key = { out_authorization_no }
const user = { openid: 'transfer-user-123', transfer_scene_id: '1000' }
const info = {
  ...key,
  user_display_name: '会员001',
  authorization_notify_url: 'https://merchant.example/transfer/authorization',
}
const application = { ...user, ...info }
const account = { ...application, authorization_id }
const common = {
  transfer_scene_id: '1000',
  transfer_amount: 120,
  transfer_remark: '会员奖励',
  transfer_scene_report_infos: [
    { info_type: '活动名称', info_content: '新会员有礼' },
    { info_type: '奖励说明', info_content: '注册会员奖励' },
  ],
}
const payment = { ...common, ...key, out_bill_no: 'Transfer2026122602' }
const withAuth = { ...common, ...user, out_bill_no: 'Transfer2026122601', authorization_info: info }
const pre = sample('createWithAuthorization').success!
const made = sample('authorizations.create').success!
const paid = sample('createAuthorized').success!
const authPath = '/v3/fund-app/mch-transfer/user-confirm-authorization/out-authorization-no/'
const transferPath = '/v3/fund-app/mch-transfer/transfer-bills/'
const merchantKey = {
  key: v.merchantPublicKey,
  padding: constants.RSA_PKCS1_OAEP_PADDING,
  oaepHash: 'sha1',
}
const platformKey = {
  key: v.platformPrivateKey,
  padding: constants.RSA_PKCS1_OAEP_PADDING,
  oaepHash: 'sha1',
}

test('免确认授权申请、查询、解约和授权后转账在参数错误时均不发送', async () => {
  let count = 0
  const transport = {
    async send() {
      count++
      return reply({})
    },
  }
  const {
    fundApp: { mchTransfer: transfers },
  } = new WeChatPay({ ...config, transport })
  const auth = transfers.userConfirmAuthorization
  const badInfo = [
    { out_authorization_no: '' },
    { out_authorization_no: 'a/b' },
    { out_authorization_no: 'a\\b' },
    { out_authorization_no: 'a'.repeat(33) },
    { user_display_name: ' ' },
    { user_display_name: 'x'.repeat(33) },
    { user_display_name: '用户🍀' },
    { authorization_notify_url: undefined },
    { authorization_notify_url: 'https://example.test/q?x=1' },
    { authorization_notify_url: 'http://example.test/cb' },
  ]
  for (const patch of badInfo) {
    await assert.rejects(auth.create({ ...application, ...patch } as never), RequestValidationError)
    await assert.rejects(
      transfers.transferBills.preTransferWithAuthorization({
        ...withAuth,
        authorization_info: { ...info, ...patch },
      } as never),
      RequestValidationError,
    )
  }
  for (const patch of [
    { openid: '' },
    { transfer_scene_id: 'x'.repeat(37) },
    { appid: v.appId },
    { user_recv_perception: '用'.repeat(257) },
    { scene_info: { client_ip: '1000.0.0.1' } },
    { scene_info: { device_id: 'd'.repeat(129) } },
    { scene_info: { device_type: 'Windows' } },
    { scene_info: { device_type: 'IOS', unknown: true } },
  ])
    await assert.rejects(auth.create({ ...application, ...patch } as never), RequestValidationError)
  for (const args of [
    {},
    { authorization_id },
    { out_authorization_no: '.' },
    { out_authorization_no: '..' },
    { out_authorization_no: 'a'.repeat(33) },
  ]) {
    await assert.rejects(auth.get(args as never), RequestValidationError)
    await assert.rejects(auth.close(args as never), RequestValidationError)
  }
  await assert.rejects(
    auth.get({ ...key, is_display_authorization: 'false' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    auth.close({ ...key, is_display_authorization: true } as never),
    RequestValidationError,
  )
  for (const patch of [
    { authorization_id },
    { out_authorization_no: undefined },
    { out_authorization_no: ' ' },
    { out_authorization_no: undefined, authorization_id: 'x'.repeat(33) },
    { transfer_amount: 200_000 },
    { transfer_amount: 0 },
    { transfer_amount: 0.5 },
    { user_name: '  ' },
    { openid: user.openid },
    { appid: 'wxSelf' },
    { notify_url: info.authorization_notify_url },
    { transfer_scene_report_infos: undefined },
    { transfer_scene_report_infos: [] },
    { transfer_scene_report_infos: common.transfer_scene_report_infos.slice(0, 1) },
  ])
    await assert.rejects(
      transfers.transferBills.transfer({ ...payment, ...patch } as never),
      RequestValidationError,
    )
  await assert.rejects(
    transfers.transferBills.preTransferWithAuthorization({ ...withAuth, transfer_amount: 200_000 }),
    RequestValidationError,
  )
  const { appId: _id, ...withoutApp } = config
  const noApp = new WeChatPay({ ...withoutApp, transport }).fundApp.mchTransfer
  await assert.rejects(
    noApp.transferBills.preTransferWithAuthorization(withAuth),
    ConfigurationError,
  )
  await assert.rejects(noApp.userConfirmAuthorization.create(application), ConfigurationError)
  await assert.rejects(noApp.transferBills.transfer(payment), ConfigurationError)
  assert.equal(count, 0)
})

test('授权单号作为单个路径段编码，查询布尔值进入签名串，解约签名使用空正文', async () => {
  const sent: TransportRequest[] = []
  const id = 'KA +@一'
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(r) {
        sent.push(r)
        return reply({
          ...detail(r.method === 'POST' ? 'closed' : 'default'),
          out_authorization_no: id,
        })
      },
    },
  })
  const { get, close } = pay.fundApp.mchTransfer.userConfirmAuthorization
  await get({ out_authorization_no: id, is_display_authorization: false })
  await close({ out_authorization_no: id })
  const path = authPath + 'KA%20%2B%40%E4%B8%80'
  assert.deepEqual(
    sent.map((r) => r.target),
    [path + '?is_display_authorization=false', path + '/close'],
  )
  for (const req of sent) {
    verifyRequest(req)
    assert.equal(req.body, undefined)
    assert.equal(req.headers['Content-Type'], undefined)
  }
})

test('转账附带授权、单独申请与解约均须核验归属及状态，生效信息与确认参数用途不同', async () => {
  let data: unknown
  const {
    fundApp: { mchTransfer: transfers },
  } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(data)
      },
    },
  })
  const auth = transfers.userConfirmAuthorization
  for (const patch of [
    { out_authorization_no: 'other' },
    { user_display_name: '其他会员' },
    { out_bill_no: 'other' },
  ]) {
    data = { ...pre, ...patch }
    await assert.rejects(
      transfers.transferBills.preTransferWithAuthorization(withAuth),
      ResponseValidationError,
    )
  }
  data = pre
  await assert.rejects(
    transfers.transferBills.preTransferWithAuthorization({
      ...withAuth,
      authorization_info: undefined,
    } as never),
    ResponseValidationError,
  )
  for (const patch of [
    { state: 'TAKING_EFFECT' },
    { out_authorization_no: 'other' },
    { package_info: '' },
    { authorization_id },
    { close_info: detail('closed').close_info },
  ]) {
    data = { ...made, ...patch }
    await assert.rejects(auth.create(application), ResponseValidationError)
  }
  for (const patch of [
    { out_authorization_no: 'other' },
    { appid: 'wxOther' },
    { sub_mchid: '10001' },
    { openid: '' },
  ]) {
    data = { ...detail(), ...patch }
    await assert.rejects(auth.get(key), ResponseValidationError)
    data = { ...detail('closed'), ...patch }
    await assert.rejects(auth.close(key), ResponseValidationError)
  }
  for (const row of [
    { ...detail(), authorization_id: undefined },
    { ...detail(), close_info: detail('closed').close_info },
    { ...detail('pending'), authorization_id },
    { ...detail('pending'), authorize_time: detail().authorize_time },
    { ...detail('pending'), package_info: 'expired' },
    { ...detail('closed'), close_info: undefined },
    { ...detail('closed'), package_info: 'expired' },
    { ...detail('closed'), close_info: { close_time: 'invalid' } },
  ]) {
    data = row
    await assert.rejects(auth.get(key), ResponseValidationError)
  }
  data = detail()
  await assert.rejects(auth.close(key), ResponseValidationError)
  data = {
    ...detail('pending'),
    state: 'CLOSED',
    close_info: {
      close_reason: 'USER_OVERDUE_UNCONFIRMED',
      close_time: '2026-12-27T09:08:00+08:00',
    },
  }
  assert.deepEqual(await auth.get(key), data)
  data = { ...detail('pending'), state: 'FUTURE', extra: 123 }
  assert.deepEqual(await auth.get(key), data)
})

test('授权后转账和附带授权的转账均在签名前加密实名，核验已签名的明文归属', async () => {
  const privateName = '合成测试用户'
  const logs: RequestDetails[] = []
  const sent: TransportRequest[] = []
  const input = { ...payment, user_name: privateName, transfer_amount: 200_000 }
  const preinput = { ...withAuth, user_name: privateName, transfer_amount: 200_000 }
  const encrypted = publicEncrypt(merchantKey, Buffer.from(privateName)).toString('base64')
  let data: unknown
  const {
    fundApp: { mchTransfer: transfers },
  } = new WeChatPay({
    ...config,
    onRequest(event) {
      logs.push(event)
    },
    transport: {
      async send(r) {
        sent.push(r)
        return reply(data)
      },
    },
  })
  data = pre
  await transfers.transferBills.preTransferWithAuthorization(preinput)
  data = { ...paid, transfer_amount: 200_000, user_name: encrypted }
  assert.equal((await transfers.transferBills.transfer(input)).user_name, privateName)
  assert.equal(input.user_name, privateName)
  assert.equal(preinput.user_name, privateName)
  for (const req of sent) {
    verifyRequest(req)
    const raw = req.body!.toString()
    assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
    assert(!raw.includes(privateName))
    const name = Buffer.from(JSON.parse(raw).user_name, 'base64')
    assert.equal(privateDecrypt(platformKey, name).toString(), privateName)
  }
  for (const value of [
    privateName,
    user.openid,
    out_authorization_no,
    payment.out_bill_no,
    encrypted,
  ]) {
    assert(!JSON.stringify(logs).includes(value))
  }
  for (const patch of [
    { mch_id: '1900999999' },
    { appid: 'wxOther' },
    { out_bill_no: 'other' },
    { transfer_amount: 1 },
    { transfer_remark: '其他' },
    { user_name: 'invalid' },
    { user_name: publicEncrypt(merchantKey, Buffer.from('他人')).toString('base64') },
  ]) {
    data = { ...paid, transfer_amount: 200_000, ...patch }
    await assert.rejects(transfers.transferBills.transfer(input), ResponseValidationError)
  }
})

test('单独授权示例只向原账户展示待确认页面，生效中的授权不再调起确认', async () => {
  const sent: string[] = []
  let data = detail('pending')
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(r) {
        sent.push(r.method)
        return reply(r.method === 'POST' ? made : data)
      },
    },
  })
  const result = await requestAuthorization(pay, application, true)
  assert.equal(result.launch?.package, made.package_info)
  data = detail()
  assert.equal((await requestAuthorization(pay, application, false)).launch, undefined)
  data = { ...detail(), openid: 'other' }
  await assert.rejects(requestAuthorization(pay, application, false), ResponseValidationError)
  assert.deepEqual(sent, ['POST', 'GET', 'GET', 'GET'])
})

test('授权后转账示例只在用户、授权单和场景相符时写入，待确认或已解除时均拒付', async () => {
  const calls: string[] = []
  let data = detail()
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(r) {
        calls.push(r.method)
        return reply(r.method === 'POST' ? paid : data)
      },
    },
  })
  for (const patch of [{ transfer_scene_id: '9999' }, { out_authorization_no: 'other' }]) {
    await assert.rejects(
      transferToAuthorizedUser(pay, { account, payment: { ...payment, ...patch } }, true),
      /不一致/,
    )
  }
  assert.equal(calls.length, 0)
  for (const row of [
    detail('pending'),
    detail('closed'),
    { ...detail(), authorization_id: 'other' },
    { ...detail(), openid: 'other' },
    { ...detail(), transfer_scene_id: 'other' },
    { ...detail(), user_display_name: 'other' },
  ]) {
    data = row
    await assert.rejects(transferToAuthorizedUser(pay, { account, payment }, true))
  }
  assert(calls.every((method) => method === 'GET'))
  data = detail()
  const other = { ...common, authorization_id, out_bill_no: payment.out_bill_no }
  const response = await transferToAuthorizedUser(pay, { account, payment: other }, true)
  assert.equal(response.state, 'SUCCESS')
  assert.deepEqual(calls.slice(-2), ['GET', 'POST'])
})

test('授权转账超时仅补查原转账单，后续任务不因用户已解除授权而跳过查单', async () => {
  const sent: TransportRequest[] = []
  let data = paid
  const pay = new WeChatPay({
    ...config,
    maxRetries: 2,
    timeout: 1000,
    transport: {
      async send(r) {
        sent.push(r)
        if (r.method === 'POST') return new Promise<Response>(() => {})
        return reply(r.target.startsWith(authPath) ? detail() : data)
      },
    },
  })
  const saved = { account, payment }
  assert.equal((await transferToAuthorizedUser(pay, saved, true)).state, 'SUCCESS')
  assert.deepEqual(
    sent.map((r) => r.method),
    ['GET', 'POST', 'GET'],
  )
  assert.deepEqual(
    sent.map((r) => r.target),
    [
      authPath + out_authorization_no,
      transferPath + 'transfer',
      transferPath + 'out-bill-no/' + payment.out_bill_no,
    ],
  )
  for (const patch of [{ transfer_amount: 1 }, { transfer_remark: '其他' }, { openid: 'other' }]) {
    data = { ...paid, ...patch }
    await assert.rejects(transferToAuthorizedUser(pay, saved, false), ResponseValidationError)
  }
  assert(sent.slice(3).every((r) => r.method === 'GET' && r.target === sent[2]!.target))
})

test('授权申请、解约断连后均查原授权单，已关闭的授权不会再次申请解约', async () => {
  const calls: string[] = []
  let data: Record<string, unknown> | undefined = detail()
  const pay = new WeChatPay({
    ...config,
    maxRetries: 2,
    transport: {
      async send(r) {
        calls.push(r.method)
        if (r.method === 'POST') {
          data = r.target.endsWith('/close') ? detail('closed') : detail('pending')
          throw new Error('模拟写操作断连')
        }
        if (!data) return reply({ code: 'NOT_FOUND', message: '未找到授权' }, 404)
        return reply(data)
      },
    },
  })
  const result = await requestAuthorization(pay, application, true)
  assert.equal(result.launch, undefined)
  assert.equal(result.row.state, 'WAIT_USER_CONFIRM')
  assert.deepEqual(calls.splice(0), ['POST', 'GET'])
  data = detail()
  assert.equal((await closeAuthorization(pay, application, true)).state, 'CLOSED')
  assert.deepEqual(calls.splice(0), ['GET', 'POST', 'GET'])
  assert.equal((await closeAuthorization(pay, application, true)).state, 'CLOSED')
  data = undefined
  await assert.rejects(
    requestAuthorization(pay, application, false),
    (e) => e instanceof APIError && e.code === 'NOT_FOUND',
  )
  assert.deepEqual(calls, ['GET', 'GET'])
})

test('转账附带授权时独立核对两种结果，授权未找到不影响已成功收款的判断', async () => {
  const calls: string[] = []
  const success = {
    ...paid,
    openid: user.openid,
    out_bill_no: withAuth.out_bill_no,
    transfer_bill_no: pre.transfer_bill_no,
  }
  let bill: Record<string, unknown> = { ...success, state: 'WAIT_USER_CONFIRM' }
  let authorization: Record<string, unknown> | undefined
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.target)
        if (req.target.startsWith(transferPath)) return reply(bill)
        if (!authorization) return reply({ code: 'NOT_FOUND', message: '无生效授权' }, 404)
        return reply(authorization)
      },
    },
  })
  const pending = await checkTransferWithAuthorization(pay, withAuth)
  assert.equal(pending.authorization, undefined)
  assert.deepEqual(calls.splice(0), [transferPath + 'out-bill-no/' + withAuth.out_bill_no])
  bill = success
  const denied = await checkTransferWithAuthorization(pay, withAuth)
  assert.equal(denied.bill.state, 'SUCCESS')
  assert.equal(denied.authorization, undefined)
  assert.deepEqual(calls.splice(0), [
    transferPath + 'out-bill-no/' + withAuth.out_bill_no,
    authPath + out_authorization_no,
  ])
  authorization = detail()
  const granted = await checkTransferWithAuthorization(pay, withAuth)
  assert.equal(granted.authorization?.authorization_id, authorization_id)
  authorization = { ...detail(), openid: 'other' }
  await assert.rejects(checkTransferWithAuthorization(pay, withAuth), ResponseValidationError)
  bill = { ...success, transfer_amount: 1 }
  await assert.rejects(checkTransferWithAuthorization(pay, withAuth), ResponseValidationError)
})

test('已存在、原单关闭、限频只补查原转账，重复授权申请须查询授权状态', async () => {
  for (const code of ['ALREADY_EXISTS', 'ORDER_CLOSED', 'RATELIMIT_EXCEEDED', 'INVALID_REQUEST']) {
    const calls: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          calls.push(req.method)
          if (req.method === 'POST')
            return reply({ code, message: '模拟拒绝' }, code === 'RATELIMIT_EXCEEDED' ? 429 : 400)
          return reply(req.target.startsWith(authPath) ? detail() : paid)
        },
      },
    })
    if (code === 'INVALID_REQUEST') {
      const state = await requestAuthorization(pay, application, true)
      assert.equal(state.row.state, 'TAKING_EFFECT')
      assert.deepEqual(calls, ['POST', 'GET'])
    } else {
      const state = await transferToAuthorizedUser(pay, { account, payment }, true)
      assert.equal(state.state, 'SUCCESS')
      assert.deepEqual(calls, ['GET', 'POST', 'GET'])
    }
  }
})

test('解约前后锁定原微信授权单，待确认时不发起解除', async () => {
  let current = detail('pending')
  const calls: string[] = []
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.method)
        return reply(
          req.method === 'POST' ? { ...detail('closed'), authorization_id: 'wrong' } : current,
        )
      },
    },
  })
  assert.equal((await closeAuthorization(pay, application, true)).state, 'WAIT_USER_CONFIRM')
  current = detail()
  await assert.rejects(
    closeAuthorization(pay, { ...account, authorization_id: 'wrong' }, true),
    ResponseValidationError,
  )
  await assert.rejects(closeAuthorization(pay, account, true), ResponseValidationError)
  assert.deepEqual(calls, ['GET', 'GET', 'GET', 'POST'])
})
