import assert from 'node:assert/strict'
import { createHash, getCipherInfo } from 'node:crypto'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  ConfigurationError,
  type Bill,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { PartnerResources } from '../../src/generated/api.js'
import {
  config,
  contracts,
  routes,
  expectedResponse,
  successfulResponse,
  verifyRequest,
  run,
  reply,
  fixed,
} from '../helpers.js'
import {
  overseasBill,
  sharingBill,
  tradeAndFunds,
  withdrawalExceptions,
} from '../../examples/ecommerce-bills.js'

const day = { bill_date: '2026-12-23' }
const sub_mchid = '1900000109'
const aggregate = { ...day, account_type: 'ALL', algorithm: 'AEAD_AES_256_GCM' } as const
const exception = { ...day, bill_type: 'NO_SUCC' } as const
const platform = { ...config, partnerType: 'platform' as const }
const content = Buffer.from('日期,金额\n2026-12-23,12.50\n')
const file = '/v3/bill/downloadurl?token=trade%2Fdemo%3D&x=%25&x=2'
const metadata: Bill = {
  download_url: 'https://api.mch.weixin.qq.com' + file,
  hash_type: 'SHA1',
  hash_value: createHash('sha1').update(content).digest('hex'),
}
const binary = (data: Buffer) => new Response(Uint8Array.from(data))

test('C3 新增 18 条与共用 3 条的身份矩阵，错误资格、冒用平台号或自行指定签名身份零发送', async () => {
  const operations = contracts.filter((c) =>
    /^v3\.partner\.ecommerce\.(balances|withdrawals|bills|overseas)\./.test(c.id),
  )
  assert.equal(operations.length, 21)
  for (const partnerType of partnerTypes) {
    for (const op of operations) {
      const row = routes.find((r) => r.id === op.id && r.variant === 'default')!
      const sharing = op.id.endsWith('.bills.profitSharing')
      const both = /\.bills\.(trade|fundFlow)$/.test(op.id)
      const allowed =
        partnerType === 'platform'
          ? !sharing
          : partnerType === 'service_provider' && (both || sharing)
      let count = 0
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send(r) {
            count++
            verifyRequest(r)
            return successfulResponse(row, op.status)
          },
        },
      })
      const result = run(client, op.id, row.params)
      if (allowed) {
        assert.deepEqual(await result, expectedResponse(row))
        for (const altered of [{ sp_mchid: '123' }, { sub_mchid: config.mchId }]) {
          await assert.rejects(
            run(client, op.id, { ...row.params, ...altered }),
            RequestValidationError,
          )
        }
      } else await assert.rejects(result, PermissionError)
      assert.equal(count, Number(allowed), partnerType + ' ' + op.id)
    }
  }
})

test('汇总账单、购付汇与异常文件各自限制账户、日期、压缩和算法，不能因 undefined 扩大范围', async () => {
  let calls = 0
  const client = new PartnerClient({
    ...platform,
    transport: {
      async send() {
        calls++
        return reply(metadata)
      },
    },
  })
  const { fundFlowBill } = client.ecommerce.bill
  const { billDownloadUrl } = client.fundsToOversea
  for (const params of [
    { ...aggregate, sub_mchid },
    { ...aggregate, account_type: 'BASIC' },
    { ...aggregate, algorithm: 'AES' },
    { ...day, account_type: 'ALL' },
  ])
    await assert.rejects(fundFlowBill(params as never), RequestValidationError)
  for (const params of [
    { ...exception, bill_type: 'ALL' },
    { ...exception, tar_type: 'ZIP' },
    { ...exception, bill_date: '2026-02-29' },
    day,
  ])
    await assert.rejects(
      client.merchant.fund.withdraw.billType(params as never),
      RequestValidationError,
    )
  for (const params of [
    { ...day, sub_mchid: undefined },
    { ...day, sub_mchid: '1'.repeat(21) },
    { ...day, tar_type: 'GZIP' },
    { bill_date: '0000-01-01' },
  ])
    await assert.rejects(billDownloadUrl(params as never), RequestValidationError)
  await assert.rejects(
    client.bill.tradeBill.ecommerce({ ...day, sub_mchid: '2'.repeat(13) }),
    RequestValidationError,
  )
  if (!getCipherInfo('sm4-gcm'))
    await assert.rejects(fundFlowBill({ ...aggregate, algorithm: 'SM4_GCM' }), ConfigurationError)
  assert.equal(calls, 0)
  await billDownloadUrl({ ...day, sub_mchid: '2'.repeat(20) })
  assert.equal(calls, 1)
})

test('账单下载按客户端和申请入口授权，复用原始签名查询串，不能跨入口或篡改凭证', async () => {
  const sent: string[] = []
  const events: string[] = []
  const client = new PartnerClient({
    ...platform,
    onRequest: (r) => {
      events.push(r.operation)
    },
    transport: {
      async send(r) {
        sent.push(r.target)
        verifyRequest(r)
        return r.target === file ? binary(content) : reply(metadata)
      },
    },
  })
  const { download } = client.ecommerce.bill
  const { billDownloadUrl: overseas } = client.fundsToOversea
  const bill = await overseas({ ...day, sub_mchid })
  const other = await client.bill.tradeBill(day)
  await assert.rejects(client.bill.download(bill), RequestValidationError)
  await assert.rejects(download(other), RequestValidationError)
  await assert.rejects(download({ ...bill }), RequestValidationError)
  await assert.rejects(
    new PartnerClient(platform).ecommerce.bill.download(bill),
    RequestValidationError,
  )
  assert.deepEqual(await download(bill), content)
  bill.download_url += '&x=3'
  await assert.rejects(download(bill), RequestValidationError)
  assert.equal(sent.length, 3)
  assert.equal(sent.at(-1), file)
  assert.equal(events.at(-1), 'v3.partner.ecommerce.bills.download')
})

test('拒绝篡改域名、无效分片、错误子商户与汇总结果混入单户身份', async () => {
  let value: unknown
  const client = new PartnerClient({
    ...platform,
    transport: {
      async send() {
        return reply(value)
      },
    },
  })
  const { fundFlowBill } = client.ecommerce.bill
  const { billDownloadUrl } = client.fundsToOversea
  value = {
    ...metadata,
    download_url: metadata.download_url.replace('api.mch.weixin.qq.com', 'example.com'),
  }
  await assert.rejects(client.merchant.fund.withdraw.billType(exception), ResponseValidationError)
  value = { ...metadata, sub_mchid: '9999' }
  await assert.rejects(billDownloadUrl({ ...day, sub_mchid }), ResponseValidationError)
  await assert.rejects(billDownloadUrl(day), ResponseValidationError)
  value = { download_bill_count: 1, download_bill_list: [] }
  await assert.rejects(fundFlowBill(aggregate), ResponseValidationError)
  value = { download_bill_count: 0, sub_mchid }
  await assert.rejects(fundFlowBill(aggregate), ResponseValidationError)
})

test('普通服务商分账账单 30 秒过期，平台购付汇账单 300 秒过期', async () => {
  for (const partnerType of ['service_provider', 'platform'] as const) {
    const ttl = partnerType === 'platform' ? 300 : 30
    let now = fixed.now()
    let calls = 0
    const executor = new Executor(
      {
        ...config,
        transport: {
          async send() {
            return ++calls === 1 ? reply(metadata, 200, now) : binary(content)
          },
        },
      },
      new Merchant(config, 'partner', partnerType),
      { ...fixed, now: () => now },
    )
    const resources = new PartnerResources(executor)
    const { download } = resources.ecommerce.bill
    const bill =
      partnerType === 'platform'
        ? await resources.fundsToOversea.billDownloadUrl(day)
        : await resources.profitSharing.bills.ecommerce(day)
    now += ttl - 1
    assert.deepEqual(await download(bill), content)
    now++
    await assert.rejects(download(bill), RequestValidationError)
    assert.equal(calls, 2)
  }
})

test('示例按范围下载购付汇、交易、自身资金、分账与提现异常账单，摘要按解压后的原文核对', async () => {
  const targets: string[] = []
  let gzip = false
  const client = new PartnerClient({
    ...platform,
    transport: {
      async send(r) {
        if (r.target === file) return binary(gzip ? gzipSync(content) : content)
        targets.push(r.target)
        gzip = r.target.includes('tar_type=GZIP')
        return reply(metadata)
      },
    },
  })
  const { bill_date } = day
  assert.deepEqual(await overseasBill(client, bill_date, 'all'), content)
  assert.deepEqual(await overseasBill(client, bill_date, { sub_mchid }), content)
  assert.deepEqual(await tradeAndFunds(client, bill_date, sub_mchid), {
    trade: content,
    funds: content,
  })
  assert.deepEqual(await withdrawalExceptions(client, bill_date), content)
  assert.equal(targets.length, 5)
  assert(!targets[0]!.includes('sub_mchid'))
  assert(targets[1]!.endsWith('sub_mchid=' + sub_mchid))
  assert(targets[4]!.includes('/bill-type/NO_SUCC?'))
  const provider = new PartnerClient({
    ...config,
    transport: {
      async send(r) {
        return r.target === file ? binary(content) : reply(metadata)
      },
    },
  })
  assert.deepEqual(await sharingBill(provider, bill_date, sub_mchid), content)
})
