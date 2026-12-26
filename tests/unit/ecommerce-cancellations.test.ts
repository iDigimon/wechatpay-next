import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type TransportRequest,
} from '../../src/index.js'
import {
  checkCancellation,
  listSubjectMerchants,
  submitCancellation,
} from '../../examples/ecommerce-cancellations.js'
import { config, reply, v, verifyRequest } from '../helpers.js'

const sub_mchid = '1900000109'
const byOut = { out_request_no: 'P123' }
const byId = { applyment_id: 'X123' }
const original = { ...byOut, sub_mchid }
const eligible = { sub_mchid, merchant_state: 'NORMAL', validate_result: 'ALLOW_CANCEL_WITHDRAW' }
const balance = { out_account_type: 'BASIC_ACCOUNT', amount: 100 }
const payment = {
  out_account_type: 'BASIC_ACCOUNT',
  pay_state: 'BANK_REFUNDED',
  state_description: '银行退票',
}
const url = 'https://pay.weixin.qq.com/confirm?ticket=example'
const status = {
  ...original,
  ...byId,
  cancel_state: 'WAITING_MERCHANT_CONFIRM',
  cancel_state_description: '待确认',
  confirm_cancel: { confirm_cancel_url: url },
}
const bank = {
  account_bank: '其他银行',
  bank_branch_name: '示例银行东城支行',
  account_name: '张三',
  account_number: '6123000000000000',
}
const identity = {
  id_doc_type: 'IDENTIFICATION_TYPE_ID_CARD',
  identification_name: '张三',
  identification_no: '110101199012120012',
} as const
const payee = {
  account_type: 'ACCOUNT_TYPE_PERSONAL',
  bank_account_info: bank,
  identity_info: identity,
} as const
const withdrawal = { ...original, withdraw: 'APPLY_WITHDRAW', payee_info: payee } as const
const proof = { proof_media_type: 'WITHDRAWAL_APPLICATION', proof_media: 'proof' }
const subject = {
  organization_type: 'SUBJECT_TYPE_ENTERPRISE',
  cert_number: '91110101MA00000001',
} as const
const item = { sub_mchid, merchant_shortname: '示例店铺', sign_time: '2025-05-01T18:10:00+08:00' }
const page = { limit: 20, offset: 0, total_count: 1, data: [item] }

function clients(...responses: unknown[]) {
  const sent: TransportRequest[] = []
  const events: unknown[] = []
  const options = {
    ...config,
    transport: {
      async send(req: TransportRequest) {
        sent.push(req)
        const value = responses.shift()
        return value instanceof Response ? value : reply(value ?? {})
      },
    },
    onRequest(event: unknown) {
      events.push(event)
    },
  }
  const provider = new PartnerClient(options)
  const platform = new PartnerClient({ ...options, partnerType: 'platform' })
  return {
    provider,
    platform,
    cancellations: platform.ecommerce.account.applyCancelWithdraw,
    subjects: platform.ecommerce,
    validate: provider.ecommerce.account.applyCancelWithdraw.validateCancel,
    sent,
    events,
  }
}
function decrypt(value: string) {
  return privateDecrypt(
    { key: v.platformPrivateKey, oaepHash: 'sha1' },
    Buffer.from(value, 'base64'),
  ).toString()
}

test('资格、提交和双号查询拒绝不合法的商户号或申请标识', async () => {
  const { cancellations, validate, sent } = clients()
  for (const id of ['', 'abc', '1'.repeat(33)]) {
    await assert.rejects(validate({ sub_mchid: id }), RequestValidationError)
    await assert.rejects(
      cancellations.create({ ...original, sub_mchid: id }),
      RequestValidationError,
    )
  }
  for (const out_request_no of ['', 'A_1', 'X-2', 'A'.repeat(33)]) {
    await assert.rejects(
      cancellations.create({ ...original, out_request_no }),
      RequestValidationError,
    )
    await assert.rejects(cancellations.get({ out_request_no }), RequestValidationError)
  }
  for (const query of [
    {},
    { ...byOut, ...byId },
    { ...byOut, sub_mchid },
    ...[123, '', '..', 'a/b', 'a\\b', 'a b', 'X'.repeat(33)].map((applyment_id) => ({
      applyment_id,
    })),
  ])
    await assert.rejects(cancellations.get(query as never), RequestValidationError)
  assert.equal(sent.length, 0)
})

test('注销提现按收款类型校验开户行、卡号长度、证件、证明与备注，错误时不发送', async () => {
  const { cancellations, sent } = clients()
  const { create } = cancellations
  const { bank_branch_name: _, ...withoutBranch } = bank
  const invalid = [
    { withdraw: 'NOT_APPLY_WITHDRAW' },
    { withdraw: undefined },
    { payee_info: { account_type: 'ACCOUNT_TYPE_PERSONAL', bank_account_info: bank } },
    { payee_info: { ...payee, account_type: 'ACCOUNT_TYPE_CORPORATE' } },
    { remark: '备注#1' },
    { remark: '注'.repeat(33) },
    { proof_medias: [proof, proof] },
    { proof_medias: [{ ...proof, proof_media: 'http://merchant.test/a' }] },
    { additional_materials: ['a/b'] },
    { additional_materials: Array(11).fill('img') },
    ...[
      withoutBranch,
      { ...bank, bank_branch_id: '0123' },
      { ...bank, account_number: '62****' },
      { ...bank, account_number: '12345678', account_bank: '中国银行' },
    ].map((bank_account_info) => ({ payee_info: { ...payee, bank_account_info } })),
    ...[
      { identification_name: '李四' },
      { identification_no: 'X1' },
      { identification_name: 'a'.repeat(31) },
    ].map((patch) => ({ payee_info: { ...payee, identity_info: { ...identity, ...patch } } })),
  ]
  for (const patch of invalid)
    await assert.rejects(create({ ...withdrawal, ...patch } as never), RequestValidationError)
  await assert.rejects(
    create({ ...original, withdraw: 'APPLY_WITHDRAW' } as never),
    RequestValidationError,
  )
  await assert.rejects(create({ ...original, payee_info: payee } as never), RequestValidationError)
  assert.equal(sent.length, 0)
})

test('提现申请分别加密开户名、卡号、证件姓名与号码，支持 15 位身份证和境外护照', async () => {
  const { cancellations, sent, events } = clients(byOut, byId, { ...byOut, ...byId })
  for (const [id_doc_type, identification_no] of [
    ['IDENTIFICATION_TYPE_ID_CARD', identity.identification_no],
    ['IDENTIFICATION_TYPE_ID_CARD', '110101901212012'],
    ['IDENTIFICATION_TYPE_OVERSEA_PASSPORT', 'EA00000'],
  ] as const) {
    await cancellations.create({
      ...withdrawal,
      payee_info: { ...payee, identity_info: { ...identity, id_doc_type, identification_no } },
    })
    const request = sent.at(-1)!
    verifyRequest(request)
    assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
    const { bank_account_info: b, identity_info: i } = JSON.parse(
      request.body!.toString(),
    ).payee_info
    assert.notEqual(b.account_name, i.identification_name)
    for (const [cipher, plain] of [
      [b.account_name, bank.account_name],
      [b.account_number, bank.account_number],
      [i.identification_name, identity.identification_name],
      [i.identification_no, identification_no],
    ]) {
      assert.equal(decrypt(cipher), plain)
      assert(!request.body!.includes(plain))
      assert(!JSON.stringify(events).includes(plain))
    }
  }
})

test('资格响应核对商户、账户唯一性、余额和阻塞原因，创建响应至少有可核对的申请号', async () => {
  for (const patch of [
    { sub_mchid: '123' },
    { merchant_state: 'OTHER' },
    { validate_result: 'ALLOW' },
    { block_reasons: [{ type: 'BAD' }] },
    { account_info: [balance, balance] },
    ...[-1, 0.25, Number.MAX_SAFE_INTEGER + 1].map((amount) => ({
      account_info: [{ ...balance, amount }],
    })),
  ])
    await assert.rejects(
      clients({ ...eligible, ...patch }).validate({ sub_mchid }),
      ResponseValidationError,
    )
  for (const invalid of [
    {},
    { applyment_id: '../X1' },
    { out_request_no: 'OTHER' },
    { out_request_no: 'A_B' },
    { ...byId, sub_mchid: '123' },
  ])
    await assert.rejects(clients(invalid).cancellations.create(original), ResponseValidationError)
})

test('注销提现双号查询拒绝错单、矛盾状态、无效时间和不安全确认链接', async () => {
  for (const patch of [
    { withdraw: 'NOT_APPLY_WITHDRAW', account_info: [balance] },
    { withdraw: 'NOT_APPLY_WITHDRAW', account_withdraw_result: [payment] },
    { out_request_no: 'B_01' },
    { cancel_state: 'UNKNOWN' },
    { sub_mchid: 'abc' },
    { modify_time: '2026-02-29T00:00:00Z' },
    { withdraw: 'NOT_APPLY_WITHDRAW', withdraw_state: 'WITHDRAW_SUCCEED' },
    { withdraw: 'NOT_APPLY_WITHDRAW', cancel_state: 'FUND_PROCESSING' },
    { account_info: [balance, balance] },
    { account_withdraw_result: [payment, payment] },
    ...[
      'http://pay.weixin.qq.com/',
      'https://user@pay.weixin.qq.com/',
      'https://',
      'https://pay.weixin.qq.com/ x',
    ].map((confirm_cancel_url) => ({ confirm_cancel: { confirm_cancel_url } })),
  ])
    await assert.rejects(
      clients({ ...status, ...patch }).cancellations.get(byId),
      ResponseValidationError,
    )
  await assert.rejects(
    clients({ ...status, applyment_id: 'X9' }).cancellations.get(byId),
    ResponseValidationError,
  )
  await assert.rejects(
    clients({ ...status, out_request_no: 'P9' }).cancellations.get(byOut),
    ResponseValidationError,
  )
})

test('主体查询重试时从证件原文重新加密并按密文 URL 签名，观测不暴露证件号码', async () => {
  const { subjects, sent, events } = clients(new Response('', { status: 503 }), page)
  const input = Object.freeze({ ...subject })
  assert.deepEqual(await subjects.subjectSubMerchants(input, { maxRetries: 1 }), page)
  assert.equal(sent.length, 2)
  assert.notEqual(sent[0]!.target, sent[1]!.target)
  for (const req of sent) {
    verifyRequest(req)
    assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
    assert.equal(req.body, undefined)
    const query = new URL(req.target, 'https://api.mch.weixin.qq.com').searchParams
    assert.equal(decrypt(query.get('cert_number')!), subject.cert_number)
    assert.equal(query.get('organization_type'), subject.organization_type)
    assert(!req.target.includes(subject.cert_number))
    assert(!JSON.stringify(events).includes(req.target))
  }
  assert(!JSON.stringify(events).includes(subject.cert_number))
})

test('主体查询拒绝证件与主体不匹配、非整数页码、错页与无效签约时间', async () => {
  const { subjects, sent } = clients()
  for (const patch of [
    { limit: 0 },
    { limit: 201 },
    { limit: '20' },
    { offset: 0.5 },
    { offset: -1 },
    { organization_type: 'SUBJECT_TYPE_INSTITUTIONS' },
    { cert_number: ' 123' },
    { cert_number: '12/34' },
    { organization_type: 'SUBJECT_TYPE_MICRO' },
    { organization_type: 'SUBJECT_TYPE_OTHERS', cert_number: '字'.repeat(128) },
  ])
    await assert.rejects(
      subjects.subjectSubMerchants({ ...subject, ...patch } as never),
      RequestValidationError,
    )
  assert.equal(sent.length, 0)
  for (const patch of [
    { limit: 10 },
    { offset: 1 },
    { total_count: 0 },
    { limit: 201 },
    { data: [item, item], total_count: 2 },
    { data: [{ ...item, sign_time: 'not-a-date' }] },
    { data: [{ ...item, sub_mchid: 'x' }] },
  ])
    await assert.rejects(
      clients({ ...page, ...patch }).subjects.subjectSubMerchants(subject),
      ResponseValidationError,
    )
  await assert.rejects(
    clients(page).subjects.subjectSubMerchants({ ...subject, limit: 1 }),
    ResponseValidationError,
  )
  const two = {
    ...page,
    limit: 1,
    total_count: 2,
    data: [item, { ...item, sub_mchid: '1900000108' }],
  }
  await assert.rejects(
    clients(two).subjects.subjectSubMerchants({ ...subject, limit: 1 }),
    ResponseValidationError,
  )
})

async function collect<T>(items: AsyncIterable<T>) {
  const result: T[] = []
  for await (const item of items) result.push(item)
  return result
}

test('分页示例每页沿用原主体，按返回条数前移，异常空页停止', async () => {
  const first = { ...page, limit: 200, total_count: 2 }
  const second = { ...item, sub_mchid: '1900000108', sign_time: '' }
  const { platform, sent } = clients(first, { ...first, offset: 1, data: [second] })
  assert.deepEqual(await collect(listSubjectMerchants(platform, subject)), [item, second])
  for (const [index, req] of sent.entries()) {
    const query = new URL(req.target, 'https://api.mch.weixin.qq.com').searchParams
    assert.equal(query.get('offset'), String(index))
    assert.equal(decrypt(query.get('cert_number')!), subject.cert_number)
  }
  const changed = clients(first, { ...first, offset: 1, total_count: 3, data: [second] }).platform
  await assert.rejects(collect(listSubjectMerchants(changed, subject)), /变化/)
  const repeated = clients(first, { ...first, offset: 1 }).platform
  await assert.rejects(collect(listSubjectMerchants(repeated, subject)), /重复/)
  const empty = clients({ ...first, data: [] }).platform
  await assert.rejects(collect(listSubjectMerchants(empty, subject)), /未前进/)
})

const local = {
  sub_mchid,
  approved: true,
  proofRequired: false,
  async reserve() {
    return true
  },
}
test('注销示例先复核本地授权、资格与阻塞原因，预占后才能提交', async () => {
  for (const patch of [{ approved: false }, { sub_mchid: '123' }, { proofRequired: true }]) {
    const { provider, platform, sent } = clients()
    await assert.rejects(
      submitCancellation(provider, platform, original, { ...local, ...patch }),
      /商户授权|申请材料/,
    )
    assert.equal(sent.length, 0)
  }
  for (const patch of [
    { merchant_state: 'HAS_BEEN_CANCELLED' },
    { validate_result: 'NOT_ALLOW_CANCEL_WITHDRAW' },
    { block_reasons: [{ type: 'FUNDS_PENDING_PROCESSING' }] },
  ]) {
    const { provider, platform, sent } = clients({ ...eligible, ...patch })
    await assert.rejects(submitCancellation(provider, platform, original, local), /不能申请/)
    assert.equal(sent.length, 1)
  }
  const { provider, platform, sent } = clients(eligible, byOut, eligible, byId)
  assert.deepEqual(await submitCancellation(provider, platform, original, local), original)
  assert.deepEqual(await submitCancellation(provider, platform, original, local), {
    ...original,
    ...byId,
  })
  assert.deepEqual(
    sent.map((req) => req.method),
    ['GET', 'POST', 'GET', 'POST'],
  )
})

test('超时申请不重发，预占记录只用原商户申请号查证，拒绝重复提交', async () => {
  const { provider } = clients(eligible, eligible)
  let writes = 0
  const platform = new PartnerClient({
    ...config,
    partnerType: 'platform',
    maxRetries: 3,
    timeout: 150,
    transport: {
      async send(req) {
        if (req.method === 'POST') {
          writes++
          return new Promise<Response>((_, reject) =>
            req.signal.addEventListener('abort', () => reject(new Error('aborted'))),
          )
        }
        assert(req.target.endsWith('/out-request-no/' + byOut.out_request_no))
        return reply(status)
      },
    },
  })
  let saved: typeof original | undefined
  const store = {
    ...local,
    async reserve(request: typeof original) {
      if (saved) return false
      saved = request
      return true
    },
  }
  await assert.rejects(submitCancellation(provider, platform, original, store), TimeoutError)
  assert.deepEqual(saved, original)
  await assert.rejects(submitCancellation(provider, platform, original, store), /已有申请/)
  assert.equal((await checkCancellation(platform, saved!)).confirmUrl, url)
  assert.equal(writes, 1)
})

test('注销示例禁止终态回退或错商户，区分申请撤销、商户已注销和资金清退', async () => {
  const saved = { ...original, ...byId }
  for (const patch of [
    { ...status, sub_mchid: '123' },
    { ...status, out_request_no: 'P99' },
  ])
    await assert.rejects(checkCancellation(clients(patch).platform, saved), /不符/)
  for (const cancel_state of [
    'REJECTED',
    'REVOKED',
    'CANCELED',
    'FUND_PROCESSING',
    'FINISH',
  ] as const)
    await assert.rejects(
      checkCancellation(clients(status).platform, { ...saved, cancel_state }),
      /冲突/,
    )
  const refunded = {
    ...status,
    cancel_state: 'FUND_PROCESSING',
    account_withdraw_result: [payment],
    account_info: [balance],
  }
  const result = await checkCancellation(clients(refunded).platform, {
    ...saved,
    cancel_state: 'CANCELED',
  })
  assert.equal(result.confirmUrl, undefined)
  assert.equal(result.payments?.[0]?.pay_state, 'BANK_REFUNDED')
  assert.equal(
    (
      await checkCancellation(
        clients({ ...status, confirm_cancel: { confirm_cancel_url: 'https://example.org/' } })
          .platform,
        saved,
      )
    ).confirmUrl,
    undefined,
  )
})
