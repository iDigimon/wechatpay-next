import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  HTTPError,
  WeChatPay,
  type PartnerType,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, verifyRequest } from '../helpers.js'
import {
  inspectLegacyAddress,
  retireLegacyAddress,
} from '../../examples/legacy-violation-address.js'

const expectedUrl = 'https://example.org/inbox'
const approved = { expectedUrl, migrationVerified: true } as const
const path = '/v3/merchant-risk-manage/violation-notifications'
const missing = () => reply({ code: 'NOT_FOUND', message: '旧通知地址未配置' }, 404)
const configured = () => reply({ notify_url: expectedUrl })
function fake(results: (Response | 'disconnect')[], partnerType: PartnerType = 'service_provider') {
  const calls: string[] = []
  const client = new PartnerClient({
    ...config,
    partnerType,
    transport: {
      async send(request: TransportRequest) {
        verifyRequest(request)
        assert.equal(request.target, path)
        assert.equal(request.body, undefined)
        calls.push(request.method)
        const result = results.shift()
        assert(result, '未预期的重试')
        if (result === 'disconnect') throw new Error(expectedUrl)
        return result
      },
    },
  })
  return { client, calls }
}

test('旧处置通知仅保留查询和删除，四种身份均能发送空正文，另外两种身份发出请求前被拒绝', async () => {
  assert(!('merchantRiskManage' in new WeChatPay(config)))
  for (const role of ['service_provider', 'bank', 'channel', 'payment_institution'] as const) {
    const { client, calls } = fake([configured(), reply(null, 204)], role)
    const api = client.merchantRiskManage.violationNotifications
    for (const key of ['create', 'set', 'update', 'modify']) assert(!(key in api))
    const { get, delete: remove } = api
    assert.equal((await get({})).notify_url, expectedUrl)
    assert.equal((await remove({}).withResponse()).response.status, 204)
    assert.deepEqual(calls, ['GET', 'DELETE'])
  }
  for (const role of ['platform', 'clearing'] as const) {
    const { client, calls } = fake([], role)
    await assert.rejects(client.merchantRiskManage.violationNotifications.get({}), PermissionError)
    await assert.rejects(
      client.merchantRiskManage.violationNotifications.delete({}),
      PermissionError,
    )
    assert.deepEqual(calls, [])
  }
})
test('地址只读应答允许未设置、专线 HTTP 和扩展，拒绝错误身份、查询串和回调注入', async () => {
  const { client, calls } = fake([])
  for (const method of [
    client.merchantRiskManage.violationNotifications.get,
    client.merchantRiskManage.violationNotifications.delete,
  ]) {
    for (const bad of [
      { notify_url: expectedUrl },
      { sp_mchid: config.mchId },
      { sub_mchid: '123' },
      { method: 'PUT' },
      null,
    ])
      await assert.rejects(method(bad as never), RequestValidationError)
  }
  assert.deepEqual(calls, [])
  for (const value of [
    {},
    { notify_url: 'http://10.1.2.3/notify', future: 'new' },
    { notify_url: expectedUrl, sp_mchid: config.mchId },
  ])
    assert.deepEqual(
      await fake([reply(value)]).client.merchantRiskManage.violationNotifications.get({}),
      value,
    )
  for (const bad of [
    ...[
      '',
      '/invalid',
      'ftp://bad.example',
      'https://bad.example/?a=1',
      'https://bad.example/#anchor',
      'https://name:pwd@bad.example',
      'https://bad.example:99999',
      'https://bad.example\\other',
      'https://a/' + 's'.repeat(247),
    ].map((notify_url) => ({ notify_url })),
    { sp_mchid: '123' },
    { sub_mchid: '123' },
    { mchid: config.mchId },
    { sub_appid: 'wxOther' },
  ])
    await assert.rejects(
      fake([reply(bad)]).client.merchantRiskManage.violationNotifications.get({}),
      ResponseValidationError,
    )
})
test('签名正确且为 NOT_FOUND 的 404 才确认无配置，204 删除后不重复提交', async () => {
  assert.deepEqual(await inspectLegacyAddress(fake([reply({})]).client), { state: 'unknown' })
  assert.deepEqual(await inspectLegacyAddress(fake([missing()]).client), { state: 'absent' })
  await assert.rejects(
    inspectLegacyAddress(fake([reply({ code: 'NO_AUTH' }, 403)]).client),
    APIError,
  )
  await assert.rejects(
    inspectLegacyAddress(fake([new Response('{"code":"NOT_FOUND"}', { status: 404 })]).client),
    HTTPError,
  )
  for (const [initial, state] of [
    [configured(), 'removed'],
    [missing(), 'absent'],
  ] as const) {
    const { client, calls } = fake([initial, reply(null, 204)])
    assert.deepEqual(await retireLegacyAddress(client, approved), { state })
    assert.deepEqual(calls, state === 'removed' ? ['GET', 'DELETE'] : ['GET'])
  }
})
test('未完成替代流程或旧地址漂移禁止停用，删除断连只补查而不重放', async () => {
  const noApproval = fake([])
  await assert.rejects(
    retireLegacyAddress(noApproval.client, { ...approved, migrationVerified: false } as never),
    /替代通知/,
  )
  assert.deepEqual(noApproval.calls, [])
  for (const first of [reply({}), reply({ notify_url: 'https://other.example' })]) {
    const { client, calls } = fake([first])
    await assert.rejects(retireLegacyAddress(client, approved), /原配置/)
    assert.deepEqual(calls, ['GET'])
  }
  for (const last of [configured(), reply({}), reply({ code: 'NO_AUTH' }, 403), missing()]) {
    const { client, calls } = fake([configured(), 'disconnect', last])
    const result = retireLegacyAddress(client, approved)
    if (last.status === 404) assert.deepEqual(await result, { state: 'absent' })
    else
      await assert.rejects(
        result,
        (err: unknown) =>
          err instanceof ConnectionError && !JSON.stringify(err).includes(expectedUrl),
      )
    assert.deepEqual(calls, ['GET', 'DELETE', 'GET'])
  }
})
