import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash, createHmac } from 'node:crypto'
import {
  PayV2Client,
  RequestValidationError,
  type V2H5Scene,
  type V2ReportTrade,
} from '../../src/v2/index.js'
import { validateParams } from '../../src/v2/params.js'

const config = { appId: 'wxProvider', mchId: '1900000001', apiV2Key: '0123456789abcdef'.repeat(2) }
const purchase = {
  out_trade_no: 'ORDER123',
  total_fee: 100,
  spbill_create_ip: '127.0.0.1',
  body: '商品',
}
const prepay = { ...purchase, notify_url: 'https://shop.example/notify' }
const wap: V2H5Scene = {
  h5_info: { type: 'Wap', wap_url: 'https://shop.example', wap_name: '店铺' },
}
const report = {
  interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total',
  user_ip: '127.0.0.1',
} as const
const trade: V2ReportTrade = {
  out_trade_no: purchase.out_trade_no,
  begin_time: '20240229123000',
  end_time: '20240229123001',
  state: 'OK',
  err_msg: '',
}

function invalid(field: string) {
  return (error: unknown) => error instanceof RequestValidationError && error.field === field
}

test('V2 APP 按下单身份选择商户号和应用，统一使用签约商户密钥', async () => {
  const { frontend } = new PayV2Client(config)
  const app = { channel: 'app', prepay_id: 'wx123' } as const
  const sub_mch_id = '1900000109'
  const sub_appid = 'wxChild'
  for (const [params, appid, partnerid] of [
    [app, config.appId, config.mchId],
    [{ ...app, sub_mch_id }, config.appId, sub_mch_id],
    [{ ...app, sub_mch_id, sub_appid }, sub_appid, sub_mch_id],
  ] as const) {
    const result = await frontend.payment(params)
    const { noncestr, timestamp } = result
    const text =
      'appid=' +
      appid +
      '&noncestr=' +
      noncestr +
      '&package=Sign=WXPay&partnerid=' +
      partnerid +
      '&prepayid=wx123&timestamp=' +
      timestamp +
      '&key=' +
      config.apiV2Key
    assert.deepEqual(result, {
      appid,
      partnerid,
      prepayid: 'wx123',
      package: 'Sign=WXPay',
      noncestr,
      timestamp,
      sign: createHash('md5').update(text).digest('hex').toUpperCase(),
    })
  }
  for (const fields of [
    { sub_appid },
    { sub_mch_id: undefined },
    { sub_mch_id: 'bad' },
    { channel: 'miniapp', sub_mch_id },
  ])
    await assert.rejects(frontend.payment({ ...app, ...fields } as never), invalid('sub_mch_id'))
  const jsapi = await frontend.payment({ ...app, channel: 'jsapi', sub_appid })
  assert.equal(jsapi.appId, sub_appid)
  await assert.rejects(
    frontend.payment({ ...app, sub_mch_id, sub_appid: undefined } as never),
    invalid('sub_appid'),
  )
})

test('V2 本地方法支持解构和直接作为回调传入', async () => {
  const { payment, scoreDetail, couponPlugin, couponUrl } = new PayV2Client(config).frontend
  const app = await payment({ channel: 'app', prepay_id: 'wx123' })
  assert.equal(app.partnerid, config.mchId)
  const score = await scoreDetail({
    channel: 'miniapp_legacy',
    service_id: '1'.repeat(32),
    out_order_no: 'S1',
  })
  assert.equal(score.extraData.mch_id, config.mchId)
  const coupon = { stock_id: '111', out_request_no: 'R1' }
  const plugin = await Promise.resolve({ coupons: [coupon] }).then(couponPlugin)
  assert.equal(plugin.send_coupon_merchant, config.mchId)
  const link = await Promise.resolve({ ...coupon, open_id: 'user' }).then(couponUrl)
  assert.equal(new URL(link).searchParams.get('send_coupon_merchant'), config.mchId)
})

test('V2 按支付渠道限制商品描述，保留 H5 场景的文本和对象写法', () => {
  for (const fields of [
    { trade_type: 'JSAPI', openid: 'payer' },
    { trade_type: 'APP' },
    { trade_type: 'NATIVE', product_id: 'SKU1' },
  ]) {
    const params = { ...prepay, ...fields, body: 'x'.repeat(127) }
    assert.equal(validateParams('transactions.prepay', params).body, params.body)
    assert.throws(
      () => validateParams('transactions.prepay', { ...params, body: 'x'.repeat(128) }),
      invalid('body'),
    )
  }
  const h5 = { ...prepay, trade_type: 'MWEB', body: 'x'.repeat(128) }
  const fullText = JSON.stringify(wap)
  const exactLimit = fullText.padEnd(256 - Buffer.byteLength(fullText) + fullText.length)
  const ios = { h5_info: { type: 'IOS', app_name: '店铺', bundle_id: 'shop.app' } }
  const android = { h5_info: { type: 'Android', app_name: '店铺', package_name: 'shop.app' } }
  for (const scene_info of [wap, exactLimit, ios, android]) {
    const result = validateParams('transactions.prepay', { ...h5, scene_info })
    assert.equal(result.body, h5.body)
    assert.equal(
      result.scene_info,
      typeof scene_info === 'string' ? scene_info : JSON.stringify(scene_info),
    )
  }
  assert.throws(
    () => validateParams('transactions.prepay', { ...h5, scene_info: exactLimit + ' ' }),
    invalid('scene_info'),
  )
})

test('V2 上报支持三种交易状态，明细长度按 UTF-8 字节计算', () => {
  const trades = [
    trade,
    { ...trade, state: 'FAIL', err_msg: '错误' },
    { ...trade, state: 'CANCLE' },
  ]
  assert.equal(
    validateParams('reports.submit', { ...report, trades }).trades,
    JSON.stringify(trades),
  )
  const exact = { ...trade, err_msg: 'x'.repeat(1024 - Buffer.byteLength(JSON.stringify([trade]))) }
  assert.equal(
    validateParams('reports.submit', { ...report, trades: [exact] }).trades?.length,
    1024,
  )
  assert.throws(
    () =>
      validateParams('reports.submit', {
        ...report,
        trades: [{ ...exact, err_msg: exact.err_msg + 'x' }],
      }),
    invalid('trades'),
  )
})

test('V2 异常场景、明细和上报在发送前被拒绝，错误只使用已知字段路径', async () => {
  let sent = 0
  const transport = {
    async send() {
      sent++
      return new Response(null, { status: 400 })
    },
  }
  const pay = new PayV2Client({ ...config, transport })
  const h5 = { ...prepay, trade_type: 'MWEB', scene_info: wap } as const
  const native = { ...prepay, trade_type: 'NATIVE', product_id: 'SKU1' } as const
  await assert.rejects(
    pay.transactions.prepay({ ...native, body: 'x'.repeat(128) }),
    invalid('body'),
  )
  await assert.rejects(pay.transactions.prepay({ ...h5, body: 'x'.repeat(129) }), invalid('body'))
  await assert.rejects(
    pay.transactions.micropay({
      ...purchase,
      auth_code: '120000000000000000',
      body: 'x'.repeat(128),
    }),
    invalid('body'),
  )
  for (const detail of ['[', '[]', { value: 1n }, { value: Infinity }])
    await assert.rejects(pay.transactions.prepay({ ...native, detail }), invalid('detail'))
  for (const [scene, path] of [
    [{}, 'scene_info.h5_info'],
    [{ h5_info: { type: 'bad' } }, 'scene_info.h5_info.type'],
    [{ h5_info: { type: 'Wap', wap_name: '店铺' } }, 'scene_info.h5_info.wap_url'],
    [{ h5_info: { type: 'IOS', app_name: '店铺' } }, 'scene_info.h5_info.bundle_id'],
    [{ h5_info: { type: 'Android', app_name: '店铺' } }, 'scene_info.h5_info.package_name'],
    [{ h5_info: { ...wap.h5_info, privateValue: 'x' } }, 'scene_info.h5_info'],
    [{ ...wap, store_info: { name: '店'.repeat(100) } }, 'scene_info'],
  ] as const)
    for (const scene_info of [scene, JSON.stringify(scene)])
      await assert.rejects(pay.transactions.prepay({ ...h5, scene_info } as never), invalid(path))
  for (const [item, field] of [
    [{}, 'out_trade_no'],
    [{ ...trade, begin_time: '20250229123000' }, 'begin_time'],
    [{ ...trade, end_time: '20240229123060' }, 'end_time'],
    [{ ...trade, end_time: '20240229122959' }, 'end_time'],
    [{ ...trade, state: 'MAYBE' }, 'state'],
    [{ ...trade, err_msg: 1 }, 'err_msg'],
  ] as const)
    await assert.rejects(
      pay.reports.submit({ ...report, trades: [trade, item] } as never),
      invalid('trades.1.' + field),
    )
  await assert.rejects(pay.reports.submit({ ...report, trades: [] }), invalid('trades'))
  assert.equal(sent, 0)
})

test('V2 支付分服务 ID 和订单号使用各自的字符和长度规则', async () => {
  const { frontend } = new PayV2Client(config)
  const score = {
    channel: 'app',
    service_id: '1'.repeat(32),
    out_order_no: 'A9_|*-ab'.repeat(4),
  } as const
  const result = new URLSearchParams((await frontend.scoreDetail(score)).query)
  assert.equal(result.get('service_id'), score.service_id)
  assert.equal(result.get('out_order_no'), score.out_order_no)
  for (const service_id of ['abc', 'a'.repeat(32), '1'.repeat(31), '1'.repeat(33)])
    await assert.rejects(frontend.scoreDetail({ ...score, service_id }), invalid('service_id'))
  for (const out_order_no of ['A@B', 'A'.repeat(33)])
    await assert.rejects(frontend.scoreDetail({ ...score, out_order_no }), invalid('out_order_no'))
})

test('V2 发券插件和链接区分凭证规则，拒绝异常时间和无效 Unicode', async () => {
  const { frontend } = new PayV2Client(config)
  const time = '2024-02-29T12:30:00+08:00'
  const coupon = {
    stock_id: '111',
    out_request_no: 'A9_|*-ab'.repeat(8),
    customize_send_time: time,
  }
  const result = await frontend.couponPlugin({ coupons: [coupon] })
  const text =
    'customize_send_time0=' +
    time +
    '&out_request_no0=' +
    coupon.out_request_no +
    '&send_coupon_merchant=' +
    config.mchId +
    '&stock_id0=111&key=' +
    config.apiV2Key
  assert.equal(
    result.sign,
    createHmac('sha256', config.apiV2Key).update(text).digest('hex').toUpperCase(),
  )
  const link = { ...coupon, out_request_no: 'R'.repeat(128), open_id: 'user' }
  const url = new URL(await frontend.couponUrl(link))
  assert.equal(url.searchParams.get('customize_send_time0'), time)
  assert.equal(url.searchParams.get('out_request_no'), link.out_request_no)
  for (const out_request_no of ['bad id', 'R'.repeat(65), '@'])
    await assert.rejects(
      frontend.couponPlugin({ coupons: [coupon, { ...coupon, out_request_no }] }),
      invalid('coupons.1.out_request_no'),
    )
  for (const out_request_no of ['_', 'R'.repeat(129)])
    await assert.rejects(frontend.couponUrl({ ...link, out_request_no }), invalid('out_request_no'))
  for (const customize_send_time of ['abc', '2025-02-29T12:30:00Z', '2025-05-20T12:30:00']) {
    await assert.rejects(
      frontend.couponPlugin({ coupons: [{ ...coupon, customize_send_time }] }),
      invalid('coupons.0.customize_send_time'),
    )
    await assert.rejects(
      frontend.couponUrl({ ...link, customize_send_time }),
      invalid('customize_send_time'),
    )
  }
  for (const key of ['open_id', 'coupon_code', 'stock_id'])
    await assert.rejects(frontend.couponUrl({ ...link, [key]: '\ud800' }), invalid(key))
})
