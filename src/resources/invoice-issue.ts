import { RequestValidationError } from '../core/errors.js'
import type {
  InvoiceIssueGeneralInformation,
  InvoiceIssuePassengerTransportInformation,
  InvoiceIssueRealEstateLeasingInformation,
  InvoiceIssueRefinedOilInformation,
} from '../generated/models.js'

export const invoiceIssueSecrets = [
  'buyer_information.phone',
  'buyer_information.email',
  'fapiao_information.items[].real_estate_leasing_information.certificate_no',
  'fapiao_information.items[].passenger_information.certificate_number',
] as const

type Invoice =
  | InvoiceIssueGeneralInformation
  | InvoiceIssueRealEstateLeasingInformation
  | InvoiceIssueRefinedOilInformation
  | InvoiceIssuePassengerTransportInformation
type Item = Invoice['items'][number]

const rates = new Set([0, 100, 150, 300, 500, 600, 900, 1000, 1100, 1300, 1600, 1700])
const discountFields = ['goods_name', 'tax_code', 'tax_rate', 'preferential_policy_code'] as const
const tonOnly = new Set(['1070101040100000000', '1070101040200000000', '1070101040300000000'])
const separateOil = new Set(['1070101020100000000', '1070101040200000000', '1070101050200000000'])

function lineError(item: Item, previous?: Item) {
  if (!rates.has(item.tax_rate)) return 'tax_rate'
  if (item.preferential_policy_code !== undefined && item.preferential_policy_code > 20)
    return 'preferential_policy_code'
  if (!item.discount) return item.total_amount <= 0 ? 'total_amount' : undefined
  // 业务示例 4016078358 的数电发票校验说明还要求折扣行匹配被折扣行、规格留空。
  if (!previous || previous.discount) return 'discount'
  if (item.total_amount >= 0 || -item.total_amount > previous.total_amount) return 'total_amount'
  for (const key of ['quantity', 'unit', 'specification'] as const)
    if (item[key] !== undefined) return key
  return discountFields.find((key) => previous[key] !== item[key])
}

function oilError(item: Item, firstCode: string) {
  const code = item.tax_code
  if (!code.startsWith('10701010')) return 'tax_code'
  if (code !== firstCode && (separateOil.has(code) || separateOil.has(firstCode))) return 'tax_code'
  if (!item.discount) {
    if (!item.unit || (tonOnly.has(code) && item.unit !== 'TON')) return 'unit'
    if (!item.quantity) return 'quantity'
  }
  if (item.refined_oil_information && item.refined_oil_information.trade_time.length > 32)
    return 'refined_oil_information.trade_time'
  return undefined
}

function leaseError(item: Item, firstProvince?: string) {
  const parking = item.tax_code === '3040502020200000000'
  if (item.tax_code === '3040502020102000000') return 'tax_code' // 暂不支持个人出租住房
  if (!item.discount && (!item.unit || (parking && item.unit !== 'SQUARE_METER'))) return 'unit'
  const lease = item.real_estate_leasing_information
  const prefix = 'real_estate_leasing_information.'
  if (!lease) return parking && !item.discount ? prefix + 'plate_no' : undefined
  const { province, city, address, plate_no, lease_period_start, lease_period_end } = lease
  if (
    (firstProvince && province !== firstProvince) ||
    !/(省|自治区|特别行政区|北京市|天津市|上海市|重庆市)$/.test(province)
  )
    return prefix + 'province'
  if (!city) {
    if (!['香港特别行政区', '澳门特别行政区', '台湾省'].includes(province)) return prefix + 'city'
  } else if (
    !/(市|盟|自治州|地区|区)$/.test(city) &&
    !(['重庆市', '海南省'].includes(province) && city.endsWith('县'))
  )
    return prefix + 'city'
  if (!/[街路村乡镇道巷号]/.test(address)) return prefix + 'address'
  if (lease_period_start.length > 32) return prefix + 'lease_period_start'
  if (lease_period_end.length > 32 || Date.parse(lease_period_end) < Date.parse(lease_period_start))
    return prefix + 'lease_period_end'
  if (parking !== (plate_no !== undefined) || (plate_no && plate_no.length > 3))
    return prefix + 'plate_no'
  return undefined
}

/** 模型已校验字段形状和安全整数，含税金额按分精确核对，避免累加中途丢失精度。 */
export function validateInvoiceIssue(
  operation: string,
  model: string,
  values: Record<string, unknown>,
) {
  const info = values.fapiao_information as Invoice
  function fail(field: string): never {
    throw new RequestValidationError(
      operation,
      'fapiao_information.' + field,
      'invalid_combination',
    )
  }
  if (info.billing_person !== undefined && !/^\**[^\s*] \d{3}[\dXx]$/.test(info.billing_person))
    fail('billing_person')
  if (info.export_business_policy_code !== undefined && info.export_business_policy_code > 3)
    fail('export_business_policy_code')
  if (info.vat_refund_levy_code !== undefined && info.vat_refund_levy_code > 12)
    fail('vat_refund_levy_code')
  if (info.transaction_information.length > 10) fail('transaction_information')
  const paid = info.transaction_information.reduce((sum, t) => sum + BigInt(t.amount), 0n)
  let province: string | undefined
  let total = 0n
  for (const [i, item] of info.items.entries()) {
    const path = 'items.' + i + '.'
    const commonError = lineError(item, info.items[i - 1])
    if (commonError) fail(path + commonError)
    if (model === 'InvoiceIssueRealEstateLeasingParams') {
      const error = leaseError(item, province)
      if (error) fail(path + error)
      province ??= item.real_estate_leasing_information?.province
    } else if (model === 'InvoiceIssueRefinedOilParams') {
      const error = oilError(item, info.items[0]!.tax_code)
      if (error) fail(path + error)
    } else if (
      model === 'InvoiceIssuePassengerTransportParams' &&
      !item.tax_code.startsWith('301')
    ) {
      fail(path + 'tax_code')
    }
    total += BigInt(item.total_amount)
  }
  if (total !== BigInt(info.total_amount) || total > paid) fail('total_amount')
}
