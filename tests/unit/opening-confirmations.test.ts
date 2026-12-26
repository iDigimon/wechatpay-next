import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type OpeningApplicationCreateParams,
  type PartnerType,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, contracts, reply, routes, run, verifyRequest } from '../helpers.js'

const prefix = 'v3.partner.openingConfirmations.'
const allowed = ['channel', 'bank', 'payment_institution']
const sub_mchid = '1900000002'
const original = { business_code: '1900000001_OPEN_001' }
const maxId = '18446744073709551615'
const confirmed = { authorize_state: 'AUTHORIZE_STATE_AUTHORIZED' }
const review = { applyment_state: 'APPLYMENT_STATE_PASSED' }
const input = routes.find((r) => r.id === prefix + 'create' && r.variant === 'default')!
  .params as OpeningApplicationCreateParams

function setup(responses: unknown[], partnerType?: PartnerType) {
  const sent: TransportRequest[] = []
  // 特意不配置 AppID，三个身份均使用签名方凭据，无需门店私钥。
  const { mchId, merchantPrivateKey, merchantSerialNo, platformKeys } = config
  const client = new PartnerClient({
    mchId,
    merchantPrivateKey,
    merchantSerialNo,
    platformKeys,
    ...(partnerType && { partnerType }),
    transport: {
      async send(request) {
        sent.push(request)
        verifyRequest(request)
        assert(responses.length, '意外请求')
        const next = responses.shift()
        return next instanceof Response ? next : reply(next)
      },
    },
  })
  return { client, api: client.apply4subject.applyment, sent }
}

test('开户意愿的四个操作限定三类合作伙伴，默认身份、直连、平台和清算不获准', async () => {
  const ops = contracts.filter((c) => c.id.startsWith(prefix))
  assert.equal(ops.length, 4)
  assert(!('apply4subject' in new WeChatPay(config)))
  for (const { id, role, partnerTypes: permitted, status } of ops) {
    assert.equal(role, 'partner')
    assert.deepEqual(permitted, allowed)
    for (const actor of [undefined, ...partnerTypes]) {
      const sample = routes.find((r) => r.id === id && r.partnerType === actor)
      const { client, sent } = setup(sample ? [reply(sample.success, status)] : [], actor)
      if (actor && allowed.includes(actor)) {
        assert(sample)
        assert.deepEqual(await run(client, id, sample.params), sample.success ?? undefined)
        assert.equal(sent.length, 1)
      } else {
        // 不读取、校验或加密无权提交的申请，也不访问网络。
        await assert.rejects(run(client, id, {}), PermissionError)
        assert.equal(sent.length, 0)
      }
    }
  }
})

test('关联图片上传仍受其专页角色限制，三类开户调用方不能借用普通服务商权限', async () => {
  for (const actor of ['bank', 'payment_institution', 'channel'] as const) {
    const { client, sent } = setup([], actor)
    await assert.rejects(
      client.merchant.media.upload({ filename: 'proof.jpg', file: Buffer.of(1) }),
      PermissionError,
    )
    assert.equal(sent.length, 0)
  }
})

test('审核和撤销共用至少一个编号的规则，拒绝路径注入、身份覆盖和越界整数', async () => {
  const { api, sent } = setup([], 'channel')
  for (const method of [api.get, api.cancel]) {
    for (const bad of [
      {},
      { channel_id: '11', ...original },
      { sub_mchid, ...original },
      { mchid: config.mchId, ...original },
      ...['', 'a/b', 'x?key', '..', 'a-b', 'a'.repeat(129), '中文'].map((business_code) => ({
        business_code,
      })),
      ...[
        0,
        '0',
        '001',
        1.1,
        -1,
        Number.MAX_SAFE_INTEGER + 1,
        '18446744073709551616',
        '1e2',
        false,
      ].map((applyment_id) => ({ ...original, applyment_id })),
    ])
      await assert.rejects(method(bad as never), RequestValidationError)
  }
  for (const params of [
    {},
    { sub_mchid: config.mchId },
    { sub_mchid: 'a/b' },
    { sub_mchid, channel_id: '111' },
    { sub_mchid: '1'.repeat(33) },
  ])
    await assert.rejects(api.merchants.state(params as never), RequestValidationError)
  assert.equal(sent.length, 0)
})

test('授权、审核和提交都核实已回显的签名方、渠道、子商户和原单', async () => {
  const { api } = setup(
    [{ ...confirmed, sub_mchid, channel_id: config.mchId, sp_mchid: config.mchId }],
    'channel',
  )
  assert.equal(
    (await api.merchants.state({ sub_mchid })).authorize_state,
    confirmed.authorize_state,
  )
  for (const extra of [
    { authorize_state: 'AUTHORIZED' },
    { authorize_state: review.applyment_state },
    { sub_mchid: '2' },
    { sub_appid: 'wx2' },
    { mch_id: '123' },
    { sub_mch_id: '1' },
    { mchid: config.mchId },
    { sp_mchid: '2' },
    { channel_id: '2' },
    { business_code: 'a/b' },
    { business_code: 123 },
  ])
    await assert.rejects(
      setup([{ ...confirmed, ...extra }], 'channel').api.merchants.state({ sub_mchid }),
      ResponseValidationError,
    )
  const dual = { ...original, applyment_id: '123' }
  for (const extra of [
    { business_code: 'wrong' },
    { applyment_id: '124' },
    { applyment_id: 0 },
    { applyment_id: 1.5 },
    { sub_mchid },
    { channel_id: '2' },
  ])
    await assert.rejects(
      setup([{ ...review, ...extra }], 'bank').api.get(dual),
      ResponseValidationError,
    )
  const echoed = {
    ...review,
    business_code: dual.business_code,
    applyment_id: 123,
    future_value: 'preserved',
  }
  assert.deepEqual(await setup([echoed], 'payment_institution').api.get(dual), echoed)
  const bankInput = { ...input, channel_id: '9901' }
  const accepted = { ...original, applyment_id: 123, sub_mchid, channel_id: '9901' }
  assert.deepEqual(await setup([accepted], 'bank').api.create(bankInput), accepted)
  for (const extra of [
    { channel_id: '9902' },
    { sub_mchid: '123' },
    { sub_mchid: config.mchId },
    { sub_mchid: 1 },
    { business_code: 'wrong' },
  ])
    await assert.rejects(
      setup([{ ...accepted, ...extra }], 'bank').api.create(bankInput),
      ResponseValidationError,
    )
})

test('保留 uint64 最大编号，按原值查询及撤销，拒绝越界、零和被舍入的编号', async () => {
  const raw = '{"applyment_id":' + maxId + '}'
  const { api, sent } = setup(
    [
      raw,
      '{"applyment_state":"APPLYMENT_STATE_EDITTING","applyment_id":' + maxId + '}',
      reply(null, 204),
    ],
    'channel',
  )
  const { create, get, cancel } = api
  const { applyment_id } = await create(input)
  assert.equal(applyment_id, maxId)
  assert.equal((await get({ applyment_id })).applyment_id, maxId)
  await cancel({ applyment_id })
  assert.deepEqual(
    sent.map((r) => r.target),
    [
      '/v3/apply4subject/applyment/',
      '/v3/apply4subject/applyment?applyment_id=' + maxId,
      '/v3/apply4subject/applyment/' + maxId + '/cancel',
    ],
  )
  assert.equal(sent[2]!.body, undefined)
  for (const token of [
    '0',
    '"0"',
    '"0001"',
    '-1',
    '18446744073709551616',
    '9007199254740991.01',
    '"1e2"',
  ])
    await assert.rejects(
      setup(['{"applyment_id":' + token + '}'], 'channel').api.create(input),
      ResponseValidationError,
    )
})

test('按照官方拼写校验审核状态，区分驳回字段、小程序码和授权状态', async () => {
  const sample = {
    ...review,
    qrcode_data: 'cGFnZXMvYXBwbHk=',
    reject_param: 'merchant_name',
    reject_reason: '合成数据',
  }
  assert.deepEqual(await setup([sample], 'channel').api.get(original), sample)
  for (const fields of [
    { applyment_state: 'APPLYMENT_STATE_WAITING_FOR_AUDIT' },
    { applyment_state: confirmed.authorize_state },
    { qrcode_data: 'not-a-code' },
    { qrcode_data: 'abcd='.repeat(6001) },
    { qrcode_data: 42 },
    { reject_reason: 'a'.repeat(1025) },
    { reject_param: 'a'.repeat(257) },
  ])
    await assert.rejects(
      setup([{ ...review, ...fields }], 'bank').api.get(original),
      ResponseValidationError,
    )
})

test('撤销没有 JSON 正文，双号都参与签名，平台拒绝时不将申请详情带入错误', async () => {
  const dual = { applyment_id: 20000011111, ...original }
  const { api, sent } = setup([reply({ code: 'NO_AUTH', message: '内部审核意见' }, 403)], 'bank')
  await assert.rejects(
    api.cancel(dual, { maxRetries: 3 }),
    (e: unknown) =>
      e instanceof APIError &&
      e.status === 403 &&
      e.code === 'NO_AUTH' &&
      !JSON.stringify(e).includes('内部审核意见'),
  )
  assert.equal(sent.length, 1)
  assert.equal(
    sent[0]!.target,
    '/v3/apply4subject/applyment/1900000001_OPEN_001/cancel?applyment_id=20000011111',
  )
  assert.equal(sent[0]!.body, undefined)
})
