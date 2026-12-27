import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

test('V3 保留 URL 的资源层级，单号选择器和路径参数由 SDK 处理', async () => {
  const script = 'scripts/resources.mjs'
  const { checkResourcePath } = await import(new URL('../../' + script, import.meta.url).href)
  for (const [method, path, name, invalid] of [
    ['GET', '/v3/pay/transactions/id/{transaction_id}', 'pay.transactions', 'transactions'],
    ['POST', '/v3/pay/transactions/jsapi', 'pay.transactions.jsapi', 'pay.transaction.jsapi'],
    [
      'POST',
      '/v3/pay/partner/transactions/native',
      'partner.pay.partner.transactions.native',
      'partner.pay.transactions.native',
    ],
    [
      'POST',
      '/v3/refund/domestic/refunds',
      'refund.domestic.refunds.create',
      'refund.refunds.create',
    ],
    [
      'GET',
      '/v3/merchant-service/complaints-v2/{complaint_id}',
      'merchantService.complaintsV2.get',
      'complaints.get',
    ],
  ]) {
    checkResourcePath({ method, path, name })
    assert.throws(() => checkResourcePath({ method, path, name: invalid }), /调用名与路径不一致/)
  }
})

test('契约检查拒绝缺失操作、错误路由、重试策略、缺失变体和过期代码', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-contract-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['src/generated', 'spec', 'tests/fixtures', 'API.md']) {
    cpSync(path, join(cwd, path), { recursive: true })
  }
  function check() {
    return spawnSync(process.execPath, [resolve('scripts/generate.mjs'), '--check'], {
      cwd,
      encoding: 'utf8',
    })
  }
  const base = check()
  assert.equal(base.status, 0, base.stderr)
  const spec = 'spec/B1.jsonl'
  const cases: [string, (s: string) => string][] = [
    ['spec/x402.json', (s) => s.replace('aipay.wxpapp.weixin.qq.com', 'api.mch.weixin.qq.com')],
    ['spec/x402.json', (s) => s.replace('SKILLHUB-SHA256', 'WECHATPAY2-SHA256')],
    ['spec/x402.json', (s) => s.replace('developer"', 'merchant"')],
    ['spec/x402.json', (s) => s.replace('false', 'true')],
    ['spec/x402.json', (s) => s.replace('900', '901')],
    ['tests/fixtures/x402.json', (s) => s.replace('POST', 'GET')],
    ['spec/B22.jsonl', (s) => s.replace('apply4subject/applyment/"', 'apply4subject/applyment"')],
    ['spec/B22.jsonl', (s) => s.replace('"channel","bank"', '"service_provider","bank"')],
    ['spec/B22.jsonl', (s) => s.replace('"emptyBody":true', '"emptyBody":false')],
    [
      'tests/fixtures/routes.jsonl',
      (s) => s.replace('INSTITUTION_199/cancel?applyment_id=20000011113', 'INSTITUTION_199/cancel'),
    ],
    ['spec/retired-v3.jsonl', (s) => s.slice(s.indexOf('\n') + 1)],
    ['spec/retired-v3.jsonl', (s) => s.replace('INVALID_REQUEST', 'SYSTEM_ERROR')],
    ['spec/B21.jsonl', (s) => s.replace('"method":"DELETE"', '"method":"PUT"')],
    ['spec/B21.jsonl', (s) => s.replace('"upload":"legacyCancellation"', '"upload":"file"')],
    [
      'spec/B21.jsonl',
      (s) => s.replace('paygiftactivity/unique-threshold-activity', 'paygiftactivity/alternate'),
    ],
    ['spec/B12.jsonl', (s) => s.replace('/v3/ecommerce/applyments/"', '/v3/ecommerce/applyments"')],
    ['spec/B12.jsonl', (s) => s.replace('"emptyBody":true', '"emptyBody":false')],
    [
      'spec/B12.jsonl',
      (s) => s.replace('"partnerTypes":["platform"]', '"partnerTypes":["service_provider"]'),
    ],
    [
      'tests/fixtures/routes.jsonl',
      (s) => s.replace('"encryptedQuery":["cert_number"]', '"encryptedQuery":[]'),
    ],
    ['spec/B11.jsonl', (s) => s.replace('4011987402.md', '4011987377.md')],
    ['spec/B11.jsonl', (s) => s.replace('body.appid', 'query.appid')],
    ['spec/B11.jsonl', (s) => s.replace('"retry":false', '"retry":true')],
    ['spec/B10.jsonl', (s) => s.replace('"method":"PUT"', '"method":"POST"')],
    ['spec/B10.jsonl', (s) => s.replace('"method":"DELETE"', '"method":"GET"')],
    ['spec/B10.jsonl', (s) => s.replace('"emptyBody":true', '"emptyBody":false')],
    ['spec/B10.jsonl', (s) => s.replace('"upload":"complaint"', '"upload":"file"')],
    ['spec/B10.jsonl', (s) => s.replace('"verify":"imageStream"', '"verify":"platformSignature"')],
    ['spec/B10.jsonl', (s) => s.replace('"result":"Buffer"', '"result":"ComplaintImageUploaded"')],
    ['spec/B10.jsonl', (s) => s.replace(',"clearing"', '')],
    ['spec/B9.jsonl', (s) => s.replace('/applyment4sub/applyment/"', '/applyment4sub/applyment"')],
    ['spec/B9.jsonl', (s) => s.replace('"upload":"file"', '"upload":"video"')],
    [
      'spec/B9.jsonl',
      (s) => s.replace('"partnerTypes":["platform"]', '"partnerTypes":["service_provider"]'),
    ],
    [
      'spec/B9.jsonl',
      (s) =>
        s.replace(
          'pay.weixin.qq.com/doc/v3/partner/4016276333',
          'untrusted.example/doc/v3/partner/4016276333',
        ),
    ],
    ['spec/B8.jsonl', (s) => s.replace('"downloadTTL":600', '"downloadTTL":300')],
    ['spec/B8.jsonl', (s) => s.replace('"emptyBody":true', '"emptyBody":false')],
    [
      'spec/B8.jsonl',
      (s) => s.replace('"selector":"out_bill_no"', '"selector":"transfer_bill_no"'),
    ],
    ['spec/transfer_launches.jsonl', (s) => s.slice(s.indexOf('\n') + 1)],
    [
      'tests/fixtures/transfer-launches.jsonl',
      (s) => s.replace('requestMerchantTransfer', 'requestPayment'),
    ],
    ['spec/B7.jsonl', (s) => s.replace('"downloadTTL":30', '"downloadTTL":300')],
    ['spec/B2.jsonl', (s) => s.replace('pay.weixin.qq.com', 'untrusted.example')],
    ['tests/fixtures/frontend.jsonl', (s) => s.replace('"sign":', '"paySign":')],
    ['tests/fixtures/frontend.jsonl', (s) => s.replace('"platform":"ios"', '"platform":"android"')],
    ['spec/callback_contracts.jsonl', (s) => s.replace('"state":"trade_state",', '')],
    [spec, (s) => s.slice(s.indexOf('\n') + 1)],
    [spec, (s) => s.replace('/out-trade-no/', '/id/')],
    [spec, (s) => s.replace('"retry":true,', '')],
    [spec, (s) => s.replace('"result":"TransactionById"', '"result":"Transaction"')],
    [
      'spec/callback_contracts.jsonl',
      (s) => s.replace('"model":"PaidTransaction"', '"model":"Transaction"'),
    ],
    ['spec/v2.jsonl', (s) => s.replace('/pay/unifiedorder', '/pay/orderquery')],
    ['spec/v2.jsonl', (s) => s.replace('"cert":true', '"cert":false')],
    [
      'tests/fixtures/routes.jsonl',
      (s) =>
        s
          .split('\n')
          .filter((line) => !line.includes('"variant":"miniapp"'))
          .join('\n'),
    ],
    ['tests/fixtures/frontend.jsonl', (s) => s.split('\n')[0]!],
    ['tests/fixtures/callback_samples.jsonl', (s) => s.slice(s.indexOf('\n') + 1)],
    [
      'spec/v3-entities.json',
      (s) => s.replace('"pay.transactions": "query"', '"pay.transactions": "close"'),
    ],
    [
      'spec/v3-entities.json',
      (s) => s.replace('"pay.transactions": "query"', '"pay.unknown": "query"'),
    ],
    [
      'spec/v3-entities.json',
      (s) => s.replace('"pay.OrderAPI": {', '"pay.OrderAPI": { "unused.path": "query",'),
    ],
    [
      'spec/v3-entities.json',
      (s) => s.replace('"pay.OrderAPI": {', '"pay.OrderAPI": { "bill.tradeBill": "tradeBill",'),
    ],
    ['spec/v3-downloads.json', (s) => s.replace('"pay.BillAPI"', '"pay.PartnerBillAPI"')],
    ['spec/v3-downloads.json', (s) => s.replace('"source": "bill"', '"source": "receipt"')],
    [
      'tests/fixtures/v3-entities.json',
      (s) => s.replace('pay.OrderAPI.query', 'pay.OrderAPI.lookup'),
    ],
    ['src/generated/v3-api-pay.ts', (s) => s + '// drift\n'],
    ['src/generated/api.ts', (s) => s + '// drift\n'],
  ]
  for (const [file, mutate] of cases) {
    const path = join(cwd, file)
    const original = readFileSync(path, 'utf8')
    const next = mutate(original)
    assert.notEqual(next, original)
    writeFileSync(path, next)
    const result = check()
    assert.equal(result.status, 1, file)
    assert.match(result.stderr, /AssertionError/, file)
    writeFileSync(path, original)
  }
})

test('非法规则、响应类别和关键字段缺失在生成前报出具体位置，不写入半成品', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-models-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['spec', 'tests/fixtures']) cpSync(path, join(cwd, path), { recursive: true })
  const file = join(cwd, 'spec/models.json')
  const original = readFileSync(file, 'utf8')
  for (const [model, key, value] of [
    ['NativePrepayParams', 'attach?', 'string:typo'],
    ['NativePrepayParams', 'attach?', 'string:0'],
    ['NativePrepayParams', 'attach?', 'string:1:2'],
    ['NativePrepayParams', 'attach?', 'string:9007199254740992'],
    ['NativePrepayParams', '$resource', 'prepay'],
    ['OrderAmount', 'total', 'positive:42'],
    ['OrderAmount', 'currency?', []],
    ['OrderAmount', 'currency?', ['CNY', 'CNY']],
    ['OrderAmount', 'currency?', ['CNY', 1]],
    ['OrderDetail', 'goods_detail?', 'Unknown[]'],
    ['OrderDetail', 'goods_detail?', 'OrderDetail[]'],
    ['TransactionGetParams', '$oneOf', ['invalid', 'transaction_id']],
    [
      'AbnormalRefundParams',
      '$when',
      { field: 'type', equals: 'UNKNOWN', required: ['real_name'] },
    ],
    [
      'PartnerAbnormalRefundParams',
      '$when',
      { field: 'type', equals: 'USER_BANK_CARD', required: ['sub_mchid'] },
    ],
    [
      'ProfitSharingReceiverAddParams',
      '$requiredIf',
      [{ field: 'type', equals: 'PERSONAL_SUB_OPENID', required: 'name' }],
    ],
    [
      'PartnerProfitSharingReceiverDeleteParams',
      '$requiredIf',
      [{ field: 'type', equals: 'PERSONAL_SUB_OPENID', required: 'sub_mchid' }],
    ],
    [
      'ProfitSharingReceiverAddParams',
      '$requiredIf',
      [{ field: 'type', equals: 'MERCHANT_ID', required: 'custom_relation' }],
    ],
    [
      'PartnerProfitSharingCreateParams',
      '$requires',
      { parent: 'receivers', key: 'type', equals: 'UNKNOWN', required: 'sub_appid' },
    ],
    [
      'PartnerProfitSharingCreateParams',
      '$requires',
      { parent: 'receivers', key: 'type', required: 'sub_appid' },
    ],
    ['ComplaintMessageBlock', '$requiredIf', [{ field: 'type', equals: 'TEXT', required: 'text' }]],
    [
      'ComplaintUpdateRefundProgressParams',
      '$requiredIf',
      [
        { field: 'action', equals: 'APPROVE', required: 'launch_refund_day' },
        {
          field: 'action',
          equals: 'REJECT',
          required: 'reject_reason',
          optional: ['reject_reason'],
        },
      ],
    ],
    ['ComplaintImmediateResponse', 'log_id', undefined],
    ['ComplaintNotificationAddress', 'url', undefined],
    ['ComplaintImageUploaded', 'media_id', undefined],
    ['PartnerComplaintSummary', 'complainted_mchid', undefined],
    ['EcommerceApplication', 'applyment_state', undefined],
    ['EcommerceSubjectList', 'total_count', undefined],
    ['EcommerceSubjectChangeGetParams', '$paired', { merchant_code: 'apply_id' }],
    ['EcommerceSubjectChangeGetParams', '$paired', { merchant_code: 'unknown' }],
    ['EcommerceSubjectChangeGetParams', '$paired', { out_request_no: 'merchant_code' }],
    [
      'EcommerceCancellationCreateParams',
      '$when',
      { field: 'withdraw', equals: 'APPLY_WITHDRAW', required: ['withdraw'] },
    ],
    ['SubApplicationSales', 'sales_scenes_type', [['A', 'A']]],
    ['SubApplicationGetParams', '$oneOf', ['applyment_id', 'invalid']],
    ['SubSettlementApplication', 'account_name', undefined],
    ['PartnerMedia', 'media_id', undefined],
    ['BankBranchList', 'bank_alias_code', undefined],
    ['InactiveVerification', 'sub_mchid', undefined],
    ['MerchantSubscriptionContent', 'merchant_code?', undefined],
    ['Transfer', 'mch_id', undefined],
    ['TransferAuthorizationCreateResponse', 'package_info', undefined],
    ['TransferCreateAuthorizedParams', '$oneOf', ['authorization_id', 'openid']],
    ['ProfitSharingOrder', 'order_id', undefined],
    ['Transaction', '$resource', undefined],
    ['PartnerTransaction', '$resource', 'transaction'],
    ['Refund', '$resource', 'unknown'],
    ['JsapiPrepayResponse', 'prepay_id', undefined],
    ['TransactionById', 'transaction_id', undefined],
    ['PartnerTransaction', 'sub_mchid', undefined],
    ['PartnerPaidTransaction', 'amount', undefined],
    ['Refund', 'refund_id', undefined],
    ['RefundAmount', 'settlement_refund', undefined],
    ['PartnerRefundNotificationData', 'sub_mchid', undefined],
    [
      'PartnerJsapiPrepayParams',
      '$requires',
      { parent: 'payer', key: 'missing', required: 'sub_appid' },
    ],
  ] as const) {
    const spec = JSON.parse(original)
    const shape = spec.input[model] ?? spec.output[model]
    shape[key] = value
    writeFileSync(file, JSON.stringify(spec))
    const output = spawnSync(process.execPath, [resolve('scripts/generate.mjs')], {
      cwd,
      encoding: 'utf8',
    })
    assert.equal(output.status, 1, JSON.stringify(value))
    assert(output.stderr.includes(model + '.' + key.replace(/\?$/, '')), output.stderr)
    assert.throws(() => readFileSync(join(cwd, 'src/generated/models.ts')), { code: 'ENOENT' })
  }
})
