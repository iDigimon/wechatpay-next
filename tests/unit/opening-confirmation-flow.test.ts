import assert from 'node:assert/strict'
import { test } from 'node:test'
import { APIError, PartnerClient, type OpeningApplicationCreateParams } from '../../src/index.js'
import { config, reply, routes, verifyRequest } from '../helpers.js'
import {
  cancelOpeningConfirmation,
  checkOpeningConfirmation,
  startOpeningConfirmation,
  type SavedOpening,
} from '../../examples/opening-confirmations.js'

const base = '/v3/apply4subject/applyment'
const sub_mchid = '1900000002'
const input = routes.find(
  (row) => row.id === 'v3.partner.openingConfirmations.create' && row.variant === 'default',
)!.params as OpeningApplicationCreateParams
const request = { ...input, addition_info: { confirm_mchid_list: [sub_mchid] } }
const saved: SavedOpening = {
  business_code: input.business_code,
  sub_mchid,
  submittedAt: Date.now(),
}
const unauthorized = { authorize_state: 'AUTHORIZE_STATE_UNAUTHORIZED' }
const authorized = { authorize_state: 'AUTHORIZE_STATE_AUTHORIZED' }
const qrcode_data = Buffer.from('模拟小程序码').toString('base64')
const audit = { applyment_state: 'APPLYMENT_STATE_WAITTING_FOR_AUDIT' }
const passed = { applyment_state: 'APPLYMENT_STATE_PASSED', qrcode_data }
const rejected = { applyment_state: 'APPLYMENT_STATE_REJECTED', reject_reason: '需补正材料' }
const canceled = { applyment_state: 'APPLYMENT_STATE_CANCELED' }
const reserve = async () => true
const stateRequest = 'GET ' + base + '/merchants/' + sub_mchid + '/state'
const lookup = 'GET ' + base + '?business_code=' + saved.business_code

function mock(...results: unknown[]) {
  const sent: string[] = []
  const client = new PartnerClient({
    ...config,
    partnerType: 'channel',
    transport: {
      async send(req) {
        verifyRequest(req)
        sent.push(req.method + ' ' + req.target)
        const row = results.shift()
        assert(row, '不应产生额外调用')
        if (row instanceof Error) throw row
        return row instanceof Response ? row : reply(row)
      },
    },
  })
  return { client, sent }
}

test('开户示例先查门店授权，阻止串户、重复提交或未经批准的申请', async () => {
  const { client, sent } = mock(authorized, unauthorized)
  for (const confirm_mchid_list of [['1900000003'], [sub_mchid, '1900000003']])
    await assert.rejects(
      startOpeningConfirmation(
        client,
        sub_mchid,
        { ...request, addition_info: { confirm_mchid_list } },
        reserve,
      ),
      /同一门店/,
    )
  let calls = 0
  const deny = async () => {
    calls++
    return false
  }
  assert.deepEqual(await startOpeningConfirmation(client, sub_mchid, request, deny), {
    state: 'already-authorized',
  })
  assert.equal(calls, 0)
  await assert.rejects(startOpeningConfirmation(client, sub_mchid, request, deny), /已有申请/)
  assert.equal(calls, 1)
  assert.deepEqual(sent, [stateRequest, stateRequest])
})

test('提交前锁定原单，审核通过后单独复查门店授权，扫描小程序码不代表已完成', async () => {
  const applyment_id = '18446744073709551615'
  const { client, sent } = mock(
    unauthorized,
    '{"applyment_id":' + applyment_id + '}',
    passed,
    unauthorized,
    passed,
    authorized,
  )
  const result = await startOpeningConfirmation(
    client,
    sub_mchid,
    request,
    async (binding, snapshot) => {
      assert.deepEqual(sent, [stateRequest])
      assert.equal(binding.business_code, saved.business_code)
      assert.equal(binding.sub_mchid, sub_mchid)
      assert.deepEqual(snapshot, request)
      snapshot.business_code = 'changed'
      return true
    },
  )
  assert.equal(result.state, 'submitted')
  assert.equal(result.saved.applyment_id, applyment_id)
  assert.equal(result.saved.business_code, saved.business_code)
  assert.deepEqual(await checkOpeningConfirmation(client, result.saved), {
    state: 'scan',
    ...passed,
  })
  assert.deepEqual(await checkOpeningConfirmation(client, result.saved), { state: 'complete' })
  const query = 'GET ' + base + '?applyment_id=' + applyment_id
  assert.deepEqual(sent, [
    stateRequest,
    'POST ' + base + '/',
    query,
    stateRequest,
    query,
    stateRequest,
  ])
})

test('提交断连或系统异常只按原编号补查一次，权限拒绝直接返回错误', async () => {
  for (const failure of [new Error('断连'), reply({ code: 'SYSTEM_ERROR' }, 500)]) {
    const { client, sent } = mock(unauthorized, failure, audit)
    const result = await startOpeningConfirmation(client, sub_mchid, request, reserve)
    assert.equal(result.state, 'queried')
    assert.deepEqual(result.progress, { state: 'auditing' })
    assert.deepEqual(sent, [stateRequest, 'POST ' + base + '/', lookup])
  }
  const { client, sent } = mock(unauthorized, reply({ code: 'NO_AUTH' }, 403))
  await assert.rejects(startOpeningConfirmation(client, sub_mchid, request, reserve), APIError)
  assert.deepEqual(sent, [stateRequest, 'POST ' + base + '/'])
})

test('以微信支付单号补查仍核对本地业务申请编号，不向错单展示码或发送撤销', async () => {
  const binding = { ...saved, applyment_id: '20000011111' }
  const wrong = { business_code: 'OTHER' }
  const { client, sent } = mock({ ...passed, ...wrong }, unauthorized, { ...rejected, ...wrong })
  await assert.rejects(checkOpeningConfirmation(client, binding), /原单不符/)
  await assert.rejects(cancelOpeningConfirmation(client, binding, reserve), /原单不符/)
  const query = 'GET ' + base + '?applyment_id=' + binding.applyment_id
  assert.deepEqual(sent, [query, stateRequest, query])
})

test('审批状态和码的有效期分开判断，已冻结或已驳回时不向原联系人转交码或驳回详情', async () => {
  for (const [applyment_state, state] of [
    ['APPLYMENT_STATE_EDITTING', 'review-original'],
    ['APPLYMENT_STATE_FREEZED', 'verify-contact'],
    ['APPLYMENT_STATE_REJECTED', 'review-rejection'],
    ['APPLYMENT_STATE_CANCELED', 'canceled'],
  ]) {
    const { client, sent } = mock({ applyment_state, qrcode_data, reject_reason: '需复核' })
    assert.deepEqual(await checkOpeningConfirmation(client, saved), { state })
    assert.deepEqual(sent, [lookup])
  }
  for (const applyment_state of [
    'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_CONTACT',
    'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_LEGALPERSON',
  ]) {
    const scan = { applyment_state, qrcode_data }
    const { client, sent } = mock({ applyment_state }, scan, scan)
    assert.deepEqual(await checkOpeningConfirmation(client, saved), { state: 'await-code' })
    assert.deepEqual(await checkOpeningConfirmation(client, saved), { state: 'scan', ...scan })
    const expired = { ...saved, submittedAt: Date.now() - 30 * 86400000 }
    assert.deepEqual(await checkOpeningConfirmation(client, expired), { state: 'verify-expiry' })
    assert.deepEqual(sent, [lookup, lookup, lookup])
  }
})

test('未批准、已授权、审核通过或已经作废时都不发送撤销请求', async () => {
  const { client, sent } = mock(
    authorized,
    unauthorized,
    passed,
    unauthorized,
    canceled,
    unauthorized,
    rejected,
  )
  await assert.rejects(cancelOpeningConfirmation(client, saved, reserve), /门店已授权/)
  await assert.rejects(cancelOpeningConfirmation(client, saved, reserve), /申请状态/)
  assert.equal(await cancelOpeningConfirmation(client, saved, reserve), true)
  await assert.rejects(
    cancelOpeningConfirmation(client, saved, async () => false),
    /撤销授权/,
  )
  assert(sent.every((call) => call.startsWith('GET ')))
})

test('撤销结果以原单作废为准，204 和断连都须复查，未决时不重复操作', async () => {
  const applyment_id = '20000011111'
  const key = { ...saved, applyment_id }
  const query = 'GET ' + base + '?applyment_id=' + applyment_id
  for (const [outcome, next, confirmed] of [
    [reply(null, 204), canceled, true],
    [new Error('断连'), rejected, false],
  ] as const) {
    const { client, sent } = mock(unauthorized, rejected, outcome, next)
    const result = await cancelOpeningConfirmation(client, key, async (binding, state) => {
      assert.deepEqual(binding, key)
      assert.equal(state, 'APPLYMENT_STATE_REJECTED')
      assert.deepEqual(sent, [stateRequest, query])
      return true
    })
    assert.equal(result, confirmed)
    assert.deepEqual(sent, [
      stateRequest,
      query,
      'POST ' + base + '/' + applyment_id + '/cancel',
      query,
    ])
  }
})
