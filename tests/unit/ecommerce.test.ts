import { test } from 'node:test'
import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import WeChatPay, {
  ConnectionError,
  PartnerClient,
  PermissionError,
  ResponseValidationError,
  RequestValidationError,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import {
  config,
  contracts,
  routes,
  run,
  reply,
  successfulResponse,
  verifyRequest,
  v,
} from '../helpers.js'

const current = contracts.filter((c) =>
  /^v3\.partner\.ecommerce\.(applications|subjects|cancellations|subjectChanges)\./.test(c.id),
)
const sample = (id: string) => routes.find((r) => r.id === id && r.variant === 'default')!

test('平台收付通 14 条路由按调用资格逐项拦截，普通服务商与平台商户共享修改主体', async () => {
  assert.equal(current.length, 14)
  assert(!('ecommerce' in new WeChatPay(config)))
  for (const partnerType of partnerTypes) {
    for (const contract of current) {
      const row = sample(contract.id)
      const sent: TransportRequest[] = []
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send(request) {
            sent.push(request)
            return successfulResponse(row, contract.status)
          },
        },
      })
      const request = run(client, row.id, row.params)
      if (!contract.partnerTypes!.includes(partnerType)) {
        await assert.rejects(request, PermissionError)
        assert.equal(sent.length, 0)
        continue
      }
      assert.deepEqual(await request, row.success)
      assert.equal(sent.length, 1)
      const req = sent[0]!
      verifyRequest(req)
      if (row.id.includes('.revoke')) {
        assert.equal(req.method, 'POST')
        assert.equal(req.body, undefined)
        assert.equal(req.headers['Content-Type'], undefined)
      }
      await assert.rejects(
        run(client, row.id, { ...row.params, sp_mchid: config.mchId }),
        RequestValidationError,
      )
      assert.equal(sent.length, 1)
    }
  }
})

test('二级商户与特约商户进件标识不互通，既有上传、银行和结算入口保持各自权限', async () => {
  const calls: string[] = []
  const transport = {
    async send(req: TransportRequest) {
      calls.push(req.target)
      const row = routes.find((x) => x.target === req.target && x.variant === 'platform')!
      verifyRequest(req)
      return successfulResponse(row, 200)
    },
  }
  const platform = new PartnerClient({ ...config, partnerType: 'platform', transport })
  const provider = new PartnerClient({ ...config, transport })
  for (const name of [
    'media.upload',
    'banks.corporate',
    'banks.personal',
    'banks.branches',
    'subMerchants.applications.create',
  ]) {
    const row = sample('v3.partner.' + name)
    await assert.rejects(run(platform, row.id, row.params), PermissionError)
  }
  const old = sample('v3.partner.subMerchants.applications.create')
  const secondary = sample('v3.partner.ecommerce.applications.create')
  await assert.rejects(run(platform, secondary.id, old.params), RequestValidationError)
  await assert.rejects(run(provider, old.id, secondary.params), RequestValidationError)
  await assert.rejects(
    platform.ecommerce.applications.get({ business_code: 'APP01' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    provider.subMerchants.applications.get({ out_request_no: 'APP01' } as never),
    RequestValidationError,
  )
  assert.equal(calls.length, 0)
  for (const name of ['modify', 'get', 'getApplication']) {
    const row = routes.find(
      (r) => r.id === 'v3.partner.subMerchants.settlement.' + name && r.variant === 'platform',
    )!
    assert.deepEqual(await run(platform, row.id, row.params), row.success)
    assert.equal(calls.at(-1), row.target)
  }
  assert.equal(calls.length, 3)
})

test('主体查商户断线重试使用原始证件号、每次独立密文，错误与观测事件不含查询串', async () => {
  const row = sample('v3.partner.ecommerce.subjects.listSubMerchants')
  const params = structuredClone(row.params)
  const events: RequestDetails[] = []
  const requests: TransportRequest[] = []
  const client = new PartnerClient({
    ...config,
    partnerType: 'platform',
    maxRetries: 1,
    onRequest(event) {
      events.push(event)
    },
    transport: {
      async send(req) {
        requests.push(req)
        throw Object.assign(new Error(req.target), { code: 'ECONNRESET' })
      },
    },
  })
  const pending = run(client, row.id, params)
  params.cert_number = 'CHANGED'
  await assert.rejects(pending, (error) => {
    assert(error instanceof ConnectionError && error.retryable)
    assert(!('cause' in error))
    assert(!String(error.stack).includes('cert_number'))
    assert(!JSON.stringify(error).includes('cert_number'))
    return true
  })
  assert.equal(requests.length, 2)
  assert.notEqual(requests[0]!.target, requests[1]!.target)
  assert.equal(events.length, 2)
  for (const [i, req] of requests.entries()) {
    verifyRequest(req)
    const query = new URLSearchParams(req.target.split('?')[1])
    assert.equal(query.getAll('cert_number').length, 1)
    const cipher = query.get('cert_number')!
    assert.equal(
      privateDecrypt(
        { key: v.platformPrivateKey, oaepHash: 'sha1' },
        Buffer.from(cipher, 'base64'),
      ).toString(),
      row.params.cert_number,
    )
    const { durationMs, ...event } = events[i]!
    assert(durationMs >= 0)
    assert.deepEqual(event, { protocol: 'v3', operation: row.id, attempt: i + 1 })
  }
})

test('按进件申请单号查询允许回显 128 位历史业务编号，按业务编号查询仍限 124 位', async () => {
  const row = sample('v3.partner.ecommerce.applications.getByApplymentId')
  const api = (length: number) =>
    new PartnerClient({
      ...config,
      partnerType: 'platform',
      transport: {
        async send() {
          return reply({ ...row.success, out_request_no: 'B'.repeat(length) })
        },
      },
    }).ecommerce.applications
  const applyment_id = String(row.params.applyment_id)
  assert.equal((await api(128).get({ applyment_id })).out_request_no.length, 128)
  await assert.rejects(api(129).get({ applyment_id }), ResponseValidationError)
  await assert.rejects(api(125).get({ out_request_no: 'B'.repeat(125) }), RequestValidationError)
})
