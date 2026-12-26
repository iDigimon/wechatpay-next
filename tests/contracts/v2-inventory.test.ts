import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { v2Routes, type V2Operation } from '../../src/generated/v2.js'
import { BankTransferKeys } from '../../src/v2/bank-transfers.js'
import { prepare } from '../../src/v2/execute.js'
import {
  PayV2Client,
  RequestValidationError,
  type V2NotificationRequest,
} from '../../src/v2/index.js'
import { validateParams } from '../../src/v2/params.js'
import { config, examples, purchase } from '../v2-helpers.js'

// 2026-12-26 独立核对 /doc/v2/merchant/llms.txt 的“API 列表”。
// 仅合并方法、场景和字段表完全一致的页。保留文档用的 scene_info.id 简写。
type Inventory = {
  name: string
  docs: string[]
  path?: string
  scenario?: string
  fields: string[]
}
function lines<T>(relative: string): T[] {
  return readFileSync(new URL(relative, import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
}
const rows = lines<Inventory>('../fixtures/v2-inventory.jsonl')
const outgoing = rows.filter((r) => r.path)
const frontend = rows.filter((r) => r.name.startsWith('frontend.'))
const callbacks = rows.filter((r) => r.name.startsWith('notifications.'))
const v3 = rows.filter((r) => r.name.startsWith('v3.'))
const client = new PayV2Client(config)

test('V2 普通商户 API 列表 102 页逐一归属，重复接口保留各渠道来源', () => {
  const docs = rows.flatMap((r) => r.docs)
  assert.equal(docs.length, 102)
  assert.equal(new Set(docs).size, 102)
  assert.ok(docs.every((id) => /^\d{10}$/.test(id)))
  assert.ok(
    rows.every(
      (r) => r.docs.length && r.fields.length && new Set(r.fields).size === r.fields.length,
    ),
  )
  assert.equal(outgoing.length + frontend.length + callbacks.length + v3.length, rows.length)
  const operations = new Set(outgoing.map((r) => r.name))
  assert.equal(operations.size, 36)
  for (const [name, route] of Object.entries(v2Routes)) {
    // 企业微信和刷脸支付的独立文档不在普通商户目录中。
    if (route.doc.startsWith('90') || route.doc === 'face') continue
    assert.ok(
      outgoing.some((r) => r.name === name && r.docs.includes(route.doc)),
      name,
    )
  }
  assert.deepEqual(
    outgoing
      .filter((r) => r.name === 'pay.unifiedOrder')
      .map((r) => r.scenario)
      .sort(),
    ['app', 'h5', 'jsapi', 'miniapp', 'native'],
  )
  assert.deepEqual(
    outgoing
      .filter((r) => r.name === 'payitil.report')
      .map((r) => r.scenario)
      .sort(),
    ['batch', 'single'],
  )
})

const store_info = { id: '1', name: '店铺', area_code: '440305', address: '商圈' }
function paramsFor(name: V2Operation, scenario?: string) {
  const params = examples[name][2]
  if (name === 'payitil.report' && scenario === 'single')
    return {
      interface_url: 'https://api.mch.weixin.qq.com/pay/micropay',
      user_ip: '127.0.0.1',
      execute_time_: 10,
      return_code: 'SUCCESS',
      return_msg: 'OK',
      result_code: 'SUCCESS',
    }
  if (name === 'pay.microPay') return { ...params, scene_info: { store_info } }
  if (name === 'pay.unifiedOrder') {
    const order = {
      ...purchase,
      notify_url: 'https://merchant.example/pay',
      scene_info: { store_info },
    }
    switch (scenario) {
      case 'native':
        return { ...order, trade_type: 'NATIVE', product_id: 'SKU1' }
      case 'app':
        return { ...order, trade_type: 'APP' }
      case 'h5':
        return {
          ...order,
          trade_type: 'MWEB',
          scene_info: {
            h5_info: { type: 'Wap', wap_url: 'https://shop.example', wap_name: '测试' },
          },
        }
      default:
        return { ...order, trade_type: 'JSAPI', openid: 'user' }
    }
  }
  if (name === 'pay.profitSharingAddReceiver')
    return {
      receiver: {
        type: 'MERCHANT_ID',
        account: '1900000109',
        name: '接收方',
        relation_type: 'CUSTOM',
        custom_relation: '合作商',
      },
    }
  if (name === 'secapi.pay.profitSharing' || name === 'secapi.pay.multiProfitSharing')
    return {
      ...params,
      receivers: [
        {
          type: 'PERSONAL_OPENID',
          account: 'payer',
          amount: 75,
          description: '门店分成',
          name: '接收方',
        },
      ],
    }
  return params
}

test('V2 各页请求字段均由客户端注入、加密或在对应场景允许输入', () => {
  for (const row of outgoing) {
    const name = row.name as V2Operation
    assert.equal(v2Routes[name].path, row.path)
    const params = paramsFor(name, row.scenario)
    const keys = new BankTransferKeys()
    const public_key = examples['risk.getPublicKey'][3]
    if (name === 'mmpaysptrans.payBank') keys.remember(public_key)
    const data =
      name === 'mmpaysptrans.payBank'
        ? keys.prepare({ ...params, public_key })
        : validateParams(name, params, config.mchId)
    const { fields } = prepare(name, data, { ...config, signType: 'MD5' })
    for (const field of row.fields) {
      const message = name + ' ' + row.docs.join(',') + ' ' + field
      if (field.includes('.')) {
        const [parent, key] = field.split('.') as [string, string]
        const parsed = JSON.parse(fields[parent]!)
        const nested =
          parent === 'scene_info' ? parsed.store_info : parent === 'receivers' ? parsed[0] : parsed
        assert.ok(Object.hasOwn(nested, key), message)
      } else if (!(field in fields)) {
        // 报关接口的签名类型固定为 MD5，可省略 sign_type。
        if (field === 'sign_type' && v2Routes[name].profile === 'customs') {
          assert.equal(v2Routes[name].algorithm, 'MD5')
          continue
        }
        // 对未在最小请求中出现的可选值，区分该字段值无效与根本不支持该字段。
        assert.throws(
          () => validateParams(name, { ...params, [field]: null }, config.mchId),
          (error) =>
            error instanceof RequestValidationError &&
            error.field === field &&
            error.code !== 'unknown_field',
          message,
        )
      }
    }
  }
})

test('V2 七个调起场景检查实际签名结果或各自的独立向量', async () => {
  const vectors = ['v2-papay-launches', 'v2-mini-red-packet-launches'].flatMap((file) =>
    lines<{ doc: string; result: object | string }>('../fixtures/' + file + '.jsonl'),
  )
  assert.equal(frontend.length, 7)
  for (const row of frontend) {
    const method = row.name
      .split('.')
      .reduce<unknown>((o, k) => Reflect.get(o as object, k), client)
    assert.equal(typeof method, 'function', row.name)
    const results =
      row.name === 'frontend.payment'
        ? [
            row.scenario === 'app'
              ? await client.frontend.payment({ channel: 'app', prepay_id: 'wx123' })
              : await client.frontend.payment({
                  channel: row.scenario as 'jsapi' | 'miniapp',
                  prepay_id: 'wx123',
                }),
          ]
        : vectors
            .filter((v) => row.docs.includes(v.doc))
            .map((v) =>
              typeof v.result === 'string'
                ? Object.fromEntries(new URL(v.result).searchParams)
                : v.result,
            )
    for (const field of row.fields)
      assert.ok(
        results.some(
          (r) =>
            field.split('.').reduce<unknown>((o, k) => o && Reflect.get(o as object, k), r) !==
            undefined,
        ),
        row.name + ' ' + field,
      )
  }
})

test('V2 四类 XML 通知与两个 V3 兼容页面保持分流', () => {
  const scenarios = [
    'payment',
    'refund',
    'papay_contract',
    'papay_payment',
  ] satisfies V2NotificationRequest['scenario'][]
  assert.deepEqual(
    callbacks.map((r) => r.name).sort(),
    scenarios.map((s) => 'notifications.' + s).sort(),
  )
  assert.equal(typeof client.notifications.parse, 'function')
  for (const row of callbacks)
    assert.ok(row.fields.includes(row.name === 'notifications.refund' ? 'req_info' : 'sign'))
  assert.deepEqual(v3.map((r) => r.name).sort(), [
    'v3.notifications.profitsharing',
    'v3.papay.notify',
  ])
  assert.ok(
    lines<{ id: string; path: string; url: string }>('../../spec/B11.jsonl').some(
      (r) =>
        r.id === 'v3.papay.notify' &&
        r.path === '/v3/papay/contracts/{contract_id}/notify' &&
        r.url.endsWith('/4011987402.md'),
    ),
  )
  assert.ok(
    lines<{ role: string; scenario: string; original: string }>(
      '../../spec/callback_contracts.jsonl',
    ).some(
      (r) =>
        r.role === 'merchant' && r.scenario === 'profitsharing' && r.original === 'profitsharing',
    ),
  )
})
