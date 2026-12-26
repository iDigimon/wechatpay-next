import assert from 'node:assert/strict'
import { constants, privateDecrypt, publicEncrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  PartnerClient,
  WeChatPay,
  APIError,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type EcommerceApplication,
  type EcommerceApplicationCreated,
  type EcommerceApplicationCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import {
  ExampleEcommerceApplication,
  type SavedEcommerceApplication,
} from '../../examples/ecommerce-applications.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const sample = (key: string) =>
  routes.find((row) => row.id === 'v3.partner.ecommerce.applications.' + key)!
const input = sample('create').params as EcommerceApplicationCreateParams
const accepted = sample('create').success as EcommerceApplicationCreated
const finish = sample('getByApplymentId').success as EcommerceApplication
const waiting = sample('getByOutRequestNo').success as EcommerceApplication
const { applyment_id, out_request_no } = accepted
const {
  business_license_info: license,
  id_card_info: card,
  account_info: bank,
  contact_info: contact,
} = input
const owner = input.ubo_info_list![0]!
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const mainland = 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
const travel = {
  id_doc_name: '陈六',
  id_doc_number: 'ABCD1234',
  id_doc_copy: 'passportPic',
  doc_period_begin: '2020-02-29',
  doc_period_end: '长期',
}
const legal = {
  contact_type: '65',
  contact_name: card!.id_card_name,
  mobile_phone: '13800000001',
} as const
const { business_license_info: _license, ubo_info_list: _owners, ...base } = input
const micro: EcommerceApplicationCreateParams = {
  ...base,
  organization_type: '2401',
  id_card_info: card!,
  contact_info: legal,
  account_info: { ...bank, bank_account_type: '75', account_name: legal.contact_name },
}
const { id_card_info: _card, ...enterprise } = input
const platform = { ...config, partnerType: 'platform' } as const
function scripted(...responses: unknown[]) {
  const sent: TransportRequest[] = []
  const partner = new PartnerClient({
    ...platform,
    maxRetries: 3,
    transport: {
      async send(req) {
        sent.push(req)
        const result = responses.shift()
        if (result instanceof Error) throw result
        return result instanceof Response ? result : reply(result)
      },
    },
  })
  return { partner, sent, api: partner.ecommerce.applications }
}
const decrypt = (cipher: string) =>
  privateDecrypt(
    { key: v.platformPrivateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
    Buffer.from(cipher, 'base64'),
  ).toString()
const encrypt = (text: string) =>
  publicEncrypt(
    { key: v.merchantPublicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
    Buffer.from(text),
  ).toString('base64')

test('平台进件单独授权，普通服务商、渠道商和直连商户不能借用二级商户接口', async () => {
  let sent = 0
  const transport = {
    async send() {
      sent++
      return reply(accepted)
    },
  }
  assert(!('ecommerce' in new WeChatPay({ ...config, transport })))
  for (const partnerType of [
    'service_provider',
    'channel',
    'bank',
    'clearing',
    'payment_institution',
  ] as const) {
    const api = new PartnerClient({ ...config, transport, partnerType }).ecommerce.applications
    await assert.rejects(api.create(input), PermissionError)
    for (const key of [{ applyment_id }, { out_request_no }]) {
      await assert.rejects(api.get(key), PermissionError)
      await assert.rejects(api.revoke(key), PermissionError)
    }
  }
  assert.equal(sent, 0)
})

test('二级进件按字段路径加密证件、受益人和账户，保留执照原文、数组字符串及尾斜线', async () => {
  const { appId: _app, ...noApp } = platform
  const sent: TransportRequest[] = [],
    logs: unknown[] = []
  const { create } = new PartnerClient({
    ...noApp,
    onRequest: (e) => logs.push(e),
    transport: {
      async send(req) {
        sent.push(req)
        return reply(accepted)
      },
    },
  }).ecommerce.applications
  const full: EcommerceApplicationCreateParams = {
    ...enterprise,
    organization_type: '2',
    business_license_info: license!,
    id_doc_type: passport,
    id_doc_info: travel,
    finance_institution: true,
    finance_institution_info: { finance_type: 'OTHER', finance_license_pics: ['permit'] },
    ubo_info_list: [
      owner,
      {
        ...owner,
        ubo_id_doc_type: passport,
        ubo_id_doc_name: '赵七',
        ubo_id_doc_number: 'P123456',
      },
    ],
    sales_scene_info: {
      store_name: '示例店铺',
      store_qr_code: 'storeQr',
      mini_program_sub_appid: 'wxShop',
    },
    settlement_info: { settlement_id: 719, qualification_type: '零售' },
    qualifications: '["permit"]',
    business_addition_pics: '[ "extra", "proof" ]',
  }
  const snapshot = structuredClone(full)
  assert.deepEqual(await create(full), accepted)
  await create(full)
  assert.deepEqual(full, snapshot)
  const req = sent[0]!
  verifyRequest(req)
  assert.equal(req.target, '/v3/ecommerce/applyments/')
  assert.equal(req.method, 'POST')
  assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
  const raw = req.body!.toString()
  const body = JSON.parse(raw) as EcommerceApplicationCreateParams
  assert.equal(decrypt(body.id_doc_info!.id_doc_name), travel.id_doc_name)
  assert.equal(decrypt(body.id_doc_info!.id_doc_number), travel.id_doc_number)
  assert.equal(decrypt(body.ubo_info_list![1]!.ubo_id_doc_name), '赵七')
  assert.equal(decrypt(body.ubo_info_list![1]!.ubo_id_doc_number), 'P123456')
  assert.equal(decrypt(body.ubo_info_list![1]!.ubo_id_doc_address), owner.ubo_id_doc_address)
  assert.equal(decrypt(body.account_info.account_number), bank.account_number)
  assert.equal(decrypt(body.contact_info.mobile_phone), contact.mobile_phone)
  assert.notEqual(
    JSON.parse(sent[1]!.body!.toString()).id_doc_info.id_doc_name,
    body.id_doc_info!.id_doc_name,
  )
  assert.deepEqual(body.business_license_info, license)
  assert.equal(body.business_addition_pics, full.business_addition_pics)
  assert.equal(body.qualifications, full.qualifications)
  for (const secret of [
    travel.id_doc_name,
    travel.id_doc_number,
    '赵七',
    owner.ubo_id_doc_number,
    owner.ubo_id_doc_address,
    contact.mobile_phone,
    bank.account_number,
  ]) {
    assert(!raw.includes(secret))
    assert(!JSON.stringify(logs).includes(secret))
  }
})

test('支持小微、个人卖家、个体户、企业、社会组织和政府事业单位授权经办人', async () => {
  const { api, sent } = scripted(...Array(7).fill(accepted))
  const contact_info = { ...legal, contact_id_card_number: card!.id_card_number }
  await api.create({ ...micro, contact_info })
  await api.create({
    ...micro,
    contact_info: { ...contact_info, contact_id_doc_type: mainland },
    organization_type: '2500',
    business_addition_desc:
      '个人卖家声明：该商户已持续从事电子商务经营活动满6个月，且期间经营收入累计超过20万元。',
  })
  await api.create({
    ...micro,
    organization_type: '4',
    business_license_info: {
      ...license!,
      business_license_number: '123456789012345',
      merchant_name: '个体户张三',
    },
  })
  await api.create({
    ...input,
    account_info: { ...bank, account_bank: '其他银行', bank_name: '示例支行' },
  })
  await api.create({
    ...input,
    organization_type: '1708',
    business_license_info: { ...license!, cert_type: 'CERTIFICATE_TYPE_2394' },
  })
  const { id_card_info: _omitted, ...agency } = base
  for (const organization_type of ['3', '2502'] as const) {
    await api.create({
      ...agency,
      organization_type,
      contact_info: organization_type === '2502' ? legal : contact,
      id_holder_type: 'SUPER',
      authorize_letter_copy: 'letter',
      business_license_info: {
        ...license!,
        cert_type: organization_type === '3' ? 'CERTIFICATE_TYPE_2388' : 'CERTIFICATE_TYPE_2389',
      },
    } as EcommerceApplicationCreateParams)
  }
  assert.equal(sent.length, 7)
})

test('个体户使用港澳通行证和对私账户，管理员证件与经营者一致', async () => {
  const { api, sent } = scripted(accepted, accepted)
  const { id_card_info: _omitted, ...other } = base
  const doc = { ...travel, id_doc_number: 'H12345678', id_doc_copy_back: 'back' }
  const contact_info = {
    ...legal,
    contact_name: doc.id_doc_name,
    contact_id_card_number: doc.id_doc_number,
  }
  const application: EcommerceApplicationCreateParams = {
    ...other,
    organization_type: '4',
    id_doc_type: 'IDENTIFICATION_TYPE_HONGKONG',
    id_doc_info: doc,
    business_license_info: {
      ...license!,
      merchant_name: '个体户陈六',
      legal_person: doc.id_doc_name,
    },
    account_info: { ...bank, bank_account_type: '75', account_name: doc.id_doc_name },
    contact_info,
  }
  await api.create(application)
  await api.create({
    ...application,
    contact_info: { ...contact_info, contact_id_doc_type: 'IDENTIFICATION_TYPE_HONGKONG' },
  })
  const body = JSON.parse(sent[0]!.body!.toString()) as EcommerceApplicationCreateParams
  assert.equal(decrypt(body.contact_info.contact_id_card_number!), doc.id_doc_number)
  assert.equal(decrypt(body.account_info.account_name), doc.id_doc_name)
  await assert.rejects(
    api.create({
      ...application,
      contact_info: { ...contact_info, contact_id_doc_type: mainland },
    }),
    RequestValidationError,
  )
  await assert.rejects(
    api.create({ ...application, id_doc_info: { ...doc, id_doc_copy_back: 'z'.repeat(257) } }),
    RequestValidationError,
  )
  assert.equal(sent.length, 2)
})

test('二级商户进件的主体、证件、账户、补充材料和经营场景不合法时不发请求', async () => {
  const { api, sent } = scripted()
  const invalid = (row: object) =>
    assert.rejects(api.create(row as EcommerceApplicationCreateParams), RequestValidationError)
  for (const patch of [
    { business_code: 'B3' },
    { sp_mchid: v.mchId },
    { out_request_no: '..' },
    { out_request_no: 'x'.repeat(125) },
    { organization_type: 'SUBJECT_TYPE_ENTERPRISE' },
    { finance_institution: true },
    {
      finance_institution: true,
      finance_institution_info: {
        finance_type: 'BANK_AGENT',
        finance_license_pics: Array(6).fill('permit'),
      },
    },
    { id_holder_type: 'SUPER', authorize_letter_copy: 'letter' },
    { authorize_letter_copy: 'unexpected' },
    { id_doc_info: travel },
    { id_doc_type: passport },
    { merchant_shortname: '中'.repeat(22) },
    { merchant_shortname: '' },
    { merchant_shortname: '  ' },
    { qualifications: 'invalid' },
    { qualifications: '[]' },
    { qualifications: '["a/b"]' },
    { business_addition_pics: JSON.stringify(Array(16).fill('file')) },
    { sales_scene_info: { store_name: 'shop' } },
    { sales_scene_info: { ...input.sales_scene_info, store_qr_code: 'also' } },
    { sales_scene_info: { store_name: 'shop', store_url: 'javascript://example.com/' } },
    { sales_scene_info: { store_name: 'shop', store_url: 'https://user@shop.example' } },
    { sales_scene_info: { store_name: 'shop', store_qr_code: 'q'.repeat(257) } },
    { ubo_info_list: Array(5).fill(owner) },
    { ubo_info_list: [{ ...owner, ubo_id_doc_number: 'bad' }] },
    { ubo_info_list: [{ ...owner, ubo_id_doc_copy_back: undefined }] },
  ])
    await invalid({ ...input, ...patch })
  for (const patch of [
    { business_license_number: '123456789012345' },
    { cert_type: 'CERTIFICATE_TYPE_2388' },
    { business_time: '["长期"]' },
    { business_time: '["2021-02-29","长期"]' },
    { business_time: '["2020-01-01","2019-01-01"]' },
    { merchant_name: ' 例店' },
  ])
    await invalid({ ...input, business_license_info: { ...license, ...patch } })
  for (const patch of [
    { bank_account_type: '75' },
    { account_number: '0000' },
    { account_number: 'bad' },
    { account_name: '不匹配公司' },
    { account_bank: '其他银行' },
    { account_bank: '其他银行', bank_branch_id: '123', bank_name: '分行' },
  ])
    await invalid({ ...input, account_info: { ...bank, ...patch } })
  for (const patch of [
    { mobile_phone: '1234' },
    { contact_id_doc_type: mainland },
    { contact_id_card_number: 'bad' },
    { ...legal, contact_name: '另一人' },
    { ...legal, contact_id_card_number: '123' },
  ])
    await invalid({ ...input, contact_info: { ...contact, ...patch } })
  for (const patch of [
    { id_card_number: '123' },
    { id_card_copy: 'x'.repeat(257) },
    { id_card_national: 'x'.repeat(257) },
    { id_card_valid_time: '2001-01-01' },
  ])
    await invalid({ ...input, id_card_info: { ...card, ...patch } })
  await invalid({
    ...enterprise,
    id_doc_type: 'IDENTIFICATION_TYPE_HONGKONG',
    id_doc_info: { ...travel, id_doc_number: 'H12345678' },
  })
  await invalid({ ...micro, business_license_info: license })
  await invalid({ ...micro, organization_type: '2500' })
  await invalid({ ...micro, contact_info: contact })
  await invalid({ ...micro, id_doc_type: passport })
  await invalid({ ...micro, ubo_info_list: [owner] })
  await invalid({ ...micro, organization_type: '4', business_license_info: license })
  await invalid({ ...base, organization_type: '3', business_license_info: license })
  await invalid({
    ...base,
    organization_type: '2502',
    business_license_info: { ...license!, cert_type: 'CERTIFICATE_TYPE_2389' },
    id_holder_type: 'SUPER',
  })
  assert.equal(sent.length, 0)
})

test('查询和撤销双号互斥，安全范围外的 int64 保留原文，空正文撤销与编号一致', async () => {
  const id = '9223372036854775807'
  const raw = (row: object) =>
    JSON.stringify({ ...row, applyment_id: 'MAX_ID' }).replace('"MAX_ID"', id)
  const { api, sent } = scripted(
    raw(accepted),
    raw(finish),
    raw(finish),
    raw(accepted),
    raw(accepted),
  )
  const { get, revoke, create } = api
  for (const selector of [
    {},
    { applyment_id, out_request_no },
    { business_code: 'B3' },
    { applyment_id: 2 ** 53 },
    { applyment_id: '9223372036854775808' },
    { applyment_id: '001' },
    { out_request_no: 'X/Y' },
    { out_request_no: '..' },
  ]) {
    await assert.rejects(get(selector as never), RequestValidationError)
    await assert.rejects(revoke(selector as never), RequestValidationError)
  }
  assert.equal(sent.length, 0)
  assert.equal((await create(input)).applyment_id, id)
  for (const method of [get, revoke]) {
    for (const selector of [{ out_request_no }, { applyment_id: id }]) {
      const result = await method(selector)
      assert.equal(result.applyment_id, id)
      assert.equal(result.out_request_no, out_request_no)
    }
  }
  for (const req of sent.slice(1)) {
    verifyRequest(req)
    assert.equal(req.body, undefined)
    assert.equal(req.headers['Content-Type'], undefined)
  }
  assert.deepEqual(
    sent.slice(1).map((r) => [r.method, r.target]),
    [
      ['GET', '/v3/ecommerce/applyments/out-request-no/' + out_request_no],
      ['GET', '/v3/ecommerce/applyments/' + id],
      ['POST', '/v3/ecommerce/applyments/out-request-no/' + out_request_no + '/revoke'],
      ['POST', '/v3/ecommerce/applyments/' + id + '/revoke'],
    ],
  )
})

test('签名成功仍核对申请单号、平台、业务编号和状态，兼容驳回后补签', async () => {
  const rejected = {
    ...accepted,
    applyment_state: 'REJECTED',
    applyment_state_desc: '驳回',
    audit_detail: [{ param_name: 'contact_info', reject_reason: '请核对' }],
    wxpay_sign_required: true,
    sign_url: waiting.sign_url,
  }
  const { api } = scripted(
    rejected,
    { ...rejected, out_request_no: 'OTHER' },
    { ...finish, applyment_id: 123 },
    { ...accepted, out_request_no: 'OTHER' },
    { ...accepted, applyment_id: 123 },
    { ...accepted, out_request_no: 'OTHER' },
  )
  assert.deepEqual(await api.get({ out_request_no }), rejected)
  await assert.rejects(api.get({ out_request_no }), ResponseValidationError)
  await assert.rejects(api.get({ applyment_id }), ResponseValidationError)
  await assert.rejects(api.revoke({ out_request_no }), ResponseValidationError)
  await assert.rejects(api.revoke({ applyment_id }), ResponseValidationError)
  await assert.rejects(api.create(input), ResponseValidationError)
  for (const patch of [
    { sp_mchid: '999' },
    { mchid: v.mchId },
    { out_request_no: '..' },
    { sub_mchid: undefined },
    { applyment_state: 'AUDITING' },
    { sign_url: waiting.sign_url },
    { legal_validation_url: waiting.sign_url },
    { wxpay_sign_required: true },
    { audit_detail: rejected.audit_detail },
  ]) {
    await assert.rejects(
      scripted({ ...finish, ...patch }).api.get({ applyment_id }),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    scripted({ ...waiting, sign_url: 'http://untrusted.example' }).api.get({ out_request_no }),
    ResponseValidationError,
  )
  await assert.rejects(
    scripted({ ...accepted, sub_mchid: finish.sub_mchid }).api.create(input),
    ResponseValidationError,
  )
})

test('待账户验证的付款户名、卡号仅验签后解密，拒绝明文、错密文和不可用金额', async () => {
  const validation = {
    account_name: bank.account_name,
    account_no: bank.account_number,
    pay_amount: 1,
    destination_account_number: '10000001',
    destination_account_name: '收款方',
    destination_account_bank: '示例银行',
    city: '深圳',
    remark: '账户验证',
    deadline: '2027-01-01 12:30:00',
  }
  const cipher = {
    ...validation,
    account_name: encrypt(validation.account_name),
    account_no: encrypt(validation.account_no),
  }
  const row = {
    ...accepted,
    applyment_state: 'ACCOUNT_NEED_VERIFY',
    applyment_state_desc: '请验证',
    account_validation: cipher,
    legal_validation_url: 'https://pay.weixin.qq.com/verify',
  }
  const { api } = scripted(
    row,
    { ...row, account_validation: { ...cipher, account_no: undefined } },
    new Response(JSON.stringify(row)),
  )
  assert.deepEqual((await api.get({ out_request_no })).account_validation, validation)
  assert.equal((await api.get({ applyment_id })).account_validation?.account_no, undefined)
  await assert.rejects(api.get({ out_request_no }), SignatureError)
  for (const patch of [
    validation,
    { account_name: encrypt(' ') },
    { account_no: encrypt('bad') },
    { account_no: 'wrong' },
    { pay_amount: 0 },
    { deadline: undefined },
  ]) {
    const wrong = { ...row, account_validation: { ...cipher, ...patch } }
    await assert.rejects(scripted(wrong).api.get({ applyment_id }), ResponseValidationError)
  }
  await assert.rejects(
    scripted({ ...row, legal_validation_url: 'http://bad.example' }).api.get({ out_request_no }),
    ResponseValidationError,
  )
  await assert.rejects(
    scripted({ ...row, applyment_state: 'AUDITING' }).api.get({ out_request_no }),
    ResponseValidationError,
  )
})

test('示例仅首次提交申请，断线或重复申请只按业务编号补查，核对双号及待签约商户归属', async () => {
  for (const outcome of [
    new Error('断线'),
    reply({ code: 'RESOURCE_ALREADY_EXISTS' }, 400),
    reply({ code: 'SYSTEM_ERROR' }, 500),
  ]) {
    const { partner, sent } = scripted(
      outcome,
      waiting,
      finish,
      { ...finish, out_request_no: 'OTHER' },
      { ...finish, sub_mchid: '123' },
    )
    const saved: SavedEcommerceApplication[] = []
    const service = new ExampleEcommerceApplication(partner, { out_request_no }, async (row) => {
      saved.push(row)
    })
    assert.equal((await service.submit(input)).onboarded, false)
    await assert.rejects(service.submit(input), /请查原单/)
    assert.equal((await service.check()).onboarded, true)
    assert.deepEqual(saved, [acceptedWithMerchant()])
    await assert.rejects(service.check(), ResponseValidationError)
    await assert.rejects(service.check(), ResponseValidationError)
    assert.equal(sent.filter((r) => r.method === 'POST').length, 1)
    assert.equal(sent[1]!.target, sample('getByOutRequestNo').target)
    assert.equal(sent[2]!.target, sample('getByApplymentId').target)
  }
  const { partner, sent } = scripted(reply({ code: 'NO_AUTH' }, 403))
  const service = new ExampleEcommerceApplication(partner, { out_request_no }, async () => {})
  await assert.rejects(
    service.submit({ ...input, out_request_no: 'OTHER' }),
    RequestValidationError,
  )
  await assert.rejects(service.submit(input), APIError)
  assert.equal(sent.length, 1)
})
function acceptedWithMerchant() {
  return { applyment_id, out_request_no, sub_mchid: finish.sub_mchid! }
}

test('撤销前复查六种可撤销状态，已完成、作废或新状态不触发写操作', async () => {
  const state = (applyment_state: string) => ({
    ...accepted,
    applyment_state,
    applyment_state_desc: '状态',
  })
  for (const value of [
    'CHECKING',
    'ACCOUNT_NEED_VERIFY',
    'AUDITING',
    'REJECTED',
    'NEED_SIGN',
    'FROZEN',
  ]) {
    const { partner, sent } = scripted(
      value === 'NEED_SIGN' ? waiting : state(value),
      accepted,
      state('CANCELED'),
      value === 'NEED_SIGN' ? waiting : state(value),
    )
    const service = new ExampleEcommerceApplication(partner, accepted, async () => {})
    assert.equal((await service.revoke()).canceled, true)
    await assert.rejects(service.revoke(), /不可撤销/)
    assert.deepEqual(
      sent.map((r) => r.method),
      ['GET', 'POST', 'GET', 'GET'],
    )
  }
  for (const row of [finish, state('CANCELED'), state('FUTURE')]) {
    const { partner, sent } = scripted(row)
    const service = new ExampleEcommerceApplication(partner, accepted, async () => {})
    await assert.rejects(service.revoke(), /不可撤销/)
    assert.equal(sent.length, 1)
  }
  const { partner, sent } = scripted(
    accepted,
    state('AUDITING'),
    state('AUDITING'),
    new Error('断线'),
    state('AUDITING'),
  )
  const service = new ExampleEcommerceApplication(partner, { out_request_no }, async () => {})
  await service.submit(input)
  assert.equal((await service.revoke()).canceled, false)
  assert.deepEqual(
    sent.map((r) => r.method),
    ['POST', 'GET', 'GET', 'POST', 'GET'],
  )
})

test('进件与撤销请求超时后只查原单，不因启用重试而重放写请求', async () => {
  const sent: TransportRequest[] = []
  const partner = new PartnerClient({
    ...platform,
    maxRetries: 3,
    timeout: 350,
    transport: {
      async send(req) {
        sent.push(req)
        if (req.method === 'POST') return new Promise<Response>(() => {})
        return reply({
          ...accepted,
          applyment_state: 'CHECKING',
          applyment_state_desc: '资料校验中',
        })
      },
    },
  })
  const service = new ExampleEcommerceApplication(partner, { out_request_no }, async () => {})
  await service.submit(input)
  await service.revoke()
  assert.deepEqual(
    sent.map((r) => r.method),
    ['POST', 'GET', 'GET', 'POST', 'GET'],
  )
})
