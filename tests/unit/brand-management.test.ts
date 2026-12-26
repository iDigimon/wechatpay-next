import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  ConnectionError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type BrandApplicationCreateParams,
  type BrandCardCreateParams,
  type BrandStoreCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, verifyRequest, run } from '../helpers.js'
import {
  cancelBrandApplication,
  submitBrandApplication,
  reviewBrandApplication,
} from '../../examples/brand-applications.js'
import {
  draftBrandCard,
  publishBrandCard,
  refreshBrandCardPreview,
  unbindBrandCard,
} from '../../examples/brand-cards.js'
import {
  createBrandStore,
  listBrandStores,
  setBrandStoreBusiness,
  updateBrandStore,
} from '../../examples/brand-stores.js'

function example(name: string, variant = 'default') {
  return routes.find((row) => row.id === 'v3.partner.brand.' + name && row.variant === variant)!
}

function provider(answer: (req: TransportRequest) => Response) {
  const requests: TransportRequest[] = []
  const observations: unknown[] = []
  const client = new PartnerClient({
    ...config,
    partnerType: 'service_provider',
    onRequest(details) {
      observations.push(details)
    },
    transport: {
      async send(r) {
        verifyRequest(r)
        requests.push(r)
        return answer(r)
      },
    },
  })
  return { client, requests, observations }
}

const code = { business_code: 'BS_20261226_01' }
const saved = { ...code, applyment_id: '9007199254740993' }
const brand_id = '10009112'
const key = { ...code, brand_id }
const store = { brand_id, store_id: 'S9011' }
const enrollment = example('applications.create').params as BrandApplicationCreateParams
const draft = example('cards.create').params as BrandCardCreateParams
const creating = example('stores.create').params as BrandStoreCreateParams
const confirm = async () => true
const deny = async () => false

test('品牌入驻核对主体和超管材料，拒绝冒用签名商户、非法证件及缺项', async () => {
  const { client, requests } = provider(() => reply(saved))
  const { create, get, cancelApplyment } = client.brand.applyments
  const admin = enrollment.admin_info!
  const refusal = provider(() =>
    reply({ code: 'PARAM_ERROR', message: admin.admin_name + admin.id_card_number }, 400),
  )
  await assert.rejects(refusal.client.brand.applyments.create(enrollment), (e: unknown) => {
    assert.ok(e instanceof APIError)
    const visible = JSON.stringify([e, e.message, refusal.observations])
    for (const value of [admin.admin_name, admin.id_card_number, enrollment.business_code])
      assert.ok(!visible.includes(value))
    return true
  })
  assert.equal(refusal.observations.length, 1)
  for (const bad of [
    { sub_mchid: config.mchId },
    { subject_info: undefined },
    { admin_info: undefined },
    { business_code: 'bad-code' },
    {
      subject_info: {
        ...enrollment.subject_info,
        unified_social_credit_code: '1'.repeat(17) + 'x',
      },
    },
    ...[
      { admin_name: ' 小王' },
      { admin_name: '99' },
      { admin_name: '初\t夏' },
      { id_card_number: 'X' },
      { id_doc_type: 'IDENTIFICATION_TYPE_HONGKONG' },
      { id_doc_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT' },
    ].map((v) => ({ admin_info: { ...admin, ...v } })),
  ])
    await assert.rejects(create({ ...enrollment, ...bad } as never), RequestValidationError)
  for (const bad of [
    saved,
    { applyment_id: 'ABC' },
    { applyment_id: '1'.repeat(17) },
    { business_code: 'bad code' },
    {},
  ]) {
    await assert.rejects(get(bad as never), RequestValidationError)
    await assert.rejects(cancelApplyment(bad as never), RequestValidationError)
  }
  assert.equal(requests.length, 0)
  const documents = [
    ['HONGKONG', 'h123456ab'],
    ['MACAO', 'M1234567890'],
    ['TAIWAN', '12345678'],
    ['HONGKONG_MACAO_RESIDENT', '110000199903011234'],
    ['TAIWAN_RESIDENT', '11000019990301123X'],
  ] as const
  for (const [type, id_card_number] of documents) {
    await create({
      ...enrollment,
      admin_info: { ...admin, id_doc_type: 'IDENTIFICATION_TYPE_' + type, id_card_number },
    } as BrandApplicationCreateParams)
    assert.ok(!requests.at(-1)!.body!.toString().includes(id_card_number))
  }
})
test('商标和标识的注册证与授权书分别校验，区分旧单图和多图，无商标可省略证明', async () => {
  const { client, requests } = provider(() => reply(saved))
  const { create } = client.brand.applyments
  const proof = enrollment.trademark.trademark_registration_certificate!
  const enough = {
    ...proof,
    holder: enrollment.subject_info!.subject_name,
    license_list: undefined,
    authorization_end_time: undefined,
  }
  const mark = 'TRADEMARK_EXISTS'
  const none = 'TRADEMARK_NONE'
  const old = {
    ...proof,
    certificate_list: undefined,
    certificate: 'old',
    license: 'legacy',
    license_list: undefined,
    valid_begin_time: '2020-02-29',
    authorization_begin_time: '2025-01-01',
  }
  for (const patch of [
    { certificate: 'dup' },
    { certificate_list: undefined },
    { certificate_list: Array(6).fill('M') },
    { number: 'A.2' },
    { holder: '1234' },
    { holder: '云\u200b茶' },
    { international_class: '0' },
    { international_class: '46' },
    { international_class: '1.0' },
    { valid_end_time: '2001-02-03' },
    { valid_end_time: '2099-02-29' },
    { valid_begin_time: '2100-04-01' },
    { authorization_end_time: '2100-01-01' },
    { authorization_end_time: undefined },
    { authorization_begin_time: '2098-03-01' },
    { license: 'file1' },
    { license_list: Array(6).fill('L') },
    { license_list: undefined, authorization_end_time: undefined },
    { ...enough, authorization_begin_time: '2020-01-01' },
  ]) {
    const trademark = {
      trademark_exists: mark,
      trademark_registration_certificate: { ...proof, ...patch },
    }
    await assert.rejects(create({ ...enrollment, trademark } as never), RequestValidationError)
  }
  for (const trademark of [
    { trademark_exists: mark },
    { ...enrollment.trademark, no_trademark_addition_prove: 'img1' },
    {
      ...enrollment.trademark,
      logo_trademark_registration_certificate: { ...proof, international_class: '99' },
    },
    { trademark_exists: none, logo_trademark_registration_certificate: proof },
    {
      trademark_exists: none,
      no_trademark_addition_prove: 'a',
      no_trademark_addition_prove_list: ['b'],
    },
    { trademark_exists: none, no_trademark_addition_prove_list: Array(6).fill('a') },
  ])
    await assert.rejects(create({ ...enrollment, trademark } as never), RequestValidationError)
  assert.equal(requests.length, 0)
  for (const trademark of [
    {
      trademark_exists: mark,
      trademark_registration_certificate: old,
      logo_trademark_registration_certificate: enough,
    },
    { trademark_exists: none, no_trademark_addition_prove_list: ['old'] },
    { trademark_exists: none },
  ])
    assert.deepEqual(await create({ ...enrollment, trademark } as never), saved)
})

test('品牌入驻示例在断连时只按原编号补查，核对双号并按允许状态撤销', async () => {
  let state = example('applications.getByBusinessCode').success!
  const { client, requests } = provider((r) => {
    if (r.method === 'GET') return reply(state)
    if (r.target.endsWith('cancel-applyment')) return reply(saved)
    throw new ConnectionError('applications.create', true)
  })
  await assert.rejects(submitBrandApplication(client, enrollment, deny))
  assert.deepEqual(await submitBrandApplication(client, enrollment, confirm), state)
  assert.deepEqual(
    requests.map((r) => r.method),
    ['POST', 'GET'],
  )
  assert.ok(requests[1]!.target.endsWith('/business-code/' + saved.business_code))
  await assert.rejects(cancelBrandApplication(client, saved, confirm), /状态/)
  state = example('applications.getByApplymentId').success!
  assert.deepEqual(await reviewBrandApplication(client, saved), {
    status: 'APPLYMENT_STATE_FINISH',
    brand_id,
  })
  await assert.rejects(reviewBrandApplication(client, { ...saved, business_code: 'other' }), /编号/)
  state = { ...state, applyment_state: 'APPLYMENT_STATE_AUDIT_REJECTED', reject_reason: '待补充' }
  await assert.rejects(cancelBrandApplication(client, saved, deny), /撤销/)
  assert.deepEqual(await cancelBrandApplication(client, saved, confirm), saved)
})

test('名片配置按客服类型、分组上限与跳转方式检查，全量清空列表也可提交', async () => {
  const { client, requests } = provider(() => reply(example('cards.create').success))
  const { create } = client.brand.card.cardConfigs
  const items = draft.service_list!
  const service = items[1]!
  for (const customer_service_type of [
    'MINI_PROGRAM',
    'WECOM',
    'CUSTOMIZE_WEB',
    'CUSTOMIZE_MP',
    'SERVICE_PHONE',
  ]) {
    await assert.rejects(
      create({ ...draft, brand_customer_service: { customer_service_type } } as never),
      RequestValidationError,
    )
  }
  for (const bad of [
    {
      brand_customer_service: {
        customer_service_type: 'CUSTOMIZE_WEB',
        customer_service_path: 'javascript:void(0)',
      },
    },
    { brand_mini_program_info: { appid: '../' } },
    { service_list: [service] },
    { service_list: Array(16).fill(service) },
    { service_list: Array(6).fill(service) },
    {
      service_list: ['一', '二', '三', '四'].map((service_classify_name) => ({
        ...service,
        service_classify_name,
      })),
    },
    { service_list: [service, { ...items[0], appid: undefined }] },
    { service_list: [service, { ...service, service_jump_path: 'http://site.example' }] },
  ])
    await assert.rejects(create({ ...draft, ...bad } as never), RequestValidationError)
  assert.equal(requests.length, 0)
  for (const service of [
    { customer_service_type: 'MINI_PROGRAM', appid: 'wx1' },
    {
      customer_service_type: 'CUSTOMIZE_WEB',
      customer_service_path: 'https://shop.example.org/contact',
    },
    { customer_service_type: 'WECOM', customer_service_path: 'https://work.example.org/contact' },
  ] as const)
    await create({ ...draft, brand_customer_service: service, service_list: [] })
  assert.equal(requests.length, 3)
})
test('名片示例确认版本、续期预览二维码、核对定时时间与实际发布参数', async () => {
  const preview = example('cards.create').success
  const { client, requests } = provider((r) => {
    if (r.target.endsWith('/publish'))
      return reply({ ...saved, brand_id, ...JSON.parse(r.body!.toString()) })
    if (r.method === 'POST' || r.target.includes('preview-url?')) return reply(preview)
    return reply({ ...saved, brand_id, applyment_state: 'DRAFTING' })
  })
  await assert.rejects(draftBrandCard(client, draft, deny))
  assert.deepEqual(await draftBrandCard(client, draft, confirm), preview)
  assert.deepEqual(await refreshBrandCardPreview(client, key), preview)
  const scheduled = { ...key, publish_type: 'SCHEDULED_PUBLISH' } as const
  const immediate = { ...key, publish_type: 'IMMEDIATE_PUBLISH' } as const
  const future = new Date(Date.now() + 86400_000).toISOString()
  for (const bad of [
    scheduled,
    { ...immediate, scheduled_publish_time: future },
    { ...immediate, ...saved },
  ])
    await assert.rejects(
      client.brand.card.cardConfigs.publish(bad as never),
      RequestValidationError,
    )
  await assert.rejects(publishBrandCard(client, immediate, deny))
  for (const delta of [15 * 60_000, 91 * 86400_000])
    await assert.rejects(
      publishBrandCard(
        client,
        { ...scheduled, scheduled_publish_time: new Date(Date.now() + delta).toISOString() },
        confirm,
      ),
      /定时/,
    )
  assert.equal(requests.length, 3)
  assert.equal(
    (await publishBrandCard(client, { ...scheduled, scheduled_publish_time: future }, confirm))
      .scheduled_publish_time,
    future,
  )
})

test('交易连接规则区分四种场景，先核实生效状态再解除，禁止错配账号或扩大查询范围', async () => {
  const mini = {
    ...key,
    payment_scene: 'MINI_PROGRAM',
    appid: 'wx1',
    card_link_mchid: '123',
  } as const
  let current = { ...mini, configuration_state: 'WAITING_CONFIRMATION' }
  const { client, requests } = provider((req) =>
    req.method === 'GET' ? reply(current) : reply({ ...mini, business_code: undefined }),
  )
  const { cardLinks: links } = client.brand.card
  for (const bad of [
    { brand_id: 'BRAND' },
    { service_id: '1'.repeat(32) },
    { payment_scene: 'APP' },
    { appid: undefined },
    { card_link_mchid: '1'.repeat(21) },
    {
      payment_scene: 'PAYMENT_SCORE',
      appid: undefined,
      card_link_mchid: undefined,
      service_id: '1'.repeat(31),
    },
    { payment_scene: 'PAYMENT_CODE' },
    { payment_scene: 'PAYMENT_CODE', appid: undefined, card_link_mchid: undefined },
  ])
    await assert.rejects(links.create({ ...mini, ...bad } as never), RequestValidationError)
  for (const bad of [{ page_index: 0 }, { page_size: 51 }, { payment_scene: undefined }])
    await assert.rejects(links.list({ brand_id, ...bad } as never), RequestValidationError)
  assert.equal(requests.length, 0)
  await assert.rejects(unbindBrandCard(client, mini, confirm), /生效/)
  current = { ...current, configuration_state: 'IN_EFFECT' }
  await assert.rejects(unbindBrandCard(client, { ...mini, appid: 'wrong' }, confirm), /账号/)
  await assert.rejects(unbindBrandCard(client, mini, deny), /授权/)
  assert.equal((await unbindBrandCard(client, mini, confirm)).appid, mini.appid)
  assert.equal(requests.filter((r) => r.method === 'POST').length, 1)
})
test('门店检查地址和营业时间，支持跨日、最多七段与免审字段更新', async () => {
  const { client, requests } = provider(() => reply(example('stores.update').success))
  const { brandStores: stores } = client.brand.partner.store
  const address = creating.store_address
  for (const bad of [
    {},
    { store_basics: {} },
    { store_basics: { branch_name: '茶店（东门）' } },
    { store_business: {} },
    ...[
      { longitude: '-181' },
      { latitude: '90.1' },
      { longitude: '1e2' },
      { address_code: 'A' },
      { address_detail: undefined },
    ].map((extra) => ({ store_address: { ...address, ...extra } })),
    ...[
      '周一至周日 10:00-次日11:00',
      '周一至周日 10:00-10:00',
      '周一至周日 25:00-26:00',
      Array(8).fill('周一至周日 10:00-20:00').join('|'),
    ].map((business_hours) => ({ store_business: { business_hours } })),
    ...['123|444|555', '---', '0123-', '0123-456x'].map((service_phone) => ({
      store_business: { service_phone },
    })),
  ])
    await assert.rejects(stores.update({ ...store, ...bad } as never), RequestValidationError)
  for (const bad of [{ limit: 201 }, { store_state: undefined }])
    await assert.rejects(stores.list({ brand_id, ...bad } as never), RequestValidationError)
  await assert.rejects(stores.get({ ...store, store_id: '..' }), RequestValidationError)
  await assert.rejects(stores.delete({ ...store, store_id: 'a/b' }), RequestValidationError)
  assert.equal(requests.length, 0)
  await stores.update({ ...store, store_basics: { store_reference_id: 'NEW-001' } })
  await stores.update({
    ...store,
    store_business: { business_hours: '周一至周日 00:00-次日00:00' },
  })
  await stores.update({
    ...store,
    store_address: { ...address, longitude: '-180', latitude: '90' },
  })
  assert.equal(requests.length, 3)
})

test('门店示例核实门店产品权限、原编号和资料审核，营业与审核状态分开处理', async () => {
  let rights = example('authorities.get', 'hosting').success
  let state = 'OPEN'
  let audit = 'SUCCESS'
  const { client, requests } = provider((req) => {
    if (req.target.endsWith('product-authorities')) return reply(rights)
    if (req.target.endsWith('close')) state = 'CLOSED'
    if (req.target.endsWith('resume')) state = 'OPEN'
    return reply({ ...store, store_state: state, audit_state: audit })
  })
  await assert.rejects(createBrandStore(client, creating, confirm), /权限/)
  rights = example('authorities.get').success
  await assert.rejects(createBrandStore(client, creating, deny), /编号/)
  assert.equal((await createBrandStore(client, creating, confirm)).store_id, store.store_id)
  const patch = { ...store, store_basics: { store_reference_id: 'new' } }
  audit = 'PROCESSING'
  await assert.rejects(updateBrandStore(client, patch), /审核/)
  audit = 'SUCCESS'
  assert.equal((await updateBrandStore(client, patch)).audit_state, audit)
  assert.equal((await setBrandStoreBusiness(client, store, 'close')).store_state, 'CLOSED')
  await assert.rejects(setBrandStoreBusiness(client, store, 'close'), /状态/)
  assert.equal((await setBrandStoreBusiness(client, store, 'resume')).store_state, 'OPEN')
  assert.deepEqual(
    requests.filter((r) => r.method !== 'GET').map((r) => r.method),
    ['POST', 'PATCH', 'POST', 'POST'],
  )
})
test('门店列表按返回条数递增 offset，跨页同品牌的营业状态一致', async () => {
  const { client, requests } = provider((req) => {
    const offset = Number(new URL(req.target, 'https://example.org').searchParams.get('offset'))
    return reply({
      brand_id,
      limit: 1,
      offset,
      total_count: 2,
      data: [{ brand_id, store_id: 'S' + offset, store_state: 'OPEN' }],
    })
  })
  const ids = []
  for await (const row of listBrandStores(client, { brand_id, limit: 1, store_state: 'OPEN' }))
    ids.push(row.store_id)
  assert.deepEqual(ids, ['S0', 'S1'])
  assert.equal(requests.length, 2)
})

test('平台回包必须与请求标识匹配，拒绝跨品牌、跨页、二维码伪造及交易连接串号', async () => {
  let response: unknown
  const { client } = provider(() => reply(response))
  const active = example('cards.links.list').success!
  const row = example('stores.get').success!
  const cases: [string, Record<string, unknown>][] = [
    ['applications.create', { business_code: 'other' }],
    ['applications.getByApplymentId', { brand_id: undefined }],
    ['applications.getByApplymentId', { brand_id: 'ABC' }],
    ['applications.getByBusinessCode', { applyment_id: 'bad' }],
    ['applications.getByApplymentId', { applyment_id: '123' }],
    [
      'applications.getByBusinessCode',
      { authorization_confirmation_qr_code: 'http://example.org/q' },
    ],
    ['applications.getByBusinessCode', { applyment_state: 'APPLYMENT_STATE_AUDIT_REJECTED' }],
    ['applications.cancel', { business_code: 'unknown name' }],
    ['cards.create', { card_preview_url: 'https://fake@other.example/test' }],
    ['cards.cancel', { applyment_state: 'PUBLISHED' }],
    ['cards.publish', { publish_type: 'SCHEDULED_PUBLISH' }],
    ['cards.preview', { applyment_id: 'other' }],
    ['cards.links.create', { appid: 'wx2' }],
    ['cards.links.create', { card_link_mchid: undefined }],
    ['cards.preview', { applyment_id: '..' }],
    ['cards.links.unbind', { card_link_mchid: '456' }],
    ['cards.links.get', { payment_scene: 'PAYMENT_SCORE' }],
    ['cards.links.list', { ...active, page_size: 51 }],
    ['cards.links.list', { ...active, page_index: 2 }],
    ['cards.links.list', { ...active, total_num: 0 }],
    [
      'cards.links.list',
      { ...active, active_link_list: [{ payment_scene: 'APP', appid_list: ['wx1'] }] },
    ],
    ['cards.links.list', { ...active, active_link_list: [{ payment_scene: 'MINI_PROGRAM' }] }],
    ['stores.get', { store_id: 'other' }],
    ['stores.get', { store_recipient: [{ mchid: 'oops' }] }],
    ['stores.list', { offset: 1 }],
    ['stores.list', { limit: 201 }],
    ['stores.list', { data: [{ ...row, brand_id: 'other' }] }],
    ['stores.list', { data: [{ ...row, store_state: 'CLOSED' }] }],
    ['stores.list', { data: [{ ...row, sp_mchid: '999' }] }],
    ['authorities.get', { brand_id: 'other' }],
    ['authorities.get', { brand_id: '../' }],
    ['authorities.get', { sub_mchid: '123' }],
    ['authorities.get', { authorization_product: ['OTHER'] }],
  ]
  for (const [name, patch] of cases) {
    const fixture = example(name)
    response = { ...fixture.success, ...patch }
    await assert.rejects(
      run(client, fixture.id, fixture.params),
      ResponseValidationError,
      name + JSON.stringify(patch),
    )
  }
  const scheduled = example('cards.publish', 'scheduled')
  response = { ...scheduled.success, scheduled_publish_time: '2099-03-01T00:00:00Z' }
  await assert.rejects(run(client, scheduled.id, scheduled.params), ResponseValidationError)
})
