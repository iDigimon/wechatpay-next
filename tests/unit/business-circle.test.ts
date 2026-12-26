import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  checkMemberPoints,
  reportMemberPoints,
  syncMemberParking,
} from '../../examples/business-circle.js'
import {
  WeChatPay,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  ConnectionError,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, routes, run, reply, verifyRequest } from '../helpers.js'

const appid = 'wxbrand12345678'
const openid = 'oMember-001'
const member = { appid, openid }
const brandid = 123
const sub_mchid = '1900000109'
const brand = { ...member, brandid }
const time = '2025-10-01T14:23:00.123+08:00'
const points = {
  ...member,
  transaction_id: 'TX001',
  points_update_time: time,
  earn_points: true,
  increased_points: 32,
} as const
const parking = { ...brand, plate_number: '粤B888888', state: 'OUT', time } as const
const authorized = { openid, authorize_state: 'AUTHORIZED' }
function mock(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const options = {
    ...config,
    onRequest: (event: RequestDetails) => {
      logs.push(event)
    },
    transport: {
      async send(r: TransportRequest) {
        calls.push(r)
        verifyRequest(r)
        const next = responses.shift()
        if (next instanceof Error) throw next
        return next === null ? reply(null, 204) : reply(next)
      },
    },
  }
  return { direct: new WeChatPay(options), partner: new PartnerClient(options), calls, logs }
}

test('智慧商圈与支付即服务的两种客户端按调用资格和子商户号隔离', async () => {
  const partnerRows = routes.filter(
    (row) =>
      /^v3\.partner\.(businessCircle|smartGuide)\./.test(row.id) && row.variant === 'default',
  )
  assert.equal(partnerRows.length, 8)
  const directRows = routes.filter(
    (row) => /^v3\.(businessCircle|smartGuide)\./.test(row.id) && row.variant === 'default',
  )
  assert.equal(directRows.length, 8)
  let sent = 0
  const transport = {
    async send() {
      sent++
      return reply(null, 204)
    },
  }
  for (const partnerType of partnerTypes) {
    const client = new PartnerClient({ ...config, partnerType, transport })
    for (const row of partnerRows) {
      if (partnerType !== 'service_provider') {
        await assert.rejects(run(client, row.id, row.params), PermissionError)
        continue
      }
      const { sub_mchid: _, ...missing } = row.params
      for (const data of [
        missing,
        { ...row.params, sub_mchid: config.mchId },
        { ...row.params, sp_mchid: config.mchId },
      ])
        await assert.rejects(run(client, row.id, data), RequestValidationError)
    }
  }
  const merchant = new WeChatPay({ ...config, transport })
  for (const row of directRows)
    await assert.rejects(
      run(merchant, row.id, { ...row.params, sub_mchid }),
      RequestValidationError,
    )
  assert.equal(sent, 0)
})

test('微信支付积分和统收积分条件分开校验，未积分必须说明原因', async () => {
  const { direct, partner, calls } = mock(null, null, null)
  const notify = direct.businessCircle.points.notify
  const { appid: _, openid: __, ...base } = points
  const unified = { ...base, point_type: 'UNIFIED_MCH_POINTS', shop_name: '店铺' } as const
  for (const input of [
    base,
    { ...base, appid },
    { ...base, openid },
    { ...base, point_type: 'UNIFIED_MCH_POINTS' },
    { ...unified, appid },
    { ...points, appid: 'bad id' },
    { ...points, openid: '../bad' },
    { ...points, transaction_id: 'Tx*\n' },
    { ...points, increased_points: -1 },
    { ...points, increased_points: 0 },
    { ...points, increased_points: 0.2 },
    { ...points, total_points: -1 },
    { ...points, earn_points: false, increased_points: 0 },
    { ...points, earn_points: false, no_points_remarks: '不积分' },
    { ...points, points_update_time: '2026-02-29T00:00:00Z' },
    { ...points, points_update_time: '2025-10-01T00:00:00.123456789+08:00' },
  ])
    await assert.rejects(notify(input as never), RequestValidationError)
  assert.equal(calls.length, 0)
  await notify({ ...points, point_type: 'WECHATPAY_POINTS' })
  await notify({ ...unified, earn_points: false, increased_points: 0, no_points_remarks: '不积分' })
  await partner.businessCircle.points.notify({ ...unified, sub_mchid, appid, openid })
  assert.equal(calls.length, 3)
  assert.equal(JSON.parse(calls[1]!.body!.toString()).earn_points, false)
  assert.deepEqual(JSON.parse(calls[2]!.body!.toString()), { ...unified, sub_mchid, appid, openid })
})

test('授权查询核对活动 AppID、OpenID、商户身份和时间格式，支持扩展字段', async () => {
  const value = { ...authorized, appid, mchid: config.mchId, extension: true }
  const { direct, partner, calls } = mock(value, {
    ...authorized,
    sp_mchid: config.mchId,
    sub_mchid,
    appid,
  })
  assert.deepEqual(await direct.businessCircle.userAuthorizations(member), value)
  await partner.businessCircle.userAuthorizations({ ...member, sub_mchid })
  assert.equal(
    calls[0]!.target,
    '/v3/businesscircle/user-authorizations/oMember-001?appid=wxbrand12345678',
  )
  assert.equal(calls[1]!.target, calls[0]!.target + '&sub_mchid=' + sub_mchid)
  for (const patch of [
    { appid: 'wxOther' },
    { openid: 'other' },
    { mchid: '111' },
    { sp_mchid: '999' },
    { sub_mchid: '888' },
    { sub_appid: 'wxOther' },
    { authorize_state: 'IN_PROGRESS' },
    { authorize_time: 'not-a-time' },
    { deauthorize_time: '2025-10-01T00:00:00.123456789+08:00' },
  ]) {
    const c = mock({ ...authorized, ...patch }).partner.businessCircle
    await assert.rejects(c.userAuthorizations({ ...member, sub_mchid }), ResponseValidationError)
  }
})

test('待积分状态缺失需保留未知，未授权时不继续请求', async () => {
  const { direct, calls } = mock(
    { openid, authorize_state: 'UNAUTHORIZED' },
    { openid, authorize_state: 'DEAUTHORIZED' },
    authorized,
    { points_commit_status: 'PENDING' },
    authorized,
    { points_commit_status: 'FINISHED' },
    authorized,
    {},
  )
  for (const state of ['UNAUTHORIZED', 'DEAUTHORIZED', 'PENDING', 'FINISHED', 'UNKNOWN'])
    assert.equal(await checkMemberPoints(direct, brand), state)
  assert.equal(calls.length, 8)
  await assert.rejects(
    mock({ brandid: 456 }).direct.businessCircle.users.points.commitStatus(brand),
    ResponseValidationError,
  )
  for (const update of [
    { brandid: 0 },
    { brandid: 1.1 },
    { brandid: Number.MAX_SAFE_INTEGER + 1 },
    { openid: '.' },
    { openid: 'x'.repeat(129) },
    { appid: 'x'.repeat(129) },
  ])
    await assert.rejects(
      direct.businessCircle.users.points.commitStatus({ ...brand, ...update }),
      RequestValidationError,
    )
  assert.equal(calls.length, 8)
})

test('停车仅提交合法车牌和非未来时间，示例先验授权，日志不含会员和车牌', async () => {
  const { partner, calls, logs } = mock(
    { openid, authorize_state: 'UNAUTHORIZED' },
    authorized,
    null,
  )
  for (const value of [
    { plate_number: 'A1234567' },
    { plate_number: '粤b123' },
    { plate_number: '粤A-001' },
    { plate_number: '车A12345' },
    { plate_number: '粤' },
    { state: 'LEAVE' },
    { time: '2099-01-01T00:00:00Z' },
    { time: '2025-13-01T00:00:00Z' },
    { appid: 'A'.repeat(33) },
    { sub_mchid: '1'.repeat(33) },
  ])
    await assert.rejects(
      partner.businessCircle.parkings({ ...parking, sub_mchid, ...value } as never),
      RequestValidationError,
    )
  assert.equal(calls.length, 0)
  assert.equal(await syncMemberParking(partner, { ...parking, sub_mchid }), false)
  assert.equal(await syncMemberParking(partner, { ...parking, sub_mchid }), true)
  assert.equal(calls.length, 3)
  assert.deepEqual(JSON.parse(calls[2]!.body!.toString()), { ...parking, sub_mchid })
  for (const keyword of [openid, appid, parking.plate_number, sub_mchid])
    assert(!JSON.stringify(logs).includes(keyword))
})

test('积分示例按商户和原支付单防重，断线后不重传', async () => {
  const { direct, partner, calls } = mock(null, new Error('socket closed'))
  const saved = new Set<string>()
  const reserve = async (row: typeof points | { transaction_id: string; sub_mchid?: string }) => {
    const key = ('sub_mchid' in row ? row.sub_mchid : config.mchId) + '/' + row.transaction_id
    if (saved.has(key)) return false
    saved.add(key)
    return true
  }
  assert.equal(
    await reportMemberPoints(direct.businessCircle.points.notify, points, reserve),
    'reported',
  )
  assert.equal(
    await reportMemberPoints(direct.businessCircle.points.notify, points, reserve),
    'alreadyReserved',
  )
  const subPoints = { ...points, sub_mchid }
  await assert.rejects(
    reportMemberPoints(partner.businessCircle.points.notify, subPoints, reserve),
    ConnectionError,
  )
  assert.equal(
    await reportMemberPoints(partner.businessCircle.points.notify, subPoints, reserve),
    'alreadyReserved',
  )
  assert.equal(calls.length, 2)
})
