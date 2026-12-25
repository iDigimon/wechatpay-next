import { RequestValidationError } from '../core/errors.js'
import type { V2Operation } from '../generated/v2.js'
import { type Input, type Shape, type V2H5Scene, validateFields } from './fields.js'
import type { Fields } from './xml.js'

export type { V2H5Scene, V2ReportTrade } from './fields.js'

const sub = { 'sub_mch_id?': 'merchant', 'sub_appid?': 'app' } as const
const order = { ...sub, 'out_trade_no?': 'order', 'transaction_id?': 32 } as const
const purchase = {
  ...sub,
  body: 127,
  out_trade_no: 'purchaseOrder',
  total_fee: 'amount',
  spbill_create_ip: 'ip',
  'fee_type?': ['CNY'],
  'device_info?': 32,
  'detail?': 'json',
  'attach?': 127,
  'time_start?': 'time',
  'time_expire?': 'time',
  'goods_tag?': 32,
  'receipt?': ['Y', 'N'],
  'profit_sharing?': ['Y', 'N'],
} as const
const prepay = {
  ...purchase,
  trade_type: ['JSAPI', 'NATIVE', 'APP', 'MWEB'],
  notify_url: 'url',
  'product_id?': 32,
  'openid?': 128,
  'sub_openid?': 128,
  'limit_pay?': ['no_credit'],
} as const
const h5Prepay = { ...prepay, body: 128, scene_info: 'h5' } as const
const packet = {
  mch_billno: 'bill',
  re_openid: 32,
  total_amount: 'amount',
  wishing: 128,
  act_name: 32,
  remark: 256,
  'scene_id?': 32,
} as const
const bill = { bill_date: 'date', 'tar_type?': ['GZIP'] } as const
const customs = {
  customs: 32,
  'out_trade_no?': 'order',
  'transaction_id?': 32,
  'sub_order_no?': 32,
  'sub_order_id?': 32,
} as const

interface OperationRules {
  fields: Shape
  oneOf?: readonly string[]
  check?: (operation: string, fields: Fields) => void
}

const orderKeys = ['out_trade_no', 'transaction_id'] as const
const orderQuery = { fields: order, oneOf: orderKeys }
const params = {
  'transactions.prepay': {
    fields: { ...prepay, 'scene_info?': 'scene' },
    check(operation, fields) {
      if (fields.trade_type === 'JSAPI') requireOne(operation, fields, ['openid', 'sub_openid'])
      if (fields.trade_type === 'NATIVE' && !fields.product_id) invalid(operation, 'product_id')
      if (fields.sub_openid && !fields.sub_appid) invalid(operation, 'sub_appid')
    },
  },
  'transactions.get': orderQuery,
  'transactions.close': { fields: { ...sub, out_trade_no: 'order' } },
  'transactions.micropay': { fields: { ...purchase, auth_code: 'auth', 'scene_info?': 'scene' } },
  'transactions.reverse': orderQuery,
  'refunds.create': {
    fields: {
      ...order,
      out_refund_no: 'refund',
      total_fee: 'amount',
      refund_fee: 'amount',
      'refund_fee_type?': ['CNY'],
      'refund_desc?': 80,
      'refund_account?': ['REFUND_SOURCE_UNSETTLED_FUNDS', 'REFUND_SOURCE_RECHARGE_FUNDS'],
      'notify_url?': 'url',
    },
    oneOf: orderKeys,
    check(operation, fields) {
      if (Number(fields.refund_fee) > Number(fields.total_fee)) invalid(operation, 'refund_fee')
    },
  },
  'refunds.get': {
    fields: { ...order, 'out_refund_no?': 'refund', 'refund_id?': 32, 'offset?': 'uint' },
    oneOf: [...orderKeys, 'out_refund_no', 'refund_id'],
  },
  'bills.trade': {
    fields: {
      ...bill,
      'sub_mch_id?': 'merchant',
      'bill_type?': ['ALL', 'SUCCESS', 'REFUND', 'RECHARGE_REFUND'],
    },
  },
  'bills.fundFlow': { fields: { ...bill, account_type: ['Basic', 'Operation', 'Fees'] } },
  'tools.authCodeToOpenId': { fields: { ...sub, auth_code: 'auth' } },
  'reports.submit': {
    fields: {
      ...sub,
      interface_url: 127,
      user_ip: 'ip',
      trades: 'trades',
      'device_info?': 32,
    },
  },
  'redPackets.send': {
    fields: {
      ...packet,
      total_num: 'one',
      send_name: 32,
      client_ip: 'ip',
      'risk_info?': 128,
    },
  },
  'redPackets.get': {
    fields: { mch_billno: 'bill', 'bill_type?': ['MCHT'] },
    check(_operation, fields) {
      fields.bill_type = 'MCHT'
    },
  },
  'work.redPackets.send': { fields: { ...packet, 'sender_name?': 32, 'agentid?': 'uint' } },
  'work.redPackets.get': { fields: { mch_billno: 'bill' } },
  'work.payments.create': {
    fields: {
      partner_trade_no: 32,
      openid: 128,
      amount: 'amount',
      desc: 100,
      check_name: ['FORCE_CHECK', 'NO_CHECK'],
      spbill_create_ip: 'ip',
      ww_msg_type: ['NORMAL_MSG', 'APPROVAL_MSG'],
      act_name: 32,
      're_user_name?': 64,
      'approval_number?': 64,
      'approval_type?': 'one',
    },
    check(operation, fields) {
      if (fields.check_name === 'FORCE_CHECK' && !fields.re_user_name)
        invalid(operation, 're_user_name')
      if (
        fields.ww_msg_type === 'APPROVAL_MSG' &&
        (!fields.approval_number || !fields.approval_type)
      )
        invalid(operation, 'approval_number')
    },
  },
  'work.payments.get': { fields: { partner_trade_no: 32 } },
  'customs.declare': {
    fields: {
      transaction_id: 32,
      out_trade_no: 'order',
      customs: 32,
      'mch_customs_no?': 32,
      'duty?': 'uint',
      'action_type?': ['ADD', 'MODIFY'],
      'sub_order_no?': 32,
      'fee_type?': ['CNY'],
      'order_fee?': 'amount',
      'transport_fee?': 'uint',
      'product_fee?': 'uint',
      'cert_type?': ['IDCARD'],
      'cert_id?': 64,
      'name?': 64,
    },
    check: validateDeclaration,
  },
  'customs.get': {
    fields: customs,
    oneOf: [...orderKeys, 'sub_order_no', 'sub_order_id'],
  },
  'customs.redeclare': {
    fields: { ...customs, 'mch_customs_no?': 32 },
    oneOf: orderKeys,
    check: validateCustoms,
  },
  'face.getAuthInfo': {
    fields: {
      ...sub,
      store_id: 32,
      store_name: 128,
      device_id: 32,
      rawdata: 2048,
      'attach?': 'json',
    },
  },
} as const satisfies Record<V2Operation, OperationRules>

type OneOf<K extends string> = {
  [P in K]: Record<P, string> & Partial<Record<Exclude<K, P>, never>>
}[K]
type Prepay =
  | { trade_type: 'JSAPI'; openid: string; sub_openid?: never }
  | {
      trade_type: 'JSAPI'
      sub_openid: string
      sub_appid: string
      sub_mch_id: string
      openid?: never
    }
  | { trade_type: 'NATIVE'; product_id: string }
  | { trade_type: 'MWEB'; scene_info: string | V2H5Scene }
  | { trade_type: 'APP' }

type MerchantConstraint<S> = 'sub_appid?' extends keyof S
  ? { sub_appid?: never } | { sub_mch_id: string }
  : unknown

// 标识字段的互斥关系由同一份规则生成类型和运行时检查。
type ParamsFor<R extends OperationRules> = Input<R['fields']> &
  MerchantConstraint<R['fields']> &
  (R extends { oneOf: readonly string[] } ? OneOf<R['oneOf'][number]> : unknown)

type ParamsByOperation = {
  [N in V2Operation]: ParamsFor<(typeof params)[N]> &
    (N extends 'transactions.prepay' ? Prepay : unknown)
}
export type V2Params<N extends V2Operation> = ParamsByOperation[N]

function invalid(operation: string, field: string): never {
  throw new RequestValidationError(operation, field, 'invalid_combination')
}

function requireOne(operation: string, fields: Fields, keys: readonly string[]) {
  if (keys.filter((key) => fields[key] !== undefined).length !== 1)
    invalid(operation, keys.join('|'))
}

function validateCustoms(operation: string, fields: Fields) {
  if (fields.customs !== 'NO' && !fields.mch_customs_no) invalid(operation, 'mch_customs_no')
}

function validateDeclaration(operation: string, fields: Fields) {
  validateCustoms(operation, fields)
  const {
    sub_order_no,
    fee_type,
    order_fee,
    transport_fee,
    product_fee,
    cert_type,
    cert_id,
    name,
  } = fields
  if (sub_order_no) {
    if (!fee_type || Number(order_fee) !== Number(transport_fee) + Number(product_fee))
      invalid(operation, 'order_fee')
  } else if (order_fee || transport_fee || product_fee) invalid(operation, 'sub_order_no')
  if ((cert_type || cert_id || name) && !(cert_type && cert_id && name))
    invalid(operation, 'cert_id')
}

export function validateParams(name: V2Operation, input: unknown) {
  const operation = 'v2.' + name
  const rules: OperationRules = params[name]
  const fields = validateFields(
    operation,
    (data) =>
      name === 'transactions.prepay' && data.trade_type === 'MWEB' ? h5Prepay : rules.fields,
    input,
  )
  if (fields.sub_appid && !fields.sub_mch_id) invalid(operation, 'sub_mch_id')
  if (fields.time_start && fields.time_expire && fields.time_start >= fields.time_expire)
    invalid(operation, 'time_expire')
  if (rules.oneOf) requireOne(operation, fields, rules.oneOf)
  rules.check?.(operation, fields)
  return fields
}
