import assert from 'node:assert/strict'
import { privateDecrypt, publicEncrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  assignGuideBeforePayment,
  listStoreGuides,
  registerGuide,
  updateGuideMobile,
} from '../../examples/smart-guide.js'
import {
  ConnectionError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  WeChatPay,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, verifyRequest, v } from '../helpers.js'

const store_id = 128
const userid = 'A01'
const guide_id = 'WxGuide_1'
const sub_mchid = '1900000109'
const mobile = '13800000001'
const name = '门店员工'
const staff = { store_id, userid, guide_id }
const employee = {
  store_id,
  userid,
  name,
  mobile,
  corpid: 'wwExample',
  avatar: 'https://wx.qlogo.cn/test/0',
  qr_code: 'https://open.work.weixin.qq.com/wwopen/userQRCode?vcode=demo',
}
const plain = (cipher: string) =>
  privateDecrypt(v.platformPrivateKey, Buffer.from(cipher, 'base64')).toString()
const encrypt = (value: string) =>
  publicEncrypt(v.merchantPublicKey, Buffer.from(value)).toString('base64')
function mock(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const options = {
    ...config,
    maxRetries: 1,
    onRequest: (event: RequestDetails) => {
      logs.push(event)
    },
    transport: {
      async send(r: TransportRequest) {
        calls.push(r)
        verifyRequest(r)
        assert.equal(r.headers['Wechatpay-Serial'], v.platformId)
        const next = responses.shift()
        if (next instanceof Error) throw next
        if (next instanceof Response) return next
        return next === null ? reply(null, 204) : reply(next)
      },
    },
  }
  return { direct: new WeChatPay(options), partner: new PartnerClient(options), calls, logs }
}

test('手机号查询在每次 GET 尝试重新加密和签名，校验后解密姓名与号码', async () => {
  const row = { ...staff, name: encrypt(name), mobile: encrypt(mobile), extension: true }
  const { partner, calls, logs } = mock(new Response(null, { status: 503 }), {
    data: [row],
    limit: 10,
    offset: 0,
    total_count: 1,
  })
  const params = { store_id, sub_mchid, mobile }
  const { list } = partner.smartGuide.guides
  const result = await list(params)
  assert.deepEqual(result.data, [{ ...staff, name, mobile, extension: true }])
  assert.equal(calls.length, 2)
  assert.notEqual(calls[0]!.target, calls[1]!.target)
  for (const req of calls) {
    const query = new URLSearchParams(req.target.split('?')[1])
    assert(!req.target.includes(mobile))
    assert.equal(plain(query.get('mobile')!), mobile)
    assert.equal(query.get('sub_mchid'), sub_mchid)
    assert.equal(query.get('store_id'), '128')
    assert.equal(query.getAll('mobile').length, 1)
  }
  assert.equal(params.mobile, mobile)
  assert.deepEqual(
    logs.map((item) => item.attempt),
    [1, 2],
  )
  assert(!JSON.stringify(logs).includes(mobile))
  assert(!JSON.stringify(logs).includes(name))
})

test('列表先验签并核对每行归属，拒绝非密文、解密后格式错误或与筛选号码不符', async () => {
  const query = { store_id, sub_mchid, mobile }
  await assert.rejects(
    mock(new Response(JSON.stringify({ data: [{ name }] }))).partner.smartGuide.guides.list(query),
    SignatureError,
  )
  for (const row of [
    { mobile },
    { name },
    { mobile: encrypt('13800000002') },
    { mobile: encrypt('not a number') },
    { name: encrypt('  ') },
    { name: encrypt('李\n四') },
    { mchid: config.mchId },
    { sub_mchid: '11111' },
    { sp_mchid: '11111' },
    { store_id: 129 },
    { sub_appid: 'wxWrong' },
    { guide_id: '../other' },
  ]) {
    await assert.rejects(
      mock({ data: [row] }).partner.smartGuide.guides.list(query),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    mock({ data: [{ ...staff, userid: 'x' }] }).direct.smartGuide.guides.list({ store_id, userid }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({ data: [{ work_id: 'x' }] }).direct.smartGuide.guides.list({ store_id, work_id: 'P01' }),
    ResponseValidationError,
  )
  for (const response of [
    { guide_id: '..' },
    { guide_id, store_id: 99 },
    { guide_id, sub_mchid },
  ]) {
    await assert.rejects(
      mock(response).direct.smartGuide.guides.create(employee),
      ResponseValidationError,
    )
  }
})

test('门店查询最多 10 条，校验重复 ID 和回传的分页范围，允许可选字段缺省', async () => {
  const options = { sub_mchid, store_id, offset: 1, limit: 2 }
  for (const data of [
    { data: [staff, staff] },
    { data: [staff], offset: 0 },
    { data: [staff], limit: 3 },
    { data: [staff], limit: 11 },
    { data: [staff], total_count: 1 },
    { data: [staff, {}, {}] },
    { data: [staff], sub_mchid: '999' },
  ])
    await assert.rejects(
      mock(data).partner.smartGuide.guides.list(options),
      ResponseValidationError,
    )
  assert.deepEqual(await mock({}).partner.smartGuide.guides.list(options), {})
  const { partner, calls } = mock(
    { data: [staff, {}], offset: 1, total_count: 4 },
    { data: [{ ...staff, guide_id: 'WxGuide_2' }], offset: 3, total_count: 4 },
  )
  const received = []
  for await (const row of listStoreGuides(partner, options)) received.push(row)
  assert.equal(received.length, 3)
  assert.equal(calls.length, 2)
  assert(
    calls.every(
      (r) => r.target.includes('sub_mchid=' + sub_mchid) && r.target.includes('store_id=128'),
    ),
  )
  assert(calls[1]!.target.includes('offset=3'))
})

test('服务人员按店查询、注册、更新和分配均在签名前校验请求', async () => {
  const { direct, calls } = mock()
  const guides = direct.smartGuide.guides
  for (const invalid of [
    { store_id: 0 },
    { store_id, limit: 11 },
    { store_id, offset: -1 },
    { store_id, userid, work_id: 'P01' },
    { store_id, userid, mobile },
    { store_id, work_id: 'P01', mobile },
    { store_id, mobile: 'not a number' },
  ])
    await assert.rejects(guides.list(invalid as never), RequestValidationError)
  for (const patch of [
    { userid: 'u'.repeat(65) },
    { name: '李\n四' },
    { name: '名'.repeat(100) },
    { mobile: '1' },
    { qr_code: 'https:///' },
    { avatar: 'javascript:alert(1)' },
    { avatar: 'https://a@b/' },
    { group_qrcode: 'invalid' },
    { qr_code: 'https://[broken' },
  ])
    await assert.rejects(guides.create({ ...employee, ...patch }), RequestValidationError)
  for (const patch of [
    { guide_id },
    { guide_id, name: undefined },
    { guide_id, userid },
    { guide_id: '../bad', name },
    { guide_id: 'w'.repeat(65), mobile },
  ])
    await assert.rejects(guides.update(patch as never), RequestValidationError)
  for (const out_trade_no of ['', '!test', 'X'.repeat(33)])
    await assert.rejects(guides.assign({ guide_id, out_trade_no }), RequestValidationError)
  assert.equal(calls.length, 0)
})

test('注册和 PATCH 按字段加密，不覆盖未指定资料，分配仅带商户订单号及子商户号', async () => {
  const { direct, partner, calls } = mock({ guide_id }, null, null, null)
  await direct.smartGuide.guides.create(employee)
  const created = JSON.parse(calls[0]!.body!.toString())
  assert.equal(plain(created.name), name)
  assert.equal(plain(created.mobile), mobile)
  assert.equal(created.qr_code, employee.qr_code)
  assert.equal(employee.name, name)
  await updateGuideMobile(partner, sub_mchid, guide_id, mobile)
  const patch = calls[1]!
  assert.equal(patch.method, 'PATCH')
  assert.equal(patch.target, '/v3/smartguide/guides/' + guide_id)
  const changed = JSON.parse(patch.body!.toString())
  assert.equal(plain(changed.mobile), mobile)
  assert.deepEqual(Object.keys(changed).sort(), ['mobile', 'sub_mchid'])
  await direct.smartGuide.guides.update({ guide_id, avatar: 'http://wx.qlogo.cn/test/0' })
  const assignment = { guide_id, sub_mchid, out_trade_no: 'C4|order_1' }
  assert.equal(await assignGuideBeforePayment(partner, assignment, async () => false), false)
  assert.equal(await assignGuideBeforePayment(partner, assignment, async () => true), true)
  assert.equal(calls.length, 4)
  assert.deepEqual(JSON.parse(calls[3]!.body!.toString()), {
    sub_mchid,
    out_trade_no: assignment.out_trade_no,
  })
})

test('注册前先查门店员工和占用提交权，不因缺少总数或写请求断线再次注册', async () => {
  const { direct, calls } = mock(
    { data: [staff], total_count: 1 },
    {},
    { total_count: 0 },
    { total_count: 0 },
    { guide_id },
  )
  assert.equal(await registerGuide(direct, employee, async () => false), guide_id)
  await assert.rejects(
    registerGuide(direct, employee, async () => true),
    /核对门店/,
  )
  await assert.rejects(
    registerGuide(direct, employee, async () => false),
    /已有注册记录/,
  )
  assert.equal(await registerGuide(direct, employee, async () => true), guide_id)
  assert.deepEqual(
    calls.map((x) => x.method),
    ['GET', 'GET', 'GET', 'GET', 'POST'],
  )
  const unknown = mock({ total_count: 0 }, new Error('connection interrupted'))
  await assert.rejects(
    registerGuide(unknown.direct, employee, async () => true),
    ConnectionError,
  )
  assert.deepEqual(
    unknown.calls.map((x) => x.method),
    ['GET', 'POST'],
  )
})
