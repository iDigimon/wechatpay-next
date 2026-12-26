import assert from 'node:assert/strict'
import { constants, privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  WeChatPay,
  type SubApplication,
  type SubApplicationCreateParams,
  type SubApplicationSales,
  type TransportRequest,
} from '../../src/index.js'
import {
  submitOrCheckSubApplication,
  type SavedSubApplication,
} from '../../examples/sub-applications.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const sample = (action: string) =>
  routes.find((row) => row.id === 'v3.partner.subMerchants.applications.' + action)!
const input = sample('create').params as SubApplicationCreateParams
const accepted = sample('create').success!
const finished = sample('getByApplymentId').success as SubApplication
const rejected = sample('getByBusinessCode').success as SubApplication
const { business_code, applyment_id } = finished
const { subject_info: subject, bank_account_info: bank } = input
const { appId: _appId, ...noApp } = config
const idCard = 'IDENTIFICATION_TYPE_IDCARD'
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const owner = subject.ubo_info_list![0]!
const license = subject.business_license_info!
const sales: SubApplicationSales = {
  sales_scenes_type: [
    'SALES_SCENES_APP',
    'SALES_SCENES_WEB',
    'SALES_SCENES_STORE',
    'SALES_SCENES_MP',
    'SALES_SCENES_MINI_PROGRAM',
    'SALES_SCENES_WEWORK',
  ],
  biz_store_info: {
    biz_store_name: '示例商店',
    biz_store_address: '深圳市示例路1号',
    biz_address_code: '440300',
    store_entrance_pic: ['entrance'],
    indoor_pic: ['indoor'],
    biz_sub_appid: 'wxBusiness',
  },
  mp_info: { mp_appid: 'wxMp', mp_pics: ['mp'] },
  mini_program_info: { mini_program_sub_appid: 'wxMini' },
  app_info: { app_appid: 'wxApp', app_pics: ['first', 'last', 'shop', 'pay'] },
  web_info: { domain: 'https://shop.example/path', web_authorisation: 'siteLicense' },
  wework_info: { sub_corp_id: 'wxCorp', wework_pics: ['work'] },
}
const full: SubApplicationCreateParams = {
  ...input,
  business_info: { ...input.business_info, sales_info: sales },
  subject_info: {
    ...subject,
    finance_institution: true,
    finance_institution_info: { finance_type: 'BANK_AGENT', finance_license_pics: ['finance'] },
    identity_info: {
      id_doc_type: passport,
      id_doc_info: {
        id_doc_copy: 'passportPic',
        id_doc_name: '张三',
        id_doc_number: 'P1234567',
        id_doc_address: '深圳市示例路1号',
        doc_period_begin: '2020-02-29',
        doc_period_end: '2030-01-01',
      },
    },
    ubo_info_list: [
      owner,
      {
        ...owner,
        ubo_id_doc_type: passport,
        ubo_id_doc_name: '王六',
        ubo_id_doc_number: 'P1234568',
      },
    ],
  },
  settlement_info: {
    ...input.settlement_info,
    activities_id: 'offer',
    activities_additions: ['proof'],
    credit_activities_rate: '0.54',
    debit_activities_rate: '0.5',
    qualifications: ['permit'],
  },
  addition_info: { legal_person_video: 'video', business_addition_pics: ['file'] },
}

test('进件限服务商，按提交路径和原始密文签名，递归加密其他证件及多名受益人', async () => {
  const sent: TransportRequest[] = []
  const logs: unknown[] = []
  const transport = {
    async send(req: TransportRequest) {
      sent.push(req)
      return reply(accepted)
    },
  }
  const partner = new PartnerClient({ ...noApp, transport, onRequest: (e) => logs.push(e) })
  const platform = new PartnerClient({ ...config, transport, partnerType: 'platform' })
  assert(!('subMerchants' in new WeChatPay({ ...config, transport })))
  await assert.rejects(platform.subMerchants.applications.create(input), PermissionError)
  await assert.rejects(platform.subMerchants.applications.get({ business_code }), PermissionError)
  await assert.rejects(platform.subMerchants.applications.get({ applyment_id }), PermissionError)
  assert.equal(sent.length, 0)
  const snapshot = structuredClone(full)
  const { create } = partner.subMerchants.applications
  assert.deepEqual(await create(full), accepted)
  await create(full)
  assert.deepEqual(snapshot, full)
  const req = sent[0]!
  verifyRequest(req)
  assert.equal(req.method, 'POST')
  assert.equal(req.target, '/v3/applyment4sub/applyment/')
  assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
  const raw = req.body!.toString()
  const body = JSON.parse(raw) as SubApplicationCreateParams
  const doc = body.subject_info.identity_info.id_doc_info!
  const decrypt = (cipher: string) =>
    privateDecrypt(
      { key: v.platformPrivateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
      Buffer.from(cipher, 'base64'),
    ).toString()
  assert.equal(decrypt(doc.id_doc_name), '张三')
  assert.equal(decrypt(doc.id_doc_number), 'P1234567')
  assert.equal(decrypt(doc.id_doc_address!), '深圳市示例路1号')
  assert.equal(decrypt(body.subject_info.ubo_info_list![1]!.ubo_id_doc_name), '王六')
  assert.equal(decrypt(body.subject_info.ubo_info_list![1]!.ubo_id_doc_number), 'P1234568')
  assert.equal(
    decrypt(body.subject_info.ubo_info_list![1]!.ubo_id_doc_address),
    owner.ubo_id_doc_address,
  )
  assert.deepEqual(body.subject_info.business_license_info, license)
  assert.deepEqual(body.business_info.sales_info, sales)
  assert.notEqual(
    doc.id_doc_number,
    JSON.parse(sent[1]!.body!.toString()).subject_info.identity_info.id_doc_info.id_doc_number,
  )
  for (const secret of [
    input.contact_info.contact_email,
    bank.account_number,
    'P1234567',
    'P1234568',
  ]) {
    assert(!raw.includes(secret))
    assert(!JSON.stringify(logs).includes(secret))
  }
  for (const secret of [business_code, doc.id_doc_number])
    assert(!JSON.stringify(logs).includes(secret))
})

test('证件、主体、金融机构、场景、活动、账户及媒体标识不合法时拒绝发请求', async () => {
  let calls = 0
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(accepted)
      },
    },
  })
  const { create, get } = partner.subMerchants.applications
  for (const params of [
    {},
    { business_code, applyment_id },
    { business_code: 'a/b' },
    { business_code, sp_mchid: v.mchId },
    { applyment_id, sub_mchid: '123' },
    ...[0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '01', '0', '1e2', '9223372036854775808'].map(
      (applyment_id) => ({ applyment_id }),
    ),
  ])
    await assert.rejects(get(params as never), RequestValidationError)
  const many = Array(6).fill('media')
  const card = 'subject_info.identity_info.id_card_info.'
  const salesPath = 'business_info.sales_info.'
  const cases: [string, unknown, SubApplicationCreateParams?][] = [
    ['business_code', 'bad-code'],
    ['business_code', 'a'.repeat(125)],
    ['sp_mchid', v.mchId],
    ['sub_mchid', '123'],
    ['applyment_id', 1],
    ['contact_info.contact_name', '  张三'],
    ['contact_info.contact_name', '123'],
    ['contact_info.contact_id_doc_type', idCard],
    ['contact_info.contact_id_doc_copy', undefined],
    ['contact_info.contact_id_doc_copy', 'https://example.org/card.jpg'],
    ['contact_info.contact_id_number', 'ab'],
    ['contact_info.contact_email', 'bad@address'],
    ['contact_info.mobile_phone', '123'],
    ['contact_info.contact_period_begin', '2021-02-29'],
    ['contact_info.contact_period_end', '2019-03-01'],
    ['subject_info.subject_type', 'SUBJECT_TYPE_GOVERNMENT'],
    ['subject_info.business_license_info.license_number', '91440300MA5F00000I'],
    ['subject_info.business_license_info.license_number', '123456789012345'],
    ['subject_info.business_license_info.period_begin', '1899-12-31'],
    ['subject_info.identity_info.id_holder_type', 'SUPER'],
    ['subject_info.identity_info.id_doc_type', undefined],
    ['subject_info.identity_info.id_doc_type', passport],
    [card + 'id_card_address', undefined],
    [card + 'id_card_number', '12345'],
    [card + 'card_period_begin', '2999-01-01'],
    [card + 'id_card_copy', '/local/file.png'],
    [card + 'id_card_address', '密'.repeat(100)],
    ['subject_info.identity_info.id_doc_info.id_doc_address', undefined, full],
    ['subject_info.identity_info.id_doc_type', 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT', full],
    ['subject_info.ubo_info_list', Array(5).fill(owner)],
    ['subject_info.ubo_info_list.0.ubo_id_doc_copy_back', undefined],
    ['subject_info.ubo_info_list.1.ubo_id_doc_number', '1', full],
    ['subject_info.finance_institution', true],
    ['subject_info.finance_institution', false, full],
    ['subject_info.finance_institution_info.finance_license_pics', many, full],
    ['business_info.service_phone', 'phone'],
    [salesPath + 'sales_scenes_type', ['STORE']],
    [salesPath + 'sales_scenes_type', []],
    [salesPath + 'sales_scenes_type', ['SALES_SCENES_MP', 'SALES_SCENES_MP']],
    [salesPath + 'mp_info.mp_appid', 'wxConflict'],
    [salesPath + 'mp_info.mp_sub_appid', undefined],
    [salesPath + 'mp_info.mp_pics', many],
    [salesPath + 'mini_program_info', undefined, full],
    [salesPath + 'biz_store_info.biz_address_code', 'a', full],
    [salesPath + 'app_info.app_pics', ['one'], full],
    [salesPath + 'web_info.domain', 'javascript:alert(1)', full],
    [salesPath + 'web_info.domain', 'https://user@shop.example', full],
    [salesPath + 'wework_info.wework_pics', ['data:image/png'], full],
    ['settlement_info.activities_id', 'offer'],
    ['settlement_info.activities_rate', '0.55'],
    ['settlement_info.credit_activities_rate', '0.555', full],
    ['settlement_info.debit_activities_rate', undefined, full],
    ['bank_account_info.account_name', '名称不符'],
    ['bank_account_info.account_number', '62 22'],
    ['bank_account_info.account_number', '1'.repeat(17)],
    ['bank_account_info.bank_account_type', 'BANK_ACCOUNT_TYPE_PERSONAL'],
    ['bank_account_info.account_bank', '其他银行'],
    ['addition_info.legal_person_video', 'https://example.org/video.mp4', full],
    ['addition_info.business_addition_pics', many, full],
  ]
  for (const [path, value, source = input] of cases) {
    const payload = structuredClone(source)
    const parts = path.split('.')
    const key = parts.pop()!
    let obj = payload as Record<string, unknown>
    for (const part of parts) obj = obj[part] as Record<string, unknown>
    obj[key] = value
    await assert.rejects(create(payload), RequestValidationError, path)
  }
  assert.equal(calls, 0)
})

test('个体户可绑定经营者个人银行卡，政府机关和事业单位可用经办人授权函，登记证类型须匹配', async () => {
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(accepted)
      },
    },
  })
  const { create } = partner.subMerchants.applications
  const individual: SubApplicationCreateParams = {
    ...input,
    contact_info: {
      contact_type: 'LEGAL',
      contact_name: '张三',
      contact_email: 'test@example.org',
      mobile_phone: '+8613800000001',
    },
    subject_info: {
      subject_type: 'SUBJECT_TYPE_INDIVIDUAL',
      business_license_info: {
        ...license,
        license_number: '123456789012345',
        merchant_name: '个体户张三',
      },
      identity_info: subject.identity_info,
    },
    bank_account_info: {
      ...bank,
      bank_account_type: 'BANK_ACCOUNT_TYPE_PERSONAL',
      account_name: '张三',
      account_bank: '其他银行',
      bank_name: '示例支行',
    },
  }
  await create(individual)
  // 工行 17 位仅对私支持，其他银行不超过 30 位。
  const personal = (account_bank: string, length: number) =>
    create({
      ...individual,
      bank_account_info: {
        ...individual.bank_account_info,
        account_bank,
        account_number: '1'.repeat(length),
      },
    })
  await personal('工商银行', 17)
  await assert.rejects(personal('工商银行', 23), RequestValidationError)
  await personal('其他银行', 30)
  await assert.rejects(personal('其他银行', 31), RequestValidationError)
  await assert.rejects(
    create({
      ...individual,
      bank_account_info: { ...individual.bank_account_info, account_name: '李四' },
    }),
    RequestValidationError,
  )
  for (const subject_type of [
    'SUBJECT_TYPE_GOVERNMENT',
    'SUBJECT_TYPE_INSTITUTIONS',
    'SUBJECT_TYPE_OTHERS',
  ] as const) {
    const other = subject_type === 'SUBJECT_TYPE_OTHERS'
    const cert = {
      cert_type:
        subject_type === 'SUBJECT_TYPE_INSTITUTIONS'
          ? ('CERTIFICATE_TYPE_2388' as const)
          : ('CERTIFICATE_TYPE_2389' as const),
      cert_copy: 'cert',
      cert_number: '11440300MA5F000001',
      merchant_name: '示例单位',
      company_address: '深圳市示例路2号',
      legal_person: '张三',
      period_begin: '2019-01-01',
      period_end: '长期',
    }
    const data: SubApplicationCreateParams = {
      ...input,
      subject_info: {
        subject_type,
        certificate_info: cert,
        identity_info: other
          ? subject.identity_info
          : { id_holder_type: 'SUPER', authorize_letter_copy: 'auth' },
        ...(!other && { certificate_letter_copy: 'letter' }),
      },
      bank_account_info: { ...bank, account_name: cert.merchant_name },
    }
    await create(data)
    if (!other) {
      delete data.subject_info.identity_info.authorize_letter_copy
      await assert.rejects(create(data), RequestValidationError)
      data.subject_info.identity_info.authorize_letter_copy = 'auth'
    }
    data.subject_info.certificate_info!.cert_type = other
      ? 'CERTIFICATE_TYPE_2388'
      : 'CERTIFICATE_TYPE_2394'
    await assert.rejects(create(data), RequestValidationError)
  }
})

test('进件双单号定位，int64 申请单号无损往返，验签后核对请求、服务商和业务编号', async () => {
  let response: unknown = finished
  const sent: TransportRequest[] = []
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        sent.push(req)
        return reply(response)
      },
    },
  })
  const { get, create } = partner.subMerchants.applications
  assert.deepEqual(await get({ applyment_id: String(applyment_id) }), finished)
  response = rejected
  assert.deepEqual(await get({ business_code }), rejected)
  assert.deepEqual(
    sent.map((r) => r.target),
    [sample('getByApplymentId').target, sample('getByBusinessCode').target],
  )
  const large = '9223372036854775807'
  response = '{"applyment_id":' + large + '}'
  const result = await create(input)
  assert.equal(result.applyment_id, large)
  response = JSON.stringify(finished).replaceAll(String(applyment_id), large)
  assert.equal((await get({ applyment_id: result.applyment_id })).applyment_id, large)
  assert.equal(sent.at(-1)!.target, '/v3/applyment4sub/applyment/applyment_id/' + large)
  for (const req of sent) verifyRequest(req)
  for (const id of ['9223372036854775808', '0', '-1', '1.01', '1.00000000000000001']) {
    response = '{"applyment_id":' + id + '}'
    await assert.rejects(create(input), ResponseValidationError)
  }
  response = { ...accepted, business_code: 'other' }
  await assert.rejects(create(input), ResponseValidationError)
  response = { ...finished, applyment_id: large }
  await assert.rejects(get({ applyment_id: '9223372036854775806' }), ResponseValidationError)
  for (const patch of [
    { business_code: 'other' },
    { sp_mchid: '123' },
    { sp_appid: 'wxOther' },
    { mchid: v.mchId },
    { applyment_id: '001' },
    { sub_mchid: 'invalid' },
    { applyment_state_msg: '' },
    { sign_url: undefined },
    { sign_url: 'http://pay.example/' },
    { sign_url: 'wxpay:pay' },
    { sign_url: 'https://name:secret@pay.example/' },
    { sign_url: 'https://pay.example/ bad' },
  ]) {
    response = { ...finished, ...patch }
    await assert.rejects(get({ business_code }), ResponseValidationError)
  }
})

test('申请状态与特约商户号、驳回详情联动，保留未知状态与扩展字段', async () => {
  let response: unknown
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(response)
      },
    },
  })
  const query = () => partner.subMerchants.applications.get({ business_code })
  for (const state of [
    'EDITTING',
    'AUDITING',
    'TO_BE_CONFIRMED',
    'CANCELED',
    'TO_BE_SIGNED',
    'SIGNING',
    'FINISHED',
    'FUTURE',
  ]) {
    const assigned = ['TO_BE_SIGNED', 'SIGNING', 'FINISHED'].includes(state)
    const row = { ...finished, applyment_state: 'APPLYMENT_STATE_' + state }
    if (!assigned) delete row.sub_mchid
    response = row
    assert.deepEqual(await query(), row)
    if (state === 'FUTURE') continue
    response = { ...row, sub_mchid: assigned ? undefined : finished.sub_mchid }
    await assert.rejects(query(), ResponseValidationError)
    response = { ...row, audit_detail: rejected.audit_detail }
    await assert.rejects(query(), ResponseValidationError)
  }
  for (const patch of [
    { audit_detail: [{ field: 'name' }] },
    { audit_detail: [] },
    { sub_mchid: '123' },
  ]) {
    response = { ...rejected, ...patch }
    await assert.rejects(query(), ResponseValidationError)
  }
  const unsigned = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return new Response(JSON.stringify(finished))
      },
    },
  })
  await assert.rejects(unsigned.subMerchants.applications.get({ applyment_id }), SignatureError)
})

test('示例按已验签的申请单号补查，只确认已完成，核对本地双号及子商户归属', async () => {
  const ids: SavedSubApplication[] = []
  const persist = async (row: SavedSubApplication) => {
    ids.push(row)
  }
  const sent: TransportRequest[] = []
  let response: unknown = { ...finished, applyment_state: 'APPLYMENT_STATE_TO_BE_SIGNED' }
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        sent.push(req)
        return reply(req.method === 'POST' ? accepted : response)
      },
    },
  })
  const result = await submitOrCheckSubApplication(partner, { business_code }, persist, input)
  assert.equal(result.onboarded, false)
  assert.deepEqual(ids, [
    { business_code, applyment_id },
    { business_code, applyment_id, sub_mchid: finished.sub_mchid! },
  ])
  const saved = ids[1]!
  response = finished
  assert.equal((await submitOrCheckSubApplication(partner, saved, persist, input)).onboarded, true)
  for (const patch of [{ business_code: 'OTHER' }, { sub_mchid: '123' }]) {
    response = { ...finished, ...patch }
    await assert.rejects(
      submitOrCheckSubApplication(partner, saved, persist),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    submitOrCheckSubApplication(partner, { business_code: 'OTHER' }, persist, input),
    RequestValidationError,
  )
  assert.equal(ids.length, 2)
  assert.deepEqual(
    sent.map((r) => r.method),
    ['POST', 'GET', 'GET', 'GET', 'GET'],
  )
  for (const req of sent.slice(1)) assert.equal(req.target, sample('getByApplymentId').target)
})

test('进件提交超时只查原业务编号，暂未查到及驳回均不自动重提', async () => {
  const sent: TransportRequest[] = []
  const ids: SavedSubApplication[] = []
  const persist = async (row: SavedSubApplication) => {
    ids.push(row)
  }
  const partner = new PartnerClient({
    ...config,
    timeout: 1000,
    maxRetries: 3,
    transport: {
      async send(req) {
        sent.push(req)
        if (req.method === 'POST') return new Promise<Response>(() => {})
        if (sent.length === 2)
          return reply({ code: 'APPLYMENT_NOT_EXIST', message: '申请单不存在' }, 400)
        return reply(rejected)
      },
    },
  })
  await assert.rejects(submitOrCheckSubApplication(partner, { business_code }, persist, input), {
    code: 'APPLYMENT_NOT_EXIST',
  })
  assert.equal(ids.length, 0)
  const result = await submitOrCheckSubApplication(partner, { business_code }, persist)
  assert.equal(result.onboarded, false)
  assert.deepEqual(result.row.audit_detail, rejected.audit_detail)
  assert.deepEqual(ids, [{ business_code, applyment_id }])
  assert.deepEqual(
    sent.map((r) => r.method),
    ['POST', 'GET', 'GET'],
  )
  for (const req of sent.slice(1)) assert.equal(req.target, sample('getByBusinessCode').target)
})

test('进件流程中、限频和系统错误按业务编号核实，权限拒绝仅暴露已验签的错误码', async () => {
  for (const [status, code] of [
    [400, 'PROCESSING'],
    [429, 'RATE_LIMITED'],
    [500, 'SYSTEM_ERROR'],
    [403, 'NO_AUTH'],
  ] as const) {
    const sent: TransportRequest[] = []
    const partner = new PartnerClient({
      ...config,
      maxRetries: 3,
      transport: {
        async send(req) {
          sent.push(req)
          if (req.method === 'POST') return reply({ code, message: bank.account_number }, status)
          return reply(finished)
        },
      },
    })
    const check = submitOrCheckSubApplication(partner, { business_code }, async () => {}, input)
    if (status === 403) {
      await assert.rejects(
        check,
        (error: unknown) =>
          error instanceof APIError &&
          error.code === code &&
          !JSON.stringify(error).includes(bank.account_number),
      )
      assert.equal(sent.length, 1)
    } else {
      assert.equal((await check).onboarded, true)
      assert.deepEqual(
        sent.map((r) => r.method),
        ['POST', 'GET'],
      )
      assert.equal(sent[1]!.target, sample('getByBusinessCode').target)
    }
  }
})
