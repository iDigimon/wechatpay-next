import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  APIError,
  ConnectionError,
  PartnerClient,
  RequestValidationError,
  type OpeningApplicationCreateParams,
  type PartnerType,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const operation = 'v3.partner.openingConfirmations.create'
const sample = (variant: string) => routes.find((r) => r.id === operation && r.variant === variant)!
const accepted = sample('default').success!
const channel = sample('bank').params.channel_id
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const resident = 'IDENTIFICATION_TYPE_IDCARD'
const proof = 'subject_info.assist_prove_info.'
const licence = 'subject_info.business_licence_info.'
const certificate = 'subject_info.certificate_info.'
const ident = 'identification_info.'
const special = 'subject_info.special_operation_list'
const many = Array(6).fill('upload')
const twenty = Array.from({ length: 20 }, (_, i) => String(1900000100 + i))

function setup(role: PartnerType = 'channel', response?: Response | Error) {
  const requests: TransportRequest[] = []
  const records: unknown[] = []
  const { appId: _app, ...merchant } = config
  const pay = new PartnerClient({
    ...merchant,
    partnerType: role,
    maxRetries: 3,
    onRequest(event) {
      records.push(event)
    },
    transport: {
      async send(req) {
        requests.push(req)
        verifyRequest(req)
        if (response instanceof Error) throw response
        return response ?? reply(accepted)
      },
    },
  })
  return { create: pay.apply4subject.applyment.create, requests, records }
}

function edited(variant: string, fields: Record<string, unknown>) {
  const data = structuredClone(sample(variant).params)
  for (const [path, value] of Object.entries(fields)) {
    const keys = path.split('.')
    const k = keys.pop()!
    let target = data
    for (const part of keys) target = target[part] as Record<string, unknown>
    if (value === undefined) delete target[k]
    else target[k] = value
  }
  return data as OpeningApplicationCreateParams
}

async function invalid(variant: string, cases: [string, unknown][]) {
  const { create, requests } = setup(sample(variant).partnerType)
  for (const [path, value] of cases) {
    await assert.rejects(
      create(edited(variant, { [path]: value })),
      RequestValidationError,
      variant + ': ' + path,
    )
  }
  assert.equal(requests.length, 0)
}

test('开户申请由签名方提交，只有从业机构须同时提供所属渠道号，预授权列表排除签名方和渠道方', async () => {
  const enterprise = edited('default', {})
  const configured = edited('default', { channel_id: channel })
  for (const role of ['bank', 'payment_institution'] as const) {
    const { create, requests } = setup(role)
    for (const bad of [
      enterprise,
      { ...configured, channel_id: config.mchId },
      { ...configured, channel_id: 'authority' },
      { ...configured, addition_info: { confirm_mchid_list: [channel] } },
    ])
      await assert.rejects(create(bad as OpeningApplicationCreateParams), RequestValidationError)
    assert.equal(requests.length, 0)
    await create(configured)
    assert.equal(JSON.parse(requests[0]!.body!.toString()).channel_id, channel)
  }
  await invalid('default', [
    ['channel_id', channel],
    ['channel_id', config.mchId],
    ['business_code', 'bad-code'],
    ['business_code', 'a'.repeat(129)],
    ['sub_mchid', '123'],
    ['sp_mchid', '123'],
    ['applyment_id', 123],
    ['mchid', config.mchId],
    ['addition_info.confirm_mchid_list', [config.mchId]],
    ['addition_info.confirm_mchid_list', ['11', '11']],
    ['addition_info.confirm_mchid_list', [...twenty, '999']],
    ['addition_info.confirm_mchid_list', ['merchant']],
    ['addition_info.business_addition_pics', many],
    ['addition_info.business_addition_pics', ['https://example.org/pic']],
    ['addition_info.business_addition_msg', '字'.repeat(513)],
  ])
  await setup().create(
    edited('default', {
      business_code: 'X'.repeat(128),
      'addition_info.confirm_mchid_list': twenty,
      'addition_info.business_addition_pics': many.slice(0, 5),
    }),
  )
})

test('开户申请逐项加密法人、联系人与多个受益人，同值采用独立密文，保留原申请与执照原文', async () => {
  const { create, requests, records } = setup('bank')
  const data = edited('bank', {})
  const snapshot = structuredClone(data)
  await create(data)
  assert.deepEqual(data, snapshot)
  const req = requests[0]!
  assert.equal(req.target, '/v3/apply4subject/applyment/')
  assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
  const body = JSON.parse(req.body!.toString())
  assert.deepEqual(body.subject_info, data.subject_info)
  assert.equal(body.channel_id, data.channel_id)
  const encrypted = sample('bank').encryptedFields!
  assert.equal(encrypted.length, 12)
  const ciphers = new Set<string>()
  for (const path of encrypted) {
    const keys = path.split('.')
    const leaf = keys.pop()!
    const parent = keys.reduce((obj, key) => obj[key], body)
    const cipher = parent[leaf]
    ciphers.add(cipher)
    parent[leaf] = privateDecrypt(
      { key: v.platformPrivateKey, oaepHash: 'sha1' },
      Buffer.from(cipher, 'base64'),
    ).toString()
  }
  assert.equal(ciphers.size, encrypted.length)
  assert.deepEqual(body, data)
  const duplicate = edited('default', {})
  const second = setup()
  await second.create(duplicate)
  const secondBody = JSON.parse(second.requests[0]!.body!.toString())
  assert.notEqual(
    secondBody.contact_info.id_card_number,
    secondBody.identification_info.identification_number,
  )
  assert.notEqual(secondBody.contact_info.name, secondBody.identification_info.identification_name)
  assert.doesNotMatch(
    req.body!.toString(),
    /示例经办|852-12345678|E00000009|贾三|英九|440300199001010021|示例路33号/,
  )
  assert.doesNotMatch(
    JSON.stringify(records),
    /contact_info|channel_id|OPEN_002|E00000009|merchant_name|示例路|authorization/i,
  )
})

test('开户证件加密超长、传输中断及平台拒绝时不泄露材料，不自动重试', async () => {
  const clear = '密'.repeat(100)
  const local = setup()
  await assert.rejects(
    local.create(edited('default', { [ident + 'identification_address']: clear })),
    (error: unknown) =>
      error instanceof RequestValidationError &&
      error.field === ident + 'identification_address' &&
      !JSON.stringify(error).includes(clear),
  )
  assert.equal(local.requests.length, 0)
  for (const cause of [
    new Error(clear),
    reply({ code: 'SYSTEM_ERROR', message: clear, detail: { value: clear } }, 500),
  ]) {
    const { create, requests, records } = setup('channel', cause)
    await assert.rejects(create(edited('default', {})), (error: unknown) => {
      assert(error instanceof (cause instanceof Error ? ConnectionError : APIError))
      assert(!JSON.stringify([error, records]).includes(clear))
      return true
    })
    assert.equal(requests.length, 1)
  }
})

test('开户联系人与经营者一致，经办人按证件核对有效期、正反面和号码', async () => {
  await invalid('default', [
    ['contact_info.name', '其他姓名'],
    ['contact_info.id_card_number', '440300199001010020'],
    ['contact_info.contact_id_doc_type', passport],
    ['contact_info.mobile', 'A1234567890'],
    ['contact_info.mobile', '----+'],
    ['contact_info.mobile', '1234'],
    ['contact_info.contact_id_doc_copy', 'bad/id'],
    ['contact_info.contact_id_doc_copy_back', 'bad id'],
  ])
  await invalid('bank', [
    ['contact_info.name', ' 嘿嘿'],
    ['contact_info.name', '1111'],
    ['contact_info.contact_id_doc_type', undefined],
    ['contact_info.id_card_number', '123'],
    ['contact_info.contact_id_doc_copy', undefined],
    ['contact_info.contact_period_begin', undefined],
    ['contact_info.contact_period_begin', '2023-02-29'],
    ['contact_info.contact_period_end', '2022-02-09'],
    ['contact_info.contact_period_end', undefined],
    ['contact_info.contact_id_doc_type', resident],
  ])
  await invalid('individual', [['contact_info.contact_id_doc_copy_back', undefined]])
  const foreign = {
    'contact_info.contact_id_doc_type': 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT',
    'contact_info.id_card_number': '123456789012345',
  }
  const { create } = setup()
  await create(edited('individual', foreign))
  await assert.rejects(
    create(edited('individual', { ...foreign, 'contact_info.id_card_number': 'A12345678901234' })),
    RequestValidationError,
  )
})

test('开户营业执照、登记证书、证明函和小微经营材料分别匹配主体，证书有效期使用 JSON 字符串', async () => {
  await invalid('default', [
    ['subject_info.business_licence_info', undefined],
    ['subject_info.company_prove_copy', 'letter'],
    ['subject_info.certificate_info', edited('government', {}).subject_info.certificate_info],
    [licence + 'licence_number', '91440300MA5F00000O'],
    [licence + 'licence_number', '81440300MA5F000001'],
    [licence + 'licence_number', '123456789012345'],
    [licence + 'licence_copy', '/tmp/1.jpg'],
    [licence + 'merchant_name', '123'],
    [licence + 'company_address', ' 地址'],
    [licence + 'legal_person', '其他人'],
    ...[
      'invalid',
      '[]',
      '["2022-01-01",1]',
      '["1899-12-31","长期"]',
      '["2022-01-01","2022-01-01"]',
      '["2099-01-01","长期"]',
    ].map((s): [string, string] => [licence + 'licence_valid_date', s]),
  ])
  await invalid('individual', [
    [licence + 'merchant_name', '示例公司'],
    [licence + 'licence_number', '123'],
  ])
  await invalid('government', [
    [certificate + 'cert_type', 'CERTIFICATE_TYPE_2388'],
    [certificate + 'cert_number', '123'],
    ['subject_info.company_prove_copy', undefined],
    ['subject_info.certificate_info', undefined],
    [certificate + 'cert_valid_date', '["2022-02-29","长期"]'],
  ])
  await invalid('institution', [
    [certificate + 'cert_type', 'CERTIFICATE_TYPE_2389'],
    ['subject_info.subject_type', 'SUBJECT_TYPE_INSTITUTIONS'],
  ])
  await invalid('others', [[certificate + 'cert_type', 'CERTIFICATE_TYPE_2388']])
  await setup('payment_institution').create(
    edited('others', {
      [certificate + 'cert_type']: 'CERTIFICATE_TYPE_2400',
      [certificate + 'cert_number']: '政府文件2026',
    }),
  )
  await invalid('micro', [
    ['subject_info.assist_prove_info', undefined],
    [proof + 'store_address_code', 'SZ'],
    [proof + 'store_address', '示例门店'],
    [proof + 'micro_biz_type', 'MICRO_TYPE_STORE'],
    [proof + 'store_header_copy', '../123'],
    ['contact_info', edited('bank', {}).contact_info],
    [ident + 'identification_type', passport],
  ])
  for (const micro_biz_type of ['MICRO_TYPE_STORE', 'MICRO_TYPE_ONLINE'])
    await setup('payment_institution').create(
      edited('micro', {
        [proof + 'micro_biz_type']: micro_biz_type,
        [proof + 'store_address']: '示例门店地址',
      }),
    )
})

test('开户金融机构与特殊行业按用途核对许可证和数量上限', async () => {
  await invalid('bank', [
    ['subject_info.is_finance_institution', false],
    ['subject_info.finance_institution_info', undefined],
    ['subject_info.finance_institution_info.finance_license_pics', many],
  ])
  await invalid('default', [['subject_info.is_finance_institution', true]])
  const permit = { category_id: 41, operation_copy_list: ['permit'] }
  await invalid('individual', [
    [special, [permit, permit]],
    [special, [{ category_id: 41 }]],
    [special, [{ category_id: 0 }]],
    [special, [{ ...permit, operation_copy_list: many }]],
    [special, [{ ...permit, operation_copy_list: ['bad/id'] }]],
    [special, Array.from({ length: 6 }, (_, i) => ({ ...permit, category_id: i + 1 }))],
  ])
  await invalid('institution', [[special, [{ ...permit, category_id: 50 }]]])
  const { create } = setup('bank')
  await create(
    edited('institution', {
      [special]: [
        { category_id: 50 },
        { category_id: 51 },
        { category_id: 22, operation_copy_list: many.slice(0, 5) },
        permit,
        { ...permit, category_id: 54 },
      ],
    }),
  )
})

test('开户法人证件和经办人说明函互斥，身份证、护照和政府机关各有提交条件', async () => {
  await invalid('default', [
    [ident + 'identification_type', undefined],
    [ident + 'identification_name', undefined],
    [ident + 'identification_number', '44030019900101001x'],
    [ident + 'identification_front_copy', undefined],
    [ident + 'identification_back_copy', undefined],
    [ident + 'identification_address', undefined],
    [ident + 'authorize_letter_copy', 'letter'],
    [ident + 'identification_valid_date', 'not-json'],
    ['identification_info', { id_holder_type: 'SUPER', authorize_letter_copy: 'letter' }],
  ])
  // 选择经办人材料时，法人联系人姓名仍须与登记证书相符。
  const legal = edited('micro', {}).contact_info
  await setup().create(edited('government', { contact_info: legal }))
  await invalid('government', [
    ['contact_info', { ...legal, name: '其他姓名' }],
    [ident + 'authorize_letter_copy', undefined],
    [ident + 'identification_name', '李四'],
    ['identification_info', edited('others', {}).identification_info],
  ])
  await invalid('others', [
    [ident + 'identification_number', undefined],
    [ident + 'owner', true],
    [ident + 'identification_address', '示例地址'],
  ])
  const { create } = setup('payment_institution')
  for (const [doc, num] of [
    ['HONGKONG_PASSPORT', 'H12345678'],
    ['MACAO_PASSPORT', 'M1234567890'],
    ['TAIWAN_PASSPORT', '12345678'],
    ['FOREIGN_RESIDENT', 'E12345678901234'],
    ['HONGKONG_MACAO_RESIDENT', '810000199001010016'],
    ['TAIWAN_RESIDENT', '83000019900101001X'],
  ])
    await create(
      edited('others', {
        [ident + 'identification_type']: 'IDENTIFICATION_TYPE_' + doc,
        [ident + 'identification_number']: num,
        [ident + 'identification_back_copy']: 'back',
      }),
    )
})

test('兼容存量企业受益人资料，其他主体不提交，人数与法人受益标记联动', async () => {
  const owners = edited('bank', {}).ubo_info_list!
  const four = [...owners, ...owners]
  const { create } = setup('bank')
  await create(edited('bank', { ubo_info_list: four }))
  await create(edited('bank', { [ident + 'owner']: true, ubo_info_list: four.slice(0, 3) }))
  await assert.rejects(
    create(edited('bank', { [ident + 'owner']: true, ubo_info_list: four })),
    RequestValidationError,
  )
  await invalid('individual', [['ubo_info_list', owners]])
  await invalid('bank', [
    ['ubo_info_list', [...four, owners[0]]],
    ['ubo_info_list.0.ubo_id_doc_copy_back', undefined],
    ['ubo_info_list.1.ubo_id_doc_number', 'invalid body'],
    ['ubo_info_list.1.ubo_period_begin', '1899-12-31'],
    ['ubo_info_list.0.ubo_id_doc_address', '00000'],
  ])
})
