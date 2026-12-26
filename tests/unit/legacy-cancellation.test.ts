import assert from 'node:assert/strict'
import { createHash, privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type LegacyCancellationCreateParams,
  type LegacyCancellationWithdrawalCreateParams,
  type PartnerType,
  type TransportRequest,
} from '../../src/index.js'
import {
  checkLegacyCancellation,
  checkLegacyWithdrawal,
  submitLegacyCancellation,
  submitLegacyWithdrawal,
  uploadLegacyForms,
} from '../../examples/legacy-cancellation.js'
import { validateLegacyCancellation } from '../../src/resources/legacy-cancellation.js'
import { config, reply, v, verifyRequest } from '../helpers.js'

const sub_mchid = '1900000109'
const out_apply_no = 'D2Apply01'
const out_request_no = 'D2Withdrawal01'
const applyment_id = '00010987654321012345678901234567'
const sp = {
  application_type: 'SP_CANCEL_ACCOUNT_APPLICATION',
  application_media_id: 'spPhoto',
} as const
const sub = {
  application_type: 'SUB_CANCEL_ACCOUNT_APPLICATION',
  application_media_id: 'subPhoto',
} as const
const application: LegacyCancellationCreateParams = {
  sub_mchid,
  out_apply_no,
  application_info: [sp, sub],
}
const cancelled = { sub_mchid, out_apply_no, cancel_state: 'CANCEL_SUCCESS' }
const receipt = { out_request_no, applyment_id }
const order = { ...receipt, state: 'SUBMITTED' }
const bank = {
  account_name: '李四',
  account_number: '6100000000000000',
  account_bank: '其他银行',
  bank_name: '示例支行',
}
const identity = {
  id_doc_type: 'IDENTIFICATION_TYPE_IDCARD',
  identification_name: '李四',
  identification_no: '110101199001010010',
} as const
const individual = {
  account_type: 'ACCOUNT_TYPE_PERSONAL',
  bank_account_info: bank,
  identity_info: identity,
} as const
const corporate = { account_type: 'ACCOUNT_TYPE_CORPORATE', bank_account_info: bank } as const
const source = {
  sub_mchid,
  out_request_no,
  amount: 210,
  out_account_type: 'BASIC_ACCOUNT',
} as const
const business = {
  ...source,
  payee_type: 'CONTRIBUTION_MERCHANT',
  payee_mchid: sub_mchid,
  payee_info: corporate,
} satisfies LegacyCancellationWithdrawalCreateParams
const proof = {
  proof_media_type: 'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_8',
  proof_media: 'proofImage',
} as const
const person = {
  ...source,
  payee_type: 'INDIVIDUAL',
  payee_info: individual,
  proof_media_list: { proof_payee_media: [proof] },
} satisfies LegacyCancellationWithdrawalCreateParams
const file = { filename: '申请.PNG', file: Buffer.from('synthetic-file') }

function setup(...responses: unknown[]) {
  const sent: TransportRequest[] = []
  const logs: unknown[] = []
  function client(partnerType: PartnerType) {
    return new PartnerClient({
      ...config,
      partnerType,
      onRequest(event) {
        logs.push(event)
      },
      transport: {
        async send(request) {
          sent.push(request)
          const next = responses.shift()
          if (next === 'offline') throw new Error(bank.account_number)
          if (next === 'timeout') return new Promise<Response>(() => {})
          return next instanceof Response ? next : reply(next ?? {})
        },
      },
    })
  }
  const platform = client('platform')
  const provider = client('service_provider')
  const api = platform.ecommerce.account.cancelApplications
  return {
    client,
    platform,
    provider,
    api,
    withdrawals: platform.mchOperate.risk.withdrawlApply,
    sent,
    logs,
  }
}

test('旧版注销、上传和提现分别检查身份，失败时不转到一体化新流程', async () => {
  // 一体化流程支持与旧申请书完全不同的材料，旧校验器不得强加限制。
  assert.doesNotThrow(() =>
    validateLegacyCancellation(
      'v3.partner.ecommerce.cancellations.create',
      { sub_mchid: config.mchId },
      config.mchId,
    ),
  )
  const { client, api, provider, sent } = setup()
  await assert.rejects(api.get({ out_apply_no }), PermissionError)
  for (const role of [
    'channel',
    'bank',
    'payment_institution',
    'clearing',
    'service_provider',
  ] as const) {
    const old = client(role).ecommerce.account.cancelApplications
    await assert.rejects(old.create(application), PermissionError)
    await assert.rejects(
      client(role).mchOperate.risk.withdrawlApply.create(business),
      PermissionError,
    )
    await assert.rejects(
      client(role).mchOperate.risk.withdrawlApply.get({ out_request_no }),
      PermissionError,
    )
    await assert.rejects(
      client(role).mchOperate.risk.withdrawlApply.get({ applyment_id }),
      PermissionError,
    )
    if (role !== 'service_provider') {
      await assert.rejects(old.get({ out_apply_no }), PermissionError)
      await assert.rejects(old.media(file), PermissionError)
    }
  }
  await assert.rejects(
    provider.ecommerce.account.cancelApplications.get({ out_request_no } as never),
    RequestValidationError,
  )
  assert.equal(sent.length, 0)
})

test('旧版上传按 file_name 和 file_digest 签名，两个申请书各自使用图片快照', async () => {
  const { platform, provider, sent, logs } = setup(
    { media_id: 'spPhoto' },
    { media_id: 'subPhoto' },
    { media_id: 'largeImage' },
  )
  const forms = await uploadLegacyForms(platform, file, {
    filename: 'sub.bmp',
    file: Buffer.from('second'),
  })
  assert.deepEqual(forms, [sp, sub])
  const bytes = Buffer.alloc(2 * 1024 * 1024, 12)
  const pending = provider.ecommerce.account.cancelApplications.media({
    filename: 'third.jpg',
    file: bytes,
  })
  bytes.fill(25)
  await pending
  const expected = [file.file, Buffer.from('second'), Buffer.alloc(2 * 1024 * 1024, 12)]
  for (const [i, request] of sent.entries()) {
    assert.equal(request.target, '/v3/ecommerce/account/cancel-applications/media')
    const parts = await new Response(Uint8Array.from(request.body!), {
      headers: { 'Content-Type': request.headers['Content-Type']! },
    }).formData()
    const meta = parts.get('meta')
    const image = parts.get('file')
    assert(typeof meta === 'string' && image instanceof File)
    assert.deepEqual(JSON.parse(meta), {
      file_name: image.name,
      file_digest: createHash('sha256').update(expected[i]!).digest('hex'),
    })
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), expected[i])
    verifyRequest({ ...request, body: Buffer.from(meta) })
  }
  assert.equal(sent.length, 3)
  assert.doesNotMatch(JSON.stringify(logs), /申请\.PNG|spPhoto|synthetic-file/)
})

test('旧版注销上传限制 2 MiB、三种文件后缀、文件名与专用 MediaID', async () => {
  const { api, sent } = setup()
  for (const invalid of [
    { filename: 'a.jpeg' },
    { filename: 'a.pdf' },
    { filename: 'a.mp4' },
    { filename: '../a.png' },
    { filename: 'a'.repeat(125) + '.png' },
    { filename: 'bad\n.png' },
    { file: Buffer.alloc(0) },
    { file: Buffer.alloc(2 * 1024 * 1024 + 1) },
    { file: 'base64' },
    { file_digest: 'manual' },
    { meta: {} },
    { sub_mchid },
  ])
    await assert.rejects(api.media({ ...file, ...invalid } as never), RequestValidationError)
  assert.equal(sent.length, 0)
  for (const response of [
    { media_id: ' ' },
    { media_id: 'bad/id' },
    { media_id: 'A'.repeat(513) },
    { media_id: 'a', sub_mchid },
  ])
    await assert.rejects(setup(response).api.media(file), ResponseValidationError)
})

test('旧注销只接收现行的两份申请书，商户与二级商户须分离，注销单号限制字母数字', async () => {
  const { api, provider, sent } = setup(cancelled)
  for (const invalid of [
    { sub_mchid: config.mchId },
    { sub_mchid: 'abc' },
    { out_request_no },
    { application_info: sp },
    { application_info: [sp] },
    { application_info: [sp, sp] },
    { application_info: [sp, sub, sp] },
    { application_info: [sp, { ...sub, application_media_id: sp.application_media_id }] },
    ...['SP_MERCHANT_APPLICATION', 'SUB_MERCHANT_APPLICATION', 'MISSING_OFFICIAL_SEAL_LETTER'].map(
      (application_type) => ({ application_info: [{ ...sp, application_type }, sub] }),
    ),
    { application_info: [sp, { ...sub, application_media_id: 'bad media' }] },
  ])
    await assert.rejects(
      api.create({ ...application, ...invalid } as never),
      RequestValidationError,
    )
  for (const id of ['', 'A'.repeat(33), 'A-12', '_1234', 'a/b']) {
    await assert.rejects(api.create({ ...application, out_apply_no: id }), RequestValidationError)
    await assert.rejects(
      provider.ecommerce.account.cancelApplications.get({ out_apply_no: id }),
      RequestValidationError,
    )
  }
  assert.equal(sent.length, 0)
  assert.deepEqual(await api.create({ ...application, application_info: [sub, sp] }), cancelled)
})

test('注销进度必须可关联原单，示例缺少商户或状态时保持未决', async () => {
  for (const invalid of [
    {},
    { sub_mchid },
    { ...cancelled, out_apply_no: 'different' },
    { ...cancelled, out_apply_no: 'err-01' },
    { ...cancelled, sub_mchid: config.mchId },
    { ...cancelled, cancel_state: 'CANCELED' },
    { ...cancelled, update_time: '2026-02-31T00:00:00Z' },
    { ...cancelled, sp_mchid: '1900000133' },
  ]) {
    const { api, provider } = setup(invalid, invalid)
    await assert.rejects(api.create(application), ResponseValidationError)
    await assert.rejects(
      provider.ecommerce.account.cancelApplications.get({ out_apply_no }),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    setup({ ...cancelled, sub_mchid: '1900000110' }).api.create(application),
    ResponseValidationError,
  )
  for (const response of [{ out_apply_no }, { ...cancelled, sub_mchid: '1900000110' }])
    await assert.rejects(checkLegacyCancellation(setup(response).provider, application), /原注销单/)
  for (const cancel_state of ['REVIEWING', 'REJECTED', 'CANCEL_SUCCESS']) {
    const { provider } = setup({ ...cancelled, cancel_state, update_time: '2026-12-26T00:00:00Z' })
    assert.equal(await checkLegacyCancellation(provider, application), cancel_state)
  }
})

test('付款前按出资商户、平台、第三方和个人核对收款对象、账户与证明材料', async () => {
  const { withdrawals, sent } = setup()
  for (const invalid of [
    { ...business, payee_mchid: config.mchId },
    { ...business, payee_mchid: undefined },
    { ...business, sub_mchid: config.mchId, payee_mchid: config.mchId },
    { ...business, payee_type: 'SERVICE_PROVIDER_MERCHANT' },
    {
      ...business,
      payee_type: 'SERVICE_PROVIDER_MERCHANT',
      payee_mchid: config.mchId,
      payee_info: individual,
    },
    ...[undefined, config.mchId, sub_mchid].map((payee_mchid) => ({
      ...business,
      payee_type: 'OTHER_MERCHANT',
      payee_mchid,
    })),
    { ...person, payee_mchid: sub_mchid },
    { ...person, payee_info: corporate },
    { ...person, proof_media_list: undefined },
    { ...person, proof_media_list: { proof_payee_media: [] } },
    { ...person, proof_media_list: { proof_payee_media: [{ ...proof, proof_media: 'a b' }] } },
    ...[
      'MISSING_OFFICIAL_SEAL_LETTER',
      'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_1',
      'CERTIFICATE_OF_ACCOUNT_CANCELLATION',
    ].map((proof_media_type) => ({
      ...person,
      proof_media_list: { proof_payee_media: [{ ...proof, proof_media_type }] },
    })),
    ...[-1, 0, 0.1, '100', 2 ** 53].map((amount) => ({ ...business, amount })),
    { ...business, out_account_type: 'TRADE_FEE_ACCOUNT' },
    { ...business, remark: 'a'.repeat(1025) },
  ])
    await assert.rejects(withdrawals.create(invalid as never), RequestValidationError)
  assert.equal(sent.length, 0)
})

test('旧提现申请的补充材料是一个嵌套的图片列表，非空且最多十张', async () => {
  const { withdrawals, sent } = setup(receipt, receipt)
  const images = Array.from({ length: 10 }, (_, i) => 'photo_' + i)
  for (const invalid of [
    images,
    { additional_media: [] },
    { additional_media: [...images, 'extra'] },
    { additional_media: [''] },
    { additional_media: ['a b'] },
    { additional_media: ['a'.repeat(1025)] },
  ])
    await assert.rejects(
      withdrawals.create({ ...person, additional_materials: invalid } as never),
      RequestValidationError,
    )
  assert.equal(sent.length, 0)
  for (const additional_media of [images.slice(0, 1), images]) {
    await withdrawals.create({ ...person, additional_materials: { additional_media } })
    assert.deepEqual(JSON.parse(sent.at(-1)!.body!.toString()).additional_materials, {
      additional_media,
    })
  }
})

test('旧版提现拒绝新流程字段、错证件、支行冲突及非法卡号', async () => {
  const { withdrawals, sent } = setup(receipt, receipt)
  for (const invalid of [
    { identity_info: undefined },
    { identity_info: { ...identity, id_doc_type: 'IDENTIFICATION_TYPE_ID_CARD' } },
    { identity_info: { ...identity, identification_name: '王五' } },
    { identity_info: { ...identity, identification_no: '1' } },
    ...[
      { account_number: 'x' },
      { account_number: '1'.repeat(31) },
      { account_bank: '工商银行', account_number: '1'.repeat(15) },
      { bank_name: undefined },
      { bank_branch_id: '123' },
      { bank_branch_name: '城东' },
    ].map((patch) => ({ bank_account_info: { ...bank, ...patch } })),
  ])
    await assert.rejects(
      withdrawals.create({ ...person, payee_info: { ...individual, ...invalid } } as never),
      RequestValidationError,
    )
  await assert.rejects(
    withdrawals.create({
      ...business,
      payee_info: { ...corporate, identity_info: identity },
    } as never),
    RequestValidationError,
  )
  assert.equal(sent.length, 0)
  const basic = { account_name: bank.account_name, account_number: bank.account_number }
  await withdrawals.create({
    ...business,
    payee_info: {
      ...corporate,
      bank_account_info: { ...basic, account_bank: '其他银行', bank_branch_id: '1234' },
    },
  })
  await withdrawals.create({
    ...person,
    payee_info: {
      account_type: 'ACCOUNT_TYPE_PERSONAL',
      identity_info: {
        ...identity,
        id_doc_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT',
        identification_no: 'PX001',
      },
      bank_account_info: { ...basic, account_bank: '工商银行' },
    },
  })
})

test('旧版提现四个敏感字段逐项加密，签名覆盖密文且观测事件只含操作元数据', async () => {
  const { withdrawals, sent, logs } = setup(receipt)
  const original = structuredClone(person)
  const result = await withdrawals.create(person)
  assert.deepEqual(result, receipt)
  assert.deepEqual(person, original)
  const req = sent[0]!
  assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
  verifyRequest(req)
  const body = JSON.parse(req.body!.toString())
  const decrypt = (cipher: string) =>
    privateDecrypt(
      { key: v.platformPrivateKey, oaepHash: 'sha1' },
      Buffer.from(cipher, 'base64'),
    ).toString()
  for (const key of ['account_name', 'account_number'])
    assert.equal(decrypt(body.payee_info.bank_account_info[key]), Reflect.get(bank, key))
  for (const key of ['identification_name', 'identification_no'])
    assert.equal(decrypt(body.payee_info.identity_info[key]), Reflect.get(identity, key))
  assert.doesNotMatch(req.body!.toString(), /李四|6100000000000000|110101199001010010/)
  assert.doesNotMatch(
    JSON.stringify(logs),
    /李四|6100000000000000|110101199001010010|proofImage|D2Withdrawal01|1900000109/,
  )
})

test('旧版提现受理至少返回一项定位标识，扩展字段不得与原单冲突', async () => {
  for (const response of [{ applyment_id }, { out_request_no }, receipt])
    assert.deepEqual(await setup(response).withdrawals.create(person), response)
  for (const response of [
    {},
    { out_request_no: 'err-1' },
    { applyment_id: '..' },
    ...[
      { out_request_no: 'OTHER' },
      { sub_mchid: '1900000110' },
      { amount: 211 },
      { payee_type: 'OTHER_MERCHANT' },
      { payee_mchid: sub_mchid },
      { out_account_type: 'MARGIN_ACCOUNT' },
    ].map((patch) => ({ ...receipt, ...patch })),
  ])
    await assert.rejects(setup(response).withdrawals.create(person), ResponseValidationError)
})

test('双号查询按旧版 withdrawl_apply 校验两种定位键、更新时间、状态及扩展字段', async () => {
  const { withdrawals, sent } = setup()
  for (const bad of [
    {},
    { out_request_no, applyment_id },
    { out_apply_no },
    { applyment_id: 100 },
    ...['a/b', ' ..', '..', '.', 'A'.repeat(33), 'a\\b'].map((applyment_id) => ({ applyment_id })),
    ...['a-b', 'A'.repeat(33), '1_2'].map((out_request_no) => ({ out_request_no })),
  ])
    await assert.rejects(withdrawals.get(bad as never), RequestValidationError)
  assert.equal(sent.length, 0)
  for (const state of [
    'SUBMITTED',
    'PASSED',
    'PAY_SUCCEED',
    'REJECTED',
    'PAY_FAILED',
    'BANK_REFUNDED',
  ]) {
    const row = { ...order, state, modify_time: '2026-12-26T09:05:00+08:00', extra: 'future' }
    const { platform } = setup({ withdrawl_apply: row })
    assert.deepEqual(await checkLegacyWithdrawal(platform, source, applyment_id), row)
  }
  for (const patch of [
    { out_request_no: 'other' },
    { applyment_id: 'a/b' },
    { out_request_no: 'bad-1' },
    { state: 'PAY_FAIL' },
    { modify_time: 'bad' },
    { sp_mchid: sub_mchid },
    { sub_mchid: config.mchId },
  ])
    await assert.rejects(
      setup({ withdrawl_apply: { ...order, ...patch } }).withdrawals.get({ out_request_no }),
      ResponseValidationError,
    )
  for (const response of [
    { withdrawal_apply: order },
    { withdrawl_apply: { ...order, applyment_id: 'other' } },
    { withdrawl_apply: order, out_request_no: 'other' },
    { withdrawl_apply: { ...order, sub_mchid: '1900000110' }, sub_mchid },
  ])
    await assert.rejects(setup(response).withdrawals.get({ applyment_id }), ResponseValidationError)
})

test('注销示例防止重复提交，断连、重复受理、稀疏回包均按原注销单查询', async () => {
  for (const response of [
    'offline',
    { out_apply_no },
    reply({ code: 'ALREADY_EXISTS', message: '已受理' }, 409),
  ]) {
    const { platform, provider, sent } = setup(response, cancelled)
    assert.equal(
      await submitLegacyCancellation(platform, provider, application, async () => true),
      'CANCEL_SUCCESS',
    )
    assert.deepEqual(
      sent.map((req) => req.target),
      [
        '/v3/ecommerce/account/cancel-applications',
        '/v3/ecommerce/account/cancel-applications/out-apply-no/' + out_apply_no,
      ],
    )
  }
  const { platform, provider, sent } = setup(cancelled)
  await assert.rejects(
    submitLegacyCancellation(platform, provider, application, async () => false),
    /已有注销/,
  )
  assert.equal(sent.length, 0)
  assert.equal(
    await submitLegacyCancellation(platform, provider, application, async () => true),
    'CANCEL_SUCCESS',
  )
  assert.equal(sent.length, 1)
})

test('旧提现示例先验已注销的原商户和资金预留，申请后只补查原单', async () => {
  const check = { withdrawl_apply: order }
  for (const answer of [
    'offline',
    reply({ code: 'RESOURCE_ALREADY_EXISTS', message: '重复' }, 400),
    reply({ code: 'SYSTEMERROR', message: '异常' }, 500),
    new Response(null, { status: 502 }),
    { out_request_no: 'bad-1' },
  ]) {
    const { platform, provider, sent } = setup(cancelled, answer, check)
    assert.deepEqual(
      await submitLegacyWithdrawal(platform, provider, application, person, async () => true),
      order,
    )
    assert.deepEqual(
      sent.map((r) => r.method),
      ['GET', 'POST', 'GET'],
    )
    assert.equal(
      sent[2]!.target,
      '/v3/mch_operate/risk/withdrawl-apply/out-request-no/' + out_request_no,
    )
  }
  const { platform, provider, sent } = setup(
    { ...cancelled, cancel_state: 'REVIEWING' },
    cancelled,
    cancelled,
    receipt,
    check,
  )
  await assert.rejects(
    submitLegacyWithdrawal(platform, provider, application, person, async () => true),
    /先确认/,
  )
  await assert.rejects(
    submitLegacyWithdrawal(platform, provider, application, person, async () => false),
    /已有提现/,
  )
  assert.equal(sent.length, 2)
  await submitLegacyWithdrawal(platform, provider, application, person, async () => true)
  assert.equal(
    sent.at(-1)!.target,
    '/v3/mch_operate/risk/withdrawl-apply/applyment-id/' + applyment_id,
  )
  for (const patch of [
    { out_request_no: 'wrong' },
    { sub_mchid: '1900000123' },
    { amount: 211 },
    { out_account_type: 'MARGIN_ACCOUNT' },
  ])
    await assert.rejects(
      checkLegacyWithdrawal(
        setup({ withdrawl_apply: { ...order, ...patch } }).platform,
        source,
        applyment_id,
      ),
      /原申请/,
    )
  const missing = setup(
    cancelled,
    'offline',
    reply({ code: 'NOT_FOUND', message: '查无记录' }, 404),
  )
  await assert.rejects(
    submitLegacyWithdrawal(
      missing.platform,
      missing.provider,
      application,
      person,
      async () => true,
    ),
    APIError,
  )
  assert.equal(missing.sent.length, 3)
})

test('旧版注销和提现均禁止超时自动重发', async () => {
  const { api, sent, withdrawals } = setup('timeout', 'timeout', 'timeout')
  const options = { maxRetries: 2, timeout: 100 }
  await assert.rejects(api.create(application, options), TimeoutError)
  await assert.rejects(api.media(file, options), TimeoutError)
  await assert.rejects(withdrawals.create(person, options), TimeoutError)
  assert.equal(sent.length, 3)
})
