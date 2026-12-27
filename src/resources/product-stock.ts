import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  ProductStockBundle,
  ProductStockBundleConfig,
  ProductStockBundleRule,
  ProductStockCodeResult,
  ProductStockConfig,
  ProductStockDetail,
  ProductStockDisplayInfo,
  ProductStockPage,
  ProductStockPeriodInfo,
  ProductStockSendRuleInfo,
  ProductStockSingleRuleInfo,
  ProductStockStore,
  ProductStockStorePage,
  ProductStockStoreResult,
  ProductStockUsageInfo,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validProductCode } from './product-frontend.js'

type Fields = Record<string, unknown>
const maxCount = 100_000_000
const day = 86_400_000

function identifier(s: string) {
  return s !== '.' && s !== '..' && !/[\s/\\\p{Cc}]/u.test(s)
}

function distinct(ids: string[]) {
  return new Set(ids).size === ids.length
}

function validPeriod(period: ProductStockPeriodInfo) {
  const {
    available_begin_time,
    available_end_time,
    available_days: days,
    wait_days_after_receive: wait,
    weekly_available_period: week,
    irregular_available_period_list: irregular,
    available_seconds: seconds,
  } = period
  const start = Date.parse(available_begin_time),
    end = Date.parse(available_end_time)
  if (end <= start || end - start > 366 * day) return false
  if (seconds !== undefined)
    return seconds <= 86400 && seconds % 3600 === 0 && !days && !wait && !week && !irregular
  if (irregular) {
    if (days || wait || week || !irregular.length || irregular.length > 2) return false
    let previous = start
    for (const [from, to] of irregular
      .map(({ begin_time, end_time }) => [Date.parse(begin_time), Date.parse(end_time)] as const)
      .sort(([a], [b]) => a - b)) {
      if (from < previous || from >= to || to > end) return false
      previous = to
    }
    return true
  }
  if ((days && days > 365) || (wait && (!days || wait > 30))) return false
  if (!week) return true
  const { day_list: list, day_period_list: intervals = [] } = week
  return (
    list.length > 0 &&
    distinct(list) &&
    intervals.length <= 3 &&
    intervals.every(({ begin_time, end_time }) => begin_time < end_time && end_time <= 86399)
  )
}

function validSendRule(rule: ProductStockSendRuleInfo) {
  return (
    rule.max_count <= maxCount &&
    (rule.max_count_per_day ?? 0) <= maxCount &&
    rule.max_count_per_user <= 100
  )
}

function validUsage(info: ProductStockUsageInfo) {
  const {
    coupon_usage_method_list: methods,
    mini_program_appid: app,
    mini_program_path: path,
    app_jump_type: jump,
    app_path: h5,
    passcode_link: link,
    coupon_available_store_info: store,
  } = info
  return (
    methods.length > 0 &&
    distinct(methods) &&
    !!app === !!path &&
    methods.includes('MINI_PROGRAM') === !!app &&
    !!store?.mini_program_appid === !!store?.mini_program_path &&
    methods.includes('APP') === !!jump &&
    (jump === 'H5') === !!h5 &&
    (jump === 'PASSCODE_LINK') === !!link
  )
}

function validDisplay({ background_color: color }: ProductStockDisplayInfo) {
  return color === undefined || /^Color\d{3}$/.test(color)
}

function validRule(rule: ProductStockSingleRuleInfo, group: boolean) {
  const { normal_coupon, discount_coupon, exchange_coupon } = rule
  const count = [normal_coupon, discount_coupon, exchange_coupon].filter(Boolean).length
  return (
    (group ? count === 1 : count <= 1) &&
    (discount_coupon?.percent_off ?? 0) <= 100 &&
    validPeriod(rule.coupon_available_period)
  )
}

// 首轮允许更大优惠。自第三轮开始，减免须不减、兑换价须不增。
function progressive(values: number[]) {
  return (
    values.length >= 3 &&
    values.length <= 15 &&
    values.every((n, i) => i < 2 || n >= values[i - 1]!)
  )
}

function validBundleRule(rule: ProductStockBundleRule) {
  if (!validPeriod(rule.coupon_available_period)) return false
  if (rule.normal_coupon_list)
    return progressive(rule.normal_coupon_list.map((x) => x.discount_amount))
  if (rule.discount_coupon_list)
    return (
      rule.discount_coupon_list.every((x) => x.percent_off <= 100) &&
      progressive(rule.discount_coupon_list.map((x) => x.percent_off))
    )
  return progressive(rule.exchange_coupon_list.map((x) => -x.exchange_price))
}

/** 新建商品券时的首批和已有券追加批次使用相同的规则。由平台按受理时间检查 90 天起始期限。 */
export function validStockConfig(config: ProductStockConfig | ProductStockBundleConfig) {
  return (
    validSendRule(config.stock_send_rule) &&
    validUsage(config.usage_rule_display_info) &&
    validDisplay(config.coupon_display_info) &&
    ('single_usage_rule' in config
      ? validRule(config.single_usage_rule, false)
      : validBundleRule(config.progressive_bundle_usage_rule))
  )
}

const patchKeys = [
  'remark',
  'usage_rule_display_info',
  'coupon_display_info',
  'notify_config',
  'store_scope',
]
const budgetKeys = [
  'current_max_count',
  'target_max_count',
  'current_max_count_per_day',
  'target_max_count_per_day',
]
export function validateProductStock(operation: string, model: string, data: Fields) {
  const reject = (field: string): never => {
    throw new RequestValidationError(operation, field, 'invalid_combination')
  }
  for (const k of ['product_coupon_id', 'brand_id', 'stock_id', 'stock_bundle_id']) {
    if (typeof data[k] === 'string' && !identifier(data[k])) reject(k)
  }
  if (typeof data.out_request_no === 'string' && !/^[A-Za-z0-9_-]{6,40}$/.test(data.out_request_no))
    reject('out_request_no')
  if (
    typeof data.page_size === 'number' &&
    data.page_size > (model === 'ProductStockListParams' ? 50 : 200)
  )
    reject('page_size')
  for (const key of ['state', 'stock_bundle_id', 'page_token', 'page_size'])
    if (Object.hasOwn(data, key) && data[key] === undefined) reject(key)
  if (typeof data.page_token === 'string' && /\p{Cc}/u.test(data.page_token)) reject('page_token')
  if (data.stock && !validStockConfig(data.stock as ProductStockConfig)) reject('stock')
  if (data.stock_bundle && !validStockConfig(data.stock_bundle as ProductStockBundleConfig))
    reject('stock_bundle')
  if (model.endsWith('UpdateParams')) {
    if (!patchKeys.some((k) => data[k] !== undefined)) reject('params')
    if (
      data.usage_rule_display_info &&
      !validUsage(data.usage_rule_display_info as ProductStockUsageInfo)
    )
      reject('usage_rule_display_info')
    if (
      data.coupon_display_info &&
      !validDisplay(data.coupon_display_info as ProductStockDisplayInfo)
    )
      reject('coupon_display_info')
  }
  if (data.update_mode) {
    for (const key of budgetKeys) {
      const active = key.endsWith('_per_day') === (data.update_mode === 'MAX_COUNT_PER_DAY')
      if (
        active !== (data[key] !== undefined) ||
        (typeof data[key] === 'number' && data[key] > maxCount)
      )
        reject(key)
    }
  }
  const stores = data.store_list as ProductStockStore[] | undefined
  if (stores && (stores.length > 200 || stores.some((row) => !identifier(row.store_id))))
    reject('store_list')
  const codes = data.code_list as string[] | undefined
  if (codes && (codes.length > 200 || codes.some((s) => !validProductCode(s)))) reject('code_list')
}

/** 查询、发券与用户券详情都可能包含某一轮批次。 */
export function validStock(stock: ProductStockDetail) {
  const {
    coupon_code_mode: mode,
    coupon_code_count_info: counts,
    stock_send_rule: limits,
    sent_count_info: sent,
    single_usage_rule: single,
    progressive_bundle_usage_rule: group,
    stock_bundle_info: bundle,
  } = stock
  if (
    !identifier(stock.product_coupon_id) ||
    !identifier(stock.stock_id) ||
    !identifier(stock.brand_id) ||
    (mode === 'UPLOAD') !== !!counts ||
    (counts && counts.available_count > counts.total_count) ||
    sent.today_count > sent.total_count ||
    sent.total_count > limits.max_count ||
    !validSendRule(limits) ||
    !validDisplay(stock.coupon_display_info) ||
    !validUsage(stock.usage_rule_display_info) ||
    [stock.deactivate_request_no, stock.deactivate_time, stock.deactivate_reason].some(
      (value) => (value !== undefined) !== (stock.state === 'DEACTIVATED'),
    )
  )
    return false
  if (single) return !group && !bundle && validRule(single, false)
  return (
    !!group &&
    !!bundle &&
    mode !== 'API_ASSIGN' &&
    identifier(bundle.stock_bundle_id) &&
    bundle.stock_bundle_index < 15 &&
    validRule(group, true)
  )
}

// 组内各轮共用一套有效期。日期按时刻比较，星期和时段无需保持响应顺序。
function periodKey(period: ProductStockPeriodInfo) {
  const week = period.weekly_available_period
  return JSON.stringify([
    Date.parse(period.available_begin_time),
    Date.parse(period.available_end_time),
    period.available_days,
    period.wait_days_after_receive,
    period.available_seconds,
    week?.day_list.slice().sort(),
    week?.day_period_list?.map((row) => [row.begin_time, row.end_time]).sort(),
    period.irregular_available_period_list
      ?.map((row) => [Date.parse(row.begin_time), Date.parse(row.end_time)])
      .sort(),
  ])
}

export function validStockBundle(bundle: ProductStockBundle) {
  const rows = bundle.stock_list
  if (
    !identifier(bundle.stock_bundle_id) ||
    rows.length < 3 ||
    rows.length > 15 ||
    !distinct(rows.map((row) => row.stock_id))
  )
    return false
  const first = rows[0]!
  const period = periodKey(first.progressive_bundle_usage_rule.coupon_available_period)
  // 依据轮次编号核对，避免依赖微信返回的数组顺序。
  const ordered = rows
    .slice()
    .sort((a, b) => a.stock_bundle_info.stock_bundle_index - b.stock_bundle_info.stock_bundle_index)
  if (
    !ordered.every(
      (row, index) =>
        validStock(row) &&
        periodKey(row.progressive_bundle_usage_rule.coupon_available_period) === period &&
        row.brand_id === first.brand_id &&
        row.product_coupon_id === first.product_coupon_id &&
        row.stock_bundle_info.stock_bundle_id === bundle.stock_bundle_id &&
        row.stock_bundle_info.stock_bundle_index === index &&
        row.coupon_code_mode === first.coupon_code_mode &&
        row.stock_send_rule.max_count === first.stock_send_rule.max_count &&
        row.stock_send_rule.max_count_per_user === first.stock_send_rule.max_count_per_user,
    )
  )
    return false
  const rules = ordered.map((row) => row.progressive_bundle_usage_rule)
  if (rules[0]!.normal_coupon)
    return (
      rules.every((row) => !!row.normal_coupon) &&
      progressive(rules.map((row) => row.normal_coupon!.discount_amount))
    )
  if (rules[0]!.discount_coupon)
    return (
      rules.every((row) => !!row.discount_coupon) &&
      progressive(rules.map((row) => row.discount_coupon!.percent_off))
    )
  return (
    rules.every((row) => !!row.exchange_coupon) &&
    progressive(rules.map((row) => -row.exchange_coupon!.exchange_price))
  )
}

function storeResults(row: ProductStockStoreResult) {
  return [...(row.success_store_list ?? []), ...(row.failed_store_list ?? [])].map(
    (s) => s.store_id,
  )
}
function codeResults(row: ProductStockCodeResult) {
  return [
    ...(row.success_code_list ?? []),
    ...(row.already_exist_code_list ?? []),
    ...(row.failed_code_list?.map((f) => f.coupon_code) ?? []),
  ]
}
function accounted(items: string[], total: number) {
  return total > 0 && total <= 200 && items.length === total && distinct(items)
}

export function validProductStock(model: string, data: Fields) {
  switch (model) {
    case 'ProductStock':
    case 'ProductStockDetail':
      return validStock(data as ProductStockDetail)
    case 'ProductStockBundle':
      return validStockBundle(data as ProductStockBundle)
    case 'ProductStockPage': {
      const { stock_list: rows = [], total_count: total } = data as ProductStockPage
      return (
        rows.length <= 50 &&
        (total === undefined || rows.length <= total) &&
        distinct(rows.map((row) => row.stock_id)) &&
        rows.every(validStock)
      )
    }
    case 'ProductStockStorePage': {
      const { store_list: rows = [], total_count: total } = data as ProductStockStorePage
      return (
        rows.length <= 200 &&
        (total === undefined || rows.length <= total) &&
        distinct(rows.map((row) => row.store_id)) &&
        rows.every((row) => identifier(row.store_id))
      )
    }
    case 'ProductStockStoreResult': {
      const row = data as ProductStockStoreResult
      return accounted(storeResults(row), row.total_count)
    }
    case 'ProductStockCodeResult': {
      const row = data as ProductStockCodeResult
      const ids = codeResults(row),
        duplicates = row.duplicate_code_list ?? []
      return (
        accounted(ids, row.total_count) &&
        distinct(duplicates) &&
        duplicates.every((id) => ids.includes(id))
      )
    }
    default:
      return false
  }
}

function matchSet(expected: string[], received: string[]) {
  const ids = new Set(expected)
  return ids.size === received.length && received.every((id) => ids.has(id))
}

/** 对照创建请求核对各轮次的优惠和预算，日上限只在首轮生效。 */
export function matchesStockConfig(
  row: ProductStockDetail,
  source: ProductStockConfig | ProductStockBundleConfig,
) {
  const index = row.stock_bundle_info?.stock_bundle_index
  const config = source.stock_send_rule
  const actual = row.single_usage_rule ?? row.progressive_bundle_usage_rule!
  if (
    row.coupon_code_mode !== source.coupon_code_mode ||
    row.store_scope !== source.store_scope ||
    row.notify_config.notify_appid !== source.notify_config.notify_appid ||
    config.max_count !== row.stock_send_rule.max_count ||
    config.max_count_per_user !== row.stock_send_rule.max_count_per_user ||
    (!index && config.max_count_per_day !== row.stock_send_rule.max_count_per_day)
  )
    return false
  const expected =
    'single_usage_rule' in source
      ? source.single_usage_rule
      : {
          normal_coupon: source.progressive_bundle_usage_rule.normal_coupon_list?.[index!],
          discount_coupon: source.progressive_bundle_usage_rule.discount_coupon_list?.[index!],
          exchange_coupon: source.progressive_bundle_usage_rule.exchange_coupon_list?.[index!],
        }
  return (
    actual.normal_coupon?.threshold === expected.normal_coupon?.threshold &&
    actual.normal_coupon?.discount_amount === expected.normal_coupon?.discount_amount &&
    actual.discount_coupon?.threshold === expected.discount_coupon?.threshold &&
    actual.discount_coupon?.percent_off === expected.discount_coupon?.percent_off &&
    actual.exchange_coupon?.threshold === expected.exchange_coupon?.threshold &&
    actual.exchange_coupon?.exchange_price === expected.exchange_coupon?.exchange_price
  )
}

export function matchesProductStock(
  model: string,
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  function matches(row: Fields) {
    return (
      matchesIdentity('partner', row, merchant.mchId, undefined, merchant.appId) &&
      row.sub_mchid === undefined &&
      row.sub_appid === undefined &&
      [
        'product_coupon_id',
        'brand_id',
        'stock_id',
        'stock_bundle_id',
        'state',
        'out_request_no',
        'store_scope',
      ].every((k) => row[k] === undefined || params[k] === undefined || row[k] === params[k])
    )
  }
  if (!matches(data)) return false
  function stockMatches(row: ProductStockDetail) {
    const source = (params.stock ?? params.stock_bundle) as
      ProductStockConfig | ProductStockBundleConfig | undefined
    if (
      !matches(row) ||
      (params.stock_bundle_id !== undefined &&
        row.stock_bundle_info?.stock_bundle_id !== params.stock_bundle_id) ||
      (source && !matchesStockConfig(row, source))
    )
      return false
    if (
      params.notify_config &&
      (params.notify_config as Fields).notify_appid !== row.notify_config.notify_appid
    )
      return false
    if (params.deactivate_reason !== undefined)
      return (
        row.state === 'DEACTIVATED' &&
        row.deactivate_request_no === params.out_request_no &&
        row.deactivate_reason === params.deactivate_reason
      )
    if (params.update_mode === 'MAX_COUNT')
      return row.stock_send_rule.max_count === params.target_max_count
    if (params.update_mode === 'MAX_COUNT_PER_DAY' && !row.stock_bundle_info?.stock_bundle_index)
      return row.stock_send_rule.max_count_per_day === params.target_max_count_per_day
    return true
  }
  if (model === 'ProductStock' || model === 'ProductStockDetail')
    return stockMatches(data as ProductStockDetail)
  if (model === 'ProductStockBundle') {
    const rows = (data as ProductStockBundle).stock_list
    const rule = (params.stock_bundle as ProductStockBundleConfig | undefined)
      ?.progressive_bundle_usage_rule
    const requested =
      rule?.normal_coupon_list ?? rule?.discount_coupon_list ?? rule?.exchange_coupon_list
    return (!requested || requested.length === rows.length) && rows.every(stockMatches)
  }
  if (model === 'ProductStockStoreResult')
    return matchSet(
      (params.store_list as ProductStockStore[]).map((row) => row.store_id),
      storeResults(data as ProductStockStoreResult),
    )
  if (model === 'ProductStockCodeResult') {
    const received = data as ProductStockCodeResult
    const expected = params.code_list as string[]
    const duplicated = expected.filter((v, i) => expected.indexOf(v) !== i)
    return (
      matchSet(expected, codeResults(received)) &&
      matchSet(duplicated, received.duplicate_code_list ?? [])
    )
  }
  if (
    (params.page_token === undefined) !== (data.total_count !== undefined) ||
    (data.next_page_token !== undefined && data.next_page_token === params.page_token)
  )
    return false
  const size = Number(params.page_size ?? 20)
  if (model === 'ProductStockPage') {
    const rows = (data as ProductStockPage).stock_list ?? []
    return rows.length <= size && rows.every(stockMatches)
  }
  const stores = (data as ProductStockStorePage).store_list ?? []
  return stores.length <= size && stores.every(matches)
}
