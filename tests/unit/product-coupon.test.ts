import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type ProductCouponCreateParams,
  type ProductCouponImageCreateParams,
  type ProductCouponImageTaskParams,
  type ProductCouponDeactivateParams,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, verifyRequest } from '../helpers.js'
import { createProductCoupon, disableProductCoupon } from '../../examples/product-coupons.js'
import { prepareCutOut, submitImageTask, checkCover } from '../../examples/product-images.js'

function sample(action: string, variant = 'default') {
  return routes.find(
    (x) => x.id === 'v3.partner.marketing.productCoupons.' + action && x.variant === variant,
  )!
}
function mock(value: unknown) {
  const requests: TransportRequest[] = []
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        requests.push(req)
        if (!req.headers['Content-Type']?.startsWith('multipart/')) verifyRequest(req)
        const body = typeof value === 'function' ? value(req) : value
        return reply(body)
      },
    },
  })
  return { client, requests, coupons: client.marketing.partner.productCoupon }
}
const single = sample('create').params as ProductCouponCreateParams
const multi = sample('create', 'bundle').params as ProductCouponCreateParams
const item = sample('create', 'exchange').params as ProductCouponCreateParams
const key = sample('get').params as { product_coupon_id: string; brand_id: string }
const image = 'https://wxpaylogo.qpic.cn/example/logo.png'
const yes = async () => true
const no = async () => false
const task = sample('imageTasks.get').params as ProductCouponImageTaskParams

test('商品券范围与次数独立校验，批次组、轮次和满减折扣必须与券一致', async () => {
  const { coupons, requests } = mock(null)
  const stock = single.stock!
  const group = multi.stock_bundle!
  for (const attrs of [
    { brand_id: '..' },
    { out_request_no: 'X/12345' },
    { business_mode: 'PAID' },
    { type: 'DISCOUNT' },
    { stock: undefined },
    { stock_bundle: group },
    { type: 'EXCHANGE' },
    { available_product_no_list: ['SKU1'] },
    { progressive_bundle_usage_info: { count: 3 } },
    { single_usage_info: undefined },
    {
      type: 'DISCOUNT',
      single_usage_info: { discount_coupon: { threshold: 0, percent_off: 101 } },
    },
    {
      stock: {
        ...stock,
        single_usage_rule: {
          ...stock.single_usage_rule,
          normal_coupon: { threshold: 0, discount_amount: 4 },
        },
      },
    },
    { stock: { ...stock, stock_send_rule: { max_count: 200000000, max_count_per_user: 1 } } },
  ])
    await assert.rejects(
      coupons.productCoupons.create({ ...single, ...attrs } as never),
      RequestValidationError,
    )
  for (const attrs of [
    { stock },
    { stock_bundle: undefined },
    { single_usage_info: single.single_usage_info },
    { progressive_bundle_usage_info: undefined },
    { type: 'DISCOUNT' },
    ...[{ count: 2 }, { count: 16 }, { count: 3, interval_days: 8 }, { count: 4 }].map(
      (progressive_bundle_usage_info) => ({ progressive_bundle_usage_info }),
    ),
  ])
    await assert.rejects(
      coupons.productCoupons.create({ ...multi, ...attrs } as never),
      RequestValidationError,
    )
  assert.equal(requests.length, 0)
})

test('指定商品须提供套餐、可用商品编码和跳转参数按约束处理，修改至少一项有效字段', async () => {
  const { coupons, requests } = mock(null)
  const display = item.display_info
  const pkg = display.combo_package_list![0]!
  const choice = pkg.choice_list[0]!
  for (const patch of [
    { name: '太短' },
    { image_url: 'file:///image' },
    { background_url: 'https://example.org' },
    { combo_package_list: undefined },
    { combo_package_list: Array(51).fill(pkg) },
    { detail_image_url_list: Array(9).fill(image) },
    { detail_image_url_list: ['bad'] },
    { original_price: 10000001 },
    { combo_package_list: [{ ...pkg, pick_count: 3 }] },
    { combo_package_list: [{ ...pkg, choice_list: Array(100).fill(choice) }] },
    ...[
      { mini_program_path: undefined },
      { mini_program_appid: undefined },
      { count: 100 },
      { image_url: 'http://example.test/p' },
    ].map((change) => ({
      combo_package_list: [{ ...pkg, choice_list: [{ ...choice, ...change }] }],
    })),
  ])
    await assert.rejects(
      coupons.productCoupons.create({ ...item, display_info: { ...display, ...patch } } as never),
      RequestValidationError,
    )
  for (const codes of [
    ['a-a'],
    ['a'.repeat(21)],
    ['apple', 'apple'],
    Array.from({ length: 101 }, (_, i) => String(i)),
  ]) {
    await assert.rejects(
      coupons.productCoupons.create({ ...item, available_product_no_list: codes } as never),
      RequestValidationError,
    )
  }
  const base = { ...key, out_request_no: 'UPDATE_1' }
  await assert.rejects(coupons.productCoupons.update(base as never), RequestValidationError)
  await assert.rejects(
    coupons.productCoupons.update({ ...base, available_product_no_list: [] }),
    RequestValidationError,
  )
  await assert.rejects(
    coupons.productCoupons.update({ ...base, available_product_no_list: ['bad-code'] }),
    RequestValidationError,
  )
  await assert.rejects(
    coupons.productCoupons.get({ ...key, product_coupon_id: '%/x' }),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
  const changed = mock(sample('update').success)
  await changed.coupons.productCoupons.update({
    ...base,
    display_info: { ...single.display_info, image_url: image },
    available_product_no_list: [],
  })
  assert.deepEqual(JSON.parse(changed.requests[0]!.body!.toString()).available_product_no_list, [])
})

test('已验签回包仍需核对品牌、商品券、首批规则、使用次数与批次组每一轮', async () => {
  const created = sample('create').success!
  const receipt = created as ProductCouponCreatedForTest
  for (const patch of [
    { sp_mchid: '999' },
    { brand_id: '999' },
    { scope: 'CATEGORY' },
    { stock: undefined },
    { stock_bundle: sample('create', 'bundle').success!.stock_bundle },
    { stock: { ...receipt.stock, brand_id: '1' } },
    { stock: { ...receipt.stock, sp_mchid: '2' } },
    { stock: { ...receipt.stock, store_scope: 'ALL' } },
    { single_usage_info: { normal_coupon: { discount_amount: 1, threshold: 1900 } } },
  ]) {
    await assert.rejects(
      mock({ ...created, ...patch }).coupons.productCoupons.create(single),
      ResponseValidationError,
    )
  }
  const group = sample('create', 'bundle').success!
  for (const patch of [
    { stock: receipt.stock },
    { stock_bundle: undefined },
    { progressive_bundle_usage_info: { count: 4 } },
    { progressive_bundle_usage_info: { count: 3, interval_days: 2 } },
  ]) {
    await assert.rejects(
      mock({ ...group, ...patch }).coupons.productCoupons.create(multi),
      ResponseValidationError,
    )
  }
  const current = sample('get').success!
  for (const patch of [
    { product_coupon_id: 'x' },
    { state: 'DEACTIVATED' },
    { deactivate_reason: '已停用' },
    { display_info: null },
  ]) {
    await assert.rejects(
      mock({ ...current, ...patch }).coupons.productCoupons.get(key),
      ResponseValidationError,
    )
  }
  const off = sample('deactivate')
  await assert.rejects(
    mock({ ...off.success, deactivate_request_no: 'another' }).coupons.productCoupons.deactivate(
      off.params as ProductCouponDeactivateParams,
    ),
    ResponseValidationError,
  )
})
type ProductCouponCreatedForTest = { stock: Record<string, unknown> }

test('商品券使用独立上传路径，文件名 150 字符、2 MiB 边界与图片 URL 逐项校验', async () => {
  const { coupons, client, requests } = mock({ image_url: image })
  const file = Uint8Array.of(1, 2, 3)
  for (const filename of ['x.jpeg', 'x.mp4', 'p'.repeat(147) + '.png', '../a.jpg']) {
    await assert.rejects(coupons.media.uploadImage({ filename, file }), RequestValidationError)
  }
  await assert.rejects(
    coupons.media.uploadImage({ filename: 'x.png', file: new Uint8Array(2097153) }),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
  const cut = await prepareCutOut(
    client,
    key.brand_id,
    'image_01',
    'p'.repeat(146) + '.BMP',
    new Uint8Array(2097152),
  )
  assert.equal(cut.cut_out?.image_url, image)
  assert.equal(requests[0]!.target, '/v3/marketing/partner/product-coupon/media/upload-image')
  for (const bad of [{ media_url: image }, { image_url: 'file:///tmp/p.png' }]) {
    await assert.rejects(
      mock(bad).coupons.media.uploadImage({ filename: 'x.png', file }),
      ResponseValidationError,
    )
  }
})

test('拼图与抠图只交一类素材，受理时仅回任务号和品牌，成功后按类型查图', async () => {
  const { coupons, requests } = mock(null)
  const arg = sample('imageTasks.create').params as ProductCouponImageCreateParams
  const cut = sample('imageTasks.create', 'cut').params as ProductCouponImageCreateParams
  for (const item of [
    { task_id: 'short' },
    { cut_out: cut.cut_out },
    ...[
      {
        type: 'EXCHANGE',
        normal_coupon: undefined,
        exchange_coupon: { threshold: 0, exchange_price: 0 },
      },
      { background_color: '#zzz' },
      { usage_mode: 'PROGRESSIVE_BUNDLE' },
      { discount_coupon: { threshold: 0, percent_off: 1 } },
      {
        type: 'DISCOUNT',
        normal_coupon: undefined,
        discount_coupon: { threshold: 0, percent_off: 101 },
      },
    ].map((change) => ({ combine_image: { ...arg.combine_image, ...change } })),
  ]) {
    await assert.rejects(
      coupons.imageGenerationTasks.create({ ...arg, ...item } as never),
      RequestValidationError,
    )
  }
  await assert.rejects(
    coupons.imageGenerationTasks.create({
      ...cut,
      cut_out: { image_url: 'https://wxpaylogo.qpic.cn.other.test/x.png' },
    } as never),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
  const submit = mock({ task_id: arg.task_id, brand_id: arg.brand_id })
  await assert.rejects(submitImageTask(submit.client, arg, no), /查证/)
  assert.equal((await submitImageTask(submit.client, arg, yes)).task_id, arg.task_id)
  for (const variant of ['default', 'processing', 'fail', 'cut']) {
    const row = sample('imageTasks.get', variant)
    const answer = await checkCover(
      mock(row.success).client,
      row.params as ProductCouponImageTaskParams,
    )
    assert.equal(answer.state, row.success!.task_state)
    assert.equal(answer.url, answer.state === 'SUCCESS' ? image : undefined)
  }
  for (const patch of [
    { task_state: 'PROCESSING' },
    { task_id: 'img_xx' },
    {
      image_generation_type: 'CUT_OUT',
      cut_out_result: { image_url: image },
      combine_image_result: undefined,
    },
    { cut_out_result: { image_url: image } },
    { combine_image_result: undefined },
    { combine_image_result: { image_url: 'http://bad.test/logo' } },
  ]) {
    await assert.rejects(
      mock({ ...sample('imageTasks.get').success, ...patch }).coupons.imageGenerationTasks.get(
        task,
      ),
      ResponseValidationError,
    )
  }
})

test('商品券共用通知地址须先核对，审批、创建单号和永久失效分别按原记录去重', async () => {
  const callback = sample('callbacks.get').success!
  const url = callback.notify_url as string
  await assert.rejects(
    mock(callback).coupons.notifyConfigs.set({ notify_url: 'https://merchant.example/other' }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock(callback).coupons.notifyConfigs.set({ notify_url: 'http://merchant.example/unsafe' }),
    RequestValidationError,
  )
  for (const variant of ['default', 'bundle']) {
    const row = sample('create', variant)
    const cfg = row.params as ProductCouponCreateParams
    const { client, requests } = mock((r: TransportRequest) =>
      r.target.includes('authorities')
        ? {
            brand_id: key.brand_id,
            update_time: '2026-12-26T10:20:00+08:00',
            authorization_type: 'AUTHORIZATION_TYPE_PARTLY',
            authorization_product: ['BRAND_PRODUCT_AUTHORITY_PRODUCT_COUPON'],
          }
        : r.target.includes('notify-configs')
          ? callback
          : row.success,
    )
    await assert.rejects(
      createProductCoupon(client, cfg, 'https://merchant.example/wrong', yes),
      /授权/,
    )
    await assert.rejects(createProductCoupon(client, cfg, url, no), /相同/)
    const created = await createProductCoupon(client, cfg, url, yes)
    assert.equal(created.stockIds.length, variant === 'bundle' ? 3 : 1)
    assert.equal(requests.filter((r) => r.method === 'POST').length, 1)
  }
  const off = sample('deactivate')
  const input = off.params as ProductCouponDeactivateParams
  const done = mock(off.success)
  assert.equal((await disableProductCoupon(done.client, input, no)).state, 'DEACTIVATED')
  assert.equal(done.requests.length, 1)
  const flow = mock((r: TransportRequest) =>
    r.method === 'GET' ? sample('get').success : off.success,
  )
  await assert.rejects(disableProductCoupon(flow.client, input, no), /审批/)
  assert.equal((await disableProductCoupon(flow.client, input, yes)).state, 'DEACTIVATED')
})
