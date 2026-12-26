import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  WeChatPay,
  type EcommerceSubjectChangeCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import { ExampleSubjectChange } from '../../examples/ecommerce-subject-changes.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const row = (method: string, variant = 'default') =>
  routes.find(
    (r) => r.id === 'v3.partner.ecommerce.subjectChanges.' + method && r.variant === variant,
  )!
const input = row('create').params as EcommerceSubjectChangeCreateParams
const { merchant_code, out_request_no, business_license_info: license } = input
const key = { merchant_code, out_request_no }
const apply_id = row('getByApplyId').params.apply_id as string
const receipt = { apply_id }
const processing = row('getByApplyId').success!
const rejected = row('getByOutRequestNo').success!
const holder = input.legal_person_info!
const owner = input.ubo_info_list![0]!
const holderAsOwner = {
  ...owner,
  id_doc_type: 'IDENTIFICATION_TYPE_IDCARD' as const,
  card_back: 'ownerBack',
  card_number: '440300199001010024',
}
const owners = row('create', 'beneficiaries').params as EcommerceSubjectChangeCreateParams
const agency = row('create', 'certificate').params as EcommerceSubjectChangeCreateParams
const state = (name: string) => ({ ...key, ...receipt, state: 'APPLYMENT_STATE_' + name })

function sequence(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const partner = new PartnerClient({
    ...config,
    maxRetries: 2,
    transport: {
      async send(req) {
        calls.push(req)
        const response = responses.shift()
        if (response instanceof Error) throw response
        if (response instanceof Response) return response
        return reply(response)
      },
    },
  })
  return { partner, calls, api: partner.mchAlterApply.mchSubjectAlterApplyment }
}

test('主体变更仅允许普通服务商和平台商户，商户号与业务编号必须成对查询', async () => {
  assert(!('mchAlterApply' in new WeChatPay(config)))
  for (const partnerType of ['clearing', 'channel', 'bank', 'payment_institution'] as const) {
    const { create, get, revoke } = new PartnerClient({ ...config, partnerType }).mchAlterApply
      .mchSubjectAlterApplyment
    for (const call of [create(input), get(key), get(receipt), revoke(receipt)])
      await assert.rejects(call, PermissionError)
  }
  const { api, calls } = sequence()
  for (const params of [
    {},
    { merchant_code },
    { out_request_no },
    { ...key, apply_id },
    { apply_id, out_request_no },
    { ...key, merchant_code: 'WX' },
    { ...key, out_request_no: 'bad/number' },
    { ...key, out_request_no: 'a'.repeat(65) },
    { apply_id: '1'.repeat(33) },
    { apply_id: 123 },
  ])
    await assert.rejects(api.get(params as never), RequestValidationError)
  for (const bad of ['..', '.', 'a b', 'a/b', 'bad\\id', 'a'.repeat(65)]) {
    await assert.rejects(api.revoke({ apply_id: bad }), RequestValidationError)
    await assert.rejects(api.get({ apply_id: bad }), RequestValidationError)
  }
  await assert.rejects(api.revoke({ ...receipt, merchant_code } as never), RequestValidationError)
  assert.equal(calls.length, 0)
})

test('平台商户提交法人及多名受益人时逐人加密，保留原入参与非敏感资料', async () => {
  const sent: TransportRequest[] = [],
    logs: unknown[] = []
  const { appId: _, ...withoutApp } = config
  const api = new PartnerClient({
    ...withoutApp,
    partnerType: 'platform',
    onRequest: (e) => {
      logs.push(e)
    },
    transport: {
      async send(req) {
        sent.push(req)
        return reply(receipt)
      },
    },
  }).mchAlterApply.mchSubjectAlterApplyment
  const original = { ...input, ubo_info_list: [owner, holderAsOwner] }
  const snapshot = structuredClone(original)
  await api.create(original)
  assert.deepEqual(snapshot, original)
  const request = sent[0]!
  verifyRequest(request)
  assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
  const raw = request.body!.toString()
  const wire = JSON.parse(raw)
  for (const item of [wire.legal_person_info, ...wire.ubo_info_list]) {
    for (const field of ['card_name', 'card_number', 'card_address']) {
      const cipher = Buffer.from(item[field], 'base64')
      assert.equal(cipher.length, 256)
      item[field] = privateDecrypt(
        { key: v.platformPrivateKey, oaepHash: 'sha1' },
        cipher,
      ).toString()
    }
  }
  assert.deepEqual(wire, snapshot)
  for (const secret of [
    holder.card_number!,
    owner.card_name,
    holderAsOwner.card_number,
    holderAsOwner.card_address,
  ]) {
    assert(!raw.includes(secret))
    assert(!JSON.stringify(logs).includes(secret))
  }
  assert(!JSON.stringify(logs).includes(out_request_no))
})

test('主体资料按变更范围、证照、机构与经办人分支校验', async () => {
  const { api, calls } = sequence()
  const { ubo_info_list: _, ...withoutOwners } = input
  const { organization_type: __, ...withoutType } = input
  const { finance_institution: ___, ...withoutFinance } = input
  const { legal_person_info: ____, ...withoutHolder } = input
  const { card_back: _____, ...withoutBack } = holder
  const { as_ubo: ______, ...withoutBeneficiaryFlag } = holder
  const { card_address: _______, ...withoutAddress } = holder
  const finance = { finance_type: 'FINANCE_TYPE_INSURANCE', finance_license_pics: ['proof'] }
  const tooMany = Array(6).fill('media')
  for (const params of [
    { ...input, merchant_code: 'other' },
    { ...input, out_request_no: 'not-valid' },
    { ...input, sp_mchid: '1' },
    withoutType,
    withoutFinance,
    withoutHolder,
    withoutOwners,
    { ...owners, finance_institution: false },
    { ...key, alter_scope: 'ALTER_SCOPE_UBO' },
    { ...owners, organization_type: 'SUBJECT_TYPE_MICRO' },
    { ...input, alter_scope: 'ALTER_SCOPE_BUSINESS_CERT' },
    { ...input, finance_institution: true },
    { ...input, finance_institution_info: finance },
    {
      ...input,
      finance_institution: true,
      finance_institution_info: { ...finance, finance_license_pics: tooMany },
    },
    { ...input, certificate_info: agency.certificate_info },
    { ...input, organization_type: 'SUBJECT_TYPE_OTHERS' },
    { ...input, business_license_info: { ...license, license_number: '123456789123456' } },
    { ...input, business_license_info: { ...license, license_copy: 'a'.repeat(257) } },
    { ...input, business_license_info: { ...license, license_period_begin: '2024-02-30' } },
    {
      ...input,
      business_license_info: {
        ...license,
        license_period_begin: '2024-02-01',
        license_period_end: '2024-01-31',
      },
    },
    { ...withoutOwners, organization_type: 'SUBJECT_TYPE_INDIVIDUAL' },
    { ...input, legal_person_info: agency.legal_person_info },
    {
      ...agency,
      certificate_info: { ...agency.certificate_info, cert_type: 'CERTIFICATE_TYPE_2388' },
    },
    { ...agency, certificate_info: { ...agency.certificate_info, cert_number: '123' } },
    { ...agency, certificate_info: { ...agency.certificate_info, cert_copy: 'a'.repeat(257) } },
    { ...agency, legal_person_info: { id_holder_type: 'SUPER' } },
    { ...agency, legal_person_info: { ...agency.legal_person_info, card_back: 'photo' } },
    { ...agency, legal_person_info: { ...agency.legal_person_info, card_address: '示例街道' } },
    { ...agency, legal_person_info: { ...agency.legal_person_info, as_ubo: true } },
    {
      ...agency,
      legal_person_info: { ...agency.legal_person_info, authorize_letter_copy: 'a'.repeat(257) },
    },
    { ...agency, legal_person_info: { ...owner, id_holder_type: 'LEGAL' } },
    { ...input, legal_person_info: withoutBack },
    { ...input, legal_person_info: withoutBeneficiaryFlag },
    { ...input, legal_person_info: withoutAddress },
    { ...input, legal_person_info: { ...holder, authorize_letter_copy: 'photo' } },
    { ...input, legal_person_info: { ...holder, card_name: '张' } },
    { ...input, legal_person_info: { ...holder, card_address: '12号' } },
    { ...input, legal_person_info: { ...holder, card_number: 'wrong' } },
    { ...input, legal_person_info: { ...holder, card_back: 'a'.repeat(257) } },
    { ...input, ubo_info_list: [{ ...holderAsOwner, card_number: '440300199001010021' }] },
    { ...input, ubo_info_list: [{ ...owner, card_front: 'X'.repeat(257) }] },
    { ...input, ubo_info_list: Array(5).fill(owner) },
    {
      ...input,
      legal_person_info: { ...holder, as_ubo: true },
      ubo_info_list: Array(4).fill(owner),
    },
    { ...input, addition: { agency_prove: tooMany } },
  ])
    await assert.rejects(api.create(params as never), RequestValidationError)
  assert.equal(calls.length, 0)
})

test('个体工商户、事业单位、社会组织、小微、金融企业分别提交对应资料', async () => {
  const { api, calls } = sequence(...Array(6).fill(receipt))
  const { ubo_info_list: _, business_license_info: __, ...base } = input
  const { as_ubo: ___, ...person } = holder
  const { create } = api
  await create({
    ...base,
    organization_type: 'SUBJECT_TYPE_INDIVIDUAL',
    business_license_info: {
      ...license!,
      merchant_name: '示例商铺',
      license_number: '123456789123456',
    },
    legal_person_info: person,
  })
  await create({ ...base, organization_type: 'SUBJECT_TYPE_MICRO', legal_person_info: person })
  await create({
    ...agency,
    organization_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED',
    certificate_info: { ...agency.certificate_info!, cert_type: 'CERTIFICATE_TYPE_2388' },
  })
  await create({
    ...agency,
    organization_type: 'SUBJECT_TYPE_OTHERS',
    certificate_info: {
      ...agency.certificate_info!,
      cert_type: 'CERTIFICATE_TYPE_2400',
      cert_number: 'PROOF-1',
    },
    legal_person_info: person,
  })
  await create({
    ...base,
    business_license_info: license!,
    finance_institution: true,
    finance_institution_info: {
      finance_type: 'FINANCE_TYPE_BANK_AGENT',
      finance_license_pics: ['proof'],
    },
    legal_person_info: { ...holder, as_ubo: true },
  })
  await create({
    ...base,
    business_license_info: license!,
    alter_scope: 'ALTER_SCOPE_BUSINESS_CERT',
  })
  assert.equal(calls.length, 6)
})

test('主体变更回包核对商户和原单，驳回字段只在相应状态出现，撤销处理 FAIL', async () => {
  for (const patch of [
    { apply_id: 'bad/path' },
    { apply_id: 123 },
    { out_request_no: 'B' },
    { merchant_code: '100' },
    { sp_mchid: '123' },
    { sub_mchid: merchant_code },
    { audit_reject_detail: [] },
    { audit_reject_reason: 'wrong' },
  ]) {
    await assert.rejects(
      sequence({ ...processing, ...patch }).api.get(key),
      ResponseValidationError,
    )
  }
  for (const patch of [
    { apply_id: 'another' },
    { out_request_no: 'bad-id' },
    { out_request_no: 1 },
  ]) {
    await assert.rejects(
      sequence({ ...processing, ...patch }).api.get(receipt),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    sequence({ ...receipt, merchant_code: '1' }).api.create(input),
    ResponseValidationError,
  )
  await assert.rejects(sequence({ apply_id: 'bad/id' }).api.create(input), ResponseValidationError)
  await assert.rejects(sequence({ result: 'PENDING' }).api.revoke(receipt), ResponseValidationError)
  await assert.rejects(
    sequence({ result: 'SUCCESS', apply_id: 'wrong' }).api.revoke(receipt),
    ResponseValidationError,
  )
  const { api, calls } = sequence({}, rejected, state('FUTURE'), { result: 'FAIL' })
  assert.equal((await api.create(agency)).apply_id, undefined)
  assert.deepEqual(await api.get(key), rejected)
  assert.equal((await api.get(key)).state, 'APPLYMENT_STATE_FUTURE')
  assert.equal((await api.revoke({ apply_id: '1'.repeat(64) })).result, 'FAIL')
  assert.equal(calls.at(-1)!.body, undefined)
  assert.equal(calls.at(-1)!.headers['Content-Type'], undefined)
  await assert.rejects(sequence(new Response('{}')).api.create(input), SignatureError)
})

test('提交后遇到空应答对象、断线、服务端错误或超长申请单号，按业务编号唯一补查', async () => {
  const long = { apply_id: '7'.repeat(64) }
  for (const first of [
    {},
    new Error('断开'),
    reply({ code: 'SYSTEM_ERROR', message: '重试' }, 500),
    long,
  ]) {
    const { partner, calls } = sequence(first, { ...processing, ...(first === long ? long : {}) })
    const order = new ExampleSubjectChange(partner, key)
    assert.equal((await order.submit(input)).merchant_code, merchant_code)
    await assert.rejects(order.submit(input), /补查原单/)
    assert.deepEqual(
      calls.map((c) => c.method),
      ['POST', 'GET'],
    )
    assert.equal(calls[1]!.target, row('getByOutRequestNo').target)
  }
  const { partner, calls } = sequence(receipt, processing)
  const order = new ExampleSubjectChange(partner, key)
  await assert.rejects(order.submit({ ...input, merchant_code: '9' }), RequestValidationError)
  assert.equal(calls.length, 0)
  await order.submit(input)
  assert.equal(calls[1]!.target, row('getByApplyId').target)
  await assert.rejects(
    new ExampleSubjectChange(sequence(reply({ code: 'PARAM_ERROR' }, 400)).partner, key).submit(
      input,
    ),
    APIError,
  )
  await assert.rejects(
    new ExampleSubjectChange(sequence(long, processing).partner, key).submit(input),
    ResponseValidationError,
  )
})

test('仅编辑中、审核中或已驳回能申请撤销，成功、失败和断线均查证终态', async () => {
  for (const initial of ['EDITTING', 'AUDITING', 'REJECTED']) {
    for (const answer of [{ result: 'SUCCESS' }, { result: 'FAIL' }, new Error('断开')]) {
      const success = !(answer instanceof Error) && answer.result === 'SUCCESS'
      const { partner, calls } = sequence(
        state(initial),
        answer,
        state(success ? 'CANCELED' : 'MODIFING'),
        state(initial),
      )
      const order = new ExampleSubjectChange(partner, { ...key, ...receipt })
      const result = await order.revoke()
      assert.equal(result.revoked, success)
      assert.equal(result.result, answer instanceof Error ? 'UNKNOWN' : answer.result)
      await assert.rejects(order.revoke(), /补查原单/)
      assert.deepEqual(
        calls.map((c) => c.method),
        ['GET', 'POST', 'GET', 'GET'],
      )
    }
  }
  for (const initial of ['MODIFING', 'FINISHED', 'CANCELED', 'FUTURE']) {
    const { partner, calls } = sequence(state(initial))
    await assert.rejects(new ExampleSubjectChange(partner, key).revoke(), /不可撤销/)
    assert.equal(calls.length, 1)
  }
  const { partner, calls } = sequence({ ...state('AUDITING'), merchant_code: '100' })
  await assert.rejects(
    new ExampleSubjectChange(partner, { ...key, ...receipt }).revoke(),
    ResponseValidationError,
  )
  assert.equal(calls.length, 1)
  await assert.rejects(
    new ExampleSubjectChange(
      sequence(state('AUDITING'), reply({ code: 'PARAM_ERROR' }, 400)).partner,
      key,
    ).revoke(),
    APIError,
  )
})

test('主体变更提交与撤销同时超时，分别仅按原业务编号和原申请单号补查', async () => {
  function stalled() {
    const calls: TransportRequest[] = []
    const partner = new PartnerClient({
      ...config,
      timeout: 1000,
      maxRetries: 2,
      transport: {
        async send(req) {
          calls.push(req)
          if (req.method === 'POST')
            return new Promise<Response>((_, reject) =>
              req.signal.addEventListener('abort', () => reject(req.signal.reason), { once: true }),
            )
          return reply(state(calls.length === 3 ? 'CANCELED' : 'AUDITING'))
        },
      },
    })
    return { order: new ExampleSubjectChange(partner, key), calls }
  }
  const create = stalled(),
    revoke = stalled()
  const [submitted, canceled] = await Promise.all([
    create.order.submit(input),
    revoke.order.revoke(),
  ])
  assert.equal(submitted.apply_id, apply_id)
  assert.equal(canceled.result, 'UNKNOWN')
  assert.equal(canceled.revoked, true)
  assert.deepEqual(
    create.calls.map((c) => c.target),
    [row('create').target, row('getByOutRequestNo').target],
  )
  assert.deepEqual(
    revoke.calls.map((c) => c.target),
    [row('getByOutRequestNo').target, row('revoke').target, row('getByApplyId').target],
  )
})
