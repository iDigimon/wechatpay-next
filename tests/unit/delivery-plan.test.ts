import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type DeliveryPlan,
  type DeliveryPlanCreateParams,
  type DeliveryPlanUpdateParams,
  type ProductStockDetail,
  type MiniappPayment,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, verifyRequest } from '../helpers.js'
import { payWithGoldPlan, setGoldPlan } from '../../examples/gold-plan.js'
import { schedulePlan, revisePlan, findPlan } from '../../examples/delivery-plans.js'

function sample(action: string, variant = 'default') {
  return routes.find(
    (x) => x.id === 'v3.partner.marketing.deliveryPlans.' + action && x.variant === variant,
  )!
}
function mock(value: unknown, mchId = config.mchId) {
  const calls: TransportRequest[] = []
  const client = new PartnerClient({
    ...config,
    mchId,
    transport: {
      async send(req) {
        verifyRequest(req, mchId)
        calls.push(req)
        return reply(value)
      },
    },
  })
  return {
    calls,
    client,
    plans: client.marketing.partner.deliveryPlan,
    gold: client.goldPlan.merchants,
  }
}
const sub = { sub_mchid: '1900000109' }
const base = sample('create').params as DeliveryPlanCreateParams
const bundle = sample('create', 'bundle').params as DeliveryPlanCreateParams
const plan = sample('create').success!.plan as DeliveryPlan
const other = sample('create', 'bundle').success!.plan as DeliveryPlan
const update = sample('update').params as DeliveryPlanUpdateParams
const allow = async () => true
const deny = async () => false

test('点金限定商户、场景和同业标签，开通小票回包也必须是原特约商户', async () => {
  const { gold, calls, client } = mock(sub)
  for (const list of [
    [],
    ['FOOD', 'FOOD'],
    ['PHOTOGRAPHY'],
    ['FOOD', 'WE_MEDIA', 'CAR', 'HEALTHCARE'],
  ]) {
    const input = { ...sub, advertising_industry_filters: list } as never
    await assert.rejects(gold.openAdvertisingShow(input), RequestValidationError)
    await assert.rejects(gold.setAdvertisingIndustryFilter(input), RequestValidationError)
  }
  await assert.rejects(
    gold.changeGoldPlanStatus({ sub_mchid: config.mchId, operation_type: 'OPEN' }),
    RequestValidationError,
  )
  await assert.rejects(
    gold.changeGoldPlanStatus({
      ...sub,
      operation_type: 'CLOSE',
      operation_pay_scene: 'APP',
    } as never),
    RequestValidationError,
  )
  await assert.rejects(setGoldPlan(client, { ...sub, operation_type: 'OPEN' }, deny), /权限/)
  assert.equal(calls.length, 0)
  assert.deepEqual(await setGoldPlan(client, { ...sub, operation_type: 'OPEN' }, allow), sub)
  for (const invalid of [
    { sub_mchid: '123' },
    { ...sub, sp_mchid: '999' },
    { ...sub, sub_appid: 'wxOther' },
  ]) {
    await assert.rejects(
      mock(invalid).gold.changeCustomPageStatus({ ...sub, operation_type: 'CLOSE' }),
      ResponseValidationError,
    )
  }
})

test('点金小程序返回键显示与隐藏，支付参数原样传入，在页面卸载时才导航', () => {
  const args: MiniappPayment = {
    nonceStr: 'abc',
    timeStamp: '1700000000',
    package: 'prepay_id=demo',
    signType: 'RSA',
    paySign: 'test',
  }
  let unloaded: (() => void) | undefined
  let count = 0
  payWithGoldPlan(
    ({ payCompletedPageOptions, success, ...launch }) => {
      assert.deepEqual(launch, args)
      assert.deepEqual(payCompletedPageOptions, { showNavBackButton: true })
      success({
        payCompletedPage: {
          onUnload(fn) {
            unloaded = fn
          },
        },
      })
    },
    args,
    () => {
      count++
    },
  )
  assert.equal(count, 0)
  unloaded!()
  assert.equal(count, 1)
  payWithGoldPlan(({ payCompletedPageOptions, success }) => {
    assert.equal(payCompletedPageOptions.showNavBackButton, false)
    success({})
  }, args)
})

test('投放复用、库存、双模式、自定义时间和推荐文案在签名前校验', async () => {
  const { plans, calls } = mock(null)
  for (const attrs of [
    { stock_id: undefined },
    { stock_bundle_id: 'other' },
    { brand_id: '..' },
    { out_request_no: 'short' },
    { plan_name: '手工名称' },
    { usage_mode: 'PROGRESSIVE_BUNDLE', stock_id: undefined, stock_bundle_id: '1' },
    { recommend_word: '1234567890123456789' },
    { recommend_word: '中文推荐文字太长超过九个字' },
  ])
    await assert.rejects(
      plans.deliveryPlans.create({ ...base, ...attrs } as never),
      RequestValidationError,
    )
  for (const attrs of [
    { stock_bundle_id: undefined },
    { stock_id: '123' },
    { total_count: 9999 },
    { total_count: 10000, daily_limit: 10001 },
    { daily_limit: undefined },
    { user_limit: undefined },
    { delivery_start_time: '2020-01-01T00:00:00Z' },
    { delivery_end_time: '2098-01-05T00:00:00+08:00' },
    { delivery_end_time: '2000-01-01T00:00:00Z' },
  ])
    await assert.rejects(
      plans.deliveryPlans.create({ ...bundle, ...attrs } as never),
      RequestValidationError,
    )
  await assert.rejects(
    plans.deliveryPlans.update({ ...update, modify_content: {} } as never),
    RequestValidationError,
  )
  await assert.rejects(
    plans.deliveryPlans.deliveryPlans({ brand_id: '111', page_size: 51 }),
    RequestValidationError,
  )
  await assert.rejects(
    plans.notifyUrl({ notify_url: 'https://merchant.example/cb?u=1' }),
    RequestValidationError,
  )
  assert.equal(calls.length, 0)
  const result = await mock({ plan: other }).plans.deliveryPlans.create({
    ...bundle,
    recommend_word: '精彩推荐语01234567',
  } as DeliveryPlanCreateParams)
  assert.equal(result.plan.stock_bundle_id, other.stock_bundle_id)
})

test('投放配置的 sp_mchid 仅取自签名凭据，正文无商户号，且核对通知地址', async () => {
  const url = { notify_url: 'https://merchant.example/cb' }
  const { plans, calls } = mock(url, '2000000088')
  await assert.rejects(
    plans.notifyUrl({ ...url, sp_mchid: '123' } as never),
    RequestValidationError,
  )
  assert.deepEqual(await plans.notifyUrl(url), url)
  assert.equal(calls.length, 1)
  assert.equal(calls[0]!.target, '/v3/marketing/partner/delivery-plan/2000000088/notify-url')
  assert.deepEqual(JSON.parse(calls[0]!.body!.toString()), url)
  await assert.rejects(
    mock({ notify_url: 'https://merchant.example/other' }).plans.notifyUrl(url),
    ResponseValidationError,
  )
})

test('投放创建和分页查证拒绝跨品牌、批次组混用、重复计划和错误状态', async () => {
  for (const patch of [
    { brand_id: 'x' },
    { stock_id: 'x' },
    { stock_bundle_id: 'x' },
    { delivery_end_time: '2019-01-01T00:00:00Z' },
    { sp_mchid: '99' },
    { recommend_word: 'W'.repeat(19) },
    { reuse_coupon_config: false },
    { exclude_expired_coupon_from_limit: true },
  ]) {
    await assert.rejects(
      mock({ plan: { ...plan, ...patch } }).plans.deliveryPlans.create(base),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    mock({ plan: { ...other, reuse_coupon_config: true } }).plans.deliveryPlans.create(bundle),
    ResponseValidationError,
  )
  for (const data of [
    { total_count: 2, plan_list: [plan, plan] },
    { total_count: 0, plan_list: [plan] },
    { total_count: 1, plan_list: [other] },
    { total_count: 1, plan_list: [{ ...plan, plan_state: 'TERMINATED' }] },
    { total_count: 2, plan_list: [plan, other] },
  ]) {
    await assert.rejects(
      mock(data).plans.deliveryPlans.deliveryPlans({
        brand_id: plan.brand_id,
        plan_state: 'CREATED',
        page_size: 1,
      }),
      ResponseValidationError,
    )
  }
  const found = await findPlan(
    mock({ total_count: 1, plan_list: [plan] }).client,
    plan.brand_id,
    plan.plan_id,
  )
  assert.equal(found?.usage_mode, 'SINGLE')
  const change = { ...update, modify_content: { plan_name: '更名' } }
  await assert.rejects(mock({ plan }).plans.deliveryPlans.update(change), ResponseValidationError)
})

test('投放示例按已核实的首轮批次、库存和时段预占，拒绝线下券、终态和缩减额度', async () => {
  const first = (
    routes.find((x) => x.id.endsWith('productCoupons.create') && x.variant === 'bundle')!.success!
      .stock_bundle as { stock_list: ProductStockDetail[] }
  ).stock_list[0]!
  const stock = {
    ...first,
    stock_send_rule: { max_count: 50000, max_count_per_user: 8 },
    coupon_code_count_info: { available_count: 50000, total_count: 50000 },
    progressive_bundle_usage_rule: {
      ...first.progressive_bundle_usage_rule!,
      coupon_available_period: {
        available_begin_time: '2097-12-20T00:00:00Z',
        available_end_time: '2098-02-01T00:00:00Z',
        available_days: 2,
        wait_days_after_receive: 2,
      },
    },
  }
  const { client, calls } = mock({ plan: other })
  await assert.rejects(schedulePlan(client, bundle, first, allow), /库存/)
  await assert.rejects(
    schedulePlan(
      client,
      bundle,
      {
        ...stock,
        usage_rule_display_info: {
          ...stock.usage_rule_display_info,
          coupon_usage_method_list: ['OFFLINE'],
        },
      },
      allow,
    ),
    /核销/,
  )
  await assert.rejects(
    schedulePlan(
      client,
      bundle,
      { ...stock, stock_send_rule: { max_count: 20000, max_count_per_user: 2 } },
      allow,
    ),
    /超出/,
  )
  await assert.rejects(schedulePlan(client, bundle, stock, deny), /计划已提交/)
  await assert.rejects(
    revisePlan(client, plan, { ...update, modify_content: { total_count: 60000 } }, allow),
    /复用/,
  )
  const input = sample('update', 'bundle').params as DeliveryPlanUpdateParams
  await assert.rejects(
    revisePlan(client, { ...other, plan_state: 'EXPIRED' }, input, allow),
    /状态/,
  )
  await assert.rejects(
    revisePlan(client, other, { ...input, modify_content: { daily_limit: 1 } }, allow),
    /提高/,
  )
  await assert.rejects(
    revisePlan(
      client,
      other,
      { ...input, modify_content: { delivery_end_time: other.delivery_end_time } },
      allow,
    ),
    /延长/,
  )
  await assert.rejects(revisePlan(client, other, input, deny), /待核实/)
  assert.equal(calls.length, 0)
  assert.deepEqual(await schedulePlan(client, bundle, stock, allow), other)
  assert.equal((await revisePlan(client, other, input, allow)).plan_id, other.plan_id)
})
