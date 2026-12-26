import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  ConfigurationError,
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  type TransportRequest,
} from '../../src/index.js'
import { config, contracts, reply, routes, run, verifyRequest } from '../helpers.js'
import { startVerification, checkVerification } from '../../examples/inactive-verifications.js'

const sub_mchid = '1900000109'
const verification_id = '28011678863778000000123124312'
const saved = { sub_mchid, verification_id }
const started = { ...saved, state: 'PROCESSING', create_time: '2026-10-01T00:00:00+08:00' }
const done = { ...started, state: 'SUCCESS', finish_time: '2026-10-02T00:00:00+08:00' }
const options = { ...config, partnerType: 'platform' as const }
test('特约商户管理逐路由核对调用资格，拒绝未知身份及把平台配置用于直连', async () => {
  assert.throws(() => new WeChatPay(options), ConfigurationError)
  for (const partnerType of [null, false, 'partner', '', 42])
    assert.throws(() => new PartnerClient({ ...config, partnerType } as never), ConfigurationError)
  const restricted = contracts.filter((row) =>
    /^v3\.partner\.(subMerchants|banks|media)\./.test(row.id),
  )
  assert.equal(restricted.length, 14)
  for (const partnerType of [
    'service_provider',
    'platform',
    'channel',
    'bank',
    'payment_institution',
    'clearing',
  ] as const) {
    for (const contract of restricted) {
      const row = routes.find((x) => x.id === contract.id && x.variant === 'default')!
      let calls = 0
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send() {
            calls++
            return reply(row.success)
          },
        },
      })
      const result = run(client, row.id, row.params)
      if (contract.partnerTypes!.includes(partnerType)) {
        assert.deepEqual(await result, row.success)
        assert.equal(calls, 1)
      } else {
        await assert.rejects(result, PermissionError)
        assert.equal(calls, 0)
      }
    }
  }
})

test('核实需绑定子商户和核实单号，拒绝错误路径、缺项及覆盖平台身份', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply({})
    },
  }
  const { merchants: verifications } = new PartnerClient({ ...options, transport }).compliance
    .inactiveMerchantIdentityVerification
  await assert.rejects(
    new PartnerClient({
      ...config,
      transport,
    }).compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid }),
    PermissionError,
  )
  for (const request of [{}, { sub_mchid: 'a' }, { sub_mchid, sp_mchid: '1' }, saved])
    await assert.rejects(verifications.create(request as never), RequestValidationError)
  for (const bad of [0, '', null, undefined, 'x'.repeat(33), '.', '..', 'a/b', 'x\\y', 'a\r\nb'])
    await assert.rejects(
      verifications.verifications.get({ ...saved, verification_id: bad } as never),
      RequestValidationError,
    )
  assert.equal(sends, 0)
})

test('发起只保存受理单号，按两个编号补查，失败和未知状态不当作通过', async () => {
  let answer: unknown = { verification_id }
  const client = new PartnerClient({
    ...options,
    transport: {
      async send(req: TransportRequest) {
        verifyRequest(req)
        return reply(answer)
      },
    },
  })
  let record: unknown
  await startVerification(client, sub_mchid, {
    reserve: async (id) => id === sub_mchid,
    async save(row) {
      record = row
    },
  })
  assert.deepEqual(record, saved)
  for (const [result, expected] of [
    [started, 'pending'],
    [done, 'verified'],
    [{ ...done, state: 'FAIL', fail_reason: 'MATERIALS_ABNORMAL' }, 'check-materials'],
    [{ ...done, state: 'FAIL', fail_reason: 'PROCESS_TIMEOUT' }, 'review-before-resubmitting'],
    [{ ...done, state: 'FAIL', fail_reason: 'OTHER' }, 'manual-review'],
    [{ ...started, state: 'FUTURE' }, 'manual-review'],
  ] as const) {
    answer = result
    assert.equal(await checkVerification(client, saved), expected)
  }
  for (const bad of ['.', 'x/y', 'x'.repeat(33), '📂']) {
    answer = { verification_id: bad }
    await assert.rejects(
      client.compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid }),
      ResponseValidationError,
    )
  }
  for (const patch of [
    { sub_mchid: '1' },
    { verification_id: '2' },
    { sp_mchid: '3' },
    { state: 'PROCESSING' },
    { state: 'FAIL' },
    { finish_time: undefined },
    { fail_reason: 'MATERIALS_ABNORMAL' },
    { finish_time: '2026-09-01T00:00:00Z' },
    { create_time: '2026-09-01T00:00:00.12345678912345Z' },
    { create_time: 'bad-date' },
  ]) {
    answer = { ...done, ...patch }
    await assert.rejects(checkVerification(client, saved), ResponseValidationError)
  }
})
test('身份核实断连后保留本地占位，无核实单号时禁止重发', async () => {
  let sent = 0
  const client = new PartnerClient({
    ...options,
    maxRetries: 3,
    transport: {
      async send() {
        sent++
        throw new ConnectionError('offline', true)
      },
    },
  })
  let reserved = false
  const store = {
    async reserve() {
      if (reserved) return false
      reserved = true
      return true
    },
    async save() {
      assert.fail()
    },
  }
  await assert.rejects(startVerification(client, sub_mchid, store), ConnectionError)
  await assert.rejects(startVerification(client, sub_mchid, store), /已有|已存在/)
  assert.equal(sent, 1)
})
