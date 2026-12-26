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
  TimeoutError,
  type TransportRequest,
} from '../../src/index.js'
import { checkSettlementChange, submitSettlementChange } from '../../examples/sub-settlement.js'
import { config, reply, v, verifyRequest } from '../helpers.js'

const sub_mchid = '1900000109'
const application_no = '102329389XXXX'
const query = { sub_mchid, application_no }
const fields = {
  account_type: 'ACCOUNT_TYPE_BUSINESS',
  account_bank: '其他银行',
  bank_branch_id: '402713354941',
} as const
const request = Object.freeze({
  ...fields,
  sub_mchid,
  account_number: '0012345678901234',
  account_name: '商户（测试）有限公司',
})
const current = {
  ...fields,
  account_number: '00************34',
  verify_result: 'VERIFY_SUCCESS',
}
const application = {
  ...current,
  account_name: '商***司',
  verify_result: 'AUDIT_SUCCESS',
  verify_finish_time: '2026-12-26T11:12:20+08:00',
}
const v2 = 'ACCOUNT_NUMBER_RULE_MASK_V2'

for (const partnerType of ['service_provider', 'platform'] as const) {
  test(
    partnerType + ' 账号与开户名分别加密后签名，复用请求不修改明文，观察事件不含隐私',
    async () => {
      const sent: TransportRequest[] = []
      const events: unknown[] = []
      const partner = new PartnerClient({
        ...config,
        partnerType,
        platformKeys: [
          { kind: 'publicKey', id: 'PUB_KEY_ID_123', publicKey: v.merchantPublicKey },
          ...config.platformKeys,
        ],
        activePlatformId: v.platformId,
        onRequest(event) {
          events.push(event)
        },
        transport: {
          async send(req) {
            sent.push(req)
            return reply({ application_no })
          },
        },
      })
      const { modifySettlement } = partner.apply4sub.subMerchants
      const decrypt = (value: string) =>
        privateDecrypt(
          {
            key: v.platformPrivateKey,
            padding: constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha1',
          },
          Buffer.from(value, 'base64'),
        ).toString()
      for (const input of [request, { ...request, account_number: '0'.repeat(32) }]) {
        const pending = modifySettlement(input)
        assert.deepEqual(await pending, { application_no })
        assert.equal((await pending.withResponse()).response.status, 200)
        const req = sent.at(-1)!
        verifyRequest(req)
        assert.equal(req.target, '/v3/apply4sub/sub_merchants/1900000109/modify-settlement')
        assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
        const { account_number, account_name, ...rest } = JSON.parse(req.body!.toString())
        assert.deepEqual(rest, fields)
        assert.equal(decrypt(account_number), input.account_number)
        assert.equal(decrypt(account_name), input.account_name)
        for (const secret of [input.account_number, input.account_name]) {
          assert(!req.body!.includes(secret))
          assert(!JSON.stringify(events).includes(secret))
        }
      }
      assert.equal(sent.length, 2)
      assert.notEqual(
        JSON.parse(sent[0]!.body!.toString()).account_name,
        JSON.parse(sent[1]!.body!.toString()).account_name,
      )
    },
  )
}

test('结算账号、其他银行支行二选一、商户号、申请号及查询规则在发送前校验', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply({})
    },
  }
  const { subMerchants } = new PartnerClient({ ...config, transport }).apply4sub
  const { modifySettlement } = subMerchants
  const { get } = subMerchants.settlement
  const { get: getApplication } = subMerchants.application
  for (const patch of [
    { account_number: '62**78' },
    { account_number: '1'.repeat(33) },
    { account_number: 123 },
    { account_number: '' },
    { account_number: '123 ' },
    { account_type: 'BANK_ACCOUNT_TYPE_PERSONAL' },
    { account_bank: ' ' },
    { account_bank: '行'.repeat(129) },
    { bank_branch_id: undefined },
    { bank_name: '测试银行北京分行' },
    { bank_branch_id: '1'.repeat(129) },
    { account_name: ' ' },
    { account_name: '名'.repeat(72) },
    { sub_mchid: undefined },
    { sp_mchid: v.mchId },
    { application_no },
  ])
    await assert.rejects(
      modifySettlement({ ...request, ...patch } as never),
      RequestValidationError,
    )
  for (const bad of [{}, { sub_mchid: '1/2' }, { sub_mchid, account_number_rule: 'FULL' }, query])
    await assert.rejects(get(bad as never), RequestValidationError)
  for (const id of [undefined, '', '.', '..', '1/2', '1\\2', '1'.repeat(65), 1])
    await assert.rejects(
      getApplication({ sub_mchid, application_no: id } as never),
      RequestValidationError,
    )
  for (const partnerType of ['channel', 'payment_institution', 'bank'] as const) {
    const api = new PartnerClient({ ...config, partnerType, transport }).apply4sub.subMerchants
    await assert.rejects(api.modifySettlement(request), PermissionError)
    await assert.rejects(api.settlement.get({ sub_mchid }), PermissionError)
    await assert.rejects(api.application.get(query), PermissionError)
  }
  assert.equal(sends, 0)
})

test('区分当前账户验证与修改申请审核，核对掩码和可选归属，保留未知状态和扩展', async () => {
  let value: unknown
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return value instanceof Response ? value : reply(value)
      },
    },
  })
  const { modifySettlement } = partner.apply4sub.subMerchants
  const { get } = partner.apply4sub.subMerchants.settlement
  const { get: getApplication } = partner.apply4sub.subMerchants.application
  for (const id of ['', '..', '1/2', '1'.repeat(65)]) {
    value = { application_no: id }
    await assert.rejects(modifySettlement(request), ResponseValidationError)
  }
  for (const patch of [
    { sub_mchid: '1900000110' },
    { sp_mchid: '1900000100' },
    { mchid: v.mchId },
    { application_no: 'other' },
    { account_number: request.account_number },
    { account_number: '001234******1234' },
    { account_number: '00**X*34' },
    { account_name: request.account_name },
    { verify_result: '' },
  ]) {
    value = { ...current, ...patch }
    await assert.rejects(get({ sub_mchid }), ResponseValidationError)
    value = { ...application, ...patch }
    await assert.rejects(getApplication(query), ResponseValidationError)
  }
  for (const verify_result of ['AUDITING', 'AUDIT_FAIL', 'AUDIT_SUCCESS']) {
    value = { ...current, verify_result }
    await assert.rejects(get({ sub_mchid }), ResponseValidationError)
  }
  for (const verify_result of ['VERIFYING', 'VERIFY_FAIL', 'VERIFY_SUCCESS']) {
    value = { ...application, verify_result }
    await assert.rejects(getApplication(query), ResponseValidationError)
  }
  for (const patch of [
    { account_name: undefined },
    { verify_finish_time: '2026-02-30T12:00:00Z' },
  ]) {
    value = { ...application, ...patch }
    await assert.rejects(getApplication(query), ResponseValidationError)
  }
  value = current
  await assert.rejects(get({ sub_mchid, account_number_rule: v2 }), ResponseValidationError)
  value = { ...current, verify_result: 'VERIFY_FAIL', verify_fail_reason: '信息有误' }
  assert.deepEqual(
    await get({ sub_mchid, account_number_rule: 'ACCOUNT_NUMBER_RULE_MASK_V1' }),
    value,
  )
  value = {
    ...application,
    ...query,
    account_number: '001234******1234',
    verify_result: 'FUTURE',
    extension: true,
  }
  assert.deepEqual(await getApplication({ ...query, account_number_rule: v2 }), value)
  value = new Response(JSON.stringify(current))
  await assert.rejects(get({ sub_mchid }), SignatureError)
  value = reply({ code: 'NO_AUTH', message: request.account_name }, 403)
  await assert.rejects(
    modifySettlement(request),
    (e) =>
      e instanceof APIError &&
      e.code === 'NO_AUTH' &&
      !JSON.stringify(e).includes(request.account_name),
  )
})

const merchant = { subject: '企业', sub_mchid } as const
const bank = { account_bank: '其他银行', need_bank_branch: true }
const saved = { ...query, account_type: fields.account_type, firstTwo: '00', lastTwo: '34' }

test('示例仅获首次提交权时发送，持久化申请号，按审核结果决定是否查询生效账户', async () => {
  let locked = false
  const store = {
    async reserve() {
      if (locked) return false
      locked = true
      return true
    },
    async save(row: typeof saved) {
      assert.deepEqual(row, saved)
    },
  }
  const results = [
    { application_no },
    { ...application, verify_result: 'AUDITING' },
    { ...application, verify_result: 'FUTURE' },
    application,
    current,
    { ...application, account_number: '11******34' },
  ]
  const methods: string[] = []
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        methods.push(req.method)
        return reply(results.shift())
      },
    },
  })
  await assert.rejects(
    submitSettlementChange(pay, { ...merchant, subject: '小微主体' }, bank, request, store),
    /主体/,
  )
  await assert.rejects(
    submitSettlementChange(pay, { ...merchant, sub_mchid: '2' }, bank, request, store),
    /子商户/,
  )
  await assert.rejects(
    submitSettlementChange(pay, merchant, bank, { ...request, account_bank: '另一银行' }, store),
    /支行/,
  )
  await submitSettlementChange(pay, merchant, bank, request, store)
  await assert.rejects(submitSettlementChange(pay, merchant, bank, request, store), /重复/)
  for (const status of ['AUDITING', 'FUTURE']) {
    const row = await checkSettlementChange(pay, saved)
    assert.equal(row.application.verify_result, status)
    assert(!('current' in row))
  }
  assert.deepEqual(await checkSettlementChange(pay, saved), { application, current })
  await assert.rejects(checkSettlementChange(pay, saved), ResponseValidationError)
  assert.deepEqual(methods, ['POST', 'GET', 'GET', 'GET', 'GET', 'GET'])
})

test('修改超时且未知申请号时即使允许 GET 重试也不重放、不查当前账户猜测申请结果', async () => {
  let attempts = 0
  const partner = new PartnerClient({
    ...config,
    maxRetries: 2,
    timeout: 100,
    transport: {
      async send() {
        attempts++
        return new Promise<Response>(() => {})
      },
    },
  })
  await assert.rejects(
    submitSettlementChange(partner, merchant, bank, request, {
      async reserve() {
        return true
      },
      async save() {
        assert.fail()
      },
    }),
    TimeoutError,
  )
  assert.equal(attempts, 1)
})
