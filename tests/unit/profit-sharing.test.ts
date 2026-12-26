import assert from 'node:assert/strict'
import { test } from 'node:test'
import { constants, privateDecrypt } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import {
  ConfigurationError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  WeChatPay,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { Resources, PartnerResources } from '../../src/generated/api.js'
import {
  availableForSharing,
  downloadSharingBill,
  submitOrCheckSharing,
} from '../../examples/profit-sharing.js'
import { config, fixed, reply, routes, run, v, verifyRequest } from '../helpers.js'

const transaction_id = '4200000000202612250000000001'
const query = { transaction_id, out_order_no: 'Split_1@20261226' }
const sub_mchid = '1900000109'
const sub_appid = 'wx0000000000000109'
const bill_date = '2026-12-24'
const personal = {
  type: 'PERSONAL_OPENID',
  account: 'openid-1',
  amount: 10,
  description: '配送费',
} as const
const user = { ...personal, type: 'PERSONAL_SUB_OPENID', account: 'openid-2' } as const
const business = { ...personal, type: 'MERCHANT_ID', account: '1900000123', amount: 25 } as const
const receiver = { ...business, name: '测试商户' }
const payload = { ...query, receivers: [receiver], unfreeze_unsplit: false }
const detail = {
  ...business,
  result: 'SUCCESS',
  create_time: '2026-12-25T20:00:00+08:00',
  finish_time: '2026-12-25T20:00:01.120+08:00',
  detail_id: 'Detail1',
}
const finished = { ...query, order_id: 'WXPS1234', receivers: [detail], state: 'FINISHED' }
const platformName = (cipher: string) =>
  privateDecrypt(
    {
      key: v.platformPrivateKey,
      padding: constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha1',
    },
    Buffer.from(cipher, 'base64'),
  ).toString('utf8')
const row = (id: string) => routes.find((r) => r.id === id && r.variant === 'default')!

for (const role of ['merchant', 'partner'] as const) {
  const service = role === 'partner'
  const Client = service ? PartnerClient : WeChatPay
  const prefix = service ? 'v3.partner.' : 'v3.'
  const id = prefix + 'profitSharing.'
  const sub = service ? { sub_mchid } : {}
  const account = service ? sub_mchid : v.mchId
  const success = { ...finished, ...sub }
  const title = service ? '服务商' : '直连'
  test(title + '普通支付及合单分别把分账标记签入订单或商品单', async () => {
    for (const combine of [false, true]) {
      const fixture = row(prefix + (combine ? 'combineTransaction' : 'transaction') + '.native')
      const params = structuredClone(fixture.params)
      const settle_info = { profit_sharing: true }
      if (combine) (params.sub_orders as Record<string, unknown>[])[0]!.settle_info = settle_info
      else params.settle_info = settle_info
      const client = new Client({
        ...config,
        transport: {
          async send(r) {
            verifyRequest(r)
            const body = JSON.parse(r.body!.toString())
            assert.deepEqual((combine ? body.sub_orders[0] : body).settle_info, settle_info)
            if (combine) assert(!Object.hasOwn(body, 'settle_info'))
            return reply(fixture.success)
          },
        },
      })
      await run(client, fixture.id, params)
    }
  })

  test(title + '分账校验出资方、接收方、原订单号和账单范围，错误零发送', async () => {
    const requests: TransportRequest[] = []
    const transport = {
      async send(r: TransportRequest) {
        requests.push(r)
        return reply(success)
      },
    }
    const client = new Client({ ...config, transport })
    const subAccount = { ...receiver, account }
    for (const patch of [
      { transaction_id: '' },
      { out_order_no: '订单' },
      { out_order_no: 'a'.repeat(65) },
      { out_order_no: 'x/y' },
      { receivers: [] },
      { receivers: Array.from({ length: 51 }, (_, i) => ({ ...personal, account: 'test' + i })) },
      { receivers: [personal, { ...personal, amount: 2 }] },
      { receivers: [business] },
      { receivers: [{ ...receiver, name: ' ' }] },
      { receivers: [{ ...receiver, account: 'not-a-merchant' }] },
      { receivers: [{ ...personal, amount: 0 }] },
      { receivers: [{ ...receiver, amount: 1.5 }] },
      { receivers: [{ ...receiver, amount: Number.MAX_SAFE_INTEGER }, personal] },
      { receivers: [{ ...personal, description: 'a'.repeat(81) }] },
      { receivers: [user] },
      { receivers: [user, personal], sub_appid },
      { receivers: [subAccount], unfreeze_unsplit: true },
      { unfreeze_unsplit: undefined },
      { unfreeze_unsplit: 1 },
      { mchid: v.mchId },
      { appid: v.appId },
      { sp_mchid: v.mchId },
      { sub_mchid: service ? undefined : sub_mchid },
    ])
      await assert.rejects(
        run(client, id + 'create', { ...payload, ...sub, ...patch }),
        RequestValidationError,
      )
    for (const method of ['get', 'unfreeze', 'remaining', ...(service ? ['maxRatio'] : [])]) {
      const orig = row(id + method).params
      const bad = service && method !== 'remaining' ? undefined : sub_mchid
      await assert.rejects(
        run(client, id + method, { ...orig, sub_mchid: bad }),
        RequestValidationError,
      )
      await assert.rejects(run(client, id + method, {}), RequestValidationError)
    }
    for (const patch of [
      { sub_mchid: service ? undefined : sub_mchid },
      { bill_date: '2026-02-29' },
      { tar_type: 'ZIP' },
      { bill_type: 'ALL' },
    ]) {
      await assert.rejects(
        run(client, prefix + 'bills.profitSharing', { bill_date, ...patch }),
        RequestValidationError,
      )
    }
    const { appId: _id, ...withoutApp } = config
    await assert.rejects(
      run(new Client({ ...withoutApp, transport }), id + 'create', {
        ...payload,
        ...sub,
        receivers: [personal],
      }),
      ConfigurationError,
    )
    const tooLong = '机'.repeat(80)
    await assert.rejects(
      run(client, id + 'create', {
        ...payload,
        ...sub,
        receivers: [{ ...receiver, name: tooLong }],
      }),
      (err) =>
        err instanceof RequestValidationError &&
        err.field === 'receivers.0.name' &&
        !JSON.stringify(err).includes(tooLong),
    )
    assert.equal(requests.length, 0)
  })

  test(title + '多个接收方独立加密并签名，原参数不变，结果逐项核对且允许部分关闭', async () => {
    const requests: TransportRequest[] = []
    const logs: RequestDetails[] = []
    const closed = {
      ...detail,
      ...personal,
      detail_id: 'Detail2',
      result: 'CLOSED',
      fail_reason: 'NO_RELATION',
    }
    const result = { ...success, receivers: [closed, detail] }
    const client = new Client({
      ...config,
      onRequest(e) {
        logs.push(e)
      },
      transport: {
        async send(r) {
          requests.push(r)
          return reply(result)
        },
      },
    })
    const input = { ...payload, ...sub, receivers: [receiver, { ...personal, name: '示例用户' }] }
    const original = structuredClone(input)
    assert.deepEqual(await run(client, id + 'create', input), result)
    assert.deepEqual(input, original)
    const req = requests[0]!
    verifyRequest(req)
    assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
    const raw = req.body!.toString()
    const body = JSON.parse(raw)
    assert.equal(body.appid, v.appId)
    for (const [i, item] of original.receivers.entries()) {
      assert(!raw.includes(item.name))
      assert.equal(platformName(body.receivers[i].name), item.name)
    }
    for (const privateData of [
      receiver.name,
      personal.account,
      receiver.account,
      body.receivers[0].name,
      transaction_id,
    ])
      assert(!JSON.stringify(logs).includes(privateData))
  })

  test(title + '分账给商户号无需 AppID，允许不自动解冻时向出资方分账', async () => {
    const { appId: _id, ...without } = config
    const client = new Client({
      ...without,
      transport: {
        async send(r) {
          const body = JSON.parse(r.body!.toString())
          assert(!Object.hasOwn(body, 'appid'))
          assert.equal(platformName(body.receivers[0].name), receiver.name)
          return reply({ ...success, receivers: [{ ...detail, account }] })
        },
      },
    })
    await run(client, id + 'create', { ...payload, ...sub, receivers: [{ ...receiver, account }] })
  })

  test(title + '一次最多分给 50 个接收方，解冻只归还给出资商户', async () => {
    const receivers = Array.from({ length: 50 }, (_, i) => ({ ...personal, account: 'openid' + i }))
    const details = receivers.map((item, i) => ({ ...detail, ...item, detail_id: 'r' + i }))
    const release = { ...detail, account, description: '解冻', detail_id: 'release' }
    let response = { ...success, receivers: [...details, release] }
    const pay = new Client({
      ...config,
      transport: {
        async send() {
          return reply(response)
        },
      },
    })
    await run(pay, id + 'create', { ...query, ...sub, receivers, unfreeze_unsplit: true })
    response = { ...success, receivers: [release] }
    await run(pay, id + 'unfreeze', { ...query, ...sub, description: '解冻' })
    response = { ...success, receivers: [{ ...release, account: '999' }] }
    await assert.rejects(
      run(pay, id + 'unfreeze', { ...query, ...sub, description: '解冻' }),
      ResponseValidationError,
    )
  })
  test(title + '分账拒绝错单、错金额、收款人冲突和异常终态，允许向后兼容的未知状态', async () => {
    let response: unknown
    const client = new Client({
      ...config,
      transport: {
        async send() {
          return reply(response)
        },
      },
    })
    for (const patch of [
      { transaction_id: 'WRONG' },
      { out_order_no: 'WRONG' },
      { order_id: '' },
      { sub_mchid: '999' },
      { receivers: [] },
      { receivers: [detail, detail] },
      { receivers: [detail, { ...detail, detail_id: 'd2' }] },
      { receivers: [detail, { ...detail, account: '1001' }] },
      ...[
        { amount: 1 },
        { amount: -1 },
        { account: 'wrong' },
        { account: '1254' },
        { type: 'PERSONAL_OPENID' },
        { result: 'PENDING' },
        { description: '变更' },
        { finish_time: 'wrong' },
        { detail_id: '' },
      ].map((x) => ({ receivers: [{ ...detail, ...x }] })),
    ]) {
      response = { ...success, ...patch }
      await assert.rejects(
        run(client, id + 'create', { ...payload, ...sub }),
        ResponseValidationError,
      )
    }
    response = { ...success, state: 'PROCESSING', receivers: [{ ...detail, result: 'PENDING' }] }
    assert.deepEqual(await run(client, id + 'get', { ...query, ...sub }), response)
    response = {
      ...success,
      state: 'FUTURE',
      receivers: [{ ...detail, result: 'FUTURE', extra: true }],
    }
    assert.deepEqual(await run(client, id + 'get', { ...query, ...sub }), response)
    response = { ...success, out_order_no: 'x|z' }
    assert.deepEqual(
      await run(client, id + 'get', { ...query, ...sub, out_order_no: 'x|z' }),
      response,
    )
    for (const patch of [
      { transaction_id: '123' },
      { sub_mchid: '999' },
      { out_order_no: '999' },
    ]) {
      response = { ...success, ...patch }
      await assert.rejects(run(client, id + 'get', { ...query, ...sub }), ResponseValidationError)
    }
  })
  test(title + '剩余待分金额为零时仍有效，拒绝错单和负数', async () => {
    let response: unknown = { transaction_id, unsplit_amount: 0 }
    const pay = new Client({
      ...config,
      transport: {
        async send() {
          return reply(response)
        },
      },
    })
    assert.equal(
      (await pay.profitSharing.transactions.amounts({ transaction_id })).unsplit_amount,
      0,
    )
    for (const patch of [
      { transaction_id: '999' },
      { unsplit_amount: -1 },
      { unsplit_amount: 1.2 },
    ]) {
      response = { transaction_id, unsplit_amount: 1, ...patch }
      await assert.rejects(
        pay.profitSharing.transactions.amounts({ transaction_id }),
        ResponseValidationError,
      )
    }
  })

  test(title + '分账账单只在 30 秒内下载，按签名时间计时并核对解压后原文', async () => {
    const metadata = row(prefix + 'bills.profitSharing').success
    const content = Buffer.from('分账单号,金额\nPS1,25\n')
    let invalid = false
    const sent: TransportRequest[] = []
    const pay = new Client({
      ...config,
      transport: {
        async send(r) {
          sent.push(r)
          if (r.target.startsWith('/v3/profitsharing/bills?')) return reply(metadata)
          verifyRequest(r)
          return new Response(Uint8Array.from(gzipSync(invalid ? 'corrupt' : content)))
        },
      },
    })
    const bill = await pay.profitSharing.bills({ bill_date, tar_type: 'GZIP' })
    assert.deepEqual(await pay.bill.download(bill), content)
    assert.equal(sent[1]!.target, '/v3/bill/downloadurl?token=sample%2Fpart%3D&k=1&k=2')
    invalid = true
    await assert.rejects(pay.bill.download(bill), ResponseValidationError)
    let now = fixed.now(),
      calls = 0
    const merchant = new Merchant(config, role)
    const exec = new Executor(
      {
        ...config,
        transport: {
          async send() {
            if (++calls === 1) return reply(metadata, 200, fixed.now() - 10)
            return new Response(Uint8Array.from(content))
          },
        },
      },
      merchant,
      { ...fixed, now: () => now },
    )
    const { bill: bills, profitSharing } = service
      ? new PartnerResources(exec)
      : new Resources(exec)
    const grant = await profitSharing.bills({ bill_date })
    now += 19
    assert.deepEqual(await bills.download(grant), content)
    now++
    await assert.rejects(bills.download(grant), RequestValidationError)
    assert.equal(calls, 2)
  })
}

test('子商户应用下的个人分账只依赖 sub_appid', async () => {
  const { appId: _id, ...withoutApp } = config
  let echoedApp = sub_appid
  const client = new PartnerClient({
    ...withoutApp,
    transport: {
      async send(r) {
        const body = JSON.parse(r.body!.toString())
        assert.equal(body.sub_appid, sub_appid)
        assert(!Object.hasOwn(body, 'appid'))
        return reply({
          ...finished,
          sub_mchid,
          sub_appid: echoedApp,
          receivers: [{ ...detail, ...user }],
        })
      },
    },
  })
  const input = { ...payload, sub_mchid, sub_appid, receivers: [user] }
  await client.profitSharing.orders.create(input)
  echoedApp = 'wx0000000000000777'
  await assert.rejects(client.profitSharing.orders.create(input), ResponseValidationError)
})

test('可分额度示例向下取整，扣除已分和预占金额，受净额与剩余金额共同限制', async () => {
  const input = { transaction_id, sub_mchid, paid: 1001, netLimit: 900, reserved: 200 }
  let ratio: unknown = { sub_mchid, max_ratio: 3333 }
  let unsplit_amount = 800
  let calls = 0
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        calls++
        if (req.target === row('v3.partner.profitSharing.remaining').target)
          return reply({ transaction_id, unsplit_amount })
        assert.equal(req.target, row('v3.partner.profitSharing.maxRatio').target)
        return reply(ratio)
      },
    },
  })
  for (const patch of [{ paid: 100.5 }, { paid: -1 }, { reserved: -1 }, { netLimit: 1002 }]) {
    await assert.rejects(availableForSharing(pay, { ...input, ...patch }), /本地金额不合法/)
  }
  assert.equal(calls, 0)
  assert.equal(await availableForSharing(pay, input), 133)
  assert.equal(await availableForSharing(pay, { ...input, reserved: 334 }), 0)
  ratio = { sub_mchid, max_ratio: 0 }
  assert.equal(await availableForSharing(pay, input), 0)
  ratio = { sub_mchid, max_ratio: 10000 }
  assert.equal(await availableForSharing(pay, input), 700)
  unsplit_amount = 100
  assert.equal(await availableForSharing(pay, input), 100)
  for (const patch of [
    { sub_mchid: '999' },
    { max_ratio: 10001 },
    { max_ratio: -1 },
    { max_ratio: 3.5 },
  ]) {
    ratio = { sub_mchid, max_ratio: 1, ...patch }
    await assert.rejects(pay.profitSharing.merchantConfigs({ sub_mchid }), ResponseValidationError)
  }
})

test('分账超时和补偿任务只查原单，核对本地收款明细并保留待处理状态', async () => {
  const sent: TransportRequest[] = []
  const saved = { ...payload, sub_mchid }
  const success = { ...finished, sub_mchid }
  let data: unknown = success
  const pay = new PartnerClient({
    ...config,
    timeout: 1_000,
    maxRetries: 3,
    transport: {
      async send(r) {
        sent.push(r)
        if (r.method === 'POST') return new Promise<Response>(() => {})
        return reply(data)
      },
    },
  })
  assert.deepEqual(await submitOrCheckSharing(pay, saved, true), success)
  assert.deepEqual(
    sent.map((r) => r.method),
    ['POST', 'GET'],
  )
  data = { ...success, state: 'PROCESSING', receivers: [] }
  assert.deepEqual(await submitOrCheckSharing(pay, saved, false), data)
  for (const patch of [{ amount: 10 }, { account: '1900000888' }, { description: '不同' }]) {
    data = { ...success, receivers: [{ ...detail, ...patch }] }
    await assert.rejects(submitOrCheckSharing(pay, saved, false), ResponseValidationError)
  }
  data = { ...success, receivers: [{ ...detail, account: sub_mchid }] }
  await assert.rejects(
    submitOrCheckSharing(pay, { ...saved, unfreeze_unsplit: true }, false),
    ResponseValidationError,
  )
  for (const req of sent.slice(1)) {
    assert.equal(req.method, 'GET')
    assert.equal(req.target, row('v3.partner.profitSharing.get').target)
  }
})

test('解冻是写操作，即使设置重试次数，超时也只提交一次', async () => {
  let calls = 0
  const pay = new WeChatPay({
    ...config,
    timeout: 200,
    maxRetries: 2,
    transport: {
      async send() {
        calls++
        return new Promise<Response>(() => {})
      },
    },
  })
  await assert.rejects(
    pay.profitSharing.orders.unfreeze({ ...query, description: '完结' }),
    TimeoutError,
  )
  assert.equal(calls, 1)
})

test('服务商分账账单示例限定子商户，保留授权链接的原始参数', async () => {
  const id = 'v3.partner.bills.profitSharing'
  const scoped = routes.find((r) => r.id === id && r.variant === 'subMerchant')!
  const content = Buffer.from('分账单号,金额\nPS1,25\n')
  const sent: string[] = []
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send(r) {
        sent.push(r.target)
        verifyRequest(r)
        if (sent.length === 1) return reply(scoped.success)
        return new Response(Uint8Array.from(gzipSync(content)))
      },
    },
  })
  assert.deepEqual(await downloadSharingBill(pay, sub_mchid, bill_date), content)
  assert.deepEqual(sent, [scoped.target, '/v3/bill/downloadurl?token=sample%2Fpart%3D&k=1&k=2'])
})
