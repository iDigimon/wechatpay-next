// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
export type OrderAmount = {
  /** 原订单总金额，单位为分。 */
  total: number
  currency?: 'CNY'
}
export type Payer = {
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
}
export type Goods = {
  merchant_goods_id: string
  wechatpay_goods_id?: string
  goods_name?: string
  quantity: number
  unit_price: number
}
export type OrderDetail = {
  cost_price?: number
  invoice_id?: string
  goods_detail?: Array<Goods>
}
export type StoreInfo = {
  id: string
  name?: string
  area_code?: string
  address?: string
}
export type SceneInfo = {
  payer_client_ip: string
  device_id?: string
  store_info?: StoreInfo
}
export type SettleInfo = {
  profit_sharing?: boolean
}
export type NativePrepayParams = {
  description: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  attach?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  goods_tag?: string
  support_fapiao?: boolean
  /** 金额对象，人民币以分为单位。 */
  amount: OrderAmount
  detail?: OrderDetail
  scene_info?: SceneInfo
  settle_info?: SettleInfo
}
export type JsapiPrepayParams = {
  description: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  attach?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  goods_tag?: string
  support_fapiao?: boolean
  /** 金额对象，人民币以分为单位。 */
  amount: OrderAmount
  detail?: OrderDetail
  scene_info?: SceneInfo
  settle_info?: SettleInfo
  payer: Payer
}
export type TransactionGetParams =
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no: string
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id?: never
    }
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no?: never
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id: string
    }
export type TransactionCloseParams = {
  /** 商户订单号。 */
  out_trade_no: string
}
export type RefundSource = {
  account: 'AVAILABLE' | 'UNAVAILABLE'
  /** 该账户的退款出资金额，单位为分。 */
  amount: number
}
export type RefundRequestAmount = {
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  /** 原订单总金额，单位为分。 */
  total: number
  currency: 'CNY'
  from?: Array<RefundSource>
}
export type RefundGoods = {
  merchant_goods_id: string
  wechatpay_goods_id?: string
  goods_name?: string
  unit_price: number
  refund_amount: number
  refund_quantity: number
}
export type RefundCreateParams = {
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  funds_account?: 'AVAILABLE' | 'UNSETTLED'
  /** 金额对象，人民币以分为单位。 */
  amount: RefundRequestAmount
  goods_detail?: Array<RefundGoods>
} & (
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no: string
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id?: never
    }
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no?: never
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id: string
    }
)
export type RefundGetParams = {
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
}
export type PartnerNativePrepayParams = {
  description: string
  /** 商户订单号，同一服务商号下跨子商户唯一。 */
  out_trade_no: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  attach?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  goods_tag?: string
  support_fapiao?: boolean
  /** 金额对象，人民币以分为单位。 */
  amount: OrderAmount
  detail?: OrderDetail
  scene_info?: SceneInfo
  settle_info?: SettleInfo
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
}
export type PartnerPayer =
  | {
      /** 付款人在服务商 AppID 下的 OpenID。与 sub_openid 二选一。 */
      sp_openid: string
      /** 付款人在子商户 AppID 下的 OpenID。与 sp_openid 二选一。 */
      sub_openid?: never
    }
  | {
      /** 付款人在服务商 AppID 下的 OpenID。与 sub_openid 二选一。 */
      sp_openid?: never
      /** 付款人在子商户 AppID 下的 OpenID。与 sp_openid 二选一。 */
      sub_openid: string
    }
export type PartnerJsapiPrepayParams = {
  description: string
  /** 商户订单号，同一服务商号下跨子商户唯一。 */
  out_trade_no: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  attach?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  goods_tag?: string
  support_fapiao?: boolean
  /** 金额对象，人民币以分为单位。 */
  amount: OrderAmount
  detail?: OrderDetail
  scene_info?: SceneInfo
  settle_info?: SettleInfo
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  payer: PartnerPayer
} & ({ sub_appid: string } | { payer: { sub_openid?: never } })
export type PartnerTransactionGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
} & (
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no: string
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id?: never
    }
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no?: never
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id: string
    }
)
export type PartnerTransactionCloseParams = {
  /** 商户订单号。 */
  out_trade_no: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type PartnerRefundCreateParams = {
  /** 商户退款单号，同一服务商号下跨子商户唯一，同一笔退款保持不变。 */
  out_refund_no: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundRequestAmount
  goods_detail?: Array<RefundGoods>
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 指定退款资金来源。PREPAID 仅适用于有相应权限的服务商预付订单。 */
  funds_account?: 'AVAILABLE' | 'UNSETTLED' | 'PREPAID'
} & (
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no: string
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id?: never
    }
  | {
      /** 商户订单号。与 transaction_id 二选一。 */
      out_trade_no?: never
      /** 微信支付订单号，以字符串传递。与 out_trade_no 二选一。 */
      transaction_id: string
    }
)
export type PartnerRefundGetParams = {
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type NativePrepayResponse = {
  /** 用于展示支付二维码的链接。 */
  code_url: string
  [key: string]: unknown
}
export type JsapiPrepayResponse = {
  /** 预支付会话标识，交给 frontend.payment 生成调起参数。 */
  prepay_id: string
  [key: string]: unknown
}
export type TransactionAmount = {
  /** 原订单总金额，单位为分。 */
  total?: number
  payer_total?: number
  currency?: 'CNY'
  payer_currency?: 'CNY'
  [key: string]: unknown
}
export type TransactionPayer = {
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid?: string
  [key: string]: unknown
}
export type TransactionScene = {
  device_id?: string
  [key: string]: unknown
}
export type DeviceScene = {
  device_id: string
  [key: string]: unknown
}
export type DiscountGoods = {
  goods_id: string
  quantity: number
  unit_price: number
  discount_amount: number
  goods_remark?: string
  [key: string]: unknown
}
export type Promotion = {
  coupon_id: string
  name: string
  scope?: string
  type?: string
  /** 优惠券面额，单位为分。 */
  amount: number
  stock_id?: string
  wechatpay_contribute?: number
  merchant_contribute?: number
  other_contribute?: number
  currency?: 'CNY'
  goods_detail?: Array<DiscountGoods>
  [key: string]: unknown
}
export type Transaction = {
  appid: string
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id?: string
  trade_type?: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  trade_state_desc: string
  bank_type?: string
  attach?: string
  success_time?: string
  payer?: TransactionPayer
  /** 金额对象，人民币以分为单位。 */
  amount?: TransactionAmount
  scene_info?: TransactionScene
  promotion_detail?: Array<Promotion>
  [key: string]: unknown
}
export type TransactionById = {
  appid: string
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  trade_state_desc: string
  bank_type?: string
  attach?: string
  success_time?: string
  payer?: TransactionPayer
  /** 金额对象，人民币以分为单位。 */
  amount?: TransactionAmount
  promotion_detail?: Array<Promotion>
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  scene_info?: DeviceScene
  [key: string]: unknown
}
export type PaidAmount = {
  /** 原订单总金额，单位为分。 */
  total: number
  payer_total: number
  currency: 'CNY'
  payer_currency: 'CNY'
  [key: string]: unknown
}
export type PaidPayer = {
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
  [key: string]: unknown
}
export type PaymentPromotion = {
  coupon_id: string
  scope?: string
  type?: string
  /** 优惠券面额，单位为分。 */
  amount: number
  stock_id?: string
  wechatpay_contribute?: number
  merchant_contribute?: number
  other_contribute?: number
  currency?: 'CNY'
  goods_detail?: Array<DiscountGoods>
  name?: string
  [key: string]: unknown
}
export type PaidTransaction = {
  appid: string
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  trade_state_desc: string
  attach?: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  scene_info?: DeviceScene
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  bank_type: string
  success_time: string
  payer: PaidPayer
  /** 金额对象，人民币以分为单位。 */
  amount: PaidAmount
  promotion_detail?: Array<PaymentPromotion>
  [key: string]: unknown
}
export type PartnerTransactionPayer = {
  /** 付款人在服务商 AppID 下的 OpenID。 */
  sp_openid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  [key: string]: unknown
}
export type PartnerTransaction = {
  /** 服务商的 AppID。 */
  sp_appid: string
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id?: string
  trade_type?: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  trade_state_desc: string
  bank_type?: string
  attach?: string
  success_time?: string
  payer?: PartnerTransactionPayer
  /** 金额对象，人民币以分为单位。 */
  amount?: TransactionAmount
  scene_info?: DeviceScene
  promotion_detail?: Array<Promotion>
  [key: string]: unknown
}
export type PartnerTransactionById = {
  /** 服务商的 AppID。 */
  sp_appid: string
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  trade_state_desc: string
  bank_type?: string
  attach?: string
  success_time?: string
  payer?: PartnerTransactionPayer
  /** 金额对象，人民币以分为单位。 */
  amount?: TransactionAmount
  scene_info?: DeviceScene
  promotion_detail?: Array<Promotion>
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  [key: string]: unknown
}
export type PartnerPaidPayer = {
  /** 付款人在服务商 AppID 下的 OpenID。 */
  sp_openid: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  [key: string]: unknown
}
export type PartnerPaidTransaction = {
  /** 服务商的 AppID。 */
  sp_appid: string
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  trade_state_desc: string
  attach?: string
  scene_info?: DeviceScene
  promotion_detail?: Array<Promotion>
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  bank_type: string
  success_time: string
  payer: PartnerPaidPayer
  /** 金额对象，人民币以分为单位。 */
  amount: PaidAmount
  [key: string]: unknown
}
export type RefundAccount = {
  account: string
  /** 该账户的退款出资金额，单位为分。 */
  amount: number
  [key: string]: unknown
}
export type RefundNotificationAmount = {
  /** 原订单总金额，单位为分。 */
  total: number
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  payer_total: number
  payer_refund: number
  currency?: 'CNY'
  [key: string]: unknown
}
export type RefundAmount = {
  /** 原订单总金额，单位为分。 */
  total: number
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  payer_total: number
  payer_refund: number
  from?: Array<RefundAccount>
  settlement_total: number
  settlement_refund: number
  discount_refund: number
  currency: 'CNY'
  refund_fee?: number
  [key: string]: unknown
}
export type RefundPromotionGoods = {
  merchant_goods_id: string
  wechatpay_goods_id?: string
  goods_name?: string
  unit_price: number
  refund_amount: number
  refund_quantity: number
  [key: string]: unknown
}
export type RefundPromotion = {
  promotion_id: string
  scope: string
  type: string
  /** 优惠券面额，单位为分。 */
  amount: number
  refund_amount: number
  goods_detail?: Array<RefundPromotionGoods>
  [key: string]: unknown
}
export type Refund = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  channel: string
  user_received_account: string
  success_time?: string
  create_time: string
  /** 退款状态，PROCESSING 表示仍在处理中。 */
  status: string
  funds_account: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundAmount
  promotion_detail?: Array<RefundPromotion>
  [key: string]: unknown
}
export type RefundNotificationData = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  refund_id: string
  /** 退款通知状态，与事件类型一致。 */
  refund_status: string
  success_time?: string
  user_received_account: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundNotificationAmount
  [key: string]: unknown
}
export type PartnerRefundNotificationData = {
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  refund_id: string
  /** 退款通知状态，与事件类型一致。 */
  refund_status: string
  success_time?: string
  user_received_account: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundNotificationAmount
  [key: string]: unknown
}
