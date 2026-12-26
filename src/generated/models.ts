// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
export type LegacyBatchItem = {
  /** 商家明细单号，查询时配套商家批次单号。 */
  out_detail_no: string
  /** 单笔金额以分计。全局范围 10 至 2000000 分，实际限额按商户与场景核定。 */
  transfer_amount: number
  transfer_remark: string
  /** 收款用户在发起转账应用下的 OpenID。 */
  openid: string
  /** 真实收款姓名，SDK 加密。每条金额低于 30 分禁止填写，达到 200000 分必填，全批须一致。 */
  user_name?: string
}
export type LegacyBatchCreateParams = {
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
  batch_name: string
  batch_remark: string
  /** 单位为分，必须等于各笔明细金额之和。 */
  total_amount: number
  /** 批次明细总笔数，1 至 1000 笔。 */
  total_num: number
  transfer_detail_list: Array<LegacyBatchItem>
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
}
export type LegacyBatchGetParams = {
  /** 仅已完成的批次可返回明细。传 true 时需指定 detail_status。 */
  need_query_detail: boolean
  offset?: number
  /** 每页 20 至 100 条，默认 20。 */
  limit?: number
  detail_status?: 'ALL' | 'SUCCESS' | 'FAIL' | 'WAIT_PAY'
} & (
  | {
      /** 原商家批次单号，按商户号保持唯一。与 batch_id 二选一。 */
      out_batch_no: string
      /** 微信批次单号，与商家批次单号分开。与 out_batch_no 二选一。 */
      batch_id?: never
    }
  | {
      /** 原商家批次单号，按商户号保持唯一。与 batch_id 二选一。 */
      out_batch_no?: never
      /** 微信批次单号，与商家批次单号分开。与 out_batch_no 二选一。 */
      batch_id: string
    }
) &
  (
    | { need_query_detail: true; detail_status: 'ALL' | 'SUCCESS' | 'FAIL' | 'WAIT_PAY' }
    | { need_query_detail: false; detail_status?: never; offset?: never; limit?: never }
  )
export type LegacyBatchDetailParams =
  | {
      /** 原商家批次单号，按商户号保持唯一。与 batch_id 二选一。 */
      out_batch_no: string
      /** 微信批次单号，与商家批次单号分开。与 out_batch_no 二选一。 */
      batch_id?: never
      /** 微信明细单号，查询时配套微信批次单号。 */
      detail_id?: never
      /** 商家明细单号，查询时配套商家批次单号。 */
      out_detail_no: string
    }
  | {
      /** 原商家批次单号，按商户号保持唯一。与 batch_id 二选一。 */
      out_batch_no?: never
      /** 微信批次单号，与商家批次单号分开。与 out_batch_no 二选一。 */
      batch_id: string
      /** 微信明细单号，查询时配套微信批次单号。 */
      detail_id: string
      /** 商家明细单号，查询时配套商家批次单号。 */
      out_detail_no?: never
    }
export type LegacyBatchReceiptParams = {
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
}
export type LegacyBatchDetailReceiptParams = {
  /** 商家明细单号，查询时配套商家批次单号。 */
  out_detail_no: string
} & (
  | {
      /** 批量转账明细、企业付款到零钱或企业付款至银行。仅批量转账传 out_batch_no。 */
      accept_type: 'BATCH_TRANSFER'
      /** 原商家批次单号，按商户号保持唯一。 */
      out_batch_no: string
    }
  | {
      /** 批量转账明细、企业付款到零钱或企业付款至银行。仅批量转账传 out_batch_no。 */
      accept_type: 'TRANSFER_TO_POCKET' | 'TRANSFER_TO_BANK'
      /** 原商家批次单号，按商户号保持唯一。 */
      out_batch_no?: never
    }
)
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
export type H5Info = {
  /** 按实际 H5 使用场景填写。 */
  type: 'Wap' | 'iOS' | 'Android'
  app_name?: string
  app_url?: string
  bundle_id?: string
  package_name?: string
}
export type H5SceneInfo = {
  /** 付款人终端的实际 IPv4 或 IPv6 地址。 */
  payer_client_ip: string
  device_id?: string
  store_info?: StoreInfo
  /** H5 支付的场景信息，需同时提供客户端 IP。 */
  h5_info: H5Info
}
export type AppPrepayParams = {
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
export type H5PrepayParams = {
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
  settle_info?: SettleInfo
  scene_info: H5SceneInfo
}
export type PartnerAppPrepayParams = {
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
  /** 子商户应用的 AppID。用该应用调起 APP 时同时提供 sub_mchid。 */
  sub_appid?: string
}
export type PartnerH5PrepayParams = {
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
  settle_info?: SettleInfo
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 使用子商户应用下单时提供该应用的 AppID。 */
  sub_appid?: string
  scene_info: H5SceneInfo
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
export type CombineAmount = {
  /** 商品单标价金额，人民币分。 */
  total_amount: number
  currency: 'CNY'
}
export type CombineScene = {
  device_id?: string
  payer_client_ip: string
}
export type CombineH5Scene = {
  device_id: string
  payer_client_ip: string
  /** H5 支付的场景信息，需同时提供客户端 IP。 */
  h5_info?: H5Info
}
export type CombineGoodsOrder = {
  /** 商户订单号。 */
  out_trade_no: string
  description: string
  attach: string
  /** 金额对象，人民币以分为单位。 */
  amount: CombineAmount
  settle_info?: SettleInfo
  goods_tag?: string
}
export type CombineSubOrder = {
  /** 商户订单号。 */
  out_trade_no: string
  description: string
  attach: string
  /** 金额对象，人民币以分为单位。 */
  amount: CombineAmount
  settle_info?: SettleInfo
  goods_tag?: string
  /** 商品单参与商户号，须绑定合单发起方的 AppID。 */
  mchid: string
}
export type PartnerCombineSubOrder = {
  /** 商户订单号。 */
  out_trade_no: string
  description: string
  attach: string
  /** 金额对象，人民币以分为单位。 */
  amount: CombineAmount
  settle_info?: SettleInfo
  goods_tag?: string
  /** 商品单的特约商户号。SDK 将服务商号注入商品单 mchid。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
}
export type PartnerCombinePayer =
  | {
      /** 付款人在下单 AppID 下的 OpenID。与 sub_openid 二选一。 */
      openid: string
      /** 付款人在子商户 AppID 下的 OpenID。与 openid 二选一。 */
      sub_openid?: never
    }
  | {
      /** 付款人在下单 AppID 下的 OpenID。与 sub_openid 二选一。 */
      openid?: never
      /** 付款人在子商户 AppID 下的 OpenID。与 openid 二选一。 */
      sub_openid: string
    }
export type CombineTransactionGetParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
}
export type CombineCloseOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
}
export type PartnerCombineCloseOrder = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 商户订单号。 */
  out_trade_no: string
}
export type CombineTransactionCloseParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<CombineCloseOrder>
}
export type PartnerCombineTransactionCloseParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerCombineCloseOrder>
}
export type CombineNativePrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<CombineSubOrder>
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
}
export type CombineAppPrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<CombineSubOrder>
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
}
export type CombineH5PrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<CombineSubOrder>
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineH5Scene
}
export type CombineJsapiPrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<CombineSubOrder>
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  combine_payer_info: Payer
}
export type PartnerCombineNativePrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerCombineSubOrder>
}
export type PartnerCombineAppPrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerCombineSubOrder>
}
export type PartnerCombineH5PrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerCombineSubOrder>
  scene_info?: CombineH5Scene
}
export type PartnerCombineJsapiPrepayParams = {
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerCombineSubOrder>
  /** openid 和 sub_openid 二选一。使用 sub_openid 时恰好一笔商品单须指定 sub_appid。 */
  combine_payer_info: PartnerCombinePayer
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
}
export type SecurityEchoParams = {
  /** 明文回显消息，请勿填写敏感数据。 */
  echo_message: string
  /** 传入待加密的测试明文，SDK 在签名前使用选中的平台密钥加密。 */
  encrypted_echo_message?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
}
export type CertificateListParams = Record<string, never>
export type AbnormalRefundParams = {
  /** 原异常退款单的微信支付退款号，用于请求路径。 */
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
} & (
  | {
      /** 退款至用户银行卡时须提供银行类型、卡号和姓名。 */
      type: 'USER_BANK_CARD'
      bank_type:
        | 'CMB_DEBIT'
        | 'COMM_DEBIT'
        | 'ABC_DEBIT'
        | 'CCB_DEBIT'
        | 'ICBC_DEBIT'
        | 'BOC_DEBIT'
        | 'PAB_DEBIT'
        | 'SPDB_DEBIT'
        | 'CITIC_DEBIT'
        | 'CEB_DEBIT'
        | 'CMBC_DEBIT'
        | 'CIB_DEBIT'
        | 'GDB_DEBIT'
        | 'PSBC_DEBIT'
        | 'NBCB_DEBIT'
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account: string
      /** 用户姓名明文，由 SDK 加密。 */
      real_name: string
    }
  | {
      /** 退款至用户银行卡时须提供银行类型、卡号和姓名。 */
      type: 'MERCHANT_BANK_CARD'
      bank_type?: never
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account?: never
      /** 用户姓名明文，由 SDK 加密。 */
      real_name?: never
    }
)
export type PartnerAbnormalRefundParams = {
  /** 原异常退款单的微信支付退款号，用于请求路径。 */
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
} & (
  | {
      /** 退款至用户银行卡时须提供银行类型、卡号和姓名。 */
      type: 'USER_BANK_CARD'
      bank_type:
        | 'CMB_DEBIT'
        | 'COMM_DEBIT'
        | 'ABC_DEBIT'
        | 'CCB_DEBIT'
        | 'ICBC_DEBIT'
        | 'BOC_DEBIT'
        | 'PAB_DEBIT'
        | 'SPDB_DEBIT'
        | 'CITIC_DEBIT'
        | 'CEB_DEBIT'
        | 'CMBC_DEBIT'
        | 'CIB_DEBIT'
        | 'GDB_DEBIT'
        | 'PSBC_DEBIT'
        | 'NBCB_DEBIT'
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account: string
      /** 用户姓名明文，由 SDK 加密。 */
      real_name: string
    }
  | {
      /** 退款至用户银行卡时须提供银行类型、卡号和姓名。 */
      type: 'MERCHANT_BANK_CARD'
      bank_type?: never
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account?: never
      /** 用户姓名明文，由 SDK 加密。 */
      real_name?: never
    }
)
export type TradeBillParams = {
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  /** 交易账单类型，默认 ALL。 */
  bill_type?: 'ALL' | 'SUCCESS' | 'REFUND'
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type PartnerTradeBillParams = {
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  /** 按子商户筛选。省略时申请所有子商户的交易账单。 */
  sub_mchid?: string
  /** 交易账单类型，默认 ALL。 */
  bill_type?: 'ALL' | 'SUCCESS' | 'REFUND'
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type FundFlowBillParams = {
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  account_type?: 'BASIC' | 'OPERATION' | 'FEES'
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type SubMerchantFundFlowBillParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  account_type: 'BASIC' | 'OPERATION' | 'FEES' | 'DEPOSIT'
  /** 加密分片算法。SM4_GCM 需要当前 Node.js 的 OpenSSL 提供 SM4-GCM。 */
  algorithm: 'AEAD_AES_256_GCM' | 'SM4_GCM'
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type ProfitSharingRemainingParams = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
}
export type ProfitSharingMaxRatioParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type ProfitSharingGetParams = {
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
}
export type PartnerProfitSharingGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
}
export type ProfitSharingAllocation = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  account: string
  /** 传入明文，由 SDK 加密。商户填全称或开户人姓名，个人姓名可选。 */
  name?: string
  /** 分给该接收方的金额，正整数分。 */
  amount: number
  description: string
} & ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' })
export type PartnerProfitSharingAllocation = {
  account: string
  /** 传入明文，由 SDK 加密。商户填全称或开户人姓名，个人姓名可选。 */
  name?: string
  /** 分给该接收方的金额，正整数分。 */
  amount: number
  description: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
} & ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID' })
export type ProfitSharingCreateParams = {
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 每次 1 至 50 个接收方，不能重复。个人 OpenID 应属于客户端应用。 */
  receivers: Array<ProfitSharingAllocation>
  /** 是否在分账后解冻剩余资金。解冻后不再分账，选择 true 时不能把出资商户列为接收方。 */
  unfreeze_unsplit: boolean
}
export type PartnerProfitSharingCreateParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 特约商户 AppID。使用 PERSONAL_SUB_OPENID 时必填。 */
  sub_appid?: string
  /** 每次 1 至 50 个接收方，不能重复。一笔请求的所有个人 OpenID 须来自同一应用。 */
  receivers: Array<PartnerProfitSharingAllocation>
  /** 是否在分账后解冻剩余资金。解冻后不再分账，选择 true 时不能把出资商户列为接收方。 */
  unfreeze_unsplit: boolean
} & (
  | { sub_appid: string }
  | {
      receivers: Array<{
        type: Exclude<PartnerProfitSharingAllocation['type'], 'PERSONAL_SUB_OPENID'>
      }>
    }
)
export type ProfitSharingUnfreezeParams = {
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
}
export type PartnerProfitSharingUnfreezeParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
}
export type ProfitSharingBillParams = {
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type PartnerProfitSharingBillParams = {
  /** 按出资商户筛选。省略时申请全部特约商户分账账单。 */
  sub_mchid?: string
  /** 账单日期，格式 YYYY-MM-DD。微信支付仅提供最近三个月的账单。 */
  bill_date: string
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type ProfitSharingReceiverDeleteParams = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 待删除的商户号或商户应用下的 OpenID。 */
  account: string
}
export type PartnerProfitSharingReceiverDeleteParams = {
  /** 待删除的商户号、服务商应用下的 OpenID 或子商户应用下的 OpenID。 */
  account: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 子商户 AppID。使用 PERSONAL_SUB_OPENID 时必填。 */
  sub_appid?: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
} & (
  { type: 'PERSONAL_SUB_OPENID'; sub_appid: string } | { type: 'MERCHANT_ID' | 'PERSONAL_OPENID' }
)
export type ProfitSharingReceiverAddParams = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 接收方商户号或商户应用下的 OpenID。 */
  account: string
  /** 商户全称（小微商户或个体户填开户人姓名）必填，个人姓名选填。传明文，SDK 加密。 */
  name?: string
} & (
  | {
      relation_type: 'CUSTOM'
      /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
      custom_relation: string
    }
  | {
      relation_type:
        | 'STORE'
        | 'STAFF'
        | 'STORE_OWNER'
        | 'PARTNER'
        | 'HEADQUARTER'
        | 'BRAND'
        | 'DISTRIBUTOR'
        | 'USER'
        | 'SUPPLIER'
      /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
      custom_relation?: never
    }
) &
  ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' })
export type PartnerProfitSharingReceiverAddParams = {
  /** 接收方商户号、服务商应用下的 OpenID 或子商户应用下的 OpenID。 */
  account: string
  /** 商户全称（小微商户或个体户填开户人姓名）必填，个人姓名选填。传明文，SDK 加密。 */
  name?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 子商户 AppID。使用 PERSONAL_SUB_OPENID 时必填。 */
  sub_appid?: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
} & (
  | {
      relation_type: 'CUSTOM'
      /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
      custom_relation: string
    }
  | {
      relation_type:
        | 'SERVICE_PROVIDER'
        | 'STORE'
        | 'STAFF'
        | 'STORE_OWNER'
        | 'PARTNER'
        | 'HEADQUARTER'
        | 'BRAND'
        | 'DISTRIBUTOR'
        | 'USER'
        | 'SUPPLIER'
      /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
      custom_relation?: never
    }
) &
  ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID' }) &
  ({ type: 'PERSONAL_SUB_OPENID'; sub_appid: string } | { type: 'MERCHANT_ID' | 'PERSONAL_OPENID' })
export type ProfitSharingReturnCreateParams = {
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 原分账接收方的商户号。仅支持分账给商户号的成功明细。 */
  return_mchid: string
  /** 回退金额，单位为分。累计回退额不得超过原接收方分得的金额。 */
  amount: number
  description: string
} & (
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type PartnerProfitSharingReturnCreateParams = {
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 原分账接收方的商户号。仅支持分账给商户号的成功明细。 */
  return_mchid: string
  /** 回退金额，单位为分。累计回退额不得超过原接收方分得的金额。 */
  amount: number
  description: string
  /** 原分账出资的特约商户号，回退资金由该商户接收。 */
  sub_mchid: string
} & (
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type ProfitSharingReturnGetParams = {
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
}
export type PartnerProfitSharingReturnGetParams = {
  /** 原分账出资的特约商户号，回退资金由该商户接收。 */
  sub_mchid: string
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
}
export type TransferGetParams =
  | {
      /** 商户转账单号。与 transfer_bill_no 二选一。 */
      out_bill_no: string
      /** 微信转账单号。与 out_bill_no 二选一。 */
      transfer_bill_no?: never
    }
  | {
      /** 商户转账单号。与 transfer_bill_no 二选一。 */
      out_bill_no?: never
      /** 微信转账单号。与 out_bill_no 二选一。 */
      transfer_bill_no: string
    }
export type TransferSceneReportInfo = {
  info_type: string
  info_content: string
}
export type TransferReceiveStyle = {
  /** 默认 CONFIRM_PAGE。仅开通相应场景且金额不超过 200 元时可传 RED_PACKET。 */
  type: 'CONFIRM_PAGE' | 'RED_PACKET'
}
export type TransferCreateParams = {
  /** 商户系统内唯一，仅含数字和大小写字母，最长 32 位。提交结果不明时用原号查询。 */
  out_bill_no: string
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id: string
  /** 收款人在客户端配置的 AppID 下的 OpenID。 */
  openid: string
  /** 明文收款人实名，SDK 在签名前加密。金额达到 200000 分时必填。 */
  user_name?: string
  /** 正整数分。红包样式单笔最多 20000 分。 */
  transfer_amount: number
  transfer_remark: string
  /** 公网可访问的 HTTPS 通知地址，不能携带查询参数。 */
  notify_url?: string
  user_recv_perception?: string
  /** 按实际开通场景填写。现金营销需分别提供活动名称与奖励说明。 */
  transfer_scene_report_infos: Array<TransferSceneReportInfo>
  user_recv_style?: TransferReceiveStyle
}
export type TransferCancelParams = {
  /** 商户转账单号。 */
  out_bill_no: string
}
export type TransferAuthorizationInfo = {
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name: string
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  /** 免确认收款授权结果通知地址。需为公网可访问的 HTTPS 地址且不带查询参数。 */
  authorization_notify_url: string
}
export type TransferCreateWithAuthorizationParams = {
  /** 商户系统内唯一，仅含数字和大小写字母，最长 32 位。提交结果不明时用原号查询。 */
  out_bill_no: string
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id: string
  /** 收款人在客户端配置的 AppID 下的 OpenID。 */
  openid: string
  /** 明文收款人实名，SDK 在签名前加密。金额达到 200000 分时必填。 */
  user_name?: string
  /** 商家转账金额，单位为分。 */
  transfer_amount: number
  transfer_remark: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  user_recv_perception?: string
  transfer_scene_report_infos?: Array<TransferSceneReportInfo>
  /** 需要引导用户在收款时一并授权才填写。转账成功不保证授权成功，请独立核对授权状态。 */
  authorization_info?: TransferAuthorizationInfo
}
export type TransferAuthorizationScene = {
  client_ip?: string
  device_id?: string
  device_type?: 'IOS' | 'ANDROID' | 'HARMONY' | 'OTHER'
}
export type TransferAuthorizationCreateParams = {
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name: string
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  /** 免确认收款授权结果通知地址。需为公网可访问的 HTTPS 地址且不带查询参数。 */
  authorization_notify_url: string
  /** 收款人在客户端配置的 AppID 下的 OpenID。 */
  openid: string
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id: string
  user_recv_perception?: string
  /** 申请授权的用户设备和网络信息。 */
  scene_info?: TransferAuthorizationScene
}
export type TransferAuthorizationCloseParams = {
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
}
export type TransferAuthorizationGetParams = {
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  /** 传 true 时可在授权生效后取得授权信息页的 package_info。 */
  is_display_authorization?: boolean
}
export type TransferCreateAuthorizedParams = {
  /** 商户系统内唯一，仅含数字和大小写字母，最长 32 位。提交结果不明时用原号查询。 */
  out_bill_no: string
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id: string
  /** 明文收款人实名，SDK 在签名前加密。金额达到 200000 分时必填。 */
  user_name?: string
  /** 商家转账金额，单位为分。 */
  transfer_amount: number
  transfer_remark: string
  user_recv_perception?: string
  transfer_scene_report_infos: Array<TransferSceneReportInfo>
} & (
  | {
      /** 微信免确认收款授权单号。授权成功后请和商户侧授权单号一起保存。与 out_authorization_no 二选一。 */
      authorization_id: string
      /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。与 authorization_id 二选一。 */
      out_authorization_no?: never
    }
  | {
      /** 微信免确认收款授权单号。授权成功后请和商户侧授权单号一起保存。与 out_authorization_no 二选一。 */
      authorization_id?: never
      /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。与 authorization_id 二选一。 */
      out_authorization_no: string
    }
)
export type TransferReceiptParams =
  | {
      /** 商户转账单号。与 transfer_bill_no 二选一。 */
      out_bill_no: string
      /** 微信转账单号。与 out_bill_no 二选一。 */
      transfer_bill_no?: never
    }
  | {
      /** 商户转账单号。与 transfer_bill_no 二选一。 */
      out_bill_no?: never
      /** 微信转账单号。与 out_bill_no 二选一。 */
      transfer_bill_no: string
    }
export type PartnerMediaUploadParams = {
  /** 含扩展名的文件名，不含路径。图片或视频最大 5 MiB，进件 PDF 最大 7.5 MiB。 */
  filename: string
  /** 文件原始字节，可直接传 Buffer。SDK 计算 SHA-256，使用 meta 签名。 */
  file: Uint8Array
}
export type InactiveVerificationCreateParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type InactiveVerificationGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  verification_id: string
}
export type BankListParams = {
  /** 从 0 开始，默认 0。 */
  offset?: number
  /** 本次查询最大条数，传正整数。 */
  limit: number
}
export type BankBranchListParams = {
  bank_alias_code: string
  /** 微信支付城市编码，查询下一页时保持一致。 */
  city_code: number
  /** 从 0 开始，默认 0。 */
  offset?: number
  /** 本次查询最大条数，传正整数。 */
  limit: number
}
export type SubApplicationCreateParams = {
  /** 业务申请编号。仅限数字、字母、下划线，建议以服务商号开头，最多 124 位。提交结果不明时用原编号查询。 */
  business_code: string
  /** 超级管理员信息。 */
  contact_info: SubApplicationContact
  /** 主体资料。 */
  subject_info: SubApplicationSubject
  /** 经营资料。 */
  business_info: SubApplicationBusiness
  /** 结算规则。 */
  settlement_info: SubApplicationSettlement
  /** 结算银行账户。 */
  bank_account_info: SubApplicationBankAccount
  /** 补充材料。 */
  addition_info?: SubApplicationAddition
}
export type SubApplicationContact = {
  /** 超级管理员类型。 */
  contact_type: 'LEGAL' | 'SUPER'
  /** 超级管理员姓名。传入明文，SDK 在签名前加密。 */
  contact_name: string
  /** 超级管理员证件类型。 */
  contact_id_doc_type?:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 超级管理员身份证件号码。传入明文，SDK 在签名前加密。 */
  contact_id_number?: string
  /** 超级管理员证件正面照片。使用上传返回的 media_id。 */
  contact_id_doc_copy?: string
  /** 超级管理员证件反面照片。使用上传返回的 media_id。经办人持境外护照时可省略。 */
  contact_id_doc_copy_back?: string
  /** 超级管理员证件有效期开始时间。 */
  contact_period_begin?: string
  /** 超级管理员证件有效期结束时间。 */
  contact_period_end?: string
  /** 业务办理授权函。使用上传返回的 media_id。即将下线，无需传入。 */
  business_authorization_letter?: string
  /** 超级管理员微信OpenID。 */
  openid?: string
  /** 联系手机。传入明文，SDK 在签名前加密。 */
  mobile_phone: string
  /** 联系邮箱。传入明文，SDK 在签名前加密。 */
  contact_email: string
} & (
  | {
      contact_type: 'SUPER'
      contact_id_doc_type:
        | 'IDENTIFICATION_TYPE_IDCARD'
        | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
        | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
        | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
        | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
        | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
        | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
        | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
    }
  | { contact_type: 'LEGAL' }
) &
  ({ contact_type: 'SUPER'; contact_id_number: string } | { contact_type: 'LEGAL' }) &
  ({ contact_type: 'SUPER'; contact_id_doc_copy: string } | { contact_type: 'LEGAL' }) &
  ({ contact_type: 'SUPER'; contact_period_begin: string } | { contact_type: 'LEGAL' }) &
  ({ contact_type: 'SUPER'; contact_period_end: string } | { contact_type: 'LEGAL' })
export type SubApplicationSubject = {
  /** 主体类型。 */
  subject_type:
    | 'SUBJECT_TYPE_INDIVIDUAL'
    | 'SUBJECT_TYPE_ENTERPRISE'
    | 'SUBJECT_TYPE_GOVERNMENT'
    | 'SUBJECT_TYPE_INSTITUTIONS'
    | 'SUBJECT_TYPE_OTHERS'
  /** 是否是金融机构。 */
  finance_institution?: boolean
  /** 营业执照。个体户、企业必填。 */
  business_license_info?: SubApplicationBusinessLicense
  /** 登记证书。政府机关、事业单位及社会组织必填。 */
  certificate_info?: SubApplicationCertificate
  /** 单位证明函照片。使用上传返回的 media_id。政府机关及事业单位可选。 */
  certificate_letter_copy?: string
  /** 金融机构许可证信息。金融机构必填。 */
  finance_institution_info?: SubApplicationFinanceInstitution
  /** 经营者/法定代表人身份证件。 */
  identity_info: SubApplicationIdentity
  /** 最终受益人信息列表(UBO)。企业、社会组织的唯一受益人为经营者或法定代表人时可省略，否则填写全部受益人，最多 4 人。 */
  ubo_info_list?: Array<SubApplicationBeneficialOwner>
} & (
  | {
      subject_type: 'SUBJECT_TYPE_INDIVIDUAL'
      business_license_info: SubApplicationBusinessLicense
    }
  | {
      subject_type:
        | 'SUBJECT_TYPE_ENTERPRISE'
        | 'SUBJECT_TYPE_GOVERNMENT'
        | 'SUBJECT_TYPE_INSTITUTIONS'
        | 'SUBJECT_TYPE_OTHERS'
    }
) &
  (
    | {
        subject_type: 'SUBJECT_TYPE_ENTERPRISE'
        business_license_info: SubApplicationBusinessLicense
      }
    | {
        subject_type:
          | 'SUBJECT_TYPE_INDIVIDUAL'
          | 'SUBJECT_TYPE_GOVERNMENT'
          | 'SUBJECT_TYPE_INSTITUTIONS'
          | 'SUBJECT_TYPE_OTHERS'
      }
  ) &
  (
    | { subject_type: 'SUBJECT_TYPE_GOVERNMENT'; certificate_info: SubApplicationCertificate }
    | {
        subject_type:
          | 'SUBJECT_TYPE_INDIVIDUAL'
          | 'SUBJECT_TYPE_ENTERPRISE'
          | 'SUBJECT_TYPE_INSTITUTIONS'
          | 'SUBJECT_TYPE_OTHERS'
      }
  ) &
  (
    | { subject_type: 'SUBJECT_TYPE_INSTITUTIONS'; certificate_info: SubApplicationCertificate }
    | {
        subject_type:
          | 'SUBJECT_TYPE_INDIVIDUAL'
          | 'SUBJECT_TYPE_ENTERPRISE'
          | 'SUBJECT_TYPE_GOVERNMENT'
          | 'SUBJECT_TYPE_OTHERS'
      }
  ) &
  (
    | { subject_type: 'SUBJECT_TYPE_OTHERS'; certificate_info: SubApplicationCertificate }
    | {
        subject_type:
          | 'SUBJECT_TYPE_INDIVIDUAL'
          | 'SUBJECT_TYPE_ENTERPRISE'
          | 'SUBJECT_TYPE_GOVERNMENT'
          | 'SUBJECT_TYPE_INSTITUTIONS'
      }
  )
export type SubApplicationBusinessLicense = {
  /** 营业执照照片。使用上传返回的 media_id。 */
  license_copy: string
  /** 注册号/统一社会信用代码。 */
  license_number: string
  /** 商户名称。 */
  merchant_name: string
  /** 个体户经营者/法定代表人姓名。 */
  legal_person: string
  /** 注册地址。 */
  license_address?: string
  /** 有效期限开始日期。 */
  period_begin?: string
  /** 有效期限结束日期。 */
  period_end?: string
}
export type SubApplicationCertificate = {
  /** 登记证书照片。使用上传返回的 media_id。 */
  cert_copy: string
  /** 登记证书类型。 */
  cert_type:
    | 'CERTIFICATE_TYPE_2388'
    | 'CERTIFICATE_TYPE_2389'
    | 'CERTIFICATE_TYPE_2394'
    | 'CERTIFICATE_TYPE_2395'
    | 'CERTIFICATE_TYPE_2396'
    | 'CERTIFICATE_TYPE_2520'
    | 'CERTIFICATE_TYPE_2521'
    | 'CERTIFICATE_TYPE_2522'
    | 'CERTIFICATE_TYPE_2399'
    | 'CERTIFICATE_TYPE_2400'
  /** 证书号。 */
  cert_number: string
  /** 商户名称。 */
  merchant_name: string
  /** 注册地址。 */
  company_address: string
  /** 法定代表人。 */
  legal_person: string
  /** 有效期限开始日期。 */
  period_begin: string
  /** 有效期限结束日期。 */
  period_end: string
}
export type SubApplicationFinanceInstitution = {
  /** 金融机构类型。 */
  finance_type:
    'BANK_AGENT' | 'PAYMENT_AGENT' | 'INSURANCE' | 'TRADE_AND_SETTLE' | 'SMALL_LOAN' | 'OTHER'
  /** 金融机构许可证图片。使用上传返回的 media_id，最多 5 项。 */
  finance_license_pics: Array<string>
}
export type SubApplicationIdentity = {
  /** 证件持有人类型。默认 LEGAL。政府机关、事业单位可选 SUPER。 */
  id_holder_type?: 'LEGAL' | 'SUPER'
  /** 证件类型。经营者或法定代表人必填，政府机关仅支持大陆身份证。 */
  id_doc_type?:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 法定代表人说明函。使用上传返回的 media_id。选择经办人时必填。 */
  authorize_letter_copy?: string
  /** 身份证信息。 */
  id_card_info?: SubApplicationIdCard
  /** 其他类型证件信息。 */
  id_doc_info?: SubApplicationIdDocument
  /** 经营者/法定代表人是否为受益人。即将下线，无需传入。 */
  owner?: boolean
}
export type SubApplicationIdCard = {
  /** 身份证人像面照片。使用上传返回的 media_id。 */
  id_card_copy: string
  /** 身份证国徽面照片。使用上传返回的 media_id。 */
  id_card_national: string
  /** 身份证姓名。传入明文，SDK 在签名前加密。 */
  id_card_name: string
  /** 身份证号码。传入明文，SDK 在签名前加密。 */
  id_card_number: string
  /** 身份证居住地址。传入明文，SDK 在签名前加密。企业必填。 */
  id_card_address?: string
  /** 身份证有效期开始时间。 */
  card_period_begin: string
  /** 身份证有效期结束时间。 */
  card_period_end: string
}
export type SubApplicationIdDocument = {
  /** 证件正面照片。使用上传返回的 media_id。 */
  id_doc_copy: string
  /** 证件反面照片。使用上传返回的 media_id。除境外护照外必填。 */
  id_doc_copy_back?: string
  /** 证件姓名。传入明文，SDK 在签名前加密。 */
  id_doc_name: string
  /** 证件号码。传入明文，SDK 在签名前加密。 */
  id_doc_number: string
  /** 证件居住地址。传入明文，SDK 在签名前加密。企业必填。 */
  id_doc_address?: string
  /** 证件有效期开始时间。 */
  doc_period_begin: string
  /** 证件有效期结束时间。 */
  doc_period_end: string
}
export type SubApplicationBeneficialOwner = {
  /** 证件类型。 */
  ubo_id_doc_type:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件正面照片。使用上传返回的 media_id。 */
  ubo_id_doc_copy: string
  /** 证件反面照片。使用上传返回的 media_id。除境外护照外必填。 */
  ubo_id_doc_copy_back?: string
  /** 证件姓名。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_name: string
  /** 证件号码。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_number: string
  /** 证件居住地址。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_address: string
  /** 证件有效期开始时间。 */
  ubo_period_begin: string
  /** 证件有效期结束时间。 */
  ubo_period_end: string
}
export type SubApplicationBusiness = {
  /** 商户简称。 */
  merchant_shortname: string
  /** 客服电话。 */
  service_phone: string
  /** 经营场景。 */
  sales_info: SubApplicationSales
}
export type SubApplicationSales = {
  /** 经营场景类型。请同时提供每个所选场景的资料。 */
  sales_scenes_type: Array<
    | 'SALES_SCENES_STORE'
    | 'SALES_SCENES_MP'
    | 'SALES_SCENES_MINI_PROGRAM'
    | 'SALES_SCENES_WEB'
    | 'SALES_SCENES_APP'
    | 'SALES_SCENES_WEWORK'
  >
  /** 线下场所场景。 */
  biz_store_info?: SubApplicationStore
  /** 服务号或公众号场景。 */
  mp_info?: SubApplicationMp
  /** 小程序场景。 */
  mini_program_info?: SubApplicationMiniProgram
  /** App场景。 */
  app_info?: SubApplicationApp
  /** 互联网网站场景。 */
  web_info?: SubApplicationWeb
  /** 企业微信场景。 */
  wework_info?: SubApplicationWeWork
}
export type SubApplicationStore = {
  /** 线下场所名称。 */
  biz_store_name: string
  /** 线下场所省市编码。 */
  biz_address_code: string
  /** 线下场所地址。 */
  biz_store_address: string
  /** 线下场所门头照片。使用上传返回的 media_id。 */
  store_entrance_pic: Array<string>
  /** 线下场所内部照片。使用上传返回的 media_id。 */
  indoor_pic: Array<string>
  /** 线下场所对应的商家AppID。 */
  biz_sub_appid?: string
}
export type SubApplicationMp = {
  /** 服务号或公众号页面截图。使用上传返回的 media_id，最多 5 项。 */
  mp_pics: Array<string>
} & (
  | {
      /** 服务商服务号或公众号AppID。与 mp_sub_appid 二选一。 */
      mp_appid: string
      /** 商家服务号或公众号AppID。与 mp_appid 二选一。 */
      mp_sub_appid?: never
    }
  | {
      /** 服务商服务号或公众号AppID。与 mp_sub_appid 二选一。 */
      mp_appid?: never
      /** 商家服务号或公众号AppID。与 mp_appid 二选一。 */
      mp_sub_appid: string
    }
)
export type SubApplicationMiniProgram = {
  /** 小程序截图。使用上传返回的 media_id，最多 5 项。 */
  mini_program_pics?: Array<string>
} & (
  | {
      /** 服务商小程序AppID。与 mini_program_sub_appid 二选一。 */
      mini_program_appid: string
      /** 商家小程序AppID。与 mini_program_appid 二选一。 */
      mini_program_sub_appid?: never
    }
  | {
      /** 服务商小程序AppID。与 mini_program_sub_appid 二选一。 */
      mini_program_appid?: never
      /** 商家小程序AppID。与 mini_program_appid 二选一。 */
      mini_program_sub_appid: string
    }
)
export type SubApplicationApp = {
  /** App截图。使用上传返回的 media_id。依次提供首页、尾页、应用内及支付页各一张。 */
  app_pics: Array<string>
} & (
  | {
      /** 服务商应用AppID。与 app_sub_appid 二选一。 */
      app_appid: string
      /** 商家应用AppID。与 app_appid 二选一。 */
      app_sub_appid?: never
    }
  | {
      /** 服务商应用AppID。与 app_sub_appid 二选一。 */
      app_appid?: never
      /** 商家应用AppID。与 app_appid 二选一。 */
      app_sub_appid: string
    }
)
export type SubApplicationWeb = {
  /** 互联网网站域名。提供已备案的网站域名或官网链接。 */
  domain: string
  /** 网站授权函。使用上传返回的 media_id。网站备案主体与申请主体不一致时必填。 */
  web_authorisation?: string
  /** 互联网网站对应的商家AppID。 */
  web_appid?: string
}
export type SubApplicationWeWork = {
  /** 商家企业微信CorpID。 */
  sub_corp_id: string
  /** 企业微信页面截图。使用上传返回的 media_id，最多 5 项。 */
  wework_pics: Array<string>
}
export type SubApplicationSettlement = {
  /** 入驻结算规则ID。 */
  settlement_id: string
  /** 所属行业。 */
  qualification_type: string
  /** 特殊资质图片。使用上传返回的 media_id，最多 5 项。 */
  qualifications?: Array<string>
  /** 优惠费率活动ID。填写活动 ID 时需分别填写借记卡和信用卡费率。 */
  activities_id?: string
  /** 优惠费率活动补充材料。使用上传返回的 media_id，最多 5 项。 */
  activities_additions?: Array<string>
  /** 非信用卡活动费率值。最多两位小数。 */
  debit_activities_rate?: string
  /** 信用卡活动费率值。最多两位小数。 */
  credit_activities_rate?: string
}
export type SubApplicationBankAccount = {
  /** 账户类型。仅个体户可选经营者个人银行卡。 */
  bank_account_type: 'BANK_ACCOUNT_TYPE_CORPORATE' | 'BANK_ACCOUNT_TYPE_PERSONAL'
  /** 开户名称。传入明文，SDK 在签名前加密。对公需与商户名称一致，对私需与经营者证件姓名一致。 */
  account_name: string
  /** 开户银行。 */
  account_bank: string
  /** 开户银行省市编码。即将下线，无需传入。 */
  bank_address_code?: string
  /** 开户银行银行号。其他银行需在银行号与开户银行全称中二选一。 */
  bank_branch_id?: string
  /** 开户银行全称（含支行）。其他银行需在银行号与开户银行全称中二选一。 */
  bank_name?: string
  /** 银行账号。传入明文，SDK 在签名前加密。 */
  account_number: string
}
export type SubApplicationAddition = {
  /** 法定代表人开户承诺函。使用上传返回的 media_id。 */
  legal_person_commitment?: string
  /** 法定代表人开户意愿视频。使用 partner.merchant.media.videoUpload 返回的 media_id。 */
  legal_person_video?: string
  /** 补充材料。使用上传返回的 media_id，最多 5 项。 */
  business_addition_pics?: Array<string>
  /** 补充说明。 */
  business_addition_msg?: string
}
export type SubApplicationGetParams =
  | {
      /** 微信支付申请单号。超过安全整数范围时使用十进制字符串。与 business_code 二选一。 */
      applyment_id: string | number
      /** 服务商提交时使用的业务申请编号。与 applyment_id 二选一。 */
      business_code?: never
    }
  | {
      /** 微信支付申请单号。超过安全整数范围时使用十进制字符串。与 business_code 二选一。 */
      applyment_id?: never
      /** 服务商提交时使用的业务申请编号。与 applyment_id 二选一。 */
      business_code: string
    }
export type SubSettlementModifyParams = {
  /** 由本服务商或平台进件且已签约的特约商户号或二级商户号。 */
  sub_mchid: string
  /** 小微主体仅支持经营者个人卡，个体工商户可选个人卡或对公账户，企业、机关事业单位及其他组织仅支持对公账户。 */
  account_type: 'ACCOUNT_TYPE_BUSINESS' | 'ACCOUNT_TYPE_PRIVATE'
  /** 从对应账户类型的银行列表取得的开户银行名称。 */
  account_bank: string
  /** 按银行列表的支行要求填写全称（含支行）。其他银行须在此项与联行号中选填一项。 */
  bank_name?: string
  /** 按银行列表的支行要求填写联行号。其他银行须在此项与开户银行全称中选填一项。 */
  bank_branch_id?: string
  /** 银行账号明文，最多 32 位数字，保留前导零。SDK 加密后发送。 */
  account_number: string
  /** 不修改户名可省略。修改时填主体名称或经营者姓名明文，SDK 加密后发送。 */
  account_name?: string
}
export type SubSettlementGetParams = {
  /** 由本服务商或平台进件且已签约的特约商户号或二级商户号。 */
  sub_mchid: string
  /** V1 保留前 2 后 2 位（默认），V2 保留前 6 后 4 位。 */
  account_number_rule?: 'ACCOUNT_NUMBER_RULE_MASK_V1' | 'ACCOUNT_NUMBER_RULE_MASK_V2'
}
export type SubSettlementGetApplicationParams = {
  /** 与本次修改申请绑定的特约商户号或二级商户号。 */
  sub_mchid: string
  /** V1 保留前 2 后 2 位（默认），V2 保留前 6 后 4 位。 */
  account_number_rule?: 'ACCOUNT_NUMBER_RULE_MASK_V1' | 'ACCOUNT_NUMBER_RULE_MASK_V2'
  /** 提交结算账户修改申请后微信支付返回的申请单号。 */
  application_no: string
}
export type SubMerchantLimitationsParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type ComplaintListParams = {
  /** 每页 1 至 50 条。 */
  limit?: number
  /** 从 0 开始的查询位置。 */
  offset?: number
  /** 投诉发生的开始日期，格式 YYYY-MM-DD。 */
  begin_date: string
  /** 投诉发生的结束日期，日期跨度不超过 30 天。 */
  end_date: string
  /** 合作伙伴查询指定子商户时填写，省略时查询全部。直连仅可填自己的商户号。 */
  complainted_mchid?: string
}
export type ComplaintGetParams = {
  /** 投诉单号。按可信商户记录选择，不接受商户号作为查询参数。 */
  complaint_id: string
}
export type ComplaintHistoryParams = {
  /** 投诉单号。按可信商户记录选择，不接受商户号作为查询参数。 */
  complaint_id: string
  /** 每页 1 至 300 条。 */
  limit?: number
  /** 从 0 开始的查询位置。 */
  offset?: number
}
export type ComplaintNotificationAddressParams = {
  /** 由服务端配置的 HTTPS 地址，最长 255 个字符。合作伙伴会收到名下所有子商户的投诉通知。 */
  url: string
}
export type ComplaintNotificationEmptyParams = Record<string, never>
export type ComplaintCompleteParams = {
  /** 按本地记录核实归属的投诉单号。 */
  complaint_id: string
  /** 被诉商户号。直连传当前商户号，合作伙伴按投诉详情传子商户号。 */
  complainted_mchid: string
}
export type ComplaintMiniProgram = {
  appid: string
  path: string
  text: string
}
export type ComplaintRespondParams = {
  /** 按本地记录核实归属的投诉单号。 */
  complaint_id: string
  /** 被诉商户号。直连传当前商户号，合作伙伴按投诉详情传子商户号。 */
  complainted_mchid: string
  /** 具体处理方案，最多 500 个字符。首次回复后，待处理投诉进入处理中。 */
  response_content: string
  /** 最多 4 个投诉图片上传返回的 media_id。 */
  response_images?: Array<string>
  /** HTTPS 客诉处理链接。与 jump_url_text 一起传入，仅对已开通商户生效。 */
  jump_url?: string
  /** 与 jump_url 成对传入，最多 10 个字符。 */
  jump_url_text?: string
  /** 跳转到商户客诉处理小程序，需开通对应权限。 */
  mini_program_jump_info?: ComplaintMiniProgram
}
export type ComplaintUpdateRefundProgressParams = {
  /** 按本地记录核实归属的投诉单号。 */
  complaint_id: string
  /** 给微信支付客服的备注，最多 200 个字符。 */
  remark?: string
} & (
  | {
      /** 仅适用于申请退款的投诉。同意退款后还须单独发起原路退款。 */
      action: 'APPROVE'
      /** 同意退款时必填，预计多少个工作日内发起退款，0 表示当天。 */
      launch_refund_day: number
      /** 拒绝退款时必填，最多 200 个字符。 */
      reject_reason?: never
      /** 仅拒绝时可提供，最多 4 个投诉举证图片的 media_id。 */
      reject_media_list?: never
    }
  | {
      /** 仅适用于申请退款的投诉。同意退款后还须单独发起原路退款。 */
      action: 'REJECT'
      /** 同意退款时必填，预计多少个工作日内发起退款，0 表示当天。 */
      launch_refund_day?: never
      /** 拒绝退款时必填，最多 200 个字符。 */
      reject_reason: string
      /** 仅拒绝时可提供，最多 4 个投诉举证图片的 media_id。 */
      reject_media_list?: Array<string>
    }
)
export type ComplaintMessageText = {
  text: string
  color?: 'DEFAULT' | 'SECONDARY'
  is_bold?: boolean
}
export type ComplaintMessageImage = {
  /** 调用本客户端投诉图片上传接口返回的标识。 */
  media_id: string
  image_style_type?: 'IMAGE_STYLE_TYPE_NARROW' | 'IMAGE_STYLE_TYPE_WIDE'
}
export type ComplaintMessageMiniProgram = {
  appid: string
  path: string
}
export type ComplaintMessageInfo = {
  content: string
  custom_data?: string
}
export type ComplaintMessageAction = {
  action_id?: string
} & (
  | {
      /** 用户点击时发送消息、打开链接或跳转小程序，传入对应的动作内容。 */
      action_type: 'ACTION_TYPE_SEND_MESSAGE'
      message_info: ComplaintMessageInfo
      jump_url?: never
      mini_program_jump_info?: never
    }
  | {
      /** 用户点击时发送消息、打开链接或跳转小程序，传入对应的动作内容。 */
      action_type: 'ACTION_TYPE_JUMP_URL'
      message_info?: never
      jump_url: string
      mini_program_jump_info?: never
    }
  | {
      /** 用户点击时发送消息、打开链接或跳转小程序，传入对应的动作内容。 */
      action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM'
      message_info?: never
      jump_url?: never
      mini_program_jump_info: ComplaintMessageMiniProgram
    }
)
export type ComplaintMessageInvalidInfo = {
  /** 失效时间，采用 RFC 3339 格式。 */
  expired_time?: string
  multi_clickable?: boolean
}
export type ComplaintMessageButton = {
  text: string
  action: ComplaintMessageAction
}
export type ComplaintMessageControl = {
  text: string
  action: ComplaintMessageAction
  invalid_info?: ComplaintMessageInvalidInfo
}
export type ComplaintMessageFaq = {
  faq_id?: string
  faq_title: string
  action: ComplaintMessageAction
}
export type ComplaintMessageFaqList = {
  faqs: Array<ComplaintMessageFaq>
}
export type ComplaintMessageButtonGroup = {
  buttons: Array<ComplaintMessageButton>
  button_layout?: 'LAYOUT_HORIZONTAL' | 'LAYOUT_VERTICAL' | 'LAYOUT_UNKNOWN'
  invalid_info?: ComplaintMessageInvalidInfo
}
export type ComplaintMessageBlock =
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'TEXT'
      text: ComplaintMessageText
      image?: never
      link?: never
      faq_list?: never
      button?: never
      button_group?: never
    }
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'IMAGE'
      text?: never
      image: ComplaintMessageImage
      link?: never
      faq_list?: never
      button?: never
      button_group?: never
    }
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'LINK'
      text?: never
      image?: never
      link: ComplaintMessageControl
      faq_list?: never
      button?: never
      button_group?: never
    }
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'FAQ_LIST'
      text?: never
      image?: never
      link?: never
      faq_list: ComplaintMessageFaqList
      button?: never
      button_group?: never
    }
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'BUTTON'
      text?: never
      image?: never
      link?: never
      faq_list?: never
      button: ComplaintMessageControl
      button_group?: never
    }
  | {
      /** 消息块类型，须与提供的消息内容对应。 */
      type: 'BUTTON_GROUP'
      text?: never
      image?: never
      link?: never
      faq_list?: never
      button?: never
      button_group: ComplaintMessageButtonGroup
    }
export type ComplaintMessage = {
  /** 按展示顺序组合文本、图片、链接、常见问题、按钮及按钮组。 */
  blocks: Array<ComplaintMessageBlock>
  /** MANUAL 人工，MACHINE 机器，UNKNOWN 未知。 */
  sender_identity?: 'UNKNOWN' | 'MANUAL' | 'MACHINE'
  /** 商户自定义的透传信息，最多 4096 个字符。 */
  custom_data?: string
}
export type ComplaintRespondImmediateParams = {
  /** 按本地记录核实归属的投诉单号。 */
  complaint_id: string
  /** 被诉商户号。直连传当前商户号，合作伙伴按投诉详情传子商户号。 */
  complainted_mchid: string
  /** 仅在投诉详情 need_immediate_service 为 true 时使用。 */
  message: ComplaintMessage
  /** 调用前持久化本次回复的唯一标识，最多 128 个字符。同一请求始终使用原标识。 */
  idempotent_id: string
}
export type ComplaintImageUploadParams = {
  /** 图片文件名，含 JPG、BMP 或 PNG 后缀，不含路径。 */
  filename: string
  /** 投诉图片原始字节，最大 2 MiB。SDK 计算 SHA-256，按 meta 签名。 */
  file: Uint8Array
}
export type ComplaintImageDownloadParams = {
  /** 从已核对归属的投诉凭证链接提取的原始标识，最多 256 字符。可使用 complaintImageId 解析。 */
  media_id: string
}
export type PapayDeductDuration = {
  /** 显式指定时限 1 至 3 个自然日。 */
  count: 1 | 2 | 3
  /** 目前只支持 DAY，默认按自然日计算。 */
  unit?: 'DAY'
}
export type PapayEstimatedAmount = {
  /** 预计扣款总额，单位为分，须为正整数。 */
  amount: number
  /** 目前只支持人民币，默认 CNY。 */
  currency?: 'CNY'
}
export type PapayNotifyParams = {
  /** 签约成功后微信支付返回的委托代扣协议 ID，最多 32 个字符。 */
  contract_id: string
  /** 通知成功当日及次日为等待期。省略整个对象时，随后可扣费 7 个自然日。 */
  deduct_duration?: PapayDeductDuration
  /** 预计扣费金额，实际扣款不能超过此金额。 */
  estimated_amount: PapayEstimatedAmount
}
export type EcommerceApplicationCreateParams = {
  /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。 */
  out_request_no: string
  /** 主体类型。2401 小微，2500 个人卖家，4 个体户，2 企业，3 事业单位，2502 政府机关，1708 社会组织。 */
  organization_type: '2401' | '2500' | '4' | '2' | '3' | '2502' | '1708'
  /** 是否为金融机构，默认否。 */
  finance_institution?: boolean
  /** 营业执照或登记证书。小微和个人卖家不传。 */
  business_license_info?: EcommerceApplicationLicense
  /** 金融机构须提供许可证资料。 */
  finance_institution_info?: EcommerceApplicationFinance
  /** 默认为经营者或法定代表人。政府机关和事业单位可选择经办人。 */
  id_holder_type?: 'LEGAL' | 'SUPER'
  /** 经营者或法定代表人的证件类型，默认大陆身份证。 */
  id_doc_type?:
    | 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG'
    | 'IDENTIFICATION_TYPE_MACAO'
    | 'IDENTIFICATION_TYPE_TAIWAN'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件持有人为经办人时提供法定代表人说明函的 media_id。 */
  authorize_letter_copy?: string
  /** 大陆身份证信息。 */
  id_card_info?: EcommerceApplicationIdCard
  /** 其他类型证件信息。 */
  id_doc_info?: EcommerceApplicationIdDocument
  /** 法定代表人是否为受益人，即将下线，无需填写。 */
  owner?: boolean
  /** 企业或社会组织的最终受益人，最多 4 人。仅法定代表人为受益人时可省略。 */
  ubo_info_list?: Array<EcommerceApplicationBeneficialOwner>
  /** 结算账户。对公按营业执照名称核对，对私按经营者姓名核对。 */
  account_info: EcommerceApplicationAccount
  /** 超级管理员。 */
  contact_info: EcommerceApplicationContact
  /** 店铺经营场景。 */
  sales_scene_info: EcommerceApplicationSales
  /** 结算费率规则和行业。 */
  settlement_info?: EcommerceApplicationSettlement
  /** 买家可见的商户简称，最多 64 个 UTF-8 字节。 */
  merchant_shortname: string
  /** 特殊资质 media_id 的 JSON 数组字符串，最多 5 项。 */
  qualifications?: string
  /** 补充材料 media_id 的 JSON 数组字符串，最多 15 项。 */
  business_addition_pics?: string
  /** 补充说明。个人卖家须按官方要求填写经营期限及收入声明。 */
  business_addition_desc?: string
} & (
  | { organization_type: '4'; business_license_info: EcommerceApplicationLicense }
  | { organization_type: '2401' | '2500' | '2' | '3' | '2502' | '1708' }
) &
  (
    | { organization_type: '2'; business_license_info: EcommerceApplicationLicense }
    | { organization_type: '2401' | '2500' | '4' | '3' | '2502' | '1708' }
  ) &
  (
    | { organization_type: '3'; business_license_info: EcommerceApplicationLicense }
    | { organization_type: '2401' | '2500' | '4' | '2' | '2502' | '1708' }
  ) &
  (
    | { organization_type: '2502'; business_license_info: EcommerceApplicationLicense }
    | { organization_type: '2401' | '2500' | '4' | '2' | '3' | '1708' }
  ) &
  (
    | { organization_type: '1708'; business_license_info: EcommerceApplicationLicense }
    | { organization_type: '2401' | '2500' | '4' | '2' | '3' | '2502' }
  ) &
  (
    | { organization_type: '2500'; business_addition_desc: string }
    | { organization_type: '2401' | '4' | '2' | '3' | '2502' | '1708' }
  ) &
  (
    | { organization_type: '2401'; id_card_info: EcommerceApplicationIdCard }
    | { organization_type: '2500' | '4' | '2' | '3' | '2502' | '1708' }
  ) &
  (
    | { organization_type: '2500'; id_card_info: EcommerceApplicationIdCard }
    | { organization_type: '2401' | '4' | '2' | '3' | '2502' | '1708' }
  )
export type EcommerceApplicationLicense = {
  /** 证书类型。 */
  cert_type?:
    | 'CERTIFICATE_TYPE_2388'
    | 'CERTIFICATE_TYPE_2389'
    | 'CERTIFICATE_TYPE_2394'
    | 'CERTIFICATE_TYPE_2395'
    | 'CERTIFICATE_TYPE_2396'
    | 'CERTIFICATE_TYPE_2399'
    | 'CERTIFICATE_TYPE_2400'
    | 'CERTIFICATE_TYPE_2520'
    | 'CERTIFICATE_TYPE_2521'
    | 'CERTIFICATE_TYPE_2522'
  /** 营业执照扫描件。 */
  business_license_copy: string
  /** 营业执照注册号。 */
  business_license_number: string
  /** 商户名称。 */
  merchant_name: string
  /** 经营者/法定代表人姓名。 */
  legal_person: string
  /** 注册地址。 */
  company_address?: string
  /** 有效期的 JSON 数组字符串，包含开始日期和结束日期，长期有效时第二项填“长期”。 */
  business_time?: string
}
export type EcommerceApplicationFinance = {
  /** 金融机构类型。 */
  finance_type:
    'BANK_AGENT' | 'PAYMENT_AGENT' | 'INSURANCE' | 'TRADE_AND_SETTLE' | 'SMALL_LOAN' | 'OTHER'
  /** 金融机构许可证图片。 */
  finance_license_pics: Array<string>
}
export type EcommerceApplicationIdCard = {
  /** 身份证人像面照片。 */
  id_card_copy: string
  /** 身份证国徽面照片。 */
  id_card_national: string
  /** 身份证姓名。传入明文，SDK 在签名前加密。 */
  id_card_name: string
  /** 身份证号码。传入明文，SDK 在签名前加密。 */
  id_card_number: string
  /** 身份证开始时间。 */
  id_card_valid_time_begin: string
  /** 身份证结束时间。 */
  id_card_valid_time: string
}
export type EcommerceApplicationIdDocument = {
  /** 证件姓名。传入明文，SDK 在签名前加密。 */
  id_doc_name: string
  /** 证件号码。传入明文，SDK 在签名前加密。 */
  id_doc_number: string
  /** 证件正面照片。 */
  id_doc_copy: string
  /** 证件反面照片。 */
  id_doc_copy_back?: string
  /** 证件开始日期。 */
  doc_period_begin: string
  /** 证件结束日期。 */
  doc_period_end: string
}
export type EcommerceApplicationBeneficialOwner = {
  /** 证件类型。 */
  ubo_id_doc_type:
    | 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG'
    | 'IDENTIFICATION_TYPE_MACAO'
    | 'IDENTIFICATION_TYPE_TAIWAN'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件正面照片。 */
  ubo_id_doc_copy: string
  /** 证件反面照片。 */
  ubo_id_doc_copy_back?: string
  /** 证件姓名。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_name: string
  /** 证件号码。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_number: string
  /** 证件居住地址。传入明文，SDK 在签名前加密。 */
  ubo_id_doc_address: string
  /** 证件有效期开始时间。 */
  ubo_id_doc_period_begin: string
  /** 证件有效期结束时间。 */
  ubo_id_doc_period_end: string
}
export type EcommerceApplicationAccount = {
  /** 74 对公，75 对私。 */
  bank_account_type: '74' | '75'
  /** 开户银行。其他银行在联行号和开户银行全称中二选一。 */
  account_bank: string
  /** 开户名称。传入明文，SDK 在签名前加密。 */
  account_name: string
  /** 开户银行省市编码。 */
  bank_address_code?: string
  /** 开户银行联行号。 */
  bank_branch_id?: string
  /** 开户银行全称 （含支行）。 */
  bank_name?: string
  /** 银行账号。传入明文，SDK 在签名前加密。 */
  account_number: string
}
export type EcommerceApplicationContact = {
  /** 65 法定代表人，66 经办人。 */
  contact_type: '65' | '66'
  /** 超级管理员姓名。传入明文，SDK 在签名前加密。 */
  contact_name: string
  /** 超级管理员证件类型。 */
  contact_id_doc_type?:
    | 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG'
    | 'IDENTIFICATION_TYPE_MACAO'
    | 'IDENTIFICATION_TYPE_TAIWAN'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 超级管理员证件号码。传入明文，SDK 在签名前加密。 */
  contact_id_card_number?: string
  /** 超级管理员证件正面照片。 */
  contact_id_doc_copy?: string
  /** 超级管理员证件反面照片。 */
  contact_id_doc_copy_back?: string
  /** 超级管理员证件有效期开始时间。 */
  contact_id_doc_period_begin?: string
  /** 超级管理员证件有效期结束时间。 */
  contact_id_doc_period_end?: string
  /** 业务办理授权函。 */
  business_authorization_letter?: string
  /** 超级管理员手机。传入明文，SDK 在签名前加密。 */
  mobile_phone: string
} & (
  | {
      contact_type: '66'
      contact_id_doc_type:
        | 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
        | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
        | 'IDENTIFICATION_TYPE_HONGKONG'
        | 'IDENTIFICATION_TYPE_MACAO'
        | 'IDENTIFICATION_TYPE_TAIWAN'
        | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
        | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
        | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
    }
  | { contact_type: '65' }
) &
  ({ contact_type: '66'; contact_id_card_number: string } | { contact_type: '65' }) &
  ({ contact_type: '66'; contact_id_doc_copy: string } | { contact_type: '65' }) &
  ({ contact_type: '66'; contact_id_doc_period_begin: string } | { contact_type: '65' }) &
  ({ contact_type: '66'; contact_id_doc_period_end: string } | { contact_type: '65' })
export type EcommerceApplicationSales = {
  /** 店铺名称。 */
  store_name: string
  /** 商家小程序APPID。 */
  mini_program_sub_appid?: string
} & (
  | {
      /** 可直接访问的 HTTP 或 HTTPS 店铺链接。与 store_qr_code 二选一。 */
      store_url: string
      /** 店铺二维码 media_id。与 store_url 二选一。 */
      store_qr_code?: never
    }
  | {
      /** 可直接访问的 HTTP 或 HTTPS 店铺链接。与 store_qr_code 二选一。 */
      store_url?: never
      /** 店铺二维码 media_id。与 store_url 二选一。 */
      store_qr_code: string
    }
)
export type EcommerceApplicationSettlement = {
  /** 结算规则ID。 */
  settlement_id?: number
  /** 所属行业。 */
  qualification_type?: string
}
export type EcommerceApplicationGetParams =
  | {
      /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。与 applyment_id 二选一。 */
      out_request_no: string
      /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。与 out_request_no 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。与 applyment_id 二选一。 */
      out_request_no?: never
      /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。与 out_request_no 二选一。 */
      applyment_id: string | number
    }
export type EcommerceApplicationRevokeParams =
  | {
      /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。与 applyment_id 二选一。 */
      out_request_no: string
      /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。与 out_request_no 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。与 applyment_id 二选一。 */
      out_request_no?: never
      /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。与 out_request_no 二选一。 */
      applyment_id: string | number
    }
export type EcommerceCancellationValidateParams = {
  /** 需核验注销资格的二级商户号，提交前重新确认。 */
  sub_mchid: string
}
export type EcommerceCancellationCreateParams = {
  /** 申请注销的二级商户号。请先核实资质、冻结资金及商户意愿。 */
  sub_mchid: string
  /** 商户注销申请单号。服务商下唯一的 1 至 32 位字母或数字。 */
  out_request_no: string
  /** 提现申请书材料。请根据主体、证照状态和是否再次提现判断是否必填。 */
  proof_medias?: Array<EcommerceCancellationProof>
  /** 其他补充材料，最多 10 个图片 MediaID。 */
  additional_materials?: Array<string>
  /** 付款备注，限 32 个数字、字母或汉字。 */
  remark?: string
} & (
  | {
      /** 申请提现时传 APPLY_WITHDRAW 并提供收款账户。 */
      withdraw: 'APPLY_WITHDRAW'
      /** 提现收款账户。账户类型须符合主体及经营证照状态要求。 */
      payee_info: EcommerceCancellationPayee
    }
  | {
      /** 申请提现时传 APPLY_WITHDRAW 并提供收款账户。 */
      withdraw?: 'NOT_APPLY_WITHDRAW'
      /** 提现收款账户。账户类型须符合主体及经营证照状态要求。 */
      payee_info?: never
    }
)
export type EcommerceCancellationPayee = {
  bank_account_info: EcommerceCancellationBankAccount
} & (
  | {
      /** 对公账户或对私银行卡。 */
      account_type: 'ACCOUNT_TYPE_PERSONAL'
      /** 对私银行卡开户人的身份证件信息。 */
      identity_info: EcommerceCancellationIdentity
    }
  | {
      /** 对公账户或对私银行卡。 */
      account_type: 'ACCOUNT_TYPE_CORPORATE'
      /** 对私银行卡开户人的身份证件信息。 */
      identity_info?: never
    }
)
export type EcommerceCancellationBankAccount = {
  /** 开户名称明文，SDK 加密后提交。 */
  account_name: string
  /** 开户银行名称，请根据开户行资料决定是否需要支行。 */
  account_bank: string
  /** 支行联行号，与开户银行全称二选一。 */
  bank_branch_id?: string
  /** 开户银行全称，含支行。 */
  bank_branch_name?: string
  /** 银行账号明文，只能包含数字，SDK 加密后提交。 */
  account_number: string
}
export type EcommerceCancellationIdentity = {
  /** 开户人的证件类型。 */
  id_doc_type:
    | 'IDENTIFICATION_TYPE_ID_CARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件姓名明文，SDK 加密后提交。 */
  identification_name: string
  /** 证件号码明文，SDK 加密后提交。 */
  identification_no: string
}
export type EcommerceCancellationProof = {
  proof_media_type: 'WITHDRAWAL_APPLICATION'
  /** 预先上传的付款申请材料图片 MediaID。 */
  proof_media: string
}
export type EcommerceCancellationGetParams =
  | {
      /** 提交时使用的商户注销申请单号。与 applyment_id 二选一。 */
      out_request_no: string
      /** 微信支付返回的注销提现申请单号，按原始字符串传入。与 out_request_no 二选一。 */
      applyment_id?: never
    }
  | {
      /** 提交时使用的商户注销申请单号。与 applyment_id 二选一。 */
      out_request_no?: never
      /** 微信支付返回的注销提现申请单号，按原始字符串传入。与 out_request_no 二选一。 */
      applyment_id: string
    }
export type EcommerceSubjectListParams = {
  /** 主体证件号码明文，SDK 加密并编码后放入查询串。 */
  cert_number: string
  /** 分页大小，默认 20，最大 200。 */
  limit?: number
  /** 从 0 开始的分页偏移量。 */
  offset?: number
  /** 证件对应的主体类型。 */
  organization_type:
    | 'SUBJECT_TYPE_ENTERPRISE'
    | 'SUBJECT_TYPE_INSTITUTIONS_CLONED'
    | 'SUBJECT_TYPE_INDIVIDUAL'
    | 'SUBJECT_TYPE_OTHERS'
    | 'SUBJECT_TYPE_GOVERNMENT'
    | 'SUBJECT_TYPE_MICRO'
}
export type EcommerceSubjectChangeCreateParams = {
  /** 本服务商已签约的特约商户号或二级商户号。 */
  merchant_code: string
  /** 商户业务申请编号。只用字母、数字或下划线，驳回后沿用原编号修改。 */
  out_request_no: string
  /** 默认修改全部主体资料，也可只修改经营证件或只修改受益所有人。 */
  alter_scope?: 'ALTER_SCOPE_FULL' | 'ALTER_SCOPE_BUSINESS_CERT' | 'ALTER_SCOPE_UBO'
  /** 除仅修改受益所有人外必填。事业单位使用 SUBJECT_TYPE_INSTITUTIONS_CLONED。 */
  organization_type?:
    | 'SUBJECT_TYPE_ENTERPRISE'
    | 'SUBJECT_TYPE_INSTITUTIONS_CLONED'
    | 'SUBJECT_TYPE_INDIVIDUAL'
    | 'SUBJECT_TYPE_OTHERS'
    | 'SUBJECT_TYPE_GOVERNMENT'
    | 'SUBJECT_TYPE_MICRO'
  /** 除仅修改受益所有人外必填，金融机构需附许可证。 */
  finance_institution?: boolean
  business_license_info?: EcommerceSubjectChangeLicense
  certificate_info?: EcommerceSubjectChangeCertificate
  finance_institution_info?: EcommerceSubjectChangeFinance
  /** 除仅修改受益所有人外必填。仅政府机关和事业单位可授权经办人。 */
  legal_person_info?: EcommerceSubjectChangeLegalPerson
  /** 最多 4 人，法人也是受益人时最多补充 3 人。 */
  ubo_info_list?: Array<EcommerceSubjectChangeOwner>
  /** 使用预先上传的媒体标识，每类最多 5 项。 */
  addition?: EcommerceSubjectChangeAddition
}
export type EcommerceSubjectChangeLicense = {
  license_number: string
  license_copy: string
  merchant_name: string
  legal_person: string
  company_address?: string
  license_period_begin?: string
  license_period_end?: string
}
export type EcommerceSubjectChangeCertificate = {
  cert_type:
    | 'CERTIFICATE_TYPE_2388'
    | 'CERTIFICATE_TYPE_2389'
    | 'CERTIFICATE_TYPE_2394'
    | 'CERTIFICATE_TYPE_2395'
    | 'CERTIFICATE_TYPE_2396'
    | 'CERTIFICATE_TYPE_2520'
    | 'CERTIFICATE_TYPE_2521'
    | 'CERTIFICATE_TYPE_2522'
    | 'CERTIFICATE_TYPE_2399'
    | 'CERTIFICATE_TYPE_2400'
  cert_number: string
  cert_copy: string
  merchant_name: string
  legal_person: string
  company_address: string
  cert_period_begin: string
  cert_period_end: string
}
export type EcommerceSubjectChangeFinance = {
  finance_type:
    | 'FINANCE_TYPE_BANK_AGENT'
    | 'FINANCE_TYPE_PAYMENT_AGENT'
    | 'FINANCE_TYPE_INSURANCE'
    | 'FINANCE_TYPE_TRADE_AND_SETTLE'
    | 'FINANCE_TYPE_SMALL_LOAN'
    | 'FINANCE_TYPE_OTHER'
  finance_license_pics: Array<string>
}
export type EcommerceSubjectChangeLegalPerson = {
  authorize_letter_copy?: string
  card_back?: string
  /** 居住地址。传入明文，由 SDK 在签名前加密。 */
  card_address?: string
  /** 企业须声明经营者或法人是否为受益所有人。 */
  as_ubo?: boolean
} & (
  | {
      id_holder_type: 'LEGAL'
      id_doc_type:
        | 'IDENTIFICATION_TYPE_IDCARD'
        | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
        | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
        | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
        | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
        | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
        | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
        | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
      card_front: string
      /** 证件姓名。传入明文，由 SDK 在签名前加密。 */
      card_name: string
      /** 证件号码。传入明文，由 SDK 在签名前加密。 */
      card_number: string
      card_period_begin: string
      card_period_end: string
    }
  | {
      id_holder_type: 'SUPER'
      id_doc_type?: never
      card_front?: never
      /** 证件姓名。传入明文，由 SDK 在签名前加密。 */
      card_name?: never
      /** 证件号码。传入明文，由 SDK 在签名前加密。 */
      card_number?: never
      card_period_begin?: never
      card_period_end?: never
    }
) &
  ({ id_holder_type: 'SUPER'; authorize_letter_copy: string } | { id_holder_type: 'LEGAL' })
export type EcommerceSubjectChangeOwner = {
  id_doc_type:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  card_front: string
  card_back?: string
  /** 证件姓名。传入明文，由 SDK 在签名前加密。 */
  card_name: string
  /** 证件号码。传入明文，由 SDK 在签名前加密。 */
  card_number: string
  /** 居住地址。传入明文，由 SDK 在签名前加密。 */
  card_address: string
  card_period_begin: string
  card_period_end: string
}
export type EcommerceSubjectChangeAddition = {
  bank_openaccount_license?: Array<string>
  openaccount_approval?: Array<string>
  legal_other_prove?: Array<string>
  agency_prove?: Array<string>
  ubo_prove?: Array<string>
}
export type EcommerceSubjectChangeGetParams =
  | {
      /** 按业务编号查询时还须传 out_request_no。与 apply_id 二选一。 */
      merchant_code: string
      /** 微信支付申请单号，按单号查询时最多 32 个字符。与 merchant_code 二选一。 */
      apply_id?: never
      /** 商户业务申请编号，与 merchant_code 一起传入。 */
      out_request_no: string
    }
  | {
      /** 按业务编号查询时还须传 out_request_no。与 apply_id 二选一。 */
      merchant_code?: never
      /** 微信支付申请单号，按单号查询时最多 32 个字符。与 merchant_code 二选一。 */
      apply_id: string
      /** 商户业务申请编号，与 merchant_code 一起传入。 */
      out_request_no?: never
    }
export type EcommerceSubjectChangeRevokeParams = {
  apply_id: string
}
export type EcommerceSettleInfo = {
  /** 指定分账后才可传补差金额。 */
  profit_sharing?: boolean
  /** 本单最大补差金额，单位分，范围 1 至 500000。合单在每个商品单指定。 */
  subsidy_amount?: number
} & ({ profit_sharing: true } | { subsidy_amount?: never })
export type EcommerceCombineSubOrder = {
  description: string
  attach: string
  /** 金额对象，人民币以分为单位。 */
  amount: CombineAmount
  goods_tag?: string
  /** 平台二级商户号。商品单的 mchid 由平台配置注入。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 商户订单号。 */
  out_trade_no: string
  settle_info?: EcommerceSettleInfo
}
export type EcommerceNativePrepayParams = {
  description: string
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
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 商户订单号。 */
  out_trade_no: string
  settle_info?: EcommerceSettleInfo
}
export type EcommerceCombineNativePrepayParams = {
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<EcommerceCombineSubOrder>
}
export type EcommerceJsapiPrepayParams = {
  description: string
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
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  payer: PartnerPayer
  /** 商户订单号。 */
  out_trade_no: string
  settle_info?: EcommerceSettleInfo
} & ({ sub_appid: string } | { payer: { sub_openid?: never } })
export type EcommerceCombineJsapiPrepayParams = {
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  combine_payer_info: PartnerCombinePayer
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<EcommerceCombineSubOrder>
  /** 支付生效时间（RFC 3339），须早于 time_expire。 */
  time_start?: string
}
export type EcommerceH5PrepayParams = {
  description: string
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
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  scene_info: H5SceneInfo
  /** 商户订单号。 */
  out_trade_no: string
  settle_info?: EcommerceSettleInfo
}
export type EcommerceCombineH5PrepayParams = {
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineH5Scene
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<EcommerceCombineSubOrder>
  /** 支付生效时间（RFC 3339），须早于 time_expire。 */
  time_start?: string
}
export type EcommerceAppPrepayParams = {
  description: string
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
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 商户订单号。 */
  out_trade_no: string
  settle_info?: EcommerceSettleInfo
}
export type EcommerceCombineAppPrepayParams = {
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  /** 支付截止时间，包含秒与时区，如 2030-10-10T12:45:00+08:00。 */
  time_expire?: string
  scene_info?: CombineScene
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<EcommerceCombineSubOrder>
  /** 支付生效时间（RFC 3339），须早于 time_expire。 */
  time_start?: string
}
export type EcommerceSharingGetParams = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 平台唯一的商户分账单号。分账与解冻分别使用不同编号。 */
  out_order_no: string
}
export type EcommerceSharingAllocation = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 接收方商户号或平台客户端 AppID 下的 OpenID。 */
  receiver_account: string
  /** 分给接收方的正整数分。合计不得超过可分金额及分账比例上限。 */
  amount: number
  description: string
  /** 商户填全称或开户人姓名，个人姓名可选。SDK 加密明文后发送。 */
  receiver_name?: string
} & ({ type: 'MERCHANT_ID'; receiver_name: string } | { type: 'PERSONAL_OPENID' })
export type EcommerceSharingCreateParams = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 每次 1 至 50 名接收方，不能重复。使用个人 OpenID 时须配置平台 appId。 */
  receivers: Array<EcommerceSharingAllocation>
  /** 为 true 时仅能分给平台商户，剩余款项退回二级商户，此后无法再分账。 */
  finish: boolean
}
export type EcommerceSharingReturnGetParams = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 商户回退单号。原分账单号用 order_id 和 out_order_no 之一指定。 */
  out_return_no: string
} & (
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type EcommerceSharingReturnCreateParams = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 原分账接收方商户号，不支持个人回退。 */
  return_mchid: string
  /** 回退金额，单位为分。累计回退不得超过该商户接收成功的金额。 */
  amount: number
  description: string
  /** 微信支付订单号。超过六个月的订单必须提供。 */
  transaction_id?: string
} & (
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信支付分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type EcommerceSharingUnfreezeParams = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 解冻原因。换用新的分账单号请求解冻，再以该编号查询。 */
  description: string
}
export type EcommerceSharingRemainingParams = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
}
export type EcommerceSharingReceiverDeleteParams = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 平台共享的接收方商户号或平台客户端 AppID 下的 OpenID。 */
  account: string
}
export type EcommerceSharingReceiverAddParams = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 接收方商户号或平台客户端 AppID 下的 OpenID。 */
  account: string
  /** 传入商户全称或开户人姓名。个人姓名可选。SDK 按分账常见问题的要求加密。 */
  name?: string
  /** 整个平台共享接收方关系。添加前须取得授权。 */
  relation_type: 'SUPPLIER' | 'DISTRIBUTOR' | 'SERVICE_PROVIDER' | 'PLATFORM' | 'OTHERS'
} & ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' })
export type EcommerceSubsidyCancelParams = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
}
export type EcommerceSubsidyCreateParams = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
  /** 单位分，与下单值一致。已发生退款时可减少，不得超过原值。 */
  amount: number
  /** 商户系统唯一，重入时沿用原单号和原始参数。 */
  out_subsidy_no?: string
}
export type EcommerceSubsidyReturnParams = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
  /** 唯一的商户补差回退单号，同一退款单仅能回退一次。 */
  out_order_no: string
  /** 微信退款单号，仅用户账户异常无法退款时可省略。 */
  refund_id?: string
  /** 补差回退金额，单位为分。 */
  amount: number
  subsidy_id?: string
  /** 指定出资时限一个账户，金额等于本次回退金额。 */
  from?: Array<RefundSource>
}
export type EcommerceRefundRequestAmount = {
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  /** 指定出资账户，账户不可重复，合计等于本次退款。平台垫付时不可同时指定多个账户。 */
  from?: Array<RefundSource>
  /** 原订单总金额，单位为分。 */
  total: number
  /** 币种为人民币，可省略。 */
  currency?: 'CNY'
}
export type EcommerceRefundCreateParams = {
  /** 二级商户收款时必填。平台 sp_appid 由客户端配置注入。 */
  sub_mchid?: string
  /** 二级商户的应用标识，须与平台建立绑定关系。 */
  sub_appid?: string
  /** 平台商户号下全局唯一。重试保持原单号及全部参数。 */
  out_refund_no: string
  /** 退款原因，最多 80 个字符。微信支付会向用户展示。 */
  reason?: string
  /** 金额对象，人民币以分为单位。 */
  amount: EcommerceRefundRequestAmount
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  /** 申请允许平台垫付时传 REFUND_SOURCE_PARTNER_ADVANCE，实际出资方以应答或查单为准。 */
  refund_account?: 'REFUND_SOURCE_PARTNER_ADVANCE' | 'REFUND_SOURCE_SUB_MERCHANT'
  /** 按订单状态选择可用余额、个人收款未结算资金或预付资金。与 amount.from 互斥。 */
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
export type EcommerceRefundGetParams = {
  /** 原交易的二级商户号，两种查询方式均须提供。 */
  sub_mchid: string
} & (
  | {
      /** 微信支付退款单号。与 out_refund_no 二选一。 */
      refund_id: string
      /** 商户退款单号，同一笔退款保持不变。与 refund_id 二选一。 */
      out_refund_no?: never
    }
  | {
      /** 微信支付退款单号。与 out_refund_no 二选一。 */
      refund_id?: never
      /** 商户退款单号，同一笔退款保持不变。与 refund_id 二选一。 */
      out_refund_no: string
    }
)
export type EcommerceRefundAdvanceParams = {
  /** 平台垫付对应的微信支付退款单号。 */
  refund_id: string
  /** 原退款单的二级商户号，即回补出款方。 */
  sub_mchid: string
}
export type EcommerceRefundAbnormalParams = {
  /** 状态为 ABNORMAL 的微信支付退款单号。 */
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 原退款单的二级商户号。 */
  sub_mchid: string
} & (
  | {
      /** 个人收款仅支持用户银行卡。退款至用户须填写指定借记卡类型、卡号与姓名，后两项由 SDK 加密。 */
      type: 'USER_BANK_CARD'
      bank_type:
        | 'CMB_DEBIT'
        | 'COMM_DEBIT'
        | 'ABC_DEBIT'
        | 'CCB_DEBIT'
        | 'ICBC_DEBIT'
        | 'BOC_DEBIT'
        | 'PAB_DEBIT'
        | 'SPDB_DEBIT'
        | 'CITIC_DEBIT'
        | 'CEB_DEBIT'
        | 'CMBC_DEBIT'
        | 'CIB_DEBIT'
        | 'GDB_DEBIT'
        | 'PSBC_DEBIT'
        | 'NBCB_DEBIT'
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account: string
      /** 用户姓名明文，由 SDK 加密。 */
      real_name: string
    }
  | {
      /** 个人收款仅支持用户银行卡。退款至用户须填写指定借记卡类型、卡号与姓名，后两项由 SDK 加密。 */
      type: 'MERCHANT_BANK_CARD'
      bank_type?: never
      /** 用户银行卡号明文，由 SDK 加密。 */
      bank_account?: never
      /** 用户姓名明文，由 SDK 加密。 */
      real_name?: never
    }
)
export type EcommerceBalanceGetParams = {
  /** 平台账户类型。BASIC 为基本账户，OPERATION 为运营账户，FEES 为手续费账户。 */
  account_type: 'BASIC' | 'OPERATION' | 'FEES'
}
export type EcommerceBalanceDayEndParams = {
  /** 平台账户类型。BASIC 为基本账户，OPERATION 为运营账户，FEES 为手续费账户。 */
  account_type: 'BASIC' | 'OPERATION' | 'FEES'
  /** 平台日终余额日期，YYYY-MM-DD。可查近 90 天，建议次日上午 10 点后查询。 */
  date?: string
}
export type EcommerceBalanceSubMerchantGetParams = {
  /** 平台收付通二级商户号，由微信支付分配。 */
  sub_mchid: string
  /** 二级商户实时余额另支持 DEPOSIT 保证金账户。按账户对账时请显式指定。 */
  account_type?: 'BASIC' | 'OPERATION' | 'FEES' | 'DEPOSIT'
}
export type EcommerceBalanceSubMerchantDayEndParams = {
  /** 平台收付通二级商户号，由微信支付分配。 */
  sub_mchid: string
  /** 二级商户日终余额必填日期，YYYY-MM-DD。可查近 90 天，建议次日上午 10 点后查询。 */
  date: string
  /** 二级商户日终余额只支持基本账户或保证金账户，省略时默认 BASIC。 */
  account_type?: 'BASIC' | 'DEPOSIT'
}
export type EcommerceWithdrawalSubMerchantCreateParams = {
  /** 发起预约提现的二级商户号。 */
  sub_mchid: string
  /** 商户预约提现单号，1 至 32 位字母或数字。提交前保存原单号和全部参数，结果不明时按原单号查询。 */
  out_request_no: string
  /** 预约提现金额，单位分，最大 8 亿元。 */
  amount: number
  /** 商户提现备注，最多 56 个字符。 */
  remark?: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo?: string
  /** 出款账户类型。BASIC 为基本账户，FEES 为手续费账户，OPERATION 为运营账户。 */
  account_type?: 'BASIC' | 'FEES' | 'OPERATION'
  /** 提现结果通知地址，须为公网可访问的 HTTPS 地址，不能带查询参数。 */
  notify_url?: string
}
export type EcommerceWithdrawalSubMerchantGetParams = {
  /** 原预约提现的二级商户号。 */
  sub_mchid: string
} & (
  | {
      /** 发起预约时使用的商户单号，可查询 90 日内的单据。与 withdraw_id 二选一。 */
      out_request_no: string
      /** 微信支付预约提现单号，按原始字符串保存。与 out_request_no 二选一。 */
      withdraw_id?: never
    }
  | {
      /** 发起预约时使用的商户单号，可查询 90 日内的单据。与 withdraw_id 二选一。 */
      out_request_no?: never
      /** 微信支付预约提现单号，按原始字符串保存。与 out_request_no 二选一。 */
      withdraw_id: string
    }
)
export type EcommerceWithdrawalCreateParams = {
  /** 商户预约提现单号，1 至 32 位字母或数字。提交前保存原单号和全部参数，结果不明时按原单号查询。 */
  out_request_no: string
  /** 预约提现金额，单位分，最大 8 亿元。 */
  amount: number
  /** 商户提现备注，最多 56 个字符。 */
  remark?: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo?: string
  /** 出款账户类型。BASIC 为基本账户，FEES 为手续费账户，OPERATION 为运营账户。 */
  account_type: 'BASIC' | 'FEES' | 'OPERATION'
  /** 提现结果通知地址，须为公网可访问的 HTTPS 地址，不能带查询参数。 */
  notify_url?: string
}
export type EcommerceWithdrawalGetParams =
  | {
      /** 发起预约时使用的商户单号，可查询 90 日内的单据。与 withdraw_id 二选一。 */
      out_request_no: string
      /** 微信支付预约提现单号，按原始字符串保存。与 out_request_no 二选一。 */
      withdraw_id?: never
    }
  | {
      /** 发起预约时使用的商户单号，可查询 90 日内的单据。与 withdraw_id 二选一。 */
      out_request_no?: never
      /** 微信支付预约提现单号，按原始字符串保存。与 out_request_no 二选一。 */
      withdraw_id: string
    }
export type EcommerceWithdrawalDayEndCreateParams = {
  /** 发起预约提现的二级商户号。 */
  sub_mchid: string
  /** 商户预约提现单号，1 至 32 位字母或数字。提交前保存原单号和全部参数，结果不明时按原单号查询。 */
  out_request_no: string
  /** 当前余额低于日终余额时，ONLY_DAY_END_BALANCE 返回余额不足，ALLOW_CURRENT_BALANCE 改按当前余额计算。 */
  calculate_amount_type: 'ONLY_DAY_END_BALANCE' | 'ALLOW_CURRENT_BALANCE'
  /** 商户提现备注，最多 56 个字符。 */
  remark?: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo?: string
  /** 提现结果通知地址，须为公网可访问的 HTTPS 地址，不能带查询参数。 */
  notify_url?: string
  /** 计算提现金额时扣除的留存额，单位分。 */
  reserve_amount?: number
}
export type EcommerceWithdrawalDayEndGetParams = {
  /** 原预约提现的二级商户号。 */
  sub_mchid: string
  /** 发起预约时使用的商户单号，可查询 90 日内的单据。 */
  out_request_no: string
}
export type EcommerceExceptionBillParams = {
  /** NO_SUCC 包括平台与二级商户提现失败和银行退票。 */
  bill_type: 'NO_SUCC'
  /** 提现状态变为异常的日期。格式 YYYY-MM-DD，支持 90 天内的记录。 */
  bill_date: string
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
}
export type EcommerceFundFlowBillParams = {
  /** 资金流水日期，格式 YYYY-MM-DD。可申请三个月以内的账单。 */
  bill_date: string
  /** ALL 汇总平台下所有二级商户的全部账户，不接受 sub_mchid。 */
  account_type: 'ALL'
  /** 指定 GZIP 后，下载方法会在校验时自动解压。 */
  tar_type?: 'GZIP'
  /** 逐片解密并校验原文摘要。SM4_GCM 需要当前 OpenSSL 提供 SM4-GCM。 */
  algorithm: 'AEAD_AES_256_GCM' | 'SM4_GCM'
}
export type EcommerceExchangeBillParams = {
  /** 购付汇账单出账日期，格式 YYYY-MM-DD。只包含已成功出境的记录。 */
  bill_date: string
  /** 指定二级商户号，最长 20 位。省略则获取平台全量购付汇账单。 */
  sub_mchid?: string
}
export type EcommerceOverseasRemainingParams = {
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 查询额度的二级商户号，最多 32 位数字。 */
  sub_mchid: string
}
export type EcommerceOverseasGetParams = {
  /** 申请时使用的商户出境单号。 */
  out_order_id: string
  /** 申请时使用的二级商户号，最多 64 位数字。 */
  sub_mchid: string
  /** 原微信支付订单号，最多 64 个字符。 */
  transaction_id: string
}
export type EcommerceOverseasGoods = {
  /** 商品名称，不能含英文逗号或竖线。 */
  goods_name: string
  /** 一至二级类目，层级间用 / 分隔，不能含英文逗号或竖线。 */
  goods_category: string
  /** 商品单价，单位为人民币分。 */
  goods_unit_price: number
  /** 购买数量，正整数。 */
  goods_quantity: number
}
export type EcommerceOverseasSeller = {
  oversea_business_name: string
  oversea_shop_name: string
  /** 平台内的境外卖家标识。 */
  seller_id: string
}
export type EcommerceOverseasExpress = {
  courier_number: string
  express_company_name: string
}
export type EcommerceOverseasPayee = {
  /** 微信支付分配的收款人识别号，须与币种匹配。 */
  payee_id: string
}
export type EcommerceOverseasPresale = {
  /** 该笔预售商品的实际总价，单位为人民币分。 */
  total_amount: number
  /** 定金出境时关联尾款的微信支付订单号。无物流且定金单独出境时省略。 */
  balance_transaction_id?: string
} & (
  | {
      type: 'BALANCE'
      /** 尾款出境时必填关联定金的微信支付订单号。 */
      deposit_transaction_id: string
    }
  | {
      type: 'DEPOSIT'
      /** 尾款出境时必填关联定金的微信支付订单号。 */
      deposit_transaction_id?: never
    }
)
export type EcommerceOverseasCreateParams = {
  /** 同一商户下唯一，限 1–64 位字母、数字、下划线或连字符。超时用原单号查询。 */
  out_order_id: string
  /** 申请资金出境的二级商户号，最多 64 位数字。 */
  sub_mchid: string
  /** 微信支付订单号，最多 64 个字符。 */
  transaction_id: string
  /** 本次申请金额，单位为人民币分。多次申请前先查剩余额度。 */
  amount: number
  /** 境外收款币种，须与收款人关联币种一致。 */
  foreign_currency: string
  /** 出境商品明细，必填 1 至 10 项。 */
  goods_info: Array<EcommerceOverseasGoods>
  seller_info: EcommerceOverseasSeller
  /** 仅无物流且定金单独出境时可省略。 */
  express_info?: EcommerceOverseasExpress
  payee_info: EcommerceOverseasPayee
  /** 定金和尾款须在 1096 天内且支付人一致，调用方须用本地支付记录核对。 */
  presale_info?: EcommerceOverseasPresale
}
export type FavorStockUseRule = {
  /** 发放总上限，创建时为 5 至 1000 万张。 */
  max_coupons: number
  /** 总预算，单位为分。固定面额时等于面额乘以发放总上限。 */
  max_amount: number
  /** 每日预算上限，单位为分，创建时不可超过总预算。 */
  max_amount_by_day?: number
  /** 每人可领张数，创建时为 1 至 60，不能超过发放总上限。 */
  max_coupons_per_user: number
  /** 是否按自然人限制领取次数。 */
  natural_person_limit: boolean
  /** 是否开启防刷拦截。 */
  prevent_api_abuse: boolean
}
export type FavorPatternInfo = {
  /** 用户可见的使用说明。 */
  description: string
  /** 营销图片上传返回的商户标志地址。 */
  merchant_logo?: string
  /** 品牌名称，最多 12 个汉字或 36 个英文字母。 */
  merchant_name?: string
  /** 券背景色名称。 */
  background_color?:
    | 'COLOR010'
    | 'COLOR020'
    | 'COLOR030'
    | 'COLOR040'
    | 'COLOR050'
    | 'COLOR060'
    | 'COLOR070'
    | 'COLOR080'
    | 'COLOR081'
    | 'COLOR082'
    | 'COLOR090'
    | 'COLOR100'
    | 'COLOR101'
    | 'COLOR102'
  /** 营销图片上传返回的券详情图片地址。 */
  coupon_image?: string
} & (
  | {
      /** 卡包跳转目标。跳转小程序时须同时提供应用标识和页面路径。 */
      jump_target: 'MINI_PROGRAM'
      /** 跳转目标小程序的 AppID。 */
      mini_program_appid: string
      /** 小程序页面路径。 */
      mini_program_path: string
    }
  | {
      /** 卡包跳转目标。跳转小程序时须同时提供应用标识和页面路径。 */
      jump_target?: 'PAYMENT_CODE' | 'DEFAULT_PAGE'
      /** 跳转目标小程序的 AppID。 */
      mini_program_appid?: never
      /** 小程序页面路径。 */
      mini_program_path?: never
    }
)
export type FavorFixedNormalCoupon = {
  /** 券面额，单位为分。 */
  coupon_amount: number
  /** 使用门槛，单位为分。 */
  transaction_minimum: number
}
export type FavorLimitCard = {
  /** 银行卡显示名称。 */
  name: string
  /** 1 至 10 个银行卡 BIN，每个 6 至 9 位数字。 */
  bin: Array<string>
}
export type FavorCouponUseRule = {
  /** 固定面额满减券规则。 */
  fixed_normal_coupon: FavorFixedNormalCoupon
  /** 订单优惠标记，须与下单时提供的值一致。 */
  goods_tag?: Array<string>
  /** 可使用此券的支付方式。 */
  trade_type?: Array<'MICROAPP' | 'APPPAY' | 'PPAY' | 'CARD' | 'FACE' | 'OTHER'>
  /** 能否与同一商户创建的其他券叠加。 */
  combine_use?: boolean
  /** 允许核销的商品编码，最多 50 项。 */
  available_items?: Array<string>
  /** 允许核销的商户号，1 至 50 项。免充值批次须先核实授权。 */
  available_merchants: Array<string>
  /** 限制指定银行卡 BIN。 */
  limit_card?: FavorLimitCard
}
export type FavorStockCreateParams = {
  /** 批次名称，最多 9 个汉字或 20 个英文字母。 */
  stock_name: string
  /** 仅创建商户可见的备注。 */
  comment?: string
  /** 开始时间须在未来 365 天内，批次有效期最多 90 天。 */
  available_begin_time: string
  /** 可用结束时间，使用 RFC 3339 格式。 */
  available_end_time: string
  /** 批次发放规则。 */
  stock_use_rule: FavorStockUseRule
  /** 代金券详情页配置。 */
  pattern_info?: FavorPatternInfo
  /** 券核销规则。 */
  coupon_use_rule: FavorCouponUseRule
  /** true 为免充值，false 为预充值。预充值批次激活时锁定预算。 */
  no_cash: boolean
  /** 批次类型。新建批次仅支持 NORMAL 固定面额满减券。 */
  stock_type: 'NORMAL'
  /** 商户单据号，建议由商户号、日期和流水号组成。保存原单号并确保全局唯一。 */
  out_request_no: string
}
export type FavorStockParams = {
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
}
export type FavorStockScopeParams = {
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
  /** 商户页码最多 1000，单品最多 500，从 0 开始。 */
  offset: number
  /** 商户每页最多 50 条，单品每页最多 100 条。 */
  limit: number
}
export type FavorStockListParams = {
  /** 分页页码，从 0 开始。 */
  offset: number
  /** 批次每页最多 10 条。 */
  limit: number
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
  /** 按创建时间筛选的起点，传入未编码的 RFC 3339 时间。 */
  create_start_time?: string
  /** 按创建时间筛选的终点，传入未编码的 RFC 3339 时间。 */
  create_end_time?: string
  /** 批次状态。停止按协议拼写为 stoped。 */
  status?: 'unactivated' | 'audit' | 'running' | 'stoped' | 'paused'
}
export type FavorCouponListParams = {
  /** 用户在调用客户端 appId 下的 OpenID。 */
  openid: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id?: string
  /** SENDED 只查可用券，USED 同时返回可用和已实扣的券。 */
  status?: 'SENDED' | 'USED'
  /** MULTIUSE 表示消费金。 */
  business_type?: 'MULTIUSE'
  /** 分页页码，从 0 开始。 */
  offset?: number
  /** 每页条数。 */
  limit?: number
} & (
  | {
      /** 按批次创建方查询，可筛选状态和批次。与 available_mchid 二选一。 */
      creator_mchid: string
      /** 按可核销商户查询，仅返回可用券。不要传入批次、状态和分页条件。与 creator_mchid 二选一。 */
      available_mchid?: never
    }
  | {
      /** 按批次创建方查询，可筛选状态和批次。与 available_mchid 二选一。 */
      creator_mchid?: never
      /** 按可核销商户查询，仅返回可用券。不要传入批次、状态和分页条件。与 creator_mchid 二选一。 */
      available_mchid: string
    }
)
export type FavorCouponSendParams = {
  /** 用户在调用客户端 appId 下的 OpenID。 */
  openid: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 商户单据号，建议由商户号、日期和流水号组成。保存原单号并确保全局唯一。 */
  out_request_no: string
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
}
export type FavorCouponGetParams = {
  /** 用户在调用客户端 appId 下的 OpenID。 */
  openid: string
  /** 微信支付券号，最长 20 个字符。 */
  coupon_id: string
}
export type FavorCallbackGetParams = Record<string, never>
export type FavorCallbackSetParams = {
  /** 代金券核销回调地址，须为不带参数的 HTTPS 地址。 */
  notify_url: string
  /** 仅支持开启推送。关闭请在商户平台操作。 */
  switch?: true
  /** 设置核销通知回传 OpenID 的 AppID。空串清除配置，省略则保留原配置。 */
  appid?: string
}
export type BusinessCircleNotifyPointsParams = {
  /** 微信支付订单号。普通积分取自已验签的商圈支付通知，统收积分取自商圈统收商户号下的已支付订单。 */
  transaction_id: string
  /** 顾客授权积分时使用的小程序 AppID。微信支付积分必填，统收积分如指定此值还须传 openid。 */
  appid?: string
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid?: string
  /** 是否获得积分。未获得时须说明原因。 */
  earn_points: boolean
  /** 此笔交易新增的积分值，未获得积分时传 0。 */
  increased_points: number
  /** 商圈系统更新会员积分的时间，使用 RFC 3339 格式。 */
  points_update_time: string
  /** 未获得积分的原因，earn_points 为 false 时必填。 */
  no_points_remarks?: string
  /** 当前顾客积分总额。 */
  total_points?: number
  /** 交易所在门店名称，统收积分必填。 */
  shop_name?: string
  /** 默认 WECHATPAY_POINTS。统收订单用 UNIFIED_MCH_POINTS，须同时填写 shop_name。 */
  point_type?: 'WECHATPAY_POINTS' | 'UNIFIED_MCH_POINTS'
  /** 门店在商圈系统中的编号。 */
  shop_number?: string
} & (
  | { point_type?: 'WECHATPAY_POINTS'; appid: string; openid: string }
  | ({ point_type: 'UNIFIED_MCH_POINTS'; shop_name: string } & (
      { appid?: never } | { appid: string; openid: string }
    ))
) &
  ({ earn_points: true } | { earn_points: false; increased_points: 0; no_points_remarks: string })
export type BusinessCircleGetAuthorizationParams = {
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 顾客授权积分时使用的小程序 AppID。 */
  appid: string
}
export type BusinessCircleGetPointsStatusParams = {
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 已绑定下单 AppID 的商圈品牌 ID。 */
  brandid: number
  /** 已经绑定该品牌的下单 AppID。 */
  appid: string
}
export type BusinessCircleSyncParkingParams = {
  /** 已绑定下单 AppID 的商圈品牌 ID。 */
  brandid: number
  /** 已经绑定该品牌的下单 AppID。 */
  appid: string
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 车牌首字为省份简称，其余为汉字、数字或大写字母。请勿记录原值。 */
  plate_number: string
  /** IN 表示入场，OUT 表示离场。 */
  state: 'IN' | 'OUT'
  /** 在场状态更新时间，使用 RFC 3339 格式，不能晚于当前时间。 */
  time: string
}
export type SmartGuideListParams = {
  /** 门店在微信支付商户平台的唯一标识。 */
  store_id: number
  /** 企业微信通讯录中的员工 ID。 */
  userid?: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile?: string
  /** 个人微信商家通过小程序登记的服务人员工号。 */
  work_id?: string
  /** 每页最多 10 人。 */
  limit?: number
  /** 起始位置，默认为 0。 */
  offset?: number
} & (
  | { userid?: never; work_id?: never }
  | { userid?: never; mobile?: never }
  | { work_id?: never; mobile?: never }
)
export type SmartGuideCreateParams = {
  /** 商户的企业微信 ID。 */
  corpid: string
  /** 门店在微信支付商户平台的唯一标识。 */
  store_id: number
  /** 企业微信通讯录中的员工 ID。 */
  userid: string
  /** 服务人员姓名，传明文，由 SDK 加密。 */
  name: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile: string
  /** 员工个人二维码 URL，仅限企业微信商家。 */
  qr_code: string
  /** 企业微信提供的头像 URL。 */
  avatar: string
  /** 员工所在企业微信群的群活码 URL。 */
  group_qrcode?: string
}
export type SmartGuideUpdateParams = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id: string
  /** 服务人员姓名，传明文，由 SDK 加密。 */
  name?: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile?: string
  /** 员工个人二维码 URL，仅限企业微信商家。 */
  qr_code?: string
  /** 企业微信提供的头像 URL。 */
  avatar?: string
  /** 员工所在企业微信群的群活码 URL。 */
  group_qrcode?: string
} & (
  | { name: string }
  | { mobile: string }
  | { avatar: string }
  | { qr_code: string }
  | { group_qrcode: string }
)
export type SmartGuideAssignParams = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id: string
  /** 商户订单号，须在顾客完成支付前分配服务人员。 */
  out_trade_no: string
}
export type PartnerBusinessCircleNotifyPointsParams = {
  /** 微信支付订单号。普通积分取自已验签的商圈支付通知，统收积分取自商圈统收商户号下的已支付订单。 */
  transaction_id: string
  /** 顾客授权积分时使用的小程序 AppID。微信支付积分必填，统收积分如指定此值还须传 openid。 */
  appid?: string
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid?: string
  /** 是否获得积分。未获得时须说明原因。 */
  earn_points: boolean
  /** 此笔交易新增的积分值，未获得积分时传 0。 */
  increased_points: number
  /** 商圈系统更新会员积分的时间，使用 RFC 3339 格式。 */
  points_update_time: string
  /** 未获得积分的原因，earn_points 为 false 时必填。 */
  no_points_remarks?: string
  /** 当前顾客积分总额。 */
  total_points?: number
  /** 交易所在门店名称，统收积分必填。 */
  shop_name?: string
  /** 默认 WECHATPAY_POINTS。统收订单用 UNIFIED_MCH_POINTS，须同时填写 shop_name。 */
  point_type?: 'WECHATPAY_POINTS' | 'UNIFIED_MCH_POINTS'
  /** 门店在商圈系统中的编号。 */
  shop_number?: string
  /** 服务商代办的商圈商户号。待积分查询和停车状态同步需使用品牌主商户号。 */
  sub_mchid: string
} & (
  | { point_type?: 'WECHATPAY_POINTS'; appid: string; openid: string }
  | ({ point_type: 'UNIFIED_MCH_POINTS'; shop_name: string } & (
      { appid?: never } | { appid: string; openid: string }
    ))
) &
  ({ earn_points: true } | { earn_points: false; increased_points: 0; no_points_remarks: string })
export type PartnerBusinessCircleGetAuthorizationParams = {
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 顾客授权积分时使用的小程序 AppID。 */
  appid: string
  /** 服务商代办的商圈商户号。待积分查询和停车状态同步需使用品牌主商户号。 */
  sub_mchid: string
}
export type PartnerBusinessCircleGetPointsStatusParams = {
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 已绑定下单 AppID 的商圈品牌 ID。 */
  brandid: number
  /** 已经绑定该品牌的下单 AppID。 */
  appid: string
  /** 服务商代办的商圈商户号。待积分查询和停车状态同步需使用品牌主商户号。 */
  sub_mchid: string
}
export type PartnerBusinessCircleSyncParkingParams = {
  /** 已绑定下单 AppID 的商圈品牌 ID。 */
  brandid: number
  /** 已经绑定该品牌的下单 AppID。 */
  appid: string
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 车牌首字为省份简称，其余为汉字、数字或大写字母。请勿记录原值。 */
  plate_number: string
  /** IN 表示入场，OUT 表示离场。 */
  state: 'IN' | 'OUT'
  /** 在场状态更新时间，使用 RFC 3339 格式，不能晚于当前时间。 */
  time: string
  /** 服务商代办的商圈商户号。待积分查询和停车状态同步需使用品牌主商户号。 */
  sub_mchid: string
}
export type PartnerSmartGuideListParams = {
  /** 门店在微信支付商户平台的唯一标识。 */
  store_id: number
  /** 企业微信通讯录中的员工 ID。 */
  userid?: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile?: string
  /** 个人微信商家通过小程序登记的服务人员工号。 */
  work_id?: string
  /** 每页最多 10 人。 */
  limit?: number
  /** 起始位置，默认为 0。 */
  offset?: number
  /** 已开通支付即服务并授予调用权限的特约商户号。 */
  sub_mchid: string
} & (
  | { userid?: never; work_id?: never }
  | { userid?: never; mobile?: never }
  | { work_id?: never; mobile?: never }
)
export type PartnerSmartGuideCreateParams = {
  /** 商户的企业微信 ID。 */
  corpid: string
  /** 门店在微信支付商户平台的唯一标识。 */
  store_id: number
  /** 企业微信通讯录中的员工 ID。 */
  userid: string
  /** 服务人员姓名，传明文，由 SDK 加密。 */
  name: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile: string
  /** 员工个人二维码 URL，仅限企业微信商家。 */
  qr_code: string
  /** 企业微信提供的头像 URL。 */
  avatar: string
  /** 员工所在企业微信群的群活码 URL。 */
  group_qrcode?: string
  /** 已开通支付即服务并授予调用权限的特约商户号。 */
  sub_mchid: string
}
export type PartnerSmartGuideUpdateParams = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id: string
  /** 服务人员姓名，传明文，由 SDK 加密。 */
  name?: string
  /** 服务人员手机号，传明文，由 SDK 加密。 */
  mobile?: string
  /** 员工个人二维码 URL，仅限企业微信商家。 */
  qr_code?: string
  /** 企业微信提供的头像 URL。 */
  avatar?: string
  /** 员工所在企业微信群的群活码 URL。 */
  group_qrcode?: string
  /** 已开通支付即服务并授予调用权限的特约商户号。 */
  sub_mchid: string
} & (
  | { name: string }
  | { mobile: string }
  | { avatar: string }
  | { qr_code: string }
  | { group_qrcode: string }
)
export type PartnerSmartGuideAssignParams = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id: string
  /** 商户订单号，须在顾客完成支付前分配服务人员。 */
  out_trade_no: string
  /** 已开通支付即服务并授予调用权限的特约商户号。 */
  sub_mchid: string
}
export type MarketingImageParams = {
  /** 营销图片仅支持 JPG、PNG 和 BMP 文件名，最长 128 字符。 */
  filename: string
  /** 原始图片字节，最大 2 MiB。SDK 按实际文件内容构造签名元数据。 */
  file: Uint8Array
}
export type FavorFlowParams = {
  /** 由当前调用方创建的代金券批次 ID，活动结束次日上午 10 点后可申请。 */
  stock_id: string
}
export type MarketingPartner =
  | {
      /** 合作方类别。APPID 指小程序，MERCHANT 指商户号。 */
      type: 'APPID'
      /** 合作小程序，需与批次归属商户绑定。 */
      appid: string
      /** 合作商户号，最多 15 位数字。 */
      merchant_id?: never
    }
  | {
      /** 合作方类别。APPID 指小程序，MERCHANT 指商户号。 */
      type: 'MERCHANT'
      /** 合作小程序，需与批次归属商户绑定。 */
      appid?: never
      /** 合作商户号，最多 15 位数字。 */
      merchant_id: string
    }
export type MarketingStockAuthorization = {
  /** FAVOR_STOCK 为代金券批次，BUSIFAVOR_STOCK 为商家券批次。 */
  business_type: 'FAVOR_STOCK' | 'BUSIFAVOR_STOCK'
  /** 授权营销资源的批次 ID。 */
  stock_id: string
}
export type MarketingPartnershipBuildParams = {
  /** 本地持久化的唯一业务请求标识，仅作为 Idempotency-Key 请求头发送。 */
  idempotency_key: string
  partner: MarketingPartner
  authorized_data: MarketingStockAuthorization
}
export type MarketingPartnershipListParams = {
  /** 每页最多 50 条，默认 20 条。 */
  limit?: number
  offset?: number
  authorized_data: MarketingStockAuthorization
  /** 按合作方筛选，省略时返回该批次的全部关系。 */
  partner?: MarketingPartner
}
export type BusiFavorDayRange = {
  begin_time?: number
  end_time?: number
}
export type BusiFavorWeek = {
  /** 星期列表，0 表示周日，6 表示周六。指定时段时必填。 */
  week_day?: Array<number>
  /** 按当天零点后的秒数指定，最多两个时段。 */
  available_day_time?: Array<BusiFavorDayRange>
}
export type BusiFavorDateRange = {
  begin_time?: string
  end_time?: string
}
export type BusiFavorAvailability = {
  available_begin_time: string
  /** 须晚于开始时间，批次有效期最长一年。 */
  available_end_time: string
  available_day_after_receive?: number
  available_week?: BusiFavorWeek
  /** 自定义有效区间，沿用微信支付的原字段拼写。 */
  irregulary_avaliable_time?: Array<BusiFavorDateRange>
  /** 领取后等待天数，最多 30 天，必须搭配 available_day_after_receive。 */
  wait_days_after_receive?: number
  /** 领券后立即生效的秒数，须为 3600 的整数倍，最多 86400。与按天、按周和不规则时段互斥。 */
  available_second_after_receive?: number
} & (
  | {
      available_second_after_receive: number
      available_day_after_receive?: never
      wait_days_after_receive?: never
      available_week?: never
      irregulary_avaliable_time?: never
    }
  | ({ available_second_after_receive?: never } & (
      { wait_days_after_receive?: never } | { available_day_after_receive: number }
    ))
)
export type BusiFavorFixed = {
  /** 优惠金额，单位分。 */
  discount_amount?: number
  transaction_minimum?: number
}
export type BusiFavorDiscount = {
  /** 折扣百分比，例如 88 表示八八折。 */
  discount_percent?: number
  transaction_minimum?: number
}
export type BusiFavorExchange = {
  /** 单品换购金额，单位分。 */
  exchange_price?: number
  transaction_minimum?: number
}
export type BusiFavorUseRule = {
  coupon_available_time: BusiFavorAvailability
  fixed_normal_coupon?: BusiFavorFixed
  discount_coupon?: BusiFavorDiscount
  exchange_coupon?: BusiFavorExchange
} & (
  | {
      /** 线下、小程序或付款码核销。小程序须同时提交应用标识和路径。 */
      use_method: 'MINI_PROGRAMS'
      mini_programs_appid: string
      mini_programs_path: string
    }
  | {
      /** 线下、小程序或付款码核销。小程序须同时提交应用标识和路径。 */
      use_method: 'OFF_LINE' | 'PAYMENT_CODE'
      mini_programs_appid?: never
      mini_programs_path?: never
    }
)
export type BusiFavorMiniProgram = {
  mini_programs_appid: string
  mini_programs_path: string
  entrance_words: string
  guiding_words?: string
}
export type BusiFavorEntrance = {
  mini_programs_info?: BusiFavorMiniProgram
  appid?: string
  hall_id?: string
  store_id?: string
  code_display_mode?: 'NOT_SHOW' | 'BARCODE' | 'QRCODE'
}
export type BusiFavorFinder = {
  finder_id?: string
  finder_video_id?: string
  finder_video_cover_image_url?: string
}
export type BusiFavorDisplay = {
  description?: string
  merchant_logo_url?: string
  background_color?: string
  coupon_image_url?: string
  finder_info?: BusiFavorFinder
}
export type BusiFavorSendRule = {
  max_coupons?: number
  /** 每用户最多领取 100 张。 */
  max_coupons_per_user: number
  /** 仅折扣与换购券支持每日发放上限。 */
  max_coupons_by_day?: number
  natural_person_limit?: boolean
  prevent_api_abuse?: boolean
}
export type BusiFavorNotifyConfig = {
  notify_appid?: string
}
export type BusiFavorStockCreateParams = {
  /** 商家券批次名称，最多 21 字。 */
  stock_name: string
  comment?: string
  /** 适用商品描述，最多 15 字。 */
  goods_name: string
  /** 满减、折扣和换购对应三种互斥核销规则。 */
  stock_type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  coupon_use_rule: BusiFavorUseRule
  stock_send_rule: BusiFavorSendRule
  /** 商户请求单号，按商户号、日期和流水号组成。创建前保存并保证唯一。 */
  out_request_no: string
  custom_entrance?: BusiFavorEntrance
  display_pattern_info?: BusiFavorDisplay
  /** 微信分配券码、发放时指定券码或使用预上传券码。 */
  coupon_code_mode: 'WECHATPAY_MODE' | 'MERCHANT_API' | 'MERCHANT_UPLOAD'
  notify_config?: BusiFavorNotifyConfig
} & (
  | {
      stock_type: 'NORMAL'
      coupon_use_rule: {
        fixed_normal_coupon: NonNullable<BusiFavorUseRule['fixed_normal_coupon']>
        discount_coupon?: never
        exchange_coupon?: never
      }
    }
  | {
      stock_type: 'DISCOUNT'
      coupon_use_rule: {
        fixed_normal_coupon?: never
        discount_coupon: NonNullable<BusiFavorUseRule['discount_coupon']>
        exchange_coupon?: never
      }
    }
  | {
      stock_type: 'EXCHANGE'
      coupon_use_rule: {
        fixed_normal_coupon?: never
        discount_coupon?: never
        exchange_coupon: NonNullable<BusiFavorUseRule['exchange_coupon']>
      }
    }
)
export type PartnerBusiFavorStockCreateParams = {
  /** 商家券批次名称，最多 21 字。 */
  stock_name: string
  comment?: string
  /** 适用商品描述，最多 15 字。 */
  goods_name: string
  /** 满减、折扣和换购对应三种互斥核销规则。 */
  stock_type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  coupon_use_rule: BusiFavorUseRule
  stock_send_rule: BusiFavorSendRule
  /** 商户请求单号，按商户号、日期和流水号组成。创建前保存并保证唯一。 */
  out_request_no: string
  custom_entrance?: BusiFavorEntrance
  display_pattern_info?: BusiFavorDisplay
  /** 微信分配券码、发放时指定券码或使用预上传券码。 */
  coupon_code_mode: 'WECHATPAY_MODE' | 'MERCHANT_API' | 'MERCHANT_UPLOAD'
  notify_config?: BusiFavorNotifyConfig
  /** 归属子商户号，最多 15 位。 */
  belong_merchant: string
} & (
  | {
      stock_type: 'NORMAL'
      coupon_use_rule: {
        fixed_normal_coupon: NonNullable<BusiFavorUseRule['fixed_normal_coupon']>
        discount_coupon?: never
        exchange_coupon?: never
      }
    }
  | {
      stock_type: 'DISCOUNT'
      coupon_use_rule: {
        fixed_normal_coupon?: never
        discount_coupon: NonNullable<BusiFavorUseRule['discount_coupon']>
        exchange_coupon?: never
      }
    }
  | {
      stock_type: 'EXCHANGE'
      coupon_use_rule: {
        fixed_normal_coupon?: never
        discount_coupon?: never
        exchange_coupon: NonNullable<BusiFavorUseRule['exchange_coupon']>
      }
    }
)
export type BusiFavorCouponListParams = {
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
  /** 取得用户 OpenID 的 AppID，须与调用方或归属商户有绑定关系。 */
  appid: string
  stock_id?: string
  /** 按批次创建方查询时填写创建方商户号。 */
  creator_merchant?: string
  /** 按批次归属方查询时填写归属商户号。 */
  belong_merchant?: string
  /** 按发放方查询时填写发放商户号，委托发券时填写受委托发券的商户号。 */
  sender_merchant?: string
  coupon_state?: 'SENDED' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  offset?: number
  limit?: number
} & ({ creator_merchant: string } | { belong_merchant: string } | { sender_merchant: string })
export type BusiFavorCouponGetParams = {
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
  /** 取得用户 OpenID 的 AppID，须与调用方或归属商户有绑定关系。 */
  appid: string
  /** 商家券唯一券码，不是代金券 coupon_id。 */
  coupon_code: string
}
export type BrandApplicationAdmin = {
  /** 品牌管理员姓名，2 至 50 个字符。请传明文，SDK 自动加密。 */
  admin_name: string
  /** 管理员证件类型，暂不支持护照及外国人居住证。 */
  id_doc_type:
    | 'IDENTIFICATION_TYPE_MAINLAND_ID_CARD'
    | 'IDENTIFICATION_TYPE_HONGKONG'
    | 'IDENTIFICATION_TYPE_MACAO'
    | 'IDENTIFICATION_TYPE_TAIWAN'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 与管理员证件类型匹配的号码明文，SDK 自动加密。 */
  id_card_number: string
}
export type BrandApplicationSubject = {
  /** 仅支持企业或个体工商户。 */
  subject_type: 'SUBJECT_TYPE_ENTERPRISE' | 'SUBJECT_TYPE_INDIVIDUAL'
  /** 营业执照上的主体全称。 */
  subject_name: string
  /** 18 位大写英文字母和数字。 */
  unified_social_credit_code: string
}
export type BrandApplicationBasics = {
  /** 品牌名称，最多 30 个字符。 */
  brand_name: string
  /** 上传品牌图片得到的 MediaID。正方形 PNG 或 JPG，边长 200 至 300 像素，最大 2 MiB。 */
  brand_logo: string
}
export type BrandApplicationCertificate = {
  /** 商标注册名称。 */
  name: string
  /** 商标注册号，数字或英文字母。 */
  number: string
  /** 存量服务商可传起始日期，格式 YYYY-MM-DD。 */
  valid_begin_time?: string
  /** 商标有效期截止日期，须晚于申请日。 */
  valid_end_time: string
  /** 商标国际分类，1 至 45 的数字字符串。 */
  international_class: string
  /** 注册人，与申请主体不同须上传授权书。 */
  holder: string
  /** 存量服务商可传单张授权书 MediaID，不可与 license_list 同传。 */
  license?: string
  /** 存量服务商可传授权起始日期，格式 YYYY-MM-DD。 */
  authorization_begin_time?: string
  /** 授权截止日期，须晚于申请日且不晚于商标有效期截止日期。 */
  authorization_end_time?: string
  /** 1 至 5 张授权书 MediaID，须同时提供授权截止日期。 */
  license_list?: Array<string>
} & (
  | {
      /** 存量服务商可传单张商标注册证 MediaID。与 certificate_list 二选一。 */
      certificate: string
      /** 1 至 5 张商标注册证 MediaID，新接入请使用此字段。与 certificate 二选一。 */
      certificate_list?: never
    }
  | {
      /** 存量服务商可传单张商标注册证 MediaID。与 certificate_list 二选一。 */
      certificate?: never
      /** 1 至 5 张商标注册证 MediaID，新接入请使用此字段。与 certificate 二选一。 */
      certificate_list: Array<string>
    }
) &
  (
    | {
        license?: never
        license_list?: never
        authorization_end_time?: never
        authorization_begin_time?: never
      }
    | ({ authorization_end_time: string } & (
        { license: string; license_list?: never } | { license?: never; license_list: string[] }
      ))
  )
export type BrandApplicationTrademark = {
  /** 仅在有商标且标识已注册时提供。 */
  logo_trademark_registration_certificate?: BrandApplicationCertificate
  /** 旧版单张证明，自 2026 年 11 月 1 日起无需传递，平台不保存。 */
  no_trademark_addition_prove?: string
  /** 旧版多张证明，自 2026 年 11 月 1 日起无需传递，平台不保存。 */
  no_trademark_addition_prove_list?: Array<string>
} & (
  | {
      /** 有商标时须提供注册证，无商标时禁止提交注册证。 */
      trademark_exists: 'TRADEMARK_EXISTS'
      trademark_registration_certificate: BrandApplicationCertificate
    }
  | {
      /** 有商标时须提供注册证，无商标时禁止提交注册证。 */
      trademark_exists: 'TRADEMARK_NONE'
      trademark_registration_certificate?: never
    }
) &
  (
    | {
        trademark_exists: 'TRADEMARK_EXISTS'
        no_trademark_addition_prove?: never
        no_trademark_addition_prove_list?: never
      }
    | ({ trademark_exists: 'TRADEMARK_NONE'; logo_trademark_registration_certificate?: never } & (
        { no_trademark_addition_prove?: never } | { no_trademark_addition_prove_list?: never }
      ))
  )
export type BrandApplicationCreateParams = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 未复用有收单关系的子商户时必填。 */
  admin_info?: BrandApplicationAdmin
  /** 未复用有收单关系的子商户时必填。 */
  subject_info?: BrandApplicationSubject
  brand_basic_info: BrandApplicationBasics
  trademark: BrandApplicationTrademark
  /** 有收单关系的企业或个体工商户，复用其超管及主体资料。若另填资料须与该商户一致。 */
  sub_mchid?: string
} & (
  | { sub_mchid: string }
  | { admin_info: BrandApplicationAdmin; subject_info: BrandApplicationSubject }
)
export type BrandApplicationGetParams =
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code: string
      /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。与 business_code 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code?: never
      /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。与 business_code 二选一。 */
      applyment_id: string
    }
export type BrandApplicationCancelParams =
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code: string
      /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。与 business_code 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code?: never
      /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。与 business_code 二选一。 */
      applyment_id: string
    }
export type BrandCardMiniProgram = {
  appid: string
  /** 名片头部点击路径，默认跳至小程序首页。 */
  default_jump_path?: string
  /** 头部小程序按钮文案。 */
  button_text?: string
}
export type BrandCardCustomerService = {
  /** 根据客服类型选择电话、客服链接或已认证的小程序。 */
  customer_service_type:
    'MINI_PROGRAM' | 'WECOM' | 'CUSTOMIZE_WEB' | 'CUSTOMIZE_MP' | 'SERVICE_PHONE'
  /** 电话客服必填。 */
  customer_service_phone?: string
  /** 企业微信客服或自建客服必填。 */
  customer_service_path?: string
  /** 微信小程序客服和自建小程序客服需提供小程序 AppID。 */
  appid?: string
} & (
  | { customer_service_type: 'MINI_PROGRAM'; appid: string }
  | { customer_service_type: 'WECOM' | 'CUSTOMIZE_WEB'; customer_service_path: string }
  | { customer_service_type: 'CUSTOMIZE_MP'; appid: string; customer_service_path: string }
  | { customer_service_type: 'SERVICE_PHONE'; customer_service_phone: string }
)
export type BrandCardService = {
  /** 最多三类，每类最多五项。 */
  service_classify_name: string
  service_name: string
  /** 小程序内路径或 HTTPS 地址。 */
  service_jump_path: string
} & (
  | {
      /** 跳转小程序或 HTTPS 网页。 */
      service_jump_type: 'JUMP_MINI_PROGRAM'
      /** 跳转小程序所需的已认证 AppID。 */
      appid: string
    }
  | {
      /** 跳转小程序或 HTTPS 网页。 */
      service_jump_type: 'JUMP_WEB_PAGE'
      /** 跳转小程序所需的已认证 AppID。 */
      appid?: never
    }
)
export type BrandCardCreateParams = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  brand_mini_program_info?: BrandCardMiniProgram
  brand_customer_service: BrandCardCustomerService
  /** 全量覆盖，服务列表留空或按展示顺序提供 2 至 15 项服务。 */
  service_list?: Array<BrandCardService>
}
export type BrandCardLookupParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
} & (
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code: string
      /** 微信支付返回的商家名片申请单号。与 business_code 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code?: never
      /** 微信支付返回的商家名片申请单号。与 business_code 二选一。 */
      applyment_id: string
    }
)
export type BrandCardPublishParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 审核通过后立即发布或按预约时间发布。 */
  publish_type: 'IMMEDIATE_PUBLISH' | 'SCHEDULED_PUBLISH'
  /** 定时发布必填，须在当前时间 1 小时后、90 天内，采用 RFC 3339。 */
  scheduled_publish_time?: string
} & (
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code: string
      /** 微信支付返回的商家名片申请单号。与 business_code 二选一。 */
      applyment_id?: never
    }
  | {
      /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。与 applyment_id 二选一。 */
      business_code?: never
      /** 微信支付返回的商家名片申请单号。与 business_code 二选一。 */
      applyment_id: string
    }
) &
  (
    | { publish_type: 'IMMEDIATE_PUBLISH'; scheduled_publish_time?: never }
    | { publish_type: 'SCHEDULED_PUBLISH'; scheduled_publish_time: string }
  )
export type BrandCardLinkCreateParams = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 小程序和 APP 需填写 appid，支付分需填写服务 ID，付款码需填写商户号。 */
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  /** 小程序或 APP 的下单 AppID。 */
  appid?: string
  /** 付款码或共用收银小程序必填的普通商户号或特约商户号。 */
  card_link_mchid?: string
  /** 支付分服务 ID，32 位数字。 */
  service_id?: string
} & (
  | { payment_scene: 'MINI_PROGRAM'; appid: string; service_id?: never }
  | { payment_scene: 'APP'; appid: string; card_link_mchid?: never; service_id?: never }
  | { payment_scene: 'PAYMENT_SCORE'; service_id: string; appid?: never; card_link_mchid?: never }
  | { payment_scene: 'PAYMENT_CODE'; card_link_mchid: string; appid?: never; service_id?: never }
)
export type BrandCardLinkUnbindParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 小程序和 APP 需填写 appid，支付分需填写服务 ID，付款码需填写商户号。 */
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  /** 小程序或 APP 的下单 AppID。 */
  appid?: string
  /** 付款码或共用收银小程序必填的普通商户号或特约商户号。 */
  card_link_mchid?: string
  /** 支付分服务 ID，32 位数字。 */
  service_id?: string
} & (
  | { payment_scene: 'MINI_PROGRAM'; appid: string; service_id?: never }
  | { payment_scene: 'APP'; appid: string; card_link_mchid?: never; service_id?: never }
  | { payment_scene: 'PAYMENT_SCORE'; service_id: string; appid?: never; card_link_mchid?: never }
  | { payment_scene: 'PAYMENT_CODE'; card_link_mchid: string; appid?: never; service_id?: never }
)
export type BrandCardLinkGetParams = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
}
export type BrandCardLinkListParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 省略则查询全部交易场景。 */
  payment_scene?: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  /** 页码，从 1 开始。 */
  page_index?: number
  /** 每页最多 50 条，默认 20。 */
  page_size?: number
}
export type BrandStoreBasics = {
  /** 商家内部唯一的门店编号，修改此字段免审。 */
  store_reference_id?: string
  /** 纯分店名称，不含品牌、括号或破折号。 */
  branch_name?: string
} & ({ store_reference_id: string } | { branch_name: string })
export type BrandStoreAddress = {
  /** 门店省市区编码，仅限数字。 */
  address_code: string
  /** 详细至门牌号，不重复省市区。 */
  address_detail: string
  /** 周围地标等辅助描述。 */
  address_complements?: string
  /** 经度字符串，范围 -180 至 180。 */
  longitude?: string
  /** 纬度字符串，范围 -90 至 90。 */
  latitude?: string
}
export type BrandStoreBusiness = {
  /** 最多两个号码，用英文竖线分隔。 */
  service_phone?: string
  /** 最多七段，按周一至周五 09:00-20:00 格式，用英文竖线分隔。跨日结束时间前加次日。 */
  business_hours?: string
} & ({ service_phone: string } | { business_hours: string })
export type BrandStoreCreateParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  store_basics?: BrandStoreBasics
  store_address: BrandStoreAddress
  store_business?: BrandStoreBusiness
}
export type BrandStoreUpdateParams = {
  /** 微信支付分配的品牌门店 ID。 */
  store_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  store_basics?: BrandStoreBasics
  /** 修改地址需同时提交省市区编码和详细地址。 */
  store_address?: BrandStoreAddress
  store_business?: BrandStoreBusiness
} & (
  | { store_basics: BrandStoreBasics }
  | { store_address: BrandStoreAddress }
  | { store_business: BrandStoreBusiness }
)
export type BrandStoreParams = {
  /** 微信支付分配的品牌门店 ID。 */
  store_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
}
export type BrandStoreListParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 不填则查询全部门店。 */
  store_state?: 'OPEN' | 'CREATING' | 'CLOSED'
  /** 查询起始条目，从 0 开始。 */
  offset?: number
  /** 每页 1 至 200 条，默认 20。 */
  limit?: number
}
export type BrandAuthorityParams = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
}
export type BrandSharingAllocation = {
  /** 接收方身份，须与账号类型一致。 */
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  /** 商户号、服务商 AppID 下的 OpenID 或品牌主 AppID 下的 OpenID。 */
  account: string
  /** 金额为正整数，单位分。回退不得超过该接收方已分得的可回退金额。 */
  amount: number
  description: string
  /** 传明文，SDK 使用平台公钥加密。商户号接收方必填全称，个人姓名可选。 */
  name?: string
} & ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID' })
export type BrandSharingCreateParams = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  /** 品牌主的应用 ID。PERSONAL_SUB_OPENID 必填。 */
  sub_appid?: string
  /** 分账接收方列表，最多 50 名。逐项核对账号、金额和处理结果。 */
  receivers: Array<BrandSharingAllocation>
  /** 为 true 时解冻剩余资金，之后不能再次分账。 */
  finish: boolean
} & (
  | { sub_appid: string }
  | { receivers: Array<{ type: Exclude<BrandSharingAllocation['type'], 'PERSONAL_SUB_OPENID'> }> }
)
export type BrandSharingGetParams = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
}
export type BrandSharingUnfreezeParams = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  description: string
}
export type BrandSharingRatioParams = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
}
export type BrandSharingRemainingParams = {
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
}
export type BrandSharingReturnCreateParams = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 商户回退单号，处理期间不可更换。 */
  out_return_no: string
  /** 已成功分得资金且开通回退的商户号接收方。 */
  return_mchid: string
  /** 金额为正整数，单位分。回退不得超过该接收方已分得的可回退金额。 */
  amount: number
  description: string
} & (
  | {
      /** 微信分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type BrandSharingReturnGetParams = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 商户回退单号，处理期间不可更换。 */
  out_return_no: string
} & (
  | {
      /** 微信分账单号。与 out_order_no 二选一。 */
      order_id: string
      /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。与 order_id 二选一。 */
      out_order_no?: never
    }
  | {
      /** 微信分账单号。与 out_order_no 二选一。 */
      order_id?: never
      /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。与 order_id 二选一。 */
      out_order_no: string
    }
)
export type BrandSharingReceiverDeleteParams = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 品牌主的应用 ID。PERSONAL_SUB_OPENID 必填。 */
  sub_appid?: string
  /** 接收方身份，须与账号类型一致。 */
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  /** 商户号、服务商 AppID 下的 OpenID 或品牌主 AppID 下的 OpenID。 */
  account: string
} & (
  { type: 'PERSONAL_SUB_OPENID'; sub_appid: string } | { type: 'MERCHANT_ID' | 'PERSONAL_OPENID' }
)
export type BrandSharingReceiverAddParams = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 品牌主的应用 ID。PERSONAL_SUB_OPENID 必填。 */
  sub_appid?: string
  /** 接收方身份，须与账号类型一致。 */
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  /** 商户号、服务商 AppID 下的 OpenID 或品牌主 AppID 下的 OpenID。 */
  account: string
  /** 传明文，SDK 使用平台公钥加密。商户号接收方必填全称，个人姓名可选。 */
  name?: string
  /** 接收方与品牌主的关系。 */
  relation_type: 'SUPPLIER' | 'DISTRIBUTOR' | 'SERVICE_PROVIDER' | 'PLATFORM' | 'STAFF' | 'OTHERS'
} & (
  { type: 'PERSONAL_SUB_OPENID'; sub_appid: string } | { type: 'MERCHANT_ID' | 'PERSONAL_OPENID' }
) &
  ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID' })
export type BrandMemberValidity = {
  /** 固定起止时间、领取后自然天数或永久有效。 */
  type: 'FIX_TIME_RANGE' | 'FIX_TERM' | 'PERMANENT'
  /** 绝对有效期的开始时间，使用 RFC 3339。 */
  available_begin_time?: string
  /** 绝对有效期的结束时间，使用 RFC 3339。 */
  available_end_time?: string
  /** 相对有效期的自然天数，1 至 10958。 */
  available_day_after_receive?: number
} & (
  | {
      type: 'PERMANENT'
      available_begin_time?: never
      available_end_time?: never
      available_day_after_receive?: never
    }
  | {
      type: 'FIX_TIME_RANGE'
      available_begin_time: string
      available_end_time: string
      available_day_after_receive?: never
    }
  | {
      type: 'FIX_TERM'
      available_day_after_receive: number
      available_begin_time?: never
      available_end_time?: never
    }
)
export type BrandMemberJump = {
  /** 已与品牌绑定的小程序 AppID。 */
  jump_appid: string
  /** 小程序页面路径。 */
  jump_path: string
}
export type BrandMemberPurchaseJump = {
  /** 付费会员价格，单位为分。 */
  price: number
  /** 已与品牌绑定的小程序 AppID。 */
  jump_appid: string
  /** 小程序页面路径。 */
  jump_path: string
}
export type BrandMemberCustomField = {
  type: 'CHECK_BOX' | 'RADIO'
  name: string
  /** 可选值 1 至 10 项，每项最多 8 个字符。 */
  values: Array<string>
}
export type BrandMemberForm = {
  /** 平台通用开卡字段，不得重复。 */
  common_field_list?: Array<
    | 'USER_FORM_FLAG_SEX'
    | 'USER_FORM_FLAG_NAME'
    | 'USER_FORM_FLAG_BIRTHDAY'
    | 'USER_FORM_FLAG_ADDRESS'
    | 'USER_FORM_FLAG_EMAIL'
    | 'USER_FORM_FLAG_CITY'
  >
  /** 商家自定义开卡项，最多一项。 */
  custom_field_list?: Array<BrandMemberCustomField>
}
export type BrandMemberCardCreateParams = {
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 与品牌绑定、用于获取会员 OpenID 的应用。 */
  appid: string
  /** 当前仅支持创建普通会员卡 NORMAL。 */
  card_type: 'NORMAL'
  /** 卡名称，最多 10 个字符。 */
  card_title: string
  /** 系统分配或商家分配会员卡号。 */
  code_mode?: 'SYSTEM_ALLOCATE' | 'MERCHANT_ALLOCATE'
  /** 点击卡面时跳转的会员中心。 */
  member_information: BrandMemberJump
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 用户主动入会时必需的会员权益说明。 */
  benefits?: string
  /** 由商家接收开卡等事件的 HTTPS 回调地址。 */
  notify_url?: string
  /** 是否置顶展示。 */
  need_pinned?: boolean
  /** 是否在卡面展示等级。 */
  need_display_level?: boolean
  /** 展示等级时的会员初始等级。 */
  init_level?: string
  /** 卡详情页展示的服务电话。 */
  service_phone?: string
  /** 主动入会时展示的纯文本协议，最多 20480 个字符。 */
  legal_agreement?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information?: BrandMemberValidity
  /** 启用积分功能时的小程序跳转信息。 */
  points_information?: BrandMemberJump
  /** 用户开卡时可填写的表单项。 */
  user_information?: BrandMemberForm
  /** 默认允许主动入会，需同时提供会员权益、通知地址和协议。仅用于导入时可显式设为 false。 */
  support_user_active_join?: boolean
  /** 是否为付费会员的独立标记。 */
  purchase_membership?: boolean
} & (
  | {
      /** 会员码展示方式，跳转小程序需提供跳转信息。 */
      code_type: 'JUMP_MINI_PROGRAM'
      /** 从会员码跳转到小程序。 */
      code_jump_information: BrandMemberJump
    }
  | {
      /** 会员码展示方式，跳转小程序需提供跳转信息。 */
      code_type?: 'NONE_CODE' | 'BAR_CODE' | 'QR_CODE' | 'BAR_CODE_AND_QR_CODE'
      /** 从会员码跳转到小程序。 */
      code_jump_information?: never
    }
) &
  (
    | { support_user_active_join: false }
    | {
        support_user_active_join?: true
        benefits: string
        notify_url: string
        legal_agreement: string
      }
  ) &
  (
    | { need_display_level: true; init_level: string }
    | { need_display_level?: false; init_level?: never }
  )
export type BrandMemberCardParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
}
export type BrandMemberCardListParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  state?: 'CARD_EFFECTIVE' | 'CARD_INVALID'
  /** 记录偏移量，从 0 开始。 */
  offset: number
  /** 每页 1 至 20 条。 */
  limit: number
}
export type BrandMemberCardUpdateParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 卡名称，最多 10 个字符。 */
  card_title?: string
  /** 点击卡面时跳转的会员中心。 */
  member_information?: BrandMemberJump
  /** 储值卡的小程序跳转信息。 */
  balance_information?: BrandMemberJump
  /** 付费卡价格和小程序跳转信息。 */
  purchase_information?: BrandMemberPurchaseJump
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 从会员码跳转到小程序。 */
  code_jump_information?: BrandMemberJump
  /** 用户主动入会时必需的会员权益说明。 */
  benefits?: string
  /** 由商家接收开卡等事件的 HTTPS 回调地址。 */
  notify_url?: string
  /** 是否置顶展示。 */
  need_pinned?: boolean
  /** 是否在卡面展示等级。 */
  need_display_level?: boolean
  /** 展示等级时的会员初始等级。 */
  init_level?: string
  /** 卡详情页展示的服务电话。 */
  service_phone?: string
  /** 主动入会时展示的纯文本协议，最多 20480 个字符。 */
  legal_agreement?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information?: BrandMemberValidity
  /** 启用积分功能时的小程序跳转信息。 */
  points_information?: BrandMemberJump
  /** 调整开卡时可填写的表单项。 */
  user_information?: BrandMemberForm
  /** 省略保留原设置，开启时须已配置或本次补齐权益、回调地址和协议。 */
  support_user_active_join?: boolean
  /** 是否为付费会员的独立标记。 */
  purchase_membership?: boolean
} & (
  | { card_title: string }
  | { member_information: BrandMemberJump }
  | { balance_information: BrandMemberJump }
  | { purchase_information: BrandMemberPurchaseJump }
  | { card_color: string }
  | { card_picture_url: string }
  | { code_jump_information: BrandMemberJump }
  | { benefits: string }
  | { notify_url: string }
  | { need_pinned: boolean }
  | { need_display_level: boolean }
  | { init_level: string }
  | { service_phone: string }
  | { legal_agreement: string }
  | { valid_date_information: BrandMemberValidity }
  | { points_information: BrandMemberJump }
  | { user_information: BrandMemberForm }
  | { support_user_active_join: boolean }
  | { purchase_membership: boolean }
)
export type BrandMemberPersonalField = {
  name:
    | 'USER_FORM_FLAG_SEX'
    | 'USER_FORM_FLAG_NAME'
    | 'USER_FORM_FLAG_BIRTHDAY'
    | 'USER_FORM_FLAG_ADDRESS'
    | 'USER_FORM_FLAG_EMAIL'
    | 'USER_FORM_FLAG_CITY'
  /** 用户填入的明文，SDK 负责加解密。 */
  value: string
}
export type BrandMemberChoice = {
  name: string
  /** 用户选择的值，每项明文最多 8 个字符，SDK 逐项加解密。 */
  user_chosen_values: Array<string>
}
export type BrandMemberPersonalInfo = {
  /** 平台通用开卡字段，不得重复。 */
  common_field_list?: Array<BrandMemberPersonalField>
  /** 商家自定义开卡项，最多一项。 */
  custom_field_list?: Array<BrandMemberChoice>
}
export type BrandMemberUserCardParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
}
export type BrandMemberUserCardListParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 待激活、生效、过期或作废。 */
  user_card_state?: 'UNACTIVATED' | 'EFFECTIVE' | 'EXPIRED' | 'INVALID'
  /** 记录偏移量，从 0 开始。 */
  offset: number
  /** 每页 1 至 20 条。 */
  limit: number
}
export type BrandMemberUserCardUpdateParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 会员手机号，SDK 负责请求加密和响应验签后的解密。 */
  phone_number?: string
  /** 用户的当前会员等级。 */
  level?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information?: BrandMemberValidity
  /** 会员资料。 */
  user_information?: BrandMemberPersonalInfo
  /** 商家自定义数据包，最多 256 个字符。 */
  attach?: string
} & (
  | { card_color: string }
  | { card_picture_url: string }
  | { phone_number: string }
  | { level: string }
  | { valid_date_information: BrandMemberValidity }
  | { user_information: BrandMemberPersonalInfo }
  | { attach: string }
)
export type BrandMemberUserCardInvalidateParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 用户卡作废原因。 */
  invalid_reason?: string
}
export type BrandMemberUserCardImportParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 导入时必须由商家提供唯一卡号，系统分配模式也须填写。 */
  user_card_code: string
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 会员手机号，SDK 负责请求加密和响应验签后的解密。 */
  phone_number?: string
  /** 用户的当前会员等级。 */
  level?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information?: BrandMemberValidity
  /** 会员资料。 */
  user_information?: BrandMemberPersonalInfo
  /** 相对有效期导入时必填，领取时间须早于当前时间。 */
  pickup_time?: string
} & (
  | { valid_date_information: { type: 'FIX_TERM' }; pickup_time: string }
  | { valid_date_information?: { type: 'PERMANENT' | 'FIX_TIME_RANGE' } }
)
export type BrandMemberUserCardConfirmParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 会员手机号，SDK 负责请求加密和响应验签后的解密。 */
  phone_number?: string
  /** 用户的当前会员等级。 */
  level?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information?: BrandMemberValidity
  /** 会员资料。 */
  user_information?: BrandMemberPersonalInfo
  /** 商家自定义数据包，最多 256 个字符。 */
  attach?: string
  /** 开卡成功、失败或已经通过其他渠道入会。 */
  user_card_confirm_state: 'CREATE_CARD_SUCCESS' | 'CREATE_CARD_FAIL' | 'CREATE_CARD_ALREADY_EXISTS'
}
export type BrandMemberPreAuthTokenParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
}
export type BrandMemberFeedCreateParams = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 会员动态内容，例如 15_1200_1。 */
  cell: string
}
export type BrandMemberExchangeConfirmParams = {
  /** 验签解密后取得的积分兑券记录 ID。 */
  record_id: string
  /** 积分兑券模板 ID。 */
  exchange_coupon_template_id: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
} & (
  | {
      /** 商家兑券决策，拒绝时必须给出原因。 */
      result: 'POINT_EXCHANGE_COUPON_REJECT'
      /** 商家拒绝兑券的原因。 */
      reject_reason: string
    }
  | {
      /** 商家兑券决策，拒绝时必须给出原因。 */
      result: 'POINT_EXCHANGE_COUPON_ALLOW'
      /** 商家拒绝兑券的原因。 */
      reject_reason?: never
    }
)
export type BrandMemberPointsSyncParams = {
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 会员当前积分余额。 */
  point_balance: number
}
export type BrandMemberSingleCouponRule = {
  /** 商品券 ID。 */
  product_coupon_id?: string
  /** 券批次 ID。 */
  stock_id: string
}
export type BrandMemberMultiCouponRule = {
  /** 商品券 ID。 */
  product_coupon_id?: string
  /** 多次优惠商品券的批次组 ID。 */
  stock_bundle_id?: string
  /** 券批次 ID。 */
  stock_id?: string
}
export type BrandMemberGiftStock = {
  /** 商品券 ID。 */
  product_coupon_id: string
  /** 券批次 ID。 */
  stock_id: string
}
export type BrandMemberGiftRule = {
  /** 按轮次填写 2 至 15 个不重复的批次。 */
  stock_list: Array<BrandMemberGiftStock>
  /** 活动图片上传后获得的地址。 */
  image: string
  /** 优惠名称，最多 11 个字符。 */
  promotion_name: string
  /** 使用说明，最多 1000 个字符。 */
  remark?: string
}
export type BrandMemberDiscountActivityCreateParams = {
  /** 同一品牌内唯一，同号同参返回已创建的活动。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 活动名称，最多 27 个字符。 */
  name: string
  /** 活动开始时间，创建新活动时须晚于当前时间。 */
  begin_time: string
  /** 活动结束时间，活动至少持续 7 天。 */
  end_time: string
  /** 活动库存 1 至 10 亿，须核对关联券批次的剩余库存。 */
  quota: number
  /** 按单券、多次优惠或会员有礼三种玩法选择相应规则。 */
  activity_type: 'SINGLE_COUPON' | 'MULTI_COUPON' | 'MEMBER_GIFT'
  /** 会员有礼仅支持商家私域场景。 */
  scene: 'UNLIMITED' | 'MERCHANT_OWNED'
  /** 商家券或商品券。 */
  gift_coupon_type: 'BUSI_FAVOR' | 'PRODUCT_COUPON'
  /** 会员有礼活动允许领券的用户范围。 */
  activity_gift_rule?: 'MEMBER_ONLY' | 'NEW_MEMBER_JOIN' | 'ALL_USERS'
  /** 单券规则。商品券须同时指定商品券 ID 和批次 ID。 */
  single_coupon_rule?: BrandMemberSingleCouponRule
  /** 商家券指定批次，商品券指定商品券 ID 和批次组。 */
  multi_coupon_rule?: BrandMemberMultiCouponRule
  /** 会员有礼的商品券批次和活动展示配置。 */
  member_gift_rule?: BrandMemberGiftRule
} & (
  | ({
      activity_type: 'SINGLE_COUPON'
      multi_coupon_rule?: never
      member_gift_rule?: never
      activity_gift_rule?: never
    } & (
      | {
          gift_coupon_type: 'BUSI_FAVOR'
          single_coupon_rule: { stock_id: string; product_coupon_id?: never }
        }
      | {
          gift_coupon_type: 'PRODUCT_COUPON'
          single_coupon_rule: { stock_id: string; product_coupon_id: string }
        }
    ))
  | ({
      activity_type: 'MULTI_COUPON'
      single_coupon_rule?: never
      member_gift_rule?: never
      activity_gift_rule?: never
    } & (
      | {
          gift_coupon_type: 'BUSI_FAVOR'
          multi_coupon_rule: {
            stock_id: string
            product_coupon_id?: never
            stock_bundle_id?: never
          }
        }
      | {
          gift_coupon_type: 'PRODUCT_COUPON'
          multi_coupon_rule: {
            stock_id?: never
            product_coupon_id: string
            stock_bundle_id: string
          }
        }
    ))
  | {
      activity_type: 'MEMBER_GIFT'
      scene: 'MERCHANT_OWNED'
      gift_coupon_type: 'PRODUCT_COUPON'
      activity_gift_rule: 'MEMBER_ONLY' | 'NEW_MEMBER_JOIN' | 'ALL_USERS'
      single_coupon_rule?: never
      multi_coupon_rule?: never
      member_gift_rule: BrandMemberGiftRule
    }
)
export type MemberCardGuide = {
  staff_name: string
  /** 营销图片上传返回的 HTTPS 地址，头像须 120×120，图片小于 1 MiB。 */
  head_image_url: string
  contact_information_name?: string
  contact_information_value?: string
  phone_number?: string
}
export type PartnerMemberCardGuide = {
  staff_name: string
  /** 营销图片上传返回的 HTTPS 地址，头像须 120×120，图片小于 1 MiB。 */
  head_image_url: string
  contact_information_name?: string
  contact_information_value?: string
  phone_number?: string
}
export type MemberCardRightsParams = {
  /** 微信会员卡模板 ID，使用 membercard-open 接口。 */
  card_id: string
  /** 用户持有的微信会员卡 Code。 */
  code: string
  /** 唯一业务单号，提交前持久化请求，避免重复调整积分。 */
  out_request_no: string
  /** 变更前积分。 */
  before_bonus_value?: number
  /** 变更后的积分余额。 */
  bonus_value?: number
  /** 积分变化值，扣减传负数。三项同时提交时必须等于变更后减变更前。 */
  add_bonus_value?: number
  /** 积分变更时是否通知，默认 true。 */
  need_inform_bonus?: boolean
  /** 会员专享价栏目文案。 */
  member_price_word?: string
  /** 发票栏跳转文案。 */
  fapiao_jump_word?: string
  /** 会员专属咨询信息。 */
  guide?: MemberCardGuide
} & (
  | { before_bonus_value: number }
  | { bonus_value: number }
  | { add_bonus_value: number }
  | { member_price_word: string }
  | { fapiao_jump_word: string }
  | { guide: NonNullable<MemberCardGuide> }
)
export type PartnerMemberCardRightsParams = {
  /** 微信会员卡模板 ID，使用 membercard-open 接口。 */
  card_id: string
  /** 用户持有的微信会员卡 Code。 */
  code: string
  /** 唯一业务单号，提交前持久化请求，避免重复调整积分。 */
  out_request_no: string
  /** 变更前积分。 */
  before_bonus_value?: number
  /** 变更后的积分余额。 */
  bonus_value?: number
  /** 积分变化值，扣减传负数。三项同时提交时必须等于变更后减变更前。 */
  add_bonus_value?: number
  /** 积分变更时是否通知，默认 true。 */
  need_inform_bonus?: boolean
  /** 会员专享价栏目文案。 */
  member_price_word?: string
  /** 发票栏跳转文案。 */
  fapiao_jump_word?: string
  /** 会员专属咨询信息。 */
  guide?: PartnerMemberCardGuide
} & (
  | { before_bonus_value: number }
  | { bonus_value: number }
  | { add_bonus_value: number }
  | { member_price_word: string }
  | { fapiao_jump_word: string }
  | { guide: NonNullable<PartnerMemberCardGuide> }
)
export type GoldPlanChangeParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  operation_type: 'OPEN' | 'CLOSE'
  /** 未指定时仅对 JSAPI 生效。 */
  operation_pay_scene?: 'JSAPI_AND_MINIPROGRAM' | 'JSAPI' | 'MINIPROGRAM'
}
export type GoldPlanReceiptParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  operation_type: 'OPEN' | 'CLOSE'
}
export type GoldPlanFilterParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 传入 1 至 3 项会覆盖原标签，清空请在商户平台操作。 */
  advertising_industry_filters: Array<
    | 'E_COMMERCE'
    | 'LOVE_MARRIAGE'
    | 'POTOGRAPHY'
    | 'EDUCATION'
    | 'FINANCE'
    | 'TOURISM'
    | 'SKINCARE'
    | 'FOOD'
    | 'SPORT'
    | 'JEWELRY_WATCH'
    | 'HEALTHCARE'
    | 'BUSSINESS'
    | 'PARENTING'
    | 'CATERING'
    | 'RETAIL'
    | 'SERVICES'
    | 'LAW'
    | 'ESTATE'
    | 'TRANSPORTATION'
    | 'ENERGY_SAVING'
    | 'SECURITY'
    | 'BUILDING_MATERIAL'
    | 'COMMUNICATION'
    | 'MERCHANDISE'
    | 'ASSOCIATION'
    | 'COMMUNITY'
    | 'ONLINE_AVR'
    | 'WE_MEDIA'
    | 'CAR'
    | 'SOFTWARE'
    | 'GAME'
    | 'CLOTHING'
    | 'INDUSTY'
    | 'AGRICULTURE'
    | 'PUBLISHING_MEDIA'
    | 'HOME_DIGITAL'
  >
}
export type GoldPlanOpenAdsParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 传入 1 至 3 项会覆盖原标签，清空请在商户平台操作。 */
  advertising_industry_filters?: Array<
    | 'E_COMMERCE'
    | 'LOVE_MARRIAGE'
    | 'POTOGRAPHY'
    | 'EDUCATION'
    | 'FINANCE'
    | 'TOURISM'
    | 'SKINCARE'
    | 'FOOD'
    | 'SPORT'
    | 'JEWELRY_WATCH'
    | 'HEALTHCARE'
    | 'BUSSINESS'
    | 'PARENTING'
    | 'CATERING'
    | 'RETAIL'
    | 'SERVICES'
    | 'LAW'
    | 'ESTATE'
    | 'TRANSPORTATION'
    | 'ENERGY_SAVING'
    | 'SECURITY'
    | 'BUILDING_MATERIAL'
    | 'COMMUNICATION'
    | 'MERCHANDISE'
    | 'ASSOCIATION'
    | 'COMMUNITY'
    | 'ONLINE_AVR'
    | 'WE_MEDIA'
    | 'CAR'
    | 'SOFTWARE'
    | 'GAME'
    | 'CLOTHING'
    | 'INDUSTY'
    | 'AGRICULTURE'
    | 'PUBLISHING_MEDIA'
    | 'HOME_DIGITAL'
  >
}
export type GoldPlanCloseAdsParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type DeliveryPlanCreateParams = {
  /** 按品牌去重，使用 6 至 40 位字母、数字、短横线或下划线。 */
  out_request_no: string
  brand_id: string
  product_coupon_id: string
  stock_id?: string
  /** 仅单券可复用商品券名称、库存、限额和投放起止时间。多次优惠必须自定义。 */
  reuse_coupon_config: boolean
  plan_name?: string
  /** 投放库存不得低于 10000，且不可超过券可用库存。 */
  total_count?: number
  user_limit?: number
  daily_limit?: number
  /** 晚于当前时间和批次开始时间。 */
  delivery_start_time?: string
  /** 预留领券等待天数和可用天数，在批次结束前停止投放。 */
  delivery_end_time?: string
  recommend_word?: string
  /** 默认 SINGLE 传 stock_id，多次优惠传 stock_bundle_id。 */
  usage_mode?: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
  stock_bundle_id?: string
  /** 仅未核销的券过期后释放用户领取次数，未设置时不释放。 */
  exclude_expired_coupon_from_limit?: boolean
} & (
  | { usage_mode?: 'SINGLE'; stock_id: string; stock_bundle_id?: never }
  | {
      usage_mode: 'PROGRESSIVE_BUNDLE'
      stock_bundle_id: string
      stock_id?: never
      reuse_coupon_config: false
    }
) &
  (
    | {
        reuse_coupon_config: true
        usage_mode?: 'SINGLE'
        plan_name?: never
        total_count?: never
        daily_limit?: never
        user_limit?: never
        delivery_start_time?: never
        delivery_end_time?: never
      }
    | {
        reuse_coupon_config: false
        plan_name: string
        total_count: number
        daily_limit: number
        user_limit: number
        delivery_start_time: string
        delivery_end_time: string
      }
  )
export type DeliveryPlanListParams = {
  brand_id: string
  /** 每页 1 至 50 条，默认 10 条。 */
  page_size?: number
  offset?: number
  plan_state?: 'CREATED' | 'TERMINATED' | 'EXPIRED' | 'DELIVERING' | 'PAUSED'
  /** 查询使用带 AUDIT_ 前缀的审核状态，通知中的审核状态不带该前缀。 */
  audit_state?: 'AUDIT_INITIAL' | 'AUDIT_PROCESSING' | 'AUDIT_PASSED' | 'AUDIT_REJECTED'
  plan_id?: string
}
export type DeliveryPlanChanges = {
  /** 改名触发审核。 */
  plan_name?: string
  total_count?: number
  user_limit?: number
  daily_limit?: number
  /** 仅可延长，且不能超过批次允许的最晚时间。 */
  delivery_end_time?: string
  /** 最多 9 个中文字符或 18 个英文字符。复用券信息时仅能修改此项。 */
  recommend_word?: string
} & (
  | { plan_name: string }
  | { total_count: number }
  | { daily_limit: number }
  | { user_limit: number }
  | { delivery_end_time: string }
  | { recommend_word: string }
)
export type DeliveryPlanUpdateParams = {
  plan_id: string
  modify_content: DeliveryPlanChanges
  out_request_no: string
}
export type DeliveryPlanTerminateParams = {
  plan_id: string
}
export type DeliveryPlanCallbackParams = {
  /** 回调地址按签名服务商配置。投放状态或审核状态变更时接收通知。 */
  notify_url: string
}
export type ProductCouponUploadParams = {
  /** JPG、BMP 或 PNG 文件名，最多 150 个字符。 */
  filename: string
  /** 图片字节，最大 2 MiB，SDK 计算摘要并签名。 */
  file: Uint8Array
}
export type ProductCouponChoice = {
  name: string
  price: number
  count: number
  image_url?: string
  mini_program_appid?: string
  mini_program_path?: string
} & (
  | { mini_program_appid: string; mini_program_path: string }
  | { mini_program_appid?: never; mini_program_path?: never }
)
export type ProductCouponPackage = {
  name: string
  pick_count: number
  choice_list: Array<ProductCouponChoice>
}
export type ProductCouponDisplay = {
  name: string
  /** 商品券图片上传所得地址。省略时由平台生成。 */
  image_url?: string
  /** 专用上传的商品券背景图。 */
  background_url: string
  /** 商品详情图最多 8 张。 */
  detail_image_url_list?: Array<string>
  original_price?: number
  /** 指定商品券必填，最多 50 个组合。 */
  combo_package_list?: Array<ProductCouponPackage>
}
export type ProductCouponSingle = {
  normal_coupon?: ProductStockNormal
  discount_coupon?: ProductStockDiscount
} & (
  | { normal_coupon?: never; discount_coupon: ProductStockDiscount }
  | { normal_coupon: ProductStockNormal; discount_coupon?: never }
)
export type ProductCouponProgressive = {
  /** 应与批次组的阶梯数相同，3 至 15 次。 */
  count: number
  /** 按自然日计算，0 至 7 天。默认 0 表示不限制。 */
  interval_days?: number
}
export type ProductCouponDisplayUpdate = {
  name: string
  image_url: string
  background_url: string
  detail_image_url_list?: Array<string>
  original_price?: number
  combo_package_list?: Array<ProductCouponPackage>
}
export type ProductCouponCreateParams = {
  /** 按品牌唯一，使用 6 至 40 位字母、数字、短横线或下划线。 */
  out_request_no: string
  /** ALL 全场、CATEGORY 品类、SINGLE 指定商品。仅指定商品可兑换。 */
  scope: 'ALL' | 'SINGLE' | 'CATEGORY'
  type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  /** 单券传 stock，多次优惠传 stock_bundle 与使用次数。 */
  usage_mode: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
  /** 单券全场或品类优惠在此配置。指定商品的优惠改在批次中配置。 */
  single_usage_info?: ProductCouponSingle
  progressive_bundle_usage_info?: ProductCouponProgressive
  display_info: ProductCouponDisplay
  out_product_no?: string
  stock?: ProductStockConfig
  stock_bundle?: ProductStockBundleConfig
  brand_id: string
  /** 仅限单品或品类。最多 100 个商品编码，每项最多 20 位字母或数字。 */
  available_product_no_list?: Array<string>
  /** 仅支持 FREE，不配置交易信息。 */
  business_mode?: 'FREE'
} & (
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'NORMAL'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressive
      stock?: never
      stock_bundle: { progressive_bundle_usage_rule: { normal_coupon_list: ProductStockNormal[] } }
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock_bundle?: never
      stock: { single_usage_rule: { normal_coupon: ProductStockNormal } }
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info: { normal_coupon: ProductStockNormal }
      stock_bundle?: never
      stock: {
        single_usage_rule: {
          normal_coupon?: never
          discount_coupon?: never
          exchange_coupon?: never
        }
      }
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'DISCOUNT'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressive
      stock?: never
      stock_bundle: {
        progressive_bundle_usage_rule: { discount_coupon_list: ProductStockDiscount[] }
      }
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock_bundle?: never
      stock: { single_usage_rule: { discount_coupon: ProductStockDiscount } }
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info: { discount_coupon: ProductStockDiscount }
      stock_bundle?: never
      stock: {
        single_usage_rule: {
          normal_coupon?: never
          discount_coupon?: never
          exchange_coupon?: never
        }
      }
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'EXCHANGE'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressive
      stock?: never
      stock_bundle: {
        progressive_bundle_usage_rule: { exchange_coupon_list: ProductStockExchange[] }
      }
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'EXCHANGE'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock_bundle?: never
      stock: { single_usage_rule: { exchange_coupon: ProductStockExchange } }
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackage[] } })
)
export type ProductCouponGetParams = {
  product_coupon_id: string
  brand_id: string
}
export type ProductCouponUpdateParams = {
  product_coupon_id: string
  brand_id: string
  out_request_no: string
  /** 与非空商品编码列表至少提供一项。修改仅对新发的券生效。 */
  display_info?: ProductCouponDisplayUpdate
  /** 不填或空列表表示保留原编码。 */
  available_product_no_list?: Array<string>
} & ({ display_info: ProductCouponDisplayUpdate } | { available_product_no_list: string[] })
export type ProductCouponDeactivateParams = {
  product_coupon_id: string
  brand_id: string
  out_request_no: string
  deactivate_reason: string
}
export type ProductCouponCallbackGetParams = Record<string, never>
export type ProductCouponCallbackSetParams = {
  /** 服务商名下所有品牌共用。先配置接收地址，再创建商品券。 */
  notify_url: string
}
export type ProductCouponCutOut = {
  image_url: string
}
export type ProductCouponCombine = {
  scope: 'ALL' | 'SINGLE' | 'CATEGORY'
  usage_mode: 'SINGLE'
  background_color?: string
} & (
  | {
      type: 'NORMAL'
      normal_coupon: ProductStockNormal
      discount_coupon?: never
      exchange_coupon?: never
    }
  | {
      type: 'DISCOUNT'
      normal_coupon?: never
      discount_coupon: ProductStockDiscount
      exchange_coupon?: never
    }
  | {
      type: 'EXCHANGE'
      normal_coupon?: never
      discount_coupon?: never
      exchange_coupon: ProductStockExchange
    }
) &
  ({ scope: 'SINGLE' } | { scope: 'ALL' | 'CATEGORY'; type: 'NORMAL' | 'DISCOUNT' })
export type ProductCouponImageTaskParams = {
  brand_id: string
  /** 服务商维度唯一，6 至 40 位数字、字母、下划线或短横线。 */
  task_id: string
  image_generation_type: 'COMBINE_IMAGE' | 'CUT_OUT'
}
export type ProductCouponImageCreateParams = {
  brand_id: string
  task_id: string
} & (
  | {
      image_generation_type: 'COMBINE_IMAGE'
      combine_image: ProductCouponCombine
      cut_out?: never
    }
  | {
      image_generation_type: 'CUT_OUT'
      combine_image?: never
      cut_out: ProductCouponCutOut
    }
)
export type ProductStockDayPeriod = {
  /** 当日零点起算的秒数，须早于结束时刻。 */
  begin_time: number
  /** 当日零点起算的秒数，最大为 86399。 */
  end_time: number
}
export type ProductStockWeekly = {
  /** 可用的星期数，不可重复。 */
  day_list: Array<
    'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'
  >
  /** 最多三个当天有效时段，省略时全天有效。 */
  day_period_list?: Array<ProductStockDayPeriod>
}
export type ProductStockInterval = {
  begin_time: string
  end_time: string
}
export type ProductStockPeriod = {
  /** 批次起始时间，RFC 3339。创建时最晚为当前时间后 90 天。 */
  available_begin_time: string
  /** 批次截止时间，最长有效期 366 天。 */
  available_end_time: string
  /** 券生效后的可用天数，最多 365 天。 */
  available_days?: number
  /** 领券后等待天数，最多 30 天，须同时提供可用天数。 */
  wait_days_after_receive?: number
  /** 每周固定时段，可与按天有效期取交集。 */
  weekly_available_period?: ProductStockWeekly
  /** 最多两个不重叠区间，不能叠加按天、按周或按秒规则。 */
  irregular_available_period_list?: Array<ProductStockInterval>
  /** 立即生效的秒数，整小时且最多 86400 秒，与其他细分规则互斥。 */
  available_seconds?: number
} & (
  | {
      available_seconds: number
      irregular_available_period_list?: never
      available_days?: never
      wait_days_after_receive?: never
      weekly_available_period?: never
    }
  | {
      irregular_available_period_list: ProductStockInterval[]
      available_seconds?: never
      available_days?: never
      wait_days_after_receive?: never
      weekly_available_period?: never
    }
  | ({ available_seconds?: never; irregular_available_period_list?: never } & (
      { available_days: number } | { wait_days_after_receive?: never }
    ))
)
export type ProductStockNormal = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 减免金额，单位为分。 */
  discount_amount: number
}
export type ProductStockDiscount = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 减免百分比，30 表示减免 30%，即七折。 */
  percent_off: number
}
export type ProductStockExchange = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 兑换金额，单位为分，可为 0。 */
  exchange_price: number
}
export type ProductStockSingleRule = {
  coupon_available_period: ProductStockPeriod
  /** 满减规则，单券全场或品类优惠从商品券继承。 */
  normal_coupon?: ProductStockNormal
  /** 折扣规则，单券全场或品类优惠从商品券继承。 */
  discount_coupon?: ProductStockDiscount
  /** 兑换规则，仅部分商品适用。 */
  exchange_coupon?: ProductStockExchange
} & (
  | { normal_coupon?: ProductStockNormal; discount_coupon?: never; exchange_coupon?: never }
  | { normal_coupon?: never; discount_coupon: ProductStockDiscount; exchange_coupon?: never }
  | { normal_coupon?: never; discount_coupon?: never; exchange_coupon: ProductStockExchange }
)
export type ProductStockSendRule = {
  /** 总发放次数上限，最多一亿次。 */
  max_count: number
  /** 每日发放次数上限，最多一亿次。批次组仅首轮受限。 */
  max_count_per_day?: number
  /** 每位用户可领次数，最多 100 次。 */
  max_count_per_user: number
}
export type ProductStockStoreDisplay = {
  description: string
  mini_program_appid?: string
  mini_program_path?: string
} & (
  | { mini_program_appid: string; mini_program_path: string }
  | { mini_program_appid?: never; mini_program_path?: never }
)
export type ProductStockUsage = {
  /** 核销方式，投放计划暂不支持 OFFLINE。 */
  coupon_usage_method_list: Array<'OFFLINE' | 'MINI_PROGRAM' | 'APP' | 'PAYMENT_CODE'>
  /** 支持小程序核销时填写已绑定的小程序 AppID。 */
  mini_program_appid?: string
  /** 须与小程序 AppID 同传。 */
  mini_program_path?: string
  app_path?: string
  /** 券核销规则说明，最多 1000 字。 */
  usage_description: string
  coupon_available_store_info?: ProductStockStoreDisplay
  /** APP 核销填写跳转方式，H5 填写 app_path，口令链接填写 passcode_link。 */
  app_jump_type?: 'H5' | 'PASSCODE_LINK' | 'USAGE_GUIDE'
  passcode_link?: string
} & (
  | { mini_program_appid: string; mini_program_path: string }
  | {
      coupon_usage_method_list: Array<'OFFLINE' | 'APP' | 'PAYMENT_CODE'>
      mini_program_appid?: never
      mini_program_path?: never
    }
) &
  (
    | {
        coupon_usage_method_list: Array<'OFFLINE' | 'MINI_PROGRAM' | 'PAYMENT_CODE'>
        app_jump_type?: never
        app_path?: never
        passcode_link?: never
      }
    | { app_jump_type: 'USAGE_GUIDE'; app_path?: never; passcode_link?: never }
    | { app_jump_type: 'H5'; app_path: string; passcode_link?: never }
    | { app_jump_type: 'PASSCODE_LINK'; app_path?: never; passcode_link: string }
  )
export type ProductStockMiniProgram = {
  appid: string
  path: string
  entrance_wording: string
  guidance_wording: string
}
export type ProductStockOfficialAccount = {
  appid: string
}
export type ProductStockDisplay = {
  /** 隐藏、条形码或二维码。 */
  code_display_mode: 'INVISIBLE' | 'BARCODE' | 'QRCODE'
  /** 卡包背景色名称，默认 Color020。 */
  background_color?: string
  entrance_mini_program?: ProductStockMiniProgram
  entrance_official_account?: ProductStockOfficialAccount
}
export type ProductStockNotify = {
  /** 品牌或服务商绑定的应用，用于计算事件通知中的用户 OpenID。 */
  notify_appid: string
}
export type ProductStockStore = {
  /** 品牌门店 ID。 */
  store_id: string
}
export type ProductStockBundleRule = {
  coupon_available_period: ProductStockPeriod
} & (
  | {
      /** 按轮次排列。除首轮外，减免金额不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      normal_coupon_list: Array<ProductStockNormal>
      /** 按轮次排列。除首轮外，减免百分比不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      discount_coupon_list?: never
      /** 按轮次排列。除首轮外，兑换价不得逐轮升高。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      exchange_coupon_list?: never
    }
  | {
      /** 按轮次排列。除首轮外，减免金额不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      normal_coupon_list?: never
      /** 按轮次排列。除首轮外，减免百分比不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      discount_coupon_list: Array<ProductStockDiscount>
      /** 按轮次排列。除首轮外，兑换价不得逐轮升高。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      exchange_coupon_list?: never
    }
  | {
      /** 按轮次排列。除首轮外，减免金额不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      normal_coupon_list?: never
      /** 按轮次排列。除首轮外，减免百分比不得逐轮降低。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      discount_coupon_list?: never
      /** 按轮次排列。除首轮外，兑换价不得逐轮升高。normal_coupon_list、discount_coupon_list、exchange_coupon_list 中只能指定一个。 */
      exchange_coupon_list: Array<ProductStockExchange>
    }
)
export type ProductStockConfig = {
  /** 品牌内部备注，最多 20 字。 */
  remark?: string
  /** API_ASSIGN 仅支持品牌方自行发券。 */
  coupon_code_mode: 'WECHATPAY' | 'UPLOAD' | 'API_ASSIGN'
  stock_send_rule: ProductStockSendRule
  single_usage_rule: ProductStockSingleRule
  usage_rule_display_info: ProductStockUsage
  coupon_display_info: ProductStockDisplay
  notify_config: ProductStockNotify
  /** 特定门店模式须在创建后另行关联门店。 */
  store_scope: 'NONE' | 'ALL' | 'SPECIFIC'
}
export type ProductStockCreateParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  stock: ProductStockConfig
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockUpdateParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  remark?: string
  usage_rule_display_info?: ProductStockUsage
  coupon_display_info?: ProductStockDisplay
  notify_config?: ProductStockNotify
  /** 新门店范围。展示变更不影响已发放的券。 */
  store_scope?: 'NONE' | 'ALL' | 'SPECIFIC'
  /** 已授权品牌 ID。 */
  brand_id: string
} & (
  | { remark: string }
  | { usage_rule_display_info: ProductStockUsage }
  | { coupon_display_info: ProductStockDisplay }
  | { notify_config: ProductStockNotify }
  | { store_scope: 'NONE' | 'ALL' | 'SPECIFIC' }
)
export type ProductStockStoresParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 仅 SPECIFIC 可调用，单次最多 200 个门店，服务端去重。 */
  store_list: Array<ProductStockStore>
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockBudgetParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 单次只改总预算或日预算，不能切换是否限制日预算。 */
  update_mode: 'MAX_COUNT' | 'MAX_COUNT_PER_DAY'
  /** 先查批次取得原总上限。 */
  current_max_count?: number
  /** 新总上限，不能小于已发放总数。 */
  target_max_count?: number
  /** 当前日上限。多次优惠读取首轮批次。 */
  current_max_count_per_day?: number
  /** 新日上限，多次优惠仅首轮受限。 */
  target_max_count_per_day?: number
  /** 已授权品牌 ID。 */
  brand_id: string
} & (
  | {
      update_mode: 'MAX_COUNT'
      current_max_count: number
      target_max_count: number
      current_max_count_per_day?: never
      target_max_count_per_day?: never
    }
  | {
      update_mode: 'MAX_COUNT_PER_DAY'
      current_max_count_per_day: number
      target_max_count_per_day: number
      current_max_count?: never
      target_max_count?: never
    }
)
export type ProductStockBundleConfig = {
  /** 品牌内部备注，最多 20 字。 */
  remark?: string
  /** 批次组仅支持微信支付生成或商户预上传。 */
  coupon_code_mode: 'WECHATPAY' | 'UPLOAD'
  stock_send_rule: ProductStockSendRule
  progressive_bundle_usage_rule: ProductStockBundleRule
  usage_rule_display_info: ProductStockUsage
  coupon_display_info: ProductStockDisplay
  notify_config: ProductStockNotify
  /** 特定门店模式须在创建后另行关联门店。 */
  store_scope: 'NONE' | 'ALL' | 'SPECIFIC'
}
export type ProductStockBundleCreateParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  stock_bundle: ProductStockBundleConfig
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockBundleUpdateParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  remark?: string
  usage_rule_display_info?: ProductStockUsage
  coupon_display_info?: ProductStockDisplay
  notify_config?: ProductStockNotify
  /** 新门店范围。展示变更不影响已发放的券。 */
  store_scope?: 'NONE' | 'ALL' | 'SPECIFIC'
  /** 已授权品牌 ID。 */
  brand_id: string
} & (
  | { remark: string }
  | { usage_rule_display_info: ProductStockUsage }
  | { coupon_display_info: ProductStockDisplay }
  | { notify_config: ProductStockNotify }
  | { store_scope: 'NONE' | 'ALL' | 'SPECIFIC' }
)
export type ProductStockBundleStoresParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id: string
  /** 仅 SPECIFIC 可调用，单次最多 200 个门店，服务端去重。 */
  store_list: Array<ProductStockStore>
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockBundleBudgetParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 单次只改总预算或日预算，不能切换是否限制日预算。 */
  update_mode: 'MAX_COUNT' | 'MAX_COUNT_PER_DAY'
  /** 先查批次取得原总上限。 */
  current_max_count?: number
  /** 新总上限，不能小于已发放总数。 */
  target_max_count?: number
  /** 当前日上限。多次优惠读取首轮批次。 */
  current_max_count_per_day?: number
  /** 新日上限，多次优惠仅首轮受限。 */
  target_max_count_per_day?: number
  /** 已授权品牌 ID。 */
  brand_id: string
} & (
  | {
      update_mode: 'MAX_COUNT'
      current_max_count: number
      target_max_count: number
      current_max_count_per_day?: never
      target_max_count_per_day?: never
    }
  | {
      update_mode: 'MAX_COUNT_PER_DAY'
      current_max_count_per_day: number
      target_max_count_per_day: number
      current_max_count?: never
      target_max_count?: never
    }
)
export type ProductStockListParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 省略时查询全部状态。 */
  state?: 'AUDITING' | 'SENDING' | 'PAUSED' | 'STOPPED' | 'DEACTIVATED'
  /** 每页 1 至 50 个批次，默认 20。 */
  page_size?: number
  /** 续查时原样传递上一页 next_page_token，首次不传。 */
  page_token?: string
  /** 已授权品牌 ID。 */
  brand_id: string
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id?: string
}
export type ProductStockGetParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockDeactivateParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 最多 150 字。已领券的用户可以继续使用。 */
  deactivate_reason: string
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockStoreListParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 每页 1 至 200 个门店，默认 20。 */
  page_size?: number
  /** 续查时原样传递上一页 next_page_token，首次不传。 */
  page_token?: string
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductStockUploadCodesParams = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  /** 品牌内唯一的请求单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 预上传模式的券码列表，最多 200 个，每个最多 40 位字母、数字、短横线或下划线。 */
  code_list: Array<string>
  /** 已授权品牌 ID。 */
  brand_id: string
}
export type ProductUserTags = {
  /** 会员活动券可标记 MEMBER_ACTIVITY。 */
  coupon_tag_list?: Array<'MEMBER_ACTIVITY'>
}
export type ProductUserPayment = {
  /** 微信支付单号，与商户订单号至少填一项，同时填写时指向同一支付单。 */
  transaction_id?: string
  /** 核销对应的商户订单号。 */
  out_trade_no?: string
  /** 关联订单的下单商户号，传商户侧订单号时必填。 */
  mchid?: string
  /** 关联订单的子商户号，服务商模式传商户侧订单号时必填。 */
  sub_mchid?: string
} & ({ transaction_id: string; out_trade_no?: never } | { out_trade_no: string; mchid: string }) &
  ({ sub_mchid?: never } | { mchid: string })
export type ProductUserScorePayment = {
  /** 微信支付分服务单号，与商户服务订单号至少填一项。 */
  order_id?: string
  /** 商户服务订单号，仅允许数字、大小写字母、下划线、短横线和竖线。 */
  out_order_no?: string
  /** 关联订单的下单商户号，传商户侧订单号时必填。 */
  mchid?: string
  /** 关联订单的子商户号，服务商模式传商户侧订单号时必填。 */
  sub_mchid?: string
} & ({ order_id: string; out_order_no?: never } | { out_order_no: string; mchid: string }) &
  ({ sub_mchid?: never } | { mchid: string })
export type ProductUserPreSendParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 仅 API_ASSIGN 分配方式必填。至多 40 位字母、数字、下划线或短横线。 */
  coupon_code?: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 已授权的品牌 ID。 */
  brand_id: string
}
export type ProductUserSendParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 仅 API_ASSIGN 分配方式必填。至多 40 位字母、数字、下划线或短横线。 */
  coupon_code?: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTags
}
export type ProductUserGetParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
}
export type ProductUserConfirmParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一操作单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
}
export type ProductUserUseParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一操作单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 核销时间，带时区的 RFC 3339 日期时间。 */
  use_time: string
  /** 当前营业且归属同品牌的核销门店。 */
  store_id?: string
  /** 券实际抵扣金额，单位为分，可为零。 */
  saved_amount?: number
  /** 本次核销的商品编码，须在该券的可用范围内。 */
  use_product_no_list?: Array<string>
} & (
  | {
      /** 核销关联的微信支付单。与 associated_pay_score_order_info 二选一。 */
      associated_order_info: ProductUserPayment
      /** 核销关联的微信支付分服务单。与 associated_order_info 二选一。 */
      associated_pay_score_order_info?: never
    }
  | {
      /** 核销关联的微信支付单。与 associated_pay_score_order_info 二选一。 */
      associated_order_info?: never
      /** 核销关联的微信支付分服务单。与 associated_order_info 二选一。 */
      associated_pay_score_order_info: ProductUserScorePayment
    }
)
export type ProductUserListParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 按指定的商品券筛选，省略时查询品牌下所有商品券。 */
  product_coupon_id?: string
  /** 按指定的商品券批次筛选。 */
  stock_id?: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 券状态，CONFIRMING 表示待品牌方确认发放。 */
  coupon_state?:
    'CONFIRMING' | 'PENDING' | 'EFFECTIVE' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  /** 用户领券产生的券组 ID。 */
  user_coupon_bundle_id?: string
  /** 每页 1 至 50 条，默认 20 条。 */
  page_size?: number
  /** 首页省略，后续请求原样传入上一页的 next_page_token。 */
  page_token?: string
  /** 已授权的品牌 ID。 */
  brand_id: string
}
export type ProductUserDeactivateParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一操作单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason: string
}
export type ProductUserReturnParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次 ID，组内券也使用实际批次 ID。 */
  stock_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一操作单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
}
export type ProductUserBundleSendParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次组 ID。 */
  stock_bundle_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTags
}
export type ProductUserBundlePreSendParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次组 ID。 */
  stock_bundle_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌侧唯一预发券组单号，6 至 40 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
}
export type ProductUserBundleDeactivateParams = {
  /** 当前用户在传入的 appid 下的 OpenID。 */
  openid: string
  /** 所属品牌的商品券 ID。 */
  product_coupon_id: string
  /** 商品券下的批次组 ID。 */
  stock_bundle_id: string
  /** 用户 OpenID 对应的已绑定应用。 */
  appid: string
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 用户领券产生的券组 ID。 */
  user_coupon_bundle_id: string
  /** 品牌侧唯一操作单号，6 至 40 位字母、数字、下划线或短横线。 */
  out_request_no: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason: string
}
export type PayScoreOrderPayment = {
  name: string
  /** 项目合计金额，单位为分。无需再乘以 count。 */
  amount?: number
  description?: string
  count?: number
}
export type PayScoreOrderDiscount = {
  name: string
  description: string
  count?: number
}
export type PayScoreOrderTimeRange = {
  /** yyyyMMdd 或 yyyyMMddHHmmss。创单可用 OnAccept 表示确认时开始。 */
  start_time: string
  /** 按天可与开始日相同，按秒必须更晚。OnAccept 配合精确到秒的结束时间。 */
  end_time?: string
  start_time_remark?: string
  end_time_remark?: string
} & ({ end_time: string } | { end_time_remark?: never })
export type PayScoreOrderLocation = {
  start_location?: string
  end_location?: string
}
export type PayScoreOrderRisk = {
  /** 先享用 ESTIMATE_ORDER_COST。先免按场景使用押金、预付款或保证金。 */
  name: 'DEPOSIT' | 'ADVANCE' | 'CASH_DEPOSIT' | 'ESTIMATE_ORDER_COST'
  /** 风险金额，单位为分，不得超过服务 ID 上限。 */
  amount: number
  description?: string
}
export type PayScoreOrderDevice = {
  start_device_id?: string
  end_device_id?: string
  materiel_no?: string
}
export type PayScoreOrderCreateParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscount>
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range: PayScoreOrderTimeRange
  location?: PayScoreOrderLocation
  risk_fund: PayScoreOrderRisk
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url: string
  /** 固定为 true，可省略。 */
  need_user_confirm?: true
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PayScoreOrderGetParams = {
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
} & (
  | {
      /** 商户服务订单号，不能用作退款的 out_trade_no。与 query_id 二选一。 */
      out_order_no: string
      /** 支付分确认页返回的查单 ID，侧滑或点左上角返回时可能缺失。与 out_order_no 二选一。 */
      query_id?: never
    }
  | {
      /** 商户服务订单号，不能用作退款的 out_trade_no。与 query_id 二选一。 */
      out_order_no?: never
      /** 支付分确认页返回的查单 ID，侧滑或点左上角返回时可能缺失。与 out_order_no 二选一。 */
      query_id: string
    }
)
export type PayScoreOrderCancelParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id?: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason: string
}
export type PayScoreOrderFinalDiscount = {
  name: string
  description: string
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  count?: number
}
export type PayScoreOrderActualTimeRange = {
  /** yyyyMMdd 或 yyyyMMddHHmmss。完结时填写实际开始时间。 */
  start_time?: string
  /** 按天可与开始日相同，按秒必须更晚。OnAccept 配合精确到秒的结束时间。 */
  end_time?: string
  start_time_remark?: string
  end_time_remark?: string
} & ({ start_time: string } | { end_time: string }) &
  ({ start_time: string } | { start_time_remark?: never }) &
  ({ end_time: string } | { end_time_remark?: never })
export type PayScoreOrderEndLocation = {
  end_location?: string
}
export type PayScoreOrderCompleteParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments: Array<PayScoreOrderPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderFinalDiscount>
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount: number
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderActualTimeRange
  location?: PayScoreOrderEndLocation
  /** 需要分账时传 true，收款后资金将冻结。 */
  profit_sharing?: boolean
  goods_tag?: string
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PayScoreOrderAdjustmentDiscount = {
  name?: string
  description?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  count?: number
} & ({ name: string } | { amount: number } | { description: string } | { count: number })
export type PayScoreOrderModifyParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments: Array<PayScoreOrderPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderAdjustmentDiscount>
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount: number
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason: string
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PayScoreOrderSyncDetail = {
  /** 其他渠道实际收款时间，yyyyMMdd 或 yyyyMMddHHmmss。须晚于完结且不得超过调用时刻后 60 秒。 */
  paid_time: string
}
export type PayScoreOrderSyncParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 用户已通过其他渠道付款时同步。 */
  type: 'Order_Paid'
  detail: PayScoreOrderSyncDetail
}
export type PayScoreOrderPartnerPayment = {
  name?: string
  /** 项目合计金额，单位为分。无需再乘以 count。 */
  amount?: number
  description?: string
  count?: number
} & ({ name: string } | { amount: number } | { description: string } | { count: number })
export type PayScoreOrderPartnerTimeRange = {
  /** yyyyMMdd 或 yyyyMMddHHmmss。创单可用 OnAccept 表示确认时开始。 */
  start_time?: string
  /** 按天可与开始日相同，按秒必须更晚。OnAccept 配合精确到秒的结束时间。 */
  end_time?: string
  start_time_remark?: string
  end_time_remark?: string
} & ({ start_time: string } | { end_time: string }) &
  ({ start_time: string } | { start_time_remark?: never }) &
  ({ end_time: string } | { end_time_remark?: never })
export type PartnerPayScoreOrderCreateParams = {
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 服务商代特约商户创单时绑定的应用 ID。 */
  sub_appid?: string
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPartnerPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderAdjustmentDiscount>
  risk_fund: PayScoreOrderRisk
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range: PayScoreOrderPartnerTimeRange
  location?: PayScoreOrderLocation
  /** 固定为 true，可省略。 */
  need_user_confirm?: true
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url: string
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PartnerPayScoreOrderGetParams = {
  /** 微信支付分服务 ID，32 位数字。 */
  service_id?: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
} & (
  | {
      /** 商户服务订单号，不能用作退款的 out_trade_no。与 query_id 二选一。 */
      out_order_no: string
      /** 支付分确认页返回的查单 ID，侧滑或点左上角返回时可能缺失。与 out_order_no 二选一。 */
      query_id?: never
    }
  | {
      /** 商户服务订单号，不能用作退款的 out_trade_no。与 query_id 二选一。 */
      out_order_no?: never
      /** 支付分确认页返回的查单 ID，侧滑或点左上角返回时可能缺失。与 out_order_no 二选一。 */
      query_id: string
    }
)
export type PartnerPayScoreOrderCancelParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id?: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason: string
}
export type PartnerPayScoreOrderCompleteParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments: Array<PayScoreOrderPartnerPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderAdjustmentDiscount>
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount: number
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderPartnerTimeRange
  location?: PayScoreOrderLocation
  /** 需要分账时传 true，收款后资金将冻结。 */
  profit_sharing?: boolean
  /** 服务商完结服务时间，ISO 8601 格式，不得早于结束时间或晚于当前时间。 */
  complete_time?: string
  goods_tag?: string
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PartnerPayScoreOrderModifyParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id?: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments: Array<PayScoreOrderPartnerPayment>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderAdjustmentDiscount>
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount: number
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason: string
  /** 无人自助设备等行业须按约定传入设备标识。 */
  device?: PayScoreOrderDevice
}
export type PartnerPayScoreOrderSyncParams = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 用户已通过其他渠道付款时同步。 */
  type: 'Order_Paid'
  detail: PayScoreOrderSyncDetail
}
export type MobilePlusSignPlate = {
  /** 车牌号，省份简称开头，后接大写字母和号码。 */
  plate_no: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** CAR 为客车，TRUCK 为货车。 */
  car_type: 'CAR' | 'TRUCK'
}
export type MobilePlusPresignParams = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 审核通过的签约方案 ID。 */
  plan_id: string
  /** 商户签约号，最长 64 位，限字母、数字、下划线及短横线。解约后也不能复用。 */
  out_contract_code: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** 当前仅开放小程序签约。 */
  sign_scene?: 'MINIPROGRAM'
  /** 本次签约车牌，解约前不能重复签约。 */
  plate: MobilePlusSignPlate
}
export type PartnerMobilePlusPresignParams = {
  /** 审核通过的签约方案 ID。 */
  plan_id: string
  /** 商户签约号，最长 64 位，限字母、数字、下划线及短横线。解约后也不能复用。 */
  out_contract_code: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** 当前仅开放小程序签约。 */
  sign_scene?: 'MINIPROGRAM'
  /** 本次签约车牌，解约前不能重复签约。 */
  plate: MobilePlusSignPlate
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
} & (
  | {
      /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。与 sub_openid 二选一。 */
      openid: string
      /** 使用子商户用户标识时须同时提供 sub_appid。与 openid 二选一。 */
      sub_openid?: never
    }
  | {
      /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。与 sub_openid 二选一。 */
      openid?: never
      /** 使用子商户用户标识时须同时提供 sub_appid。与 openid 二选一。 */
      sub_openid: string
    }
) &
  ({ openid: string } | { sub_appid: string })
export type MobilePlusContractGetParams = {
  /** 须与原签约用户一致，按商户签约号查询也必填。 */
  openid: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
}
export type MobilePlusContractGetByOutContractNoParams = {
  /** 须与原签约用户一致，按商户签约号查询也必填。 */
  openid: string
  /** 审核通过的签约方案 ID。 */
  plan_id: string
  /** 预签约时提交的 out_contract_code。 */
  out_contract_no: string
}
export type MobilePlusTerminateParams = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 商户主动解约。 */
  terminate_scene?: 'MERCHANT_TERMINATE'
}
export type PartnerMobilePlusTerminateParams = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 商户主动解约。 */
  terminate_scene?: 'MERCHANT_TERMINATE'
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
}
export type MobilePlusTrip = {
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。使用 25 至 32 位带时区的时间戳。 */
  start_time: string
  /** 出场或出站时间，不早于入场或入站时间。使用 25 至 32 位带时区的时间戳。 */
  end_time: string
  /** 高速手机+通道，申请扣费时必须传 MOBILE_PLUS。 */
  channel_type: 'MOBILE_PLUS'
  /** CAR 为客车，TRUCK 为货车。 */
  car_type: 'CAR' | 'TRUCK'
  /** 高速入口站名。 */
  entrance: string
  /** 高速出口站名。 */
  exit: string
  /** 车辆核载人数。 */
  carrying_capacity?: number
  /** 核载人数区间，格式为数字-数字。 */
  carrying_range?: string
}
export type MobilePlusScene = {
  /** 须与已签约的车牌及通行记录一致。 */
  mobile_plus_info: MobilePlusTrip
}
export type MobilePlusOrderCreateParams = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 通行费描述。 */
  body: string
  /** 通行费明细。 */
  detail?: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 同一商户号下唯一，最长 32 位。不得包含尖括号和引号。 */
  out_trade_no: string
  /** 代扣金额，整数分，须大于零。 */
  total_fee: number
  /** 币种，默认人民币 CNY。 */
  currency?: string
  /** 优惠标记。 */
  goods_tag?: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 高速通行场景。 */
  scene_info: MobilePlusScene
  /** 终端 IPv4 或 IPv6 地址。 */
  client_ip?: string
  /** 终端设备 ID。 */
  device_id?: string
  /** 商户内部的用户标识。 */
  outer_id?: string
  /** 接口版本，默认 1.0。 */
  version?: string
}
export type PartnerMobilePlusOrderCreateParams = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 通行费描述。 */
  body: string
  /** 通行费明细。 */
  detail?: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 同一商户号下唯一，最长 32 位。不得包含尖括号和引号。 */
  out_trade_no: string
  /** 代扣金额，整数分，须大于零。 */
  total_fee: number
  /** 币种，默认人民币 CNY。 */
  currency?: string
  /** 优惠标记。 */
  goods_tag?: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 高速通行场景。 */
  scene_info: MobilePlusScene
  /** 终端 IPv4 或 IPv6 地址。 */
  client_ip?: string
  /** 终端设备 ID。 */
  device_id?: string
  /** 商户内部的用户标识。 */
  outer_id?: string
  /** 接口版本，默认 1.0。 */
  version?: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
}
export type MobilePlusOrderGetParams = {
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
}
export type PartnerMobilePlusOrderGetParams = {
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
}
export type ParkingEntryCreateParams = {
  /** 同一商户下唯一的入场编号，重试时须沿用原编号和完整原参数。 */
  out_parking_no: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 免费停车时长，秒。 */
  free_duration: number
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
}
export type PartnerParkingEntryCreateParams = {
  /** 同一商户下唯一的入场编号，重试时须沿用原编号和完整原参数。 */
  out_parking_no: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 免费停车时长，秒。 */
  free_duration: number
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
}
export type ParkingServiceFindParams = {
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
}
export type PartnerParkingServiceFindParams = {
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
}
export type ParkingOrderGetParams = {
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
}
export type PartnerParkingOrderGetParams = {
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
}
export type ParkingChargeAmount = {
  /** 订单总金额，正整数分。 */
  total: number
  /** 停车仅支持人民币 CNY。 */
  currency?: 'CNY'
}
export type ParkingChargeInfo = {
  /** 本次入场返回的微信入场 ID，不能使用 out_parking_no。 */
  parking_id: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 出场或出站时间，不早于入场或入站时间。 */
  end_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 计费时长，秒。 */
  charging_duration: number
  /** 终端设备 ID。 */
  device_id: string
}
export type ParkingOrderCreateParams = {
  /** 账单中的停车服务描述。 */
  description: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 同一商户号下唯一，最长 32 位。限字母、数字、下划线、短横线和星号。 */
  out_trade_no: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 优惠标记。 */
  goods_tag?: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** Y 需要分账，N 不分账，默认不分账。 */
  profit_sharing?: 'Y' | 'N'
  /** 交易金额，单位为分。 */
  amount: ParkingChargeAmount
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info: ParkingChargeInfo
}
export type PartnerParkingOrderCreateParams = {
  /** 账单中的停车服务描述。 */
  description: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 同一商户号下唯一，最长 32 位。限字母、数字、下划线、短横线和星号。 */
  out_trade_no: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 优惠标记。 */
  goods_tag?: string
  /** 接收该业务通知的公网 HTTPS 地址，不含查询串。 */
  notify_url: string
  /** Y 需要分账，N 不分账，默认不分账。 */
  profit_sharing?: 'Y' | 'N'
  /** 交易金额，单位为分。 */
  amount: ParkingChargeAmount
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info: ParkingChargeInfo
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
}
export type ParkingReminderInterval = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  first_duration?: number
  first_amount?: number
  interval_duration?: number
  interval_amount?: number
  interval_max_amount?: number
  max_fee_per_day?: number
  free_period_charging_mode?:
    | 'FREE_PERIOD_CHARGING_UNKNOWN'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_ENTRY'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_24_HOURS'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_CALENDAR_DAY'
    | 'FREE_PERIOD_CHARGING_CUMULATIVE_QUOTA_CALCULATION'
  free_period_calculation_mode?:
    | 'FREE_PERIOD_CAL_UNKNOWN'
    | 'FREE_PERIOD_CAL_CONCURRENT_START'
    | 'FREE_PERIOD_CAL_SEQUENTIAL_START'
  is_green_vehicle_free_parking?: boolean
  first_duration_mode?:
    | 'FIRST_DURATION_MODE_UNKNOWN'
    | 'FIRST_DURATION_MODE_ONLY_FIRST_DURATION'
    | 'FIRST_DURATION_MODE_EVERY_FIRST_DURATION'
}
export type ParkingReminderSegment = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  charge_mode?: 'UNKNOWN' | 'INTERVAL' | 'ONE_TIME'
  duration_from?: number
  duration_to?: number
  fixed_amount?: number
  interval_min?: number
  interval_amount?: number
  interval_max_amount?: number
  max_fee_per_day?: number
}
export type ParkingReminderPerEntry = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  max_fee_per_day?: number
}
export type ParkingReminderChargingRule = {
  fee_limit_type?: 'FEE_LIMIT_UNKNOWN' | 'FEE_LIMIT_AGGREGATE' | 'FEE_LIMIT_SINGLE'
  daily_limit_type?: 'DAILY_LIMIT_UNKNOWN' | 'DAILY_LIMIT_ROLLING_24H' | 'DAILY_LIMIT_CALENDAR_DAY'
  time_rounding_type?: 'TIME_ROUND_UNKNOWN' | 'TIME_ROUND_DOWN' | 'TIME_ROUND_UP'
  free_entry_duration?: number
  free_exit_duration?: number
  fixed_interval_rule?: Array<ParkingReminderInterval>
  duration_segment_rule?: Array<ParkingReminderSegment>
  /** 按次计费。参数名遵循接口中的 pre_entry_rule。 */
  pre_entry_rule?: Array<ParkingReminderPerEntry>
  holiday_mode?:
    | 'HOLIDAY_MODE_UNKNOWN'
    | 'HOLIDAY_MODE_LEGAL_MODY'
    | 'HOLIDAY_MODE_CALENDAR_MODY'
    | 'HOLIDAY_MODE_FINANCIAL_MODY'
  aggregate_limit_mode?:
    'AGGREGATE_LIMIT_MODE_UNKNOWN' | 'AGGREGATE_LIMIT_MODE_NORMAL' | 'AGGREGATE_LIMIT_MODE_MIN'
  first_charge_time_mode?:
    | 'FIRST_CHARGE_TIME_MODE_UNKNOWN'
    | 'FIRST_CHARGE_TIME_MODE_ENTER'
    | 'FIRST_CHARGE_TIME_MODE_AFTER_FREE'
  rule_type:
    | 'CHARGING_RULE_UNKNOWN'
    | 'CHARGING_RULE_FIXED_INTERVAL'
    | 'CHARGING_RULE_SEGMENT'
    | 'CHARGING_RULE_PER_ENTRY'
} & (
  | {
      rule_type: 'CHARGING_RULE_FIXED_INTERVAL'
      fixed_interval_rule: ParkingReminderInterval[]
      duration_segment_rule?: never
      pre_entry_rule?: never
    }
  | {
      rule_type: 'CHARGING_RULE_SEGMENT'
      fixed_interval_rule?: never
      duration_segment_rule: ParkingReminderSegment[]
      pre_entry_rule?: never
    }
  | {
      rule_type: 'CHARGING_RULE_PER_ENTRY'
      fixed_interval_rule?: never
      duration_segment_rule?: never
      pre_entry_rule: ParkingReminderPerEntry[]
    }
  | {
      rule_type: 'CHARGING_RULE_UNKNOWN'
      fixed_interval_rule?: never
      duration_segment_rule?: never
      pre_entry_rule?: never
    }
)
export type ParkingReminderLot = {
  parking_lot_name: string
  /** 商户侧唯一停车场编号，仅支持字母、数字、下划线和连字符。 */
  out_parking_lot_id: string
  parking_lot_address: string
  longitude: string
  latitude: string
  parking_lot_type:
    | 'PARKING_LOT_TYPE_UNKNOWN'
    | 'PARKING_LOT_TYPE_BUSINESS_DISTRICT'
    | 'PARKING_LOT_TYPE_OFFICE_BUILDING'
    | 'PARKING_LOT_TYPE_TRANSPORTATION_HUB'
    | 'PARKING_LOT_TYPE_RESIDENTIAL_AREA'
    | 'PARKING_LOT_TYPE_PARK_AREA'
    | 'PARKING_LOT_TYPE_OTHER_PUBLIC_FACILITY'
  phone_number: string
  parking_sign_url?: string
  notification_text_list?: Array<string>
  payment_mini_prog_appid?: string
  /** 商家支付小程序路径。 */
  payment_path: string
  parking_order_mini_prog_appid?: string
  parking_order_path?: string
  charging_rule?: ParkingReminderChargingRule
}
export type ParkingReminderFeeItem = {
  fee_type:
    | 'EXT_PARKING_PAYMENT_FEE_TYPE_UNKNOWN'
    | 'EXT_PARKING_PAYMENT_FEE_TYPE_MONTHLY'
    | 'EXT_PARKING_PAYMENT_FEE_TYPE_QUARTERLY'
    | 'EXT_PARKING_PAYMENT_FEE_TYPE_MEMBER'
  /** 金额对象，人民币以分为单位。 */
  amount: number
}
export type ParkingReminderCreateParams = {
  parking_lot: ParkingReminderLot
}
export type ParkingReminderGetParams = {
  parking_lot_audit_no: string
  out_parking_lot_id: string
}
export type ParkingReminderListParams = {
  out_parking_lot_id: string
  offset?: number
  limit?: number
}
export type ParkingReminderWithdrawParams = {
  parking_lot_audit_no: string
  out_parking_lot_id: string
}
export type ParkingReminderEntryParams = {
  out_serial_number: string
  parking_id: string
  plate_number: string
  enter_timestamp: number
  plate_color:
    | 'PLATE_COLOR_UNKNOWN'
    | 'PLATE_COLOR_BLUE'
    | 'PLATE_COLOR_YELLOW'
    | 'PLATE_COLOR_BLACK'
    | 'PLATE_COLOR_WHITE'
    | 'PLATE_COLOR_GREEN'
    | 'PLATE_COLOR_YELLOW_GREEN'
    | 'PLATE_COLOR_AGRICULTURAL_YELLOW'
    | 'PLATE_COLOR_OTHER'
  car_type:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  vehicle_type:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
  entrance_number?: string
  entrance_name?: string
  discount_template_id?: Array<number>
}
export type ParkingReminderExitParams = {
  out_serial_number: string
  exit_timestamp: number
  plate_number: string
  plate_color:
    | 'PLATE_COLOR_UNKNOWN'
    | 'PLATE_COLOR_BLUE'
    | 'PLATE_COLOR_YELLOW'
    | 'PLATE_COLOR_BLACK'
    | 'PLATE_COLOR_WHITE'
    | 'PLATE_COLOR_GREEN'
    | 'PLATE_COLOR_YELLOW_GREEN'
    | 'PLATE_COLOR_AGRICULTURAL_YELLOW'
    | 'PLATE_COLOR_OTHER'
  parking_id: string
  pay_state?: 'PAY_STATUS_UNKNOWN' | 'PAY_STATUS_UNPAID' | 'PAY_STATUS_PAID'
  pay_type?: 'PAY_TYPE_WXPAY'
  /** 商户订单号。 */
  out_trade_no?: string
  /** 商品单标价金额，人民币分。 */
  total_amount?: number
  paid_amount?: number
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid?: string
  pay_channel?:
    | 'PAY_CHANNEL_UNKNOWN'
    | 'PAY_CHANNEL_WECHAT_PAY_NOTIF'
    | 'PAY_CHANNEL_SCAN_QRCODE'
    | 'PAY_CHANNEL_OFFICIAL_ACCOUNT'
    | 'PAY_CHANNEL_MCH_MINI_PROG'
    | 'PAY_CHANNEL_OTHERS'
  pay_time?: number
  token?: string
  wx_trade_no?: string
} & (
  | ({
      pay_state: 'PAY_STATUS_PAID'
      pay_type: 'PAY_TYPE_WXPAY'
      total_amount: number
      paid_amount: number
      openid: string
    } & ({ wx_trade_no: string } | { out_trade_no: string }))
  | {
      pay_state?: 'PAY_STATUS_UNPAID' | 'PAY_STATUS_UNKNOWN'
      pay_type?: never
      paid_amount?: never
      out_trade_no?: never
      wx_trade_no?: never
      pay_time?: never
      pay_channel?: never
      openid?: never
      token?: never
    }
)
export type ParkingReminderPaymentParams = {
  out_serial_number: string
  plate_number: string
  parking_id: string
  parking_state: 'PARKING_STATUS_UNKNOWN' | 'PARKING_STATUS_PARKING' | 'PARKING_STATUS_NOT_PARKING'
  pay_type: 'PAY_TYPE_WXPAY'
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid?: string
  /** 商品单标价金额，人民币分。 */
  total_amount: number
  paid_amount: number
  /** 商户订单号。 */
  out_trade_no?: string
  pay_channel?:
    | 'PAY_CHANNEL_UNKNOWN'
    | 'PAY_CHANNEL_WECHAT_PAY_NOTIF'
    | 'PAY_CHANNEL_SCAN_QRCODE'
    | 'PAY_CHANNEL_OFFICIAL_ACCOUNT'
    | 'PAY_CHANNEL_MCH_MINI_PROG'
    | 'PAY_CHANNEL_OTHERS'
  pay_time?: number
  token?: string
  wx_trade_no?: string
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
} & ({ wx_trade_no: string } | { out_trade_no: string })
export type ParkingReminderExtPaymentParams = {
  /** 商户订单号。 */
  out_trade_no: string
  fee_items: Array<ParkingReminderFeeItem>
  pay_time: number
  wx_parking_lot_id?: string
  wx_trade_no?: string
}
export type ParkingReminderLotGetParams = {
  out_parking_lot_id?: string
  wx_parking_lot_id?: string
} & ({ wx_parking_lot_id: string } | { out_parking_lot_id: string })
export type ParkingReminderFeeParams = {
  out_serial_number: string
  plate_number?: string
  /** 主动查费使用进件时的商户停车场 ID，字段名保留历史写法。 */
  out_parking_id?: string
}
export type PayScoreRefundCreateParams = {
  /** 原支付分订单收款明细中支付成功的微信扣款单号。不可传支付分商户订单号。 */
  transaction_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  funds_account?: 'AVAILABLE'
  /** 金额对象，人民币以分为单位。 */
  amount: RefundRequestAmount
  goods_detail?: Array<PayScoreRefundGoods>
} & { out_trade_no?: never; out_order_no?: never }
export type PartnerPayScoreRefundRequestAmount = {
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  /** 原订单总金额，单位为分。 */
  total: number
  /** 固定为 CNY，普通服务商可省略。 */
  currency?: 'CNY'
  from?: Array<RefundSource>
}
export type PartnerPayScoreRefundCreateParams = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason?: string
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 金额对象，人民币以分为单位。 */
  amount: PartnerPayScoreRefundRequestAmount
  funds_account?: 'AVAILABLE' | 'UNSETTLED' | 'PREPAID'
  goods_detail?: Array<RefundGoods>
} & { out_trade_no?: never; out_order_no?: never }
export type PayScoreRefundGoods = {
  wechatpay_goods_id?: string
  goods_name?: string
  unit_price: number
  refund_amount: number
  refund_quantity: number
  merchant_goods_id: string
}
export type MedicalIdentity = {
  /** 证件姓名明文，发送前由 SDK 加密。 */
  name: string
  /** 规范化证件号码的 32 位小写 MD5 摘要，发送前由 SDK 加密。 */
  id_digest: string
  /** 证件类型，须与已授权的医保电子凭证一致。 */
  card_type:
    | 'ID_CARD'
    | 'MAINLAND_TRAVEL_PERMIT_FOR_MO'
    | 'MAINLAND_TRAVEL_PERMIT_FOR_TW'
    | 'MAINLAND_TRAVEL_PERMIT_FOR_HK'
    | 'FOREIGN_PERMANENT_RESIDENT'
    | 'FOREIGNER_PASSPORT'
    | 'HOUSEHOLD_REGISTRATION'
    | 'RESIDENCE_PERMIT_FOR_HK_MO'
    | 'RESIDENCE_PERMIT_FOR_TW'
}
export type MedicalCashAdd = {
  /** 补充费用，单位分。 */
  cash_add_fee: number
  /** 补充费用类别。 */
  cash_add_type: 'DEFAULT_ADD_TYPE' | 'FREIGHT' | 'OTHER_MEDICAL_EXPENSES'
}
export type MedicalCashReduce = {
  /** 减免金额，单位分。 */
  cash_reduce_fee: number
  /** 减免类别。 */
  cash_reduce_type:
    | 'DEFAULT_REDUCE_TYPE'
    | 'HOSPITAL_REDUCE'
    | 'PHARMACY_DISCOUNT'
    | 'DISCOUNT'
    | 'PRE_PAYMENT'
    | 'DEPOSIT_DEDUCTION'
}
export type MedicalOrderCreateParams = {
  /** 按是否向微信支付、医保局实际下单选择纯自费、纯医保或混合。 */
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  /** 医疗业务订单类型。 */
  order_type:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 用户在下单方 appid 下的标识。 */
  openid: string
  /** 代亲属支付时传 true，并提供亲属身份。 */
  pay_for_relatives?: boolean
  /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。 */
  out_trade_no: string
  /** 医疗机构订单号，须与费用明细上传的 medOrgOrd 一致。 */
  serial_no: string
  /** 医保局支付单 ID，含医保时必填。 */
  pay_order_id?: string
  /** 同一笔医保授权的支付授权码。 */
  pay_auth_no?: string
  /** 经度,纬度。含医保时必填。 */
  geo_location?: string
  /** 接入时分配的城市 ID。 */
  city_id: string
  /** 医疗机构名称。 */
  med_inst_name: string
  /** 医保局分配的医疗机构编码。 */
  med_inst_no: string
  /** 医保局下单时间，RFC 3339。 */
  med_ins_order_create_time?: string
  /** 总费用，单位分。包括现金减免，不重复计入结算后自费项。 */
  total_fee: number
  /** 医保统筹支付金额，单位分。含医保时为零也需填写。 */
  med_ins_gov_fee?: number
  /** 医保个账支付金额，单位分。 */
  med_ins_self_fee?: number
  /** 统筹、个账之外的医保支付金额，单位分。 */
  med_ins_other_fee?: number
  /** 医保结算后应自费的金额，未加收或减免，单位分。 */
  med_ins_cash_fee?: number
  /** 实际由微信支付的自费金额，单位分。纯医保时省略。 */
  wechat_pay_cash_fee?: number
  /** 运费等补充费用。 */
  cash_add_detail?: Array<MedicalCashAdd>
  /** 预交金等减免明细。 */
  cash_reduce_detail?: Array<MedicalCashReduce>
  /** 混合收款成功的 HTTPS 回调地址，不允许查询参数。 */
  callback_url: string
  /** 含自费时用同笔微信预支付会话标识，有效期两小时。 */
  prepay_id?: string
  /** 地方医保业务数据，不重复放入顶层医保授权字段。 */
  passthrough_request_content?: string
  /** 与微信医保约定的扩展字段。 */
  extends?: string
  /** 查询与混合收款通知原样返回的附加数据。 */
  attach?: string
  /** 分配给医疗机构的渠道号。 */
  channel_no?: string
  /** 仅切换医保局测试环境，不改变自费支付环境。 */
  med_ins_test_env?: boolean
  /** 实际支付人的实名信息。 */
  payer: MedicalIdentity
  /** 仅代亲属支付时填写就医人资料。 */
  relative?: MedicalIdentity
} & (
  | {
      mix_pay_type: 'CASH_ONLY'
      pay_order_id?: never
      pay_auth_no?: never
      geo_location?: never
      med_ins_order_create_time?: never
      med_ins_gov_fee?: never
      med_ins_self_fee?: never
      med_ins_other_fee?: never
      med_ins_cash_fee?: never
      wechat_pay_cash_fee: number
      prepay_id: string
    }
  | {
      mix_pay_type: 'INSURANCE_ONLY'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee?: never
      prepay_id?: never
    }
  | {
      mix_pay_type: 'CASH_AND_INSURANCE'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee: number
      prepay_id: string
    }
) &
  (
    | { pay_for_relatives: true; relative: MedicalIdentity }
    | { pay_for_relatives?: false; relative?: never }
  ) & { sub_mchid?: never; sub_appid?: never; sub_openid?: never }
export type PartnerMedicalOrderCreateParams = {
  /** 按是否向微信支付、医保局实际下单选择纯自费、纯医保或混合。 */
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  /** 医疗业务订单类型。 */
  order_type:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 代亲属支付时传 true，并提供亲属身份。 */
  pay_for_relatives?: boolean
  /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。 */
  out_trade_no: string
  /** 医疗机构订单号，须与费用明细上传的 medOrgOrd 一致。 */
  serial_no: string
  /** 医保局支付单 ID，含医保时必填。 */
  pay_order_id?: string
  /** 同一笔医保授权的支付授权码。 */
  pay_auth_no?: string
  /** 经度,纬度。含医保时必填。 */
  geo_location?: string
  /** 接入时分配的城市 ID。 */
  city_id: string
  /** 医疗机构名称。 */
  med_inst_name: string
  /** 医保局分配的医疗机构编码。 */
  med_inst_no: string
  /** 医保局下单时间，RFC 3339。 */
  med_ins_order_create_time?: string
  /** 总费用，单位分。包括现金减免，不重复计入结算后自费项。 */
  total_fee: number
  /** 医保统筹支付金额，单位分。含医保时为零也需填写。 */
  med_ins_gov_fee?: number
  /** 医保个账支付金额，单位分。 */
  med_ins_self_fee?: number
  /** 统筹、个账之外的医保支付金额，单位分。 */
  med_ins_other_fee?: number
  /** 医保结算后应自费的金额，未加收或减免，单位分。 */
  med_ins_cash_fee?: number
  /** 实际由微信支付的自费金额，单位分。纯医保时省略。 */
  wechat_pay_cash_fee?: number
  /** 运费等补充费用。 */
  cash_add_detail?: Array<MedicalCashAdd>
  /** 预交金等减免明细。 */
  cash_reduce_detail?: Array<MedicalCashReduce>
  /** 混合收款成功的 HTTPS 回调地址，不允许查询参数。 */
  callback_url: string
  /** 含自费时用同笔微信预支付会话标识，有效期两小时。 */
  prepay_id?: string
  /** 地方医保业务数据，不重复放入顶层医保授权字段。 */
  passthrough_request_content?: string
  /** 与微信医保约定的扩展字段。 */
  extends?: string
  /** 查询与混合收款通知原样返回的附加数据。 */
  attach?: string
  /** 分配给医疗机构的渠道号。 */
  channel_no?: string
  /** 仅切换医保局测试环境，不改变自费支付环境。 */
  med_ins_test_env?: boolean
  /** 实际支付人的实名信息。 */
  payer: MedicalIdentity
  /** 仅代亲属支付时填写就医人资料。 */
  relative?: MedicalIdentity
  /** 本笔医疗机构的商户号。 */
  sub_mchid: string
  /** 医疗机构应用 ID。传 sub_openid 时用于调起。 */
  sub_appid: string
} & (
  | {
      /** 用户在下单方 appid 下的标识。与 sub_openid 二选一。 */
      openid: string
      /** 用户在医疗机构 sub_appid 下的标识。与 openid 二选一。 */
      sub_openid?: never
    }
  | {
      /** 用户在下单方 appid 下的标识。与 sub_openid 二选一。 */
      openid?: never
      /** 用户在医疗机构 sub_appid 下的标识。与 openid 二选一。 */
      sub_openid: string
    }
) &
  (
    | {
        mix_pay_type: 'CASH_ONLY'
        pay_order_id?: never
        pay_auth_no?: never
        geo_location?: never
        med_ins_order_create_time?: never
        med_ins_gov_fee?: never
        med_ins_self_fee?: never
        med_ins_other_fee?: never
        med_ins_cash_fee?: never
        wechat_pay_cash_fee: number
        prepay_id: string
      }
    | {
        mix_pay_type: 'INSURANCE_ONLY'
        pay_order_id: string
        pay_auth_no: string
        geo_location: string
        med_ins_order_create_time: string
        med_ins_gov_fee: number
        med_ins_self_fee: number
        med_ins_other_fee: number
        med_ins_cash_fee: number
        wechat_pay_cash_fee?: never
        prepay_id?: never
      }
    | {
        mix_pay_type: 'CASH_AND_INSURANCE'
        pay_order_id: string
        pay_auth_no: string
        geo_location: string
        med_ins_order_create_time: string
        med_ins_gov_fee: number
        med_ins_self_fee: number
        med_ins_other_fee: number
        med_ins_cash_fee: number
        wechat_pay_cash_fee: number
        prepay_id: string
      }
  ) &
  (
    | { pay_for_relatives: true; relative: MedicalIdentity }
    | { pay_for_relatives?: false; relative?: never }
  )
export type MedicalOrderGetParams =
  | {
      /** 微信医保自费混合订单号。与 out_trade_no 二选一。 */
      mix_trade_no: string
      /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。与 mix_trade_no 二选一。 */
      out_trade_no?: never
    }
  | {
      /** 微信医保自费混合订单号。与 out_trade_no 二选一。 */
      mix_trade_no?: never
      /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。与 mix_trade_no 二选一。 */
      out_trade_no: string
    }
export type PartnerMedicalOrderGetParams = {
  /** 本笔医疗机构的商户号。 */
  sub_mchid: string
} & (
  | {
      /** 微信医保自费混合订单号。与 out_trade_no 二选一。 */
      mix_trade_no: string
      /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。与 mix_trade_no 二选一。 */
      out_trade_no?: never
    }
  | {
      /** 微信医保自费混合订单号。与 out_trade_no 二选一。 */
      mix_trade_no?: never
      /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。与 mix_trade_no 二选一。 */
      out_trade_no: string
    }
)
export type MedicalRefundNotifyParams = {
  /** 微信医保自费混合订单号。 */
  mix_trade_no: string
  /** 医保退款总额，等于统筹、个账、其他三项之和，单位分。 */
  med_refund_total_fee: number
  /** 原单医保统筹退款金额，单位分。 */
  med_refund_gov_fee: number
  /** 原单医保个账退款金额，单位分。 */
  med_refund_self_fee: number
  /** 原单医保其他退款金额，单位分。 */
  med_refund_other_fee: number
  /** 医保侧退款成功时间，RFC 3339。 */
  refund_time: string
  /** 有自费退款时使用相同退款单号，否则沿用医疗机构退款单号。 */
  out_refund_no: string
}
export type PartnerMedicalRefundNotifyParams = {
  /** 微信医保自费混合订单号。 */
  mix_trade_no: string
  /** 医保退款总额，等于统筹、个账、其他三项之和，单位分。 */
  med_refund_total_fee: number
  /** 原单医保统筹退款金额，单位分。 */
  med_refund_gov_fee: number
  /** 原单医保个账退款金额，单位分。 */
  med_refund_self_fee: number
  /** 原单医保其他退款金额，单位分。 */
  med_refund_other_fee: number
  /** 医保侧退款成功时间，RFC 3339。 */
  refund_time: string
  /** 有自费退款时使用相同退款单号，否则沿用医疗机构退款单号。 */
  out_refund_no: string
  /** 本笔医疗机构的商户号。 */
  sub_mchid: string
}
export type InvoiceIssueBuyer = {
  /** 个人及其他选 INDIVIDUAL，单位选 ORGANIZATION。 */
  type: 'INDIVIDUAL' | 'ORGANIZATION'
  /** 购买方名称。 */
  name: string
  /** 购买方纳税人识别号，单位必填。 */
  taxpayer_id?: string
  /** 购买方地址。 */
  address?: string
  /** 抬头中的购买方电话。 */
  telephone?: string
  /** 购买方开户银行名称。 */
  bank_name?: string
  /** 购买方银行账号。 */
  bank_account?: string
  /** 接收发票的手机号，传明文，由 SDK 加密。 */
  phone?: string
  /** 接收发票的邮箱，传明文，由 SDK 加密。 */
  email?: string
  /** 微信支付订单金额，单位为分。 */
  amount?: number
  /** 微信支付商户订单号。 */
  out_trade_no?: string
  /** 用户选择的增值税普通发票或专用发票。 */
  fapiao_bill_type?: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  /** 用户提交的开票留言。 */
  user_apply_message?: string
} & ({ type: 'ORGANIZATION'; taxpayer_id: string } | { type: 'INDIVIDUAL' })
export type InvoiceIssueTransaction = {
  /** 原交易的支付渠道。 */
  pay_channel: 'WECHAT_PAY'
  /** 原交易下单金额，单位为分。 */
  amount: number
} & (
  | {
      /** 微信支付订单号。与 out_trade_no 二选一。 */
      transaction_id: string
      /** 支付商户订单号。与 transaction_id 二选一。 */
      out_trade_no?: never
    }
  | {
      /** 微信支付订单号。与 out_trade_no 二选一。 */
      transaction_id?: never
      /** 支付商户订单号。与 transaction_id 二选一。 */
      out_trade_no: string
    }
)
export type InvoiceIssueRealEstateLeasing = {
  /** 不动产所在省份或直辖市，同张发票须一致。 */
  province: string
  /** 不动产所在市，港澳台可省略。 */
  city?: string
  /** 详细地址，须含街、路、村、乡、镇、道、巷或号。 */
  address: string
  /** 租赁期开始时间，RFC 3339。 */
  lease_period_start: string
  /** 租赁期结束时间，RFC 3339。 */
  lease_period_end: string
  /** 营业执照注册地址与不动产不在同一地市时填 true。 */
  cross_city_flag: boolean
  /** 产权证书或不动产权证号，有证时传明文，由 SDK 加密。 */
  certificate_no?: string
  /** 仅税收分类编码 3040502020200000000 时必填，最多三个车牌号。 */
  plate_no?: Array<string>
}
export type InvoiceIssueRefinedOil = {
  /** 发生交易的成品油站点。 */
  station: string
  /** 加油操作时间，RFC 3339。 */
  trade_time: string
  /** 本次交易使用的油枪号码。 */
  gun_number: string
}
export type InvoiceIssuePassenger = {
  /** 出行人姓名。 */
  name: string
  /** 出行人证件类型。 */
  certificate_type:
    | 'IDENTITY_CARD'
    | 'PASSPORT'
    | 'HONG_KONG_PERMIT'
    | 'MACAO_PERMIT'
    | 'TAIWAN_PERMIT'
    | 'FOREIGNER_RESIDENCE_PERMIT'
    | 'HONG_KONG_RESIDENT_CARD'
    | 'MACAO_RESIDENT_CARD'
    | 'TAIWAN_RESIDENT_CARD'
    | 'MILITARY_OFFICER_CARD'
    | 'ARMED_POLICE_OFFICER_CARD'
    | 'SOLDIER_CARD'
    | 'HOMECOMING_CERT'
    | 'TAIWAN_COMPATRIOT_CERT'
  /** 出行人证件号码，传明文，由 SDK 加密。 */
  certificate_number: string
  /** 出行时间，RFC 3339。 */
  departure_date: string
  /** 出发地详细地址。 */
  departure_place: string
  /** 目的地详细地址。 */
  destination: string
} & (
  | {
      /** 交通工具类型。 */
      transportation_type: 'SHIP'
      /** 乘船时必填舱位等级，其他交通工具不填。 */
      transportation_classes:
        'SHIP_FIRST_CLASS_CABIN' | 'SHIP_SECOND_CLASS_CABIN' | 'SHIP_THIRD_CLASS_CABIN'
    }
  | {
      /** 交通工具类型。 */
      transportation_type:
        'LONG_DISTANCE_BUS' | 'PUBLIC_TRANSPORTATION' | 'CAR' | 'OTHER_TRANSPORTATION'
      /** 乘船时必填舱位等级，其他交通工具不填。 */
      transportation_classes?: never
    }
)
export type InvoiceIssueGeneralItem = {
  /** 货物、劳务或服务的税收分类编码。 */
  tax_code: string
  /** 货物、劳务或服务名称。 */
  goods_name: string
  /** 规格型号，折扣行不填。 */
  specification?: string
  /** 商品或服务单位，折扣行不填。 */
  unit?: string
  /** 数量按 10⁻⁸ 计，100000000 表示 1。普通行省略时默认为 1，折扣行不填。 */
  quantity?: number
  /** 单行含税金额，单位为分，普通行填正数，折扣行填负数。 */
  total_amount: number
  /** 税率按万分之一计，1300 表示 13%。 */
  tax_rate: number
  /** 折扣行须紧跟被折扣行，名称、税率、税收分类编码和优惠政策标识均须一致。 */
  discount: boolean
  /** 优惠政策标识，取值 1 至 20。 */
  preferential_policy_code?: number
} & {
  tax_rate: 0 | 100 | 150 | 300 | 500 | 600 | 900 | 1000 | 1100 | 1300 | 1600 | 1700
  preferential_policy_code?:
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20
  real_estate_leasing_information?: never
  refined_oil_information?: never
  passenger_information?: never
} & (
    { discount: false } | { discount: true; unit?: never; specification?: never; quantity?: never }
  )
export type InvoiceIssueRealEstateLeasingItem = {
  /** 货物、劳务或服务的税收分类编码。 */
  tax_code: string
  /** 货物、劳务或服务名称。 */
  goods_name: string
  /** 规格型号，折扣行不填。 */
  specification?: string
  /** 数量按 10⁻⁸ 计，100000000 表示 1。普通行省略时默认为 1，折扣行不填。 */
  quantity?: number
  /** 单行含税金额，单位为分，普通行填正数，折扣行填负数。 */
  total_amount: number
  /** 税率按万分之一计，1300 表示 13%。 */
  tax_rate: number
  /** 折扣行须紧跟被折扣行，名称、税率、税收分类编码和优惠政策标识均须一致。 */
  discount: boolean
  /** 优惠政策标识，取值 1 至 20。 */
  preferential_policy_code?: number
  /** 非折扣行须传面积单位，车位租赁限 SQUARE_METER。 */
  unit?:
    | 'METER'
    | 'SQUARE_METER'
    | 'SQUARE_KILOMETER'
    | 'HECTARE'
    | 'SQUARE_KILOMETER_ABBREVIATION'
    | 'SQUARE_METER_ABBREVIATION'
    | 'HECTARE_ABBREVIATION'
    | 'MU'
  /** 不动产租赁详情。 */
  real_estate_leasing_information?: InvoiceIssueRealEstateLeasing
} & {
  tax_rate: 0 | 100 | 150 | 300 | 500 | 600 | 900 | 1000 | 1100 | 1300 | 1600 | 1700
  preferential_policy_code?:
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20
  refined_oil_information?: never
  passenger_information?: never
} & (
    | { discount: false; unit: string }
    | { discount: true; unit?: never; specification?: never; quantity?: never }
  )
export type InvoiceIssueRefinedOilItem = {
  /** 成品油税收分类编码须以 10701010 开头，部分油品须单独开具。 */
  tax_code: string
  /** 货物、劳务或服务名称。 */
  goods_name: string
  /** 规格型号，折扣行不填。 */
  specification?: string
  /** 非折扣行须传实际交易数量，按 10⁻⁸ 计，100000000 表示 1。 */
  quantity?: number
  /** 单行含税金额，单位为分，普通行填正数，折扣行填负数。 */
  total_amount: number
  /** 税率按万分之一计，1300 表示 13%。 */
  tax_rate: number
  /** 折扣行须紧跟被折扣行，名称、税率、税收分类编码和优惠政策标识均须一致。 */
  discount: boolean
  /** 优惠政策标识，取值 1 至 20。 */
  preferential_policy_code?: number
  /** 非折扣行填吨或升，燃料油限吨。 */
  unit?: 'TON' | 'LITER'
  /** 税务机关核定为成品油经销企业时必填。 */
  refined_oil_information?: InvoiceIssueRefinedOil
} & {
  tax_rate: 0 | 100 | 150 | 300 | 500 | 600 | 900 | 1000 | 1100 | 1300 | 1600 | 1700
  preferential_policy_code?:
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20
  real_estate_leasing_information?: never
  passenger_information?: never
} & (
    | { discount: false; unit: string; quantity: number }
    | { discount: true; unit?: never; specification?: never; quantity?: never }
  )
export type InvoiceIssuePassengerTransportItem = {
  /** 货物、劳务或服务名称。 */
  goods_name: string
  /** 规格型号，折扣行不填。 */
  specification?: string
  /** 数量按 10⁻⁸ 计，100000000 表示 1。普通行省略时默认为 1，折扣行不填。 */
  quantity?: number
  /** 单行含税金额，单位为分，普通行填正数，折扣行填负数。 */
  total_amount: number
  /** 税率按万分之一计，1300 表示 13%。 */
  tax_rate: number
  /** 折扣行须紧跟被折扣行，名称、税率、税收分类编码和优惠政策标识均须一致。 */
  discount: boolean
  /** 优惠政策标识，取值 1 至 20。 */
  preferential_policy_code?: number
  /** 旅客运输税收分类编码须以 301 开头。 */
  tax_code: string
  /** 商品或服务单位，折扣行不填。 */
  unit?: string
  /** 出行人身份及行程。 */
  passenger_information?: InvoiceIssuePassenger
} & {
  tax_rate: 0 | 100 | 150 | 300 | 500 | 600 | 900 | 1000 | 1100 | 1300 | 1600 | 1700
  preferential_policy_code?:
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20
  real_estate_leasing_information?: never
  refined_oil_information?: never
} & (
    { discount: false } | { discount: true; unit?: never; specification?: never; quantity?: never }
  )
export type InvoiceIssueGeneralInformation = {
  /** 商户内唯一的发票单号。开具失败或已冲红后，重开须换号。 */
  fapiao_id: string
  /** 各行含税金额之和，单位为分，不得超过交易总额。 */
  total_amount: number
  /** 发票明细，含折扣行。 */
  items: Array<InvoiceIssueGeneralItem>
  /** 出口政策代码，1 退税、2 免税、3 征税。 */
  export_business_policy_code?: number
  /** 增值税即征即退代码，取值 1 至 12。 */
  vat_refund_levy_code?: number
  /** 乐企系统登记的开票人 ID。 */
  billing_person_id: string
  /** 乐企系统登记的脱敏姓名，保留末字，其余字以星号代替，空格后接身份证后四位。 */
  billing_person?: string
  /** 本次开具的增值税普通发票或专用发票。 */
  fapiao_bill_type: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  /** 同一用户的原交易，最多 10 笔。 */
  transaction_information: Array<InvoiceIssueTransaction>
  /** 发票备注。 */
  remark?: string
  /** 本行业适用的减按征税类型。 */
  subtract_tax_levy_code?:
    | 'SELL_USED_FIXED_ASSETS'
    | 'OLD_GOODS_SELL'
    | 'PRIOR_3_PERCENT_INVOICE_CORRECTION'
    | 'WAIVE_1_PERCENT_REDUCED_RATE'
} & {
  export_business_policy_code?: 1 | 2 | 3
  vat_refund_levy_code?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
}
export type InvoiceIssueGeneralParams = {
  /** 实际开票的子商户号。 */
  sub_mchid: string
  /** 发票申请单号，微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 用户提交或商户自行收集的发票抬头。 */
  buyer_information: InvoiceIssueBuyer
  /** 本次申请的数电发票信息。 */
  fapiao_information: InvoiceIssueGeneralInformation
}
export type InvoiceIssueRealEstateLeasingInformation = {
  /** 商户内唯一的发票单号。开具失败或已冲红后，重开须换号。 */
  fapiao_id: string
  /** 各行含税金额之和，单位为分，不得超过交易总额。 */
  total_amount: number
  /** 出口政策代码，1 退税、2 免税、3 征税。 */
  export_business_policy_code?: number
  /** 增值税即征即退代码，取值 1 至 12。 */
  vat_refund_levy_code?: number
  /** 乐企系统登记的开票人 ID。 */
  billing_person_id: string
  /** 乐企系统登记的脱敏姓名，保留末字，其余字以星号代替，空格后接身份证后四位。 */
  billing_person?: string
  /** 本次开具的增值税普通发票或专用发票。 */
  fapiao_bill_type: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  /** 同一用户的原交易，最多 10 笔。 */
  transaction_information: Array<InvoiceIssueTransaction>
  /** 发票备注。 */
  remark?: string
  /** 发票明细，含折扣行。 */
  items: Array<InvoiceIssueRealEstateLeasingItem>
  /** 本行业适用的减按征税类型。 */
  subtract_tax_levy_code?:
    | 'PERSONAL_HOUSE_RENTAL'
    | 'HOUSE_RENTAL'
    | 'PRIOR_3_PERCENT_INVOICE_CORRECTION'
    | 'WAIVE_1_PERCENT_REDUCED_RATE'
} & {
  export_business_policy_code?: 1 | 2 | 3
  vat_refund_levy_code?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
}
export type InvoiceIssueRealEstateLeasingParams = {
  /** 实际开票的子商户号。 */
  sub_mchid: string
  /** 发票申请单号，微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 用户提交或商户自行收集的发票抬头。 */
  buyer_information: InvoiceIssueBuyer
  /** 本次申请的数电发票信息。 */
  fapiao_information: InvoiceIssueRealEstateLeasingInformation
}
export type InvoiceIssueRefinedOilInformation = {
  /** 商户内唯一的发票单号。开具失败或已冲红后，重开须换号。 */
  fapiao_id: string
  /** 各行含税金额之和，单位为分，不得超过交易总额。 */
  total_amount: number
  /** 出口政策代码，1 退税、2 免税、3 征税。 */
  export_business_policy_code?: number
  /** 增值税即征即退代码，取值 1 至 12。 */
  vat_refund_levy_code?: number
  /** 乐企系统登记的开票人 ID。 */
  billing_person_id: string
  /** 乐企系统登记的脱敏姓名，保留末字，其余字以星号代替，空格后接身份证后四位。 */
  billing_person?: string
  /** 本次开具的增值税普通发票或专用发票。 */
  fapiao_bill_type: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  /** 同一用户的原交易，最多 10 笔。 */
  transaction_information: Array<InvoiceIssueTransaction>
  /** 发票备注。 */
  remark?: string
  /** 发票明细，含折扣行。 */
  items: Array<InvoiceIssueRefinedOilItem>
  /** 本行业适用的减按征税类型。 */
  subtract_tax_levy_code?: 'PRIOR_3_PERCENT_INVOICE_CORRECTION' | 'WAIVE_1_PERCENT_REDUCED_RATE'
} & {
  export_business_policy_code?: 1 | 2 | 3
  vat_refund_levy_code?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
}
export type InvoiceIssueRefinedOilParams = {
  /** 实际开票的子商户号。 */
  sub_mchid: string
  /** 发票申请单号，微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 用户提交或商户自行收集的发票抬头。 */
  buyer_information: InvoiceIssueBuyer
  /** 本次申请的数电发票信息。 */
  fapiao_information: InvoiceIssueRefinedOilInformation
}
export type InvoiceIssuePassengerTransportInformation = {
  /** 商户内唯一的发票单号。开具失败或已冲红后，重开须换号。 */
  fapiao_id: string
  /** 各行含税金额之和，单位为分，不得超过交易总额。 */
  total_amount: number
  /** 出口政策代码，1 退税、2 免税、3 征税。 */
  export_business_policy_code?: number
  /** 增值税即征即退代码，取值 1 至 12。 */
  vat_refund_levy_code?: number
  /** 乐企系统登记的开票人 ID。 */
  billing_person_id: string
  /** 乐企系统登记的脱敏姓名，保留末字，其余字以星号代替，空格后接身份证后四位。 */
  billing_person?: string
  /** 本次开具的增值税普通发票或专用发票。 */
  fapiao_bill_type: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  /** 同一用户的原交易，最多 10 笔。 */
  transaction_information: Array<InvoiceIssueTransaction>
  /** 发票备注。 */
  remark?: string
  /** 发票明细，含折扣行。 */
  items: Array<InvoiceIssuePassengerTransportItem>
  /** 本行业适用的减按征税类型。 */
  subtract_tax_levy_code?: 'PRIOR_3_PERCENT_INVOICE_CORRECTION' | 'WAIVE_1_PERCENT_REDUCED_RATE'
} & {
  export_business_policy_code?: 1 | 2 | 3
  vat_refund_levy_code?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
}
export type InvoiceIssuePassengerTransportParams = {
  /** 实际开票的子商户号。 */
  sub_mchid: string
  /** 发票申请单号，微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 用户提交或商户自行收集的发票抬头。 */
  buyer_information: InvoiceIssueBuyer
  /** 本次申请的数电发票信息。 */
  fapiao_information: InvoiceIssuePassengerTransportInformation
}
export type InvoiceInviteUrlParams = {
  operation_type: 'AUTH_BINDING'
  fapiao_mode: Array<'TENCENT_DIGITAL_TAX'>
  /** 数电发票能力。可指定多个不同的能力。 */
  fapiao_ability_type_list: Array<
    'BASE_ABILITY' | 'REAL_ESTATE_ABILITY' | 'PASSENGER_TRANSPORT_ABILITY' | 'REFINED_OIL_ABILITY'
  >
  invite_channel?: string
  /** 操作人员明文。SDK 加密后编码到查询串。 */
  operate_user?: string
  invite_code: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid?: string
  taxpayer_id?: string
} & ({ sub_mchid?: never } | { taxpayer_id?: never })
export type InvoiceInvitedListParams = {
  query_time_start: string
  /** RFC3339 时间。查询跨度最多 7 天。 */
  query_time_end: string
  offset: number
  limit: number
  invite_code?: string
  mch_invite_status: 'MCH_INVITE_SUCC' | 'MCH_INVITE_FAILED'
}
export type InvoiceMerchantStatusParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
}
export type InvoiceCustomCell = {
  words: string
  description: string
  jump_url?: string
  miniprogram_user_name?: string
  miniprogram_path?: string
} & (
  | { miniprogram_user_name: string; miniprogram_path: string }
  | { miniprogram_user_name?: never; miniprogram_path?: never }
)
export type InvoiceTemplateInformation = {
  payee_name?: string
  logo_url?: string
  custom_cell?: InvoiceCustomCell
}
export type InvoiceTemplateCreateParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  card_appid: string
  card_template_information: InvoiceTemplateInformation
}
export type InvoiceConfigureParams = {
  callback_url?: string
  /** 开发配置接口使用的子商户号。 */
  sub_mch_code: string
  show_fapiao_cell?: boolean
  support_vat_fapiao?: boolean
} & ({ callback_url: string } | { show_fapiao_cell: boolean } | { support_vat_fapiao: boolean })
export type InvoiceTitleUrlParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 子商户下唯一。仅允许半角字母、数字和 - _ | *。 */
  fapiao_apply_id: string
  source: 'WEB' | 'MINIPROGRAM'
  appid: string
  /** 填写抬头的用户在商户应用下的 OpenID。 */
  openid: string
  /** 总金额上限，单位为分。 */
  total_amount: number
  seller_name?: string
  show_phone_cell?: boolean
  must_input_phone?: boolean
  show_email_cell?: boolean
  must_input_email?: boolean
} & ({ must_input_phone?: false } | { show_phone_cell: true }) &
  ({ must_input_email?: false } | { show_email_cell: true })
export type InvoiceTitleGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  scene: 'WITH_WECHATPAY' | 'WITHOUT_WECHATPAY'
  /** 发票申请单号。微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
}
export type InvoiceReverseItem = {
  /** 商户发票单号，唯一标识一张发票。 */
  fapiao_id: string
  fapiao_number: string
}
export type InvoiceReverseParams = {
  /** 发票申请单号。微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 数电发票使用 ISSUE_ERROR、SALES_RETURN、SERVICE_SUSPENTION 或 SALES_DISCOUNT。非数电填写原因。 */
  reverse_reason: string
  /** 需要冲红的发票。保留原申请单号、发票单号和发票号码。 */
  fapiao_information?: Array<InvoiceReverseItem>
}
export type InvoiceApplicationGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 商户发票单号，唯一标识一张发票。 */
  fapiao_id?: string
}
export type InvoiceFilesGetParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 商户发票单号，唯一标识一张发票。 */
  fapiao_id?: string
}
export type InvoiceFileUploadParams = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  filename: string
  /** PDF 原始字节，不超过 2 MiB。SDK 计算 SM3。 */
  file: Uint8Array
}
export type InvoiceInsertSeller = {
  name: string
  taxpayer_id: string
  address?: string
  telephone?: string
  bank_name?: string
  /** 票面开户行的银行账号。 */
  bank_account?: string
}
export type InvoiceInsertExtra = {
  drawer: string
}
export type InvoiceInsertItem = {
  tax_code: string
  goods_name: string
  specification?: string
  unit?: string
  /** 数量，单位为 10⁻⁸。 */
  quantity: number
  /** 单价，单位为 10⁻⁶ 分。 */
  unit_price: number
  /** 不含税金额，单位为分。 */
  amount: number
  /** 税额，单位为分。 */
  tax_amount: number
  /** 含税金额，单位为分，折扣行为负数。 */
  total_amount: number
  /** 税率，单位为万分之一。 */
  tax_rate: number
  tax_prefer_mark?:
    'NO_FAVORABLE' | 'OUTSIDE_VAT' | 'VAT_EXEMPT' | 'NORMAL_ZERO_RATED' | 'EXPORT_ZERO_RATED'
  discount: boolean
}
export type InvoiceInsertCard = {
  fapiao_media_id: string
  fapiao_number: string
  fapiao_code?: string
  fapiao_time: string
  check_code?: string
  password?: string
  /** 价税合计，单位为分。 */
  total_amount: number
  /** 税额，单位为分。 */
  tax_amount: number
  /** 不含税金额，单位为分。 */
  amount: number
  seller_information: InvoiceInsertSeller
  extra_information: InvoiceInsertExtra
  items?: Array<InvoiceInsertItem>
  remark?: string
} & (
  | { fapiao_code: string; check_code: string; password: string }
  | { fapiao_code?: never; check_code?: never; password?: never }
)
export type InvoiceInsertParams = {
  /** 发票申请单号。微信支付账单开票时使用微信支付交易单号。 */
  fapiao_apply_id: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  scene: 'WITH_WECHATPAY' | 'WITHOUT_WECHATPAY'
  buyer_information: InvoiceIssueBuyer
  /** 一次插入一至五张。非数电发票须同时提供代码、校验码和密码。 */
  fapiao_card_information: Array<InvoiceInsertCard>
}
export type PayGiftTime = {
  begin_time: string
  end_time: string
}
export type PayGiftDayTime = {
  /** 每天开始时间，按 HHmmss 填写，例如 110000。 */
  begin_day_time: string
  end_day_time: string
}
export type PayGiftPeriods = {
  available_time?: Array<PayGiftTime>
  available_day_time?: Array<PayGiftDayTime>
}
export type PayGiftBase = {
  activity_name: string
  activity_second_title: string
  /** 营销图片上传接口返回的商户标识图片地址。 */
  merchant_logo_url: string
  background_color?: string
  /** 活动开始时间，活动有效期最多 90 天。 */
  begin_time: string
  end_time: string
  available_periods?: PayGiftPeriods
  /** 创建凭据号，按签名商户号、日期 YYYYMMDD、唯一流水拼接。结果不明时保留原值查证。 */
  out_request_no: string
} & (
  | {
      /** JUMP_MINI_APP 需同时提供小程序 AppID 与页面路径。 */
      delivery_purpose: 'JUMP_MINI_APP'
      mini_programs_appid: string
      mini_programs_path: string
    }
  | {
      /** JUMP_MINI_APP 需同时提供小程序 AppID 与页面路径。 */
      delivery_purpose: 'OFF_LINE_PAY'
      mini_programs_appid?: never
      mini_programs_path?: never
    }
)
export type PayGiftAward = {
  stock_id: string
  original_image_url: string
  thumbnail_url?: string
}
export type PayGiftRule = {
  /** 消费门槛，单位为人民币分。 */
  transaction_amount_minimum: number
  /** 单张券须提供一项奖品。礼包须有 3 至 5 项奖品且每项都有缩略图。 */
  send_content: 'SINGLE_COUPON' | 'GIFT_PACKAGE'
  award_type: 'BUSIFAVOR'
  award_list: Array<PayGiftAward>
  merchant_option: 'MANUAL_INPUT_MERCHANT'
  /** 商家券仅支持手动指定发券商户号，须先核实同品牌关系。 */
  merchant_id_list: Array<string>
} & (
  | { send_content: 'SINGLE_COUPON'; award_list: [PayGiftAward] }
  | {
      send_content: 'GIFT_PACKAGE'
      award_list: [
        PayGiftAward & { thumbnail_url: string },
        PayGiftAward & { thumbnail_url: string },
        PayGiftAward & { thumbnail_url: string },
        (PayGiftAward & { thumbnail_url: string })?,
        (PayGiftAward & { thumbnail_url: string })?,
      ]
    }
)
export type PayGiftAdvanced = {
  goods_tags?: Array<string>
} & (
  | {
      /** 仅投放给会员时还需提供商家会员 AppID。 */
      delivery_user_category: 'DELIVERY_MEMBER_PERSON'
      merchant_member_appid: string
    }
  | {
      /** 仅投放给会员时还需提供商家会员 AppID。 */
      delivery_user_category?: 'DELIVERY_ALL_PERSON'
      merchant_member_appid?: never
    }
)
export type PayGiftCreateParams = {
  activity_base_info: PayGiftBase
  award_send_rule: PayGiftRule
  advanced_setting?: PayGiftAdvanced
}
export type PayGiftGetParams = {
  activity_id: string
}
export type PayGiftListParams = {
  /** 从零开始的页码。 */
  offset: number
  /** 每页 1 至 100 条。 */
  limit: number
  activity_name?: string
  activity_status?:
    | 'ACT_STATUS_UNKNOWN'
    | 'CREATE_ACT_STATUS'
    | 'ONGOING_ACT_STATUS'
    | 'TERMINATE_ACT_STATUS'
    | 'STOP_ACT_STATUS'
    | 'OVER_TIME_ACT_STATUS'
    | 'CREATE_ACT_FAILED'
  award_type?: 'BUSIFAVOR'
}
export type PayGiftMembersParams = {
  activity_id: string
  offset?: number
  limit?: number
}
export type PayGiftAddParams = {
  activity_id: string
  merchant_id_list: Array<string>
  /** 添加发券商户号的唯一业务单号。 */
  add_request_no: string
}
export type PayGiftRemoveParams = {
  activity_id: string
  merchant_id_list: Array<string>
  /** 删除发券商户号的唯一业务单号。 */
  delete_request_no: string
}
export type LegacyViolationCallbackParams = Record<string, never>
export type LegacyCancellationCreateParams = {
  /** 申请注销的二级商户号。旧流程将逐步下线。 */
  sub_mchid: string
  /** 服务商维度唯一的注销申请单号，仅限字母和数字。 */
  out_apply_no: string
  /** 分别提供一份平台与子商户的新版本申请书，材料次序不限。 */
  application_info: Array<LegacyCancellationForm>
} & {
  application_info:
    | [
        LegacyCancellationForm & { application_type: 'SP_CANCEL_ACCOUNT_APPLICATION' },
        LegacyCancellationForm & { application_type: 'SUB_CANCEL_ACCOUNT_APPLICATION' },
      ]
    | [
        LegacyCancellationForm & { application_type: 'SUB_CANCEL_ACCOUNT_APPLICATION' },
        LegacyCancellationForm & { application_type: 'SP_CANCEL_ACCOUNT_APPLICATION' },
      ]
}
export type LegacyCancellationForm = {
  /** 仅接受现行平台与子商户注销申请书。 */
  application_type: 'SP_CANCEL_ACCOUNT_APPLICATION' | 'SUB_CANCEL_ACCOUNT_APPLICATION'
  /** 旧流程注销专用图片上传接口返回的 media_id。 */
  application_media_id: string
}
export type LegacyCancellationGetParams = {
  /** 旧流程商户注销申请单号，请使用原编号。 */
  out_apply_no: string
}
export type LegacyCancellationUploadParams = {
  /** 含 JPG、BMP 或 PNG 后缀的文件名，不含路径。 */
  filename: string
  /** 不超过 2 MiB 的注销申请书图片原始字节。SDK 计算 SHA-256 和签名。 */
  file: Uint8Array
}
export type LegacyCancellationWithdrawalCreateParams = {
  /** 已注销的出资二级商户号。 */
  sub_mchid: string
  /** 出款子账户类型。 */
  out_account_type: 'BASIC_ACCOUNT' | 'OPERATE_ACCOUNT' | 'MARGIN_ACCOUNT'
  /** 提现金额，单位为分，不得超过出款子账户的实时余额。 */
  amount: number
  /** 全局唯一的商户提现申请单号，限 1 至 32 位字母或数字。与注销申请单号区分。 */
  out_request_no: string
  /** 出资商户、平台、其他商户或个人。须先核实收款主体资格与授权。 */
  payee_type:
    'CONTRIBUTION_MERCHANT' | 'SERVICE_PROVIDER_MERCHANT' | 'OTHER_MERCHANT' | 'INDIVIDUAL'
  /** 非个人收款必填，须与收款对象类型匹配。 */
  payee_mchid?: string
  /** 对公或对私收款账户。敏感字段由 SDK 加密。 */
  payee_info: LegacyCancellationPayee
  /** 按收款对象与主体情况提供证明材料。个人收款需提交对应函件。 */
  proof_media_list?: LegacyCancellationProofs
  /** 其他补充材料，使用通用图片上传返回的 MediaID。 */
  additional_materials?: LegacyCancellationAdditional
  /** 申请说明。避免包含账号、证件号或证件姓名。 */
  remark?: string
} & (
  | {
      payee_type: 'SERVICE_PROVIDER_MERCHANT'
      payee_mchid: string
      payee_info: { account_type: 'ACCOUNT_TYPE_CORPORATE' }
    }
  | { payee_type: 'CONTRIBUTION_MERCHANT' | 'OTHER_MERCHANT'; payee_mchid: string }
  | {
      payee_type: 'INDIVIDUAL'
      payee_mchid?: never
      payee_info: { account_type: 'ACCOUNT_TYPE_PERSONAL' }
      proof_media_list: { proof_payee_media: LegacyCancellationProof[] }
    }
)
export type LegacyCancellationPayee = {
  /** 实际收款账户。 */
  bank_account_info: LegacyCancellationBank
} & (
  | {
      /** 平台收款限对公，个人收款限对私。 */
      account_type: 'ACCOUNT_TYPE_PERSONAL'
      /** 对私账户须提供开户人证件。 */
      identity_info: LegacyCancellationIdentity
    }
  | {
      /** 平台收款限对公，个人收款限对私。 */
      account_type: 'ACCOUNT_TYPE_CORPORATE'
      /** 对私账户须提供开户人证件。 */
      identity_info?: never
    }
)
export type LegacyCancellationBank = {
  /** 开户名称明文，由 SDK 加密。 */
  account_name: string
  /** 开户银行名称。 */
  account_bank: string
  /** 联行号，其他银行与开户行全称二选一。 */
  bank_branch_id?: string
  /** 开户银行全称，含支行，旧接口使用 bank_name。 */
  bank_name?: string
  /** 银行账号明文，仅限数字，SDK 加密后发送。 */
  account_number: string
} & ({ bank_name?: never } | { bank_branch_id?: never })
export type LegacyCancellationIdentity = {
  /** 旧接口身份证类型为 IDENTIFICATION_TYPE_IDCARD。 */
  id_doc_type:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件姓名明文，2 至 30 个字符，SDK 加密后发送。 */
  identification_name: string
  /** 证件号码明文，由 SDK 加密。 */
  identification_no: string
}
export type LegacyCancellationProofs = {
  /** 按证明材料填写规则提供，使用通用图片上传返回的 MediaID。 */
  proof_payee_media?: Array<LegacyCancellationProof>
}
export type LegacyCancellationProof = {
  /** 材料类型，附件只支持现行第 6、7、8 号模板。 */
  proof_media_type:
    | 'BASIC_TRANSACTION_INFORMATION'
    | 'LEGAL_ID_CARD'
    | 'ID_CARD'
    | 'BUSINESS_LICENSE_PHOTO'
    | 'PAYEE_ID_CARD'
    | 'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_6'
    | 'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_7'
    | 'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_8'
  /** 单张材料图片的 MediaID。 */
  proof_media: string
}
export type LegacyCancellationWithdrawalGetParams =
  | {
      /** 原商户提现申请单号。与 applyment_id 二选一。 */
      out_request_no: string
      /** 原微信支付提现申请单号，按字符串传入。与 out_request_no 二选一。 */
      applyment_id?: never
    }
  | {
      /** 原商户提现申请单号。与 applyment_id 二选一。 */
      out_request_no?: never
      /** 原微信支付提现申请单号，按字符串传入。与 out_request_no 二选一。 */
      applyment_id: string
    }
export type LegacyCancellationAdditional = {
  /** 补充材料图片，最多 10 张。 */
  additional_media?: Array<string>
}
export type OpeningApplicationCreateParams = {
  /** 银行、支付机构必传其下属渠道商户号。渠道商使用自己的签名凭据并省略此项。 */
  channel_id?: string
  /** 业务申请编号，限字母、数字、下划线。每个编号对应一个申请单，提交前须持久化。 */
  business_code: string
  /** 联系人信息。经办人须获商户授权。 */
  contact_info: OpeningContact
  /** 商家实际主体与对应资质。 */
  subject_info: OpeningSubject
  /** 法定代表人或经营者身份信息。政府机关和事业单位可按条件提交经办人说明函。 */
  identification_info: OpeningIdentification
  /** 指定待确认的商户号或补充材料。 */
  addition_info?: OpeningAddition
  /** @deprecated 专页提示即将下线，企业无需传入。兼容既有受益人资料，最多 4 人，法人为受益人时最多另填 3 人。 */
  ubo_info_list?: Array<OpeningBeneficiary>
} & (
  | {
      subject_info: { subject_type: 'SUBJECT_TYPE_ENTERPRISE' }
      identification_info: { identification_address: string }
    }
  | ({
      ubo_info_list?: never
      identification_info: { owner?: never; identification_address?: never }
    } & (
      | {
          subject_info: { subject_type: 'SUBJECT_TYPE_GOVERNMENT' }
          identification_info: { identification_type?: 'IDENTIFICATION_TYPE_IDCARD' }
        }
      | { subject_info: { subject_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED' } }
      | {
          subject_info: { subject_type: 'SUBJECT_TYPE_MICRO' }
          contact_info: { contact_type: 'LEGAL' }
          identification_info: { identification_type: 'IDENTIFICATION_TYPE_IDCARD' }
        }
      | {
          subject_info: { subject_type: 'SUBJECT_TYPE_INDIVIDUAL' | 'SUBJECT_TYPE_OTHERS' }
          identification_info: { id_holder_type?: 'LEGAL' }
        }
    ))
)
export type OpeningContact = {
  /** 联系人姓名，传明文，由 SDK 加密。法人联系人须与经营者或法定代表人同名。 */
  name: string
  /** 联系人手机号，传明文，由 SDK 加密。 */
  mobile: string
  /** 联系人证件号码，传明文，由 SDK 加密。法人联系人须与法人证件号码一致。 */
  id_card_number?: string
  /** 法人或经营者选 LEGAL，获授权的经办人选 SUPER。小微商户仅支持 LEGAL。 */
  contact_type: 'LEGAL' | 'SUPER'
  /** 经办人必填联系人证件类型。 */
  contact_id_doc_type?:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 经办人必填联系人证件正面照片 MediaID。 */
  contact_id_doc_copy?: string
  /** 经办人必填联系人证件反面照片 MediaID，护照可省略。 */
  contact_id_doc_copy_back?: string
  /** 经办人证件生效日，YYYY-MM-DD，须早于当天。 */
  contact_period_begin?: string
  /** 经办人证件到期日，YYYY-MM-DD 或长期。 */
  contact_period_end?: string
} & (
  | {
      contact_type: 'SUPER'
      contact_id_doc_type:
        | 'IDENTIFICATION_TYPE_IDCARD'
        | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
        | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
        | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
        | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
        | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
        | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
        | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
    }
  | { contact_type: 'LEGAL' }
) &
  ({ contact_type: 'SUPER'; contact_id_doc_copy: string } | { contact_type: 'LEGAL' }) &
  ({ contact_type: 'SUPER'; contact_period_begin: string } | { contact_type: 'LEGAL' }) &
  ({ contact_type: 'SUPER'; contact_period_end: string } | { contact_type: 'LEGAL' }) &
  (
    | { contact_type: 'LEGAL' }
    | (
        | { contact_id_doc_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT' }
        | { contact_id_doc_copy_back: string }
      )
  )
export type OpeningSubject = {
  /** 主体类型，事业单位使用此接口专属的 SUBJECT_TYPE_INSTITUTIONS_CLONED。 */
  subject_type:
    | 'SUBJECT_TYPE_ENTERPRISE'
    | 'SUBJECT_TYPE_INSTITUTIONS_CLONED'
    | 'SUBJECT_TYPE_INDIVIDUAL'
    | 'SUBJECT_TYPE_OTHERS'
    | 'SUBJECT_TYPE_MICRO'
    | 'SUBJECT_TYPE_GOVERNMENT'
  /** 是否为金融机构，默认否。选择是必须同时提交许可证。 */
  is_finance_institution?: boolean
  /** 企业、个体工商户的营业执照，字段使用 licence 拼写。 */
  business_licence_info?: OpeningLicence
  /** 政府机关、事业单位或社会组织的登记证书。 */
  certificate_info?: OpeningCertificate
  /** 政府机关、事业单位必填单位证明函 MediaID。 */
  company_prove_copy?: string
  /** 小微商户的经营证明。 */
  assist_prove_info?: OpeningMicro
  /** 特殊行业经营许可，最多 5 个行业。 */
  special_operation_list?: Array<OpeningIndustry>
  /** 金融机构许可证。 */
  finance_institution_info?: OpeningFinance
} & (
  | {
      subject_type: 'SUBJECT_TYPE_ENTERPRISE' | 'SUBJECT_TYPE_INDIVIDUAL'
      business_licence_info: OpeningLicence
      certificate_info?: never
      company_prove_copy?: never
      assist_prove_info?: never
    }
  | {
      subject_type: 'SUBJECT_TYPE_MICRO'
      assist_prove_info: OpeningMicro
      business_licence_info?: never
      certificate_info?: never
      company_prove_copy?: never
    }
  | ({ business_licence_info?: never; assist_prove_info?: never } & (
      | {
          subject_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED'
          certificate_info: { cert_type: 'CERTIFICATE_TYPE_2388' }
          company_prove_copy: string
        }
      | {
          subject_type: 'SUBJECT_TYPE_GOVERNMENT'
          certificate_info: { cert_type: 'CERTIFICATE_TYPE_2389' }
          company_prove_copy: string
        }
      | {
          subject_type: 'SUBJECT_TYPE_OTHERS'
          certificate_info: {
            cert_type: Exclude<OpeningCertificate['cert_type'], 'CERTIFICATE_TYPE_2388'>
          }
          company_prove_copy?: never
        }
    ))
) &
  (
    | { is_finance_institution: true; finance_institution_info: OpeningFinance }
    | { is_finance_institution?: false; finance_institution_info?: never }
  )
export type OpeningLicence = {
  /** 以 9 开头的统一社会信用代码，个体工商户也可填 15 位数字注册号。 */
  licence_number: string
  /** 营业执照照片 MediaID。 */
  licence_copy: string
  /** 营业执照上的商户名称。无字号的个体工商户按个体户加经营者姓名填写。 */
  merchant_name: string
  /** 营业执照上的经营者或法定代表人姓名。 */
  legal_person: string
  /** 营业执照注册地址。 */
  company_address: string
  /** 营业执照有效期，传入 JSON 数组字符串，如 ["2020-01-01","长期"]。 */
  licence_valid_date: string
}
export type OpeningCertificate = {
  /** 事业单位选 2388，政府机关选 2389，社会组织按登记证书选择。 */
  cert_type:
    | 'CERTIFICATE_TYPE_2388'
    | 'CERTIFICATE_TYPE_2389'
    | 'CERTIFICATE_TYPE_2394'
    | 'CERTIFICATE_TYPE_2395'
    | 'CERTIFICATE_TYPE_2396'
    | 'CERTIFICATE_TYPE_2520'
    | 'CERTIFICATE_TYPE_2521'
    | 'CERTIFICATE_TYPE_2522'
    | 'CERTIFICATE_TYPE_2399'
    | 'CERTIFICATE_TYPE_2400'
  /** 登记证书编号。除政府部门下发的其他证明文件外，填写 18 位统一社会信用代码。 */
  cert_number: string
  /** 登记证书照片 MediaID。 */
  cert_copy: string
  /** 登记证书上的商户名称。 */
  merchant_name: string
  /** 登记证书上的法定代表人姓名。 */
  legal_person: string
  /** 登记证书注册地址。 */
  company_address: string
  /** 登记证书有效期，传入 JSON 数组字符串，如 ["2020-01-01","长期"]。 */
  cert_valid_date: string
}
export type OpeningMicro = {
  /** 门店、流动经营或线上经营。 */
  micro_biz_type: 'MICRO_TYPE_STORE' | 'MICRO_TYPE_MOBILE' | 'MICRO_TYPE_ONLINE'
  /** 门店、经营服务或线上店铺名称。 */
  store_name: string
  /** 所在地省市编码，仅数字。 */
  store_address_code: string
  /** 流动经营填写“无”，线上经营填写电商平台名称，门店填写详细地址。 */
  store_address: string
  /** 门头照片 MediaID。 */
  store_header_copy: string
  /** 店内照片 MediaID。 */
  store_indoor_copy: string
}
export type OpeningIndustry = {
  /** 微信支付特殊行业 ID，须与商户号结算规则匹配。 */
  category_id: number
  /** 按行业对照表提供经营许可证照片 MediaID，每个行业最多 5 张。 */
  operation_copy_list?: Array<string>
}
export type OpeningFinance = {
  /** 商家主体的金融机构类型。 */
  finance_type:
    'BANK_AGENT' | 'PAYMENT_AGENT' | 'INSURANCE' | 'TRADE_AND_SETTLE' | 'SMALL_LOAN' | 'OTHER'
  /** 金融机构许可证照片 MediaID，最多 5 张。 */
  finance_license_pics: Array<string>
}
export type OpeningIdentification = {
  /** 证件持有人，默认经营者或法定代表人。政府机关或事业单位可按条件选择经办人。 */
  id_holder_type?: 'LEGAL' | 'SUPER'
  /** 法定代表人证件类型，政府机关与小微商户限大陆居民身份证。 */
  identification_type?:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 法定代表人证件姓名，传明文，由 SDK 加密。 */
  identification_name?: string
  /** 法定代表人证件号码，传明文，由 SDK 加密。 */
  identification_number?: string
  /** 有效期 JSON 数组字符串，如 ["2020-01-01","长期"]。 */
  identification_valid_date?: string
  /** 证件正面照片 MediaID。 */
  identification_front_copy?: string
  /** 证件反面照片 MediaID，护照可省略。 */
  identification_back_copy?: string
  /** 证件持有人为经办人时必填法定代表人说明函 MediaID。 */
  authorize_letter_copy?: string
  /** @deprecated 专页提示即将下线，企业无需再声明法人是否为最终受益人。 */
  owner?: boolean
  /** 企业须填写法定代表人证件居住地址，传明文，由 SDK 加密。 */
  identification_address?: string
} & (
  | {
      id_holder_type: 'SUPER'
      authorize_letter_copy: string
      identification_type?: never
      identification_name?: never
      identification_number?: never
      identification_valid_date?: never
      identification_front_copy?: never
      identification_back_copy?: never
      identification_address?: never
      owner?: never
    }
  | ({
      id_holder_type?: 'LEGAL'
      authorize_letter_copy?: never
      identification_type: OpeningBeneficiary['ubo_id_doc_type']
      identification_name: string
      identification_number: string
      identification_front_copy: string
    } & (
      | { identification_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT' }
      | { identification_back_copy: string }
    ))
)
export type OpeningAddition = {
  /** 预授权商户号列表，最多 20 个。须核实商户名称、所属机构和特殊行业规则。 */
  confirm_mchid_list?: Array<string>
  /** 补充照片或 PDF 的 MediaID，最多 5 个。 */
  business_addition_pics?: Array<string>
  /** 补充说明。避免写入明文证件号码等敏感信息。 */
  business_addition_msg?: string
}
export type OpeningBeneficiary = {
  /** 最终受益人证件类型。 */
  ubo_id_doc_type:
    | 'IDENTIFICATION_TYPE_IDCARD'
    | 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
    | 'IDENTIFICATION_TYPE_HONGKONG_PASSPORT'
    | 'IDENTIFICATION_TYPE_MACAO_PASSPORT'
    | 'IDENTIFICATION_TYPE_TAIWAN_PASSPORT'
    | 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
    | 'IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT'
    | 'IDENTIFICATION_TYPE_TAIWAN_RESIDENT'
  /** 证件正面照片 MediaID。 */
  ubo_id_doc_copy: string
  /** 证件反面照片 MediaID，护照可省略。 */
  ubo_id_doc_copy_back?: string
  /** 证件姓名，传明文，由 SDK 加密。 */
  ubo_id_doc_name: string
  /** 证件号码，传明文，由 SDK 加密。 */
  ubo_id_doc_number: string
  /** 证件居住地址，传明文，由 SDK 加密。 */
  ubo_id_doc_address: string
  /** 证件生效日，YYYY-MM-DD，须早于当天。 */
  ubo_period_begin: string
  /** 证件到期日，YYYY-MM-DD 或长期。 */
  ubo_period_end: string
} & ({ ubo_id_doc_type: 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT' } | { ubo_id_doc_copy_back: string })
export type OpeningApplicationGetParams = {
  /** 微信支付申请单编号。超出安全整数范围时传十进制字符串，至少指定一个编号。 */
  applyment_id?: string | number
  /** 提交申请时使用的业务申请编号。双号须指向同一原单。 */
  business_code?: string
} & ({ business_code: string } | { applyment_id: string | number })
export type OpeningApplicationCancelParams = {
  /** 微信支付申请单编号。超出安全整数范围时传十进制字符串，至少指定一个编号。 */
  applyment_id?: string | number
  /** 提交申请时使用的业务申请编号。双号须指向同一原单。 */
  business_code?: string
} & ({ business_code: string } | { applyment_id: string | number })
export type OpeningConfirmationStateParams = {
  /** 需确认的微信支付特约商户号，由受理关系确定。 */
  sub_mchid: string
}
export type LegacyBatchCreated = {
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
  /** 微信批次单号，与商家批次单号分开。 */
  batch_id: string
  create_time: string
  batch_status?: 'ACCEPTED' | 'WAIT_PAY' | 'PROCESSING' | 'FINISHED' | 'CLOSED'
  [key: string]: unknown
}
export type LegacyBatchSummary = {
  mchid: string
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
  /** 微信批次单号，与商家批次单号分开。 */
  batch_id: string
  appid: string
  /** FINISHED 表示处理完成，仍须逐笔核对明细状态及金额。 */
  batch_status: 'ACCEPTED' | 'WAIT_PAY' | 'PROCESSING' | 'FINISHED' | 'CLOSED'
  batch_type: 'API' | 'WEB'
  batch_name: string
  batch_remark: string
  close_reason?: string
  /** 转账批次总金额，单位为分，包含成功与失败明细。 */
  total_amount: number
  /** 总笔数。查询历史批次最多 3000 笔，新发起最多 1000 笔。 */
  total_num: number
  create_time?: string
  update_time?: string
  success_amount?: number
  success_num?: number
  fail_amount?: number
  fail_num?: number
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id?: string
  [key: string]: unknown
}
export type LegacyBatchDetailStatus = {
  /** 微信明细单号，查询时配套微信批次单号。 */
  detail_id: string
  /** 商家明细单号，查询时配套商家批次单号。 */
  out_detail_no: string
  detail_status: 'INIT' | 'WAIT_PAY' | 'PROCESSING' | 'SUCCESS' | 'FAIL'
  [key: string]: unknown
}
export type LegacyBatchQuery = {
  transfer_batch: LegacyBatchSummary
  transfer_detail_list?: Array<LegacyBatchDetailStatus>
  [key: string]: unknown
}
export type LegacyBatchDetail = {
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
  /** 微信批次单号，与商家批次单号分开。 */
  batch_id: string
  mchid: string
  appid: string
  /** 微信明细单号，查询时配套微信批次单号。 */
  detail_id: string
  /** 商家明细单号，查询时配套商家批次单号。 */
  out_detail_no: string
  detail_status: 'INIT' | 'WAIT_PAY' | 'PROCESSING' | 'SUCCESS' | 'FAIL'
  /** 商家转账金额，单位为分。 */
  transfer_amount: number
  transfer_remark: string
  /** 保留平台新增的失败原因，确认后再处理单笔失败。 */
  fail_reason?: string
  /** 收款用户在发起转账应用下的 OpenID，须与原明细一致。 */
  openid: string
  /** 平台返回的收款姓名，已验签解密，不得记录。 */
  user_name?: string
  initiate_time: string
  update_time: string
  [key: string]: unknown
}
export type LegacyBatchReceipt = {
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no: string
  signature_no: string
  /** 电子回单签章状态，仅 FINISHED 的完整原始响应可用于下载。 */
  signature_status?: 'ACCEPTED' | 'FINISHED'
  hash_type?: 'SHA1' | 'SHA256' | 'SM3'
  hash_value?: string
  /** 仅在 FINISHED 时用同一客户端传入原对象下载。10 分钟内有效，过期后重新查询。 */
  download_url?: string
  create_time?: string
  update_time?: string
  [key: string]: unknown
}
export type LegacyDetailReceipt = {
  accept_type: 'BATCH_TRANSFER' | 'TRANSFER_TO_POCKET' | 'TRANSFER_TO_BANK'
  /** 原商家批次单号，按商户号保持唯一。 */
  out_batch_no?: string
  /** 商家明细单号，查询时配套商家批次单号。 */
  out_detail_no: string
  signature_no: string
  /** 电子回单签章状态，仅 FINISHED 的完整原始响应可用于下载。 */
  signature_status?: 'ACCEPTED' | 'FINISHED'
  hash_type?: 'SHA1' | 'SHA256' | 'SM3'
  hash_value?: string
  /** 仅在 FINISHED 时用同一客户端传入原对象下载。10 分钟内有效，过期后重新查询。 */
  download_url?: string
  [key: string]: unknown
}
export type AppPrepayResponse = {
  /** 预支付会话标识，交给 frontend.payment 生成调起参数。 */
  prepay_id: string
  [key: string]: unknown
}
export type H5PrepayResponse = {
  /** 微信支付收银台跳转链接，原样返回。有效期 5 分钟，回跳后需查单确认。 */
  h5_url: string
  [key: string]: unknown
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
  scene_info?: DeviceScene
  appid: string
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  trade_state_desc: string
  attach?: string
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
  scene_info?: DeviceScene
  promotion_detail?: Array<Promotion>
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  trade_state_desc: string
  attach?: string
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
export type CombineTransactionAmount = {
  /** 商品单标价金额，人民币分。 */
  total_amount: number
  currency: 'CNY'
  /** 商品单实际支付金额，人民币分，可为零。 */
  payer_amount: number
  payer_currency?: 'CNY'
  settlement_rate?: number
  [key: string]: unknown
}
export type PaidCombineAmount = {
  /** 商品单标价金额，人民币分。 */
  total_amount: number
  currency: 'CNY'
  /** 商品单实际支付金额，人民币分，可为零。 */
  payer_amount: number
  settlement_rate?: number
  payer_currency: 'CNY'
  [key: string]: unknown
}
export type CombineTransactionOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id?: string
  trade_type?: string
  bank_type?: string
  attach?: string
  success_time?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: CombineTransactionAmount
  promotion_detail?: Array<PaymentPromotion>
  [key: string]: unknown
}
export type PartnerCombineTransactionOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id?: string
  trade_type?: string
  bank_type?: string
  attach?: string
  success_time?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: CombineTransactionAmount
  promotion_detail?: Array<PaymentPromotion>
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  [key: string]: unknown
}
export type PaidCombineOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  promotion_detail?: Array<PaymentPromotion>
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  bank_type: string
  attach: string
  success_time: string
  /** 金额对象，人民币以分为单位。 */
  amount: PaidCombineAmount
  [key: string]: unknown
}
export type PartnerPaidCombineOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  promotion_detail?: Array<PaymentPromotion>
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  bank_type: string
  success_time: string
  /** 金额对象，人民币以分为单位。 */
  amount: PaidCombineAmount
  attach?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  [key: string]: unknown
}
export type CombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: TransactionScene
  combine_payer_info?: TransactionPayer
  /** 查询返回的商品单可能不完整，入账前逐笔核对本地记录。 */
  sub_orders?: Array<CombineTransactionOrder>
  [key: string]: unknown
}
export type PartnerCombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: TransactionScene
  combine_payer_info?: TransactionPayer
  /** 查询返回的商品单可能不完整，入账前逐笔核对本地记录及子商户归属。 */
  sub_orders?: Array<PartnerCombineTransactionOrder>
  [key: string]: unknown
}
export type PaidCombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: DeviceScene
  combine_payer_info: PaidPayer
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PaidCombineOrder>
  [key: string]: unknown
}
export type PartnerPaidCombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: DeviceScene
  combine_payer_info: PaidPayer
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders: Array<PartnerPaidCombineOrder>
  [key: string]: unknown
}
export type SecurityEcho = {
  echo_message: string
  /** 已用商户私钥解密并与原请求核对的明文。 */
  encrypted_echo_message?: string
  [key: string]: unknown
}
export type SecurityNotificationData = {
  echo_message: string
  /** 通知内层密文。需要时使用 decryptSecurityEcho 单独解密。 */
  encrypt_echo_message?: string
  [key: string]: unknown
}
export type PartnerSecurityNotificationData = {
  echo_message: string
  /** 通知内层密文。需要时使用 decryptSecurityEcho 单独解密。 */
  encrypt_echo_message?: string
  [key: string]: unknown
}
export type EncryptedPlatformCertificate = {
  algorithm: 'AEAD_AES_256_GCM'
  nonce: string
  associated_data?: 'certificate'
  ciphertext: string
  [key: string]: unknown
}
export type PlatformCertificateEntry = {
  serial_no: string
  effective_time?: string
  expire_time?: string
  encrypt_certificate: EncryptedPlatformCertificate
  [key: string]: unknown
}
export type PlatformCertificates = {
  /** 已验签的加密证书，调用 decryptPlatformCertificates 解密和校验。 */
  data: Array<PlatformCertificateEntry>
  [key: string]: unknown
}
export type Bill = {
  hash_type: 'SHA1'
  hash_value: string
  /** 五分钟内有效。请把完整的申请结果传给同一客户端的下载方法，勿记录链接。 */
  download_url: string
  [key: string]: unknown
}
export type SubMerchantBill = {
  download_bill_count: number
  download_bill_list?: Array<BillPart>
  [key: string]: unknown
}
export type BillPart = {
  /** 子商户资金账单分片序号，从 1 开始。 */
  bill_sequence: number
  hash_type: 'SHA1'
  hash_value: string
  /** 五分钟内有效。请把完整的申请结果传给同一客户端的下载方法，勿记录链接。 */
  download_url: string
  /** 使用商户公钥加密的分片密钥，勿记录。 */
  encrypt_key: string
  nonce: string
  [key: string]: unknown
}
export type ProfitSharingRemaining = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 订单剩余待分金额，单位为分，可为零。仍须核对累计金额与分账比例上限。 */
  unsplit_amount: number
  [key: string]: unknown
}
export type ProfitSharingMaxRatio = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 特约商户设置的最大分账比例，以万分比表示。2000 表示 20%。 */
  max_ratio: number
  [key: string]: unknown
}
export type ProfitSharingDetail = {
  /** 该笔分账明细的金额，单位为分。 */
  amount: number
  description: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  account: string
  /** 接收方结果。PENDING 待处理，SUCCESS 成功，CLOSED 已关闭。 */
  result: string
  fail_reason?: string
  create_time: string
  finish_time: string
  /** 分账明细单号，可与资金账单的业务凭证号核对。 */
  detail_id: string
  [key: string]: unknown
}
export type PartnerProfitSharingDetail = {
  /** 该笔分账明细的金额，单位为分。 */
  amount: number
  description: string
  account: string
  /** 接收方结果。PENDING 待处理，SUCCESS 成功，CLOSED 已关闭。 */
  result: string
  fail_reason?: string
  create_time: string
  finish_time: string
  /** 分账明细单号，可与资金账单的业务凭证号核对。 */
  detail_id: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  [key: string]: unknown
}
export type ProfitSharingOrder = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付分账单号。 */
  order_id: string
  /** PROCESSING 需继续查询。FINISHED 仅表示处理完成，须逐笔核对接收方的 result。 */
  state: string
  receivers: Array<ProfitSharingDetail>
  [key: string]: unknown
}
export type PartnerProfitSharingOrder = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付分账单号。 */
  order_id: string
  /** PROCESSING 需继续查询。FINISHED 仅表示处理完成，须逐笔核对接收方的 result。 */
  state: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  receivers: Array<PartnerProfitSharingDetail>
  [key: string]: unknown
}
export type ProfitSharingBill = {
  hash_type: 'SHA1'
  hash_value: string
  /** 分账账单链接有效期 30 秒。及时将申请结果原对象交给同一客户端的 bill.download 或 bill.downloadToFile。 */
  download_url: string
  [key: string]: unknown
}
export type ProfitSharingReceiverDeleteResponse = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  account: string
  [key: string]: unknown
}
export type PartnerProfitSharingReceiverDeleteResponse = {
  account: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  [key: string]: unknown
}
export type ProfitSharingReceiverAddResponse = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  account: string
  /** 平台返回姓名时，SDK 验签、解密后交付明文。 */
  name?: string
  relation_type:
    | 'STORE'
    | 'STAFF'
    | 'STORE_OWNER'
    | 'PARTNER'
    | 'HEADQUARTER'
    | 'BRAND'
    | 'DISTRIBUTOR'
    | 'USER'
    | 'SUPPLIER'
    | 'CUSTOM'
  /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
  custom_relation?: string
  [key: string]: unknown
}
export type PartnerProfitSharingReceiverAddResponse = {
  account: string
  /** 平台返回姓名时，SDK 验签、解密后交付明文。 */
  name?: string
  /** 自定义分账关系，选择 CUSTOM 时必填，最多 10 个字。 */
  custom_relation?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  relation_type:
    | 'SERVICE_PROVIDER'
    | 'STORE'
    | 'STAFF'
    | 'STORE_OWNER'
    | 'PARTNER'
    | 'HEADQUARTER'
    | 'BRAND'
    | 'DISTRIBUTOR'
    | 'USER'
    | 'SUPPLIER'
    | 'CUSTOM'
  [key: string]: unknown
}
export type ProfitSharingReturn = {
  /** 微信支付分账单号。 */
  order_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 微信支付分账回退单号。 */
  return_id: string
  /** 原分账接收方的商户号。仅支持分账给商户号的成功明细。 */
  return_mchid: string
  /** 回退金额，单位为分。 */
  amount: number
  description: string
  /** 回退结果。SUCCESS 表示成功，FAILED 表示失败，PROCESSING 需按原单号查询。 */
  result: string
  fail_reason?: string
  create_time: string
  finish_time: string
  [key: string]: unknown
}
export type PartnerProfitSharingReturn = {
  /** 微信支付分账单号。 */
  order_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 微信支付分账回退单号。 */
  return_id: string
  /** 原分账接收方的商户号。仅支持分账给商户号的成功明细。 */
  return_mchid: string
  /** 回退金额，单位为分。 */
  amount: number
  description: string
  /** 回退结果。SUCCESS 表示成功，FAILED 表示失败，PROCESSING 需按原单号查询。 */
  result: string
  fail_reason?: string
  create_time: string
  finish_time: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  [key: string]: unknown
}
export type ProfitSharingNotificationReceiver = {
  /** 分账动账通知仅发给商户接收方。 */
  type: 'MERCHANT_ID'
  /** 本次动账通知的接收方商户号，须与接收通知的商户号一致。 */
  account: string
  /** 本次动账金额，单位为分。分账和分账回退共用同一事件名。 */
  amount: number
  description: string
  [key: string]: unknown
}
export type ProfitSharingNotificationData = {
  /** 分账发起及出资商户号，需按本地记录核对。 */
  mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 微信支付分账单号或回退单号。 */
  order_id: string
  /** 分账方系统的分账单号或回退单号。 */
  out_order_no: string
  receiver: ProfitSharingNotificationReceiver
  /** 本次分账或回退成功的时间。 */
  success_time: string
  [key: string]: unknown
}
export type PartnerProfitSharingNotificationData = {
  /** 分账发起方服务商号，需按本地记录核对。 */
  sp_mchid: string
  /** 分账出资方子商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 微信支付分账单号或回退单号。 */
  order_id: string
  /** 分账方系统的分账单号或回退单号。 */
  out_order_no: string
  receiver: ProfitSharingNotificationReceiver
  /** 本次分账或回退成功的时间。 */
  success_time: string
  [key: string]: unknown
}
export type Transfer = {
  mch_id: string
  /** 商户转账单号。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  appid: string
  /** 以查单或通知为准。终态为 SUCCESS、FAIL 或 CANCELLED。 */
  state: string
  /** 商家转账金额，单位为分。 */
  transfer_amount: number
  transfer_remark: string
  fail_reason?: string
  /** 授权后转账未提供 OpenID 时可能缺失。 */
  openid?: string
  /** 平台返回姓名时，SDK 验签解密后返回明文，请勿记录。 */
  user_name?: string
  create_time: string
  update_time: string
  [key: string]: unknown
}
export type TransferCreateResponse = {
  /** 商户转账单号。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  create_time: string
  /** 受理状态。WAIT_USER_CONFIRM 需要用户确认，SUCCESS 才表示已转账成功。 */
  state: string
  /** 仅待用户确认时返回。确认状态后用 frontend.transfer 生成客户端参数。 */
  package_info?: string
  [key: string]: unknown
}
export type TransferCancelResponse = {
  /** 商户转账单号。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  /** CANCELING 仍在撤销中，继续查单至终态。 */
  state: 'CANCELING' | 'CANCELLED'
  update_time: string
  [key: string]: unknown
}
export type TransferCreateWithAuthorizationResponse = {
  /** 商户转账单号。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  create_time: string
  /** 转账单状态。授权是否生效请独立查询。 */
  state: string
  /** 仅待用户确认时返回。确认状态后用 frontend.transfer 生成客户端参数。 */
  package_info?: string
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name?: string
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no?: string
  [key: string]: unknown
}
export type TransferAuthorizationCreateResponse = {
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  state: 'WAIT_USER_CONFIRM'
  create_time: string
  /** 待用户确认授权时，使用申请返回的原值调起授权页面。申请有效期 24 小时。 */
  package_info: string
  [key: string]: unknown
}
export type TransferAuthorizationCloseInfo = {
  close_time: string
  /** 关闭原因，如商户解除、用户主动关闭或超期未确认。 */
  close_reason: string
  [key: string]: unknown
}
export type ClosedTransferAuthorization = {
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  appid: string
  /** 收款人在客户端配置的 AppID 下的 OpenID。 */
  openid: string
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name: string
  /** 微信免确认收款授权单号。授权成功后请和商户侧授权单号一起保存。 */
  authorization_id?: string
  state: 'CLOSED'
  authorize_time?: string
  close_info?: TransferAuthorizationCloseInfo
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id?: string
  user_recv_perception?: string
  create_time?: string
  [key: string]: unknown
}
export type TransferAuthorization = {
  /** 商户侧授权单号，同一用户账户仅应关联一个生效中的授权。 */
  out_authorization_no: string
  appid: string
  /** 收款人在客户端配置的 AppID 下的 OpenID。 */
  openid: string
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name: string
  /** 微信免确认收款授权单号。授权成功后请和商户侧授权单号一起保存。 */
  authorization_id?: string
  authorize_time?: string
  /** 授权已关闭时返回，用户未确认即过期也可能关闭。 */
  close_info?: TransferAuthorizationCloseInfo
  /** 使用已开通的商家转账场景 ID。 */
  transfer_scene_id?: string
  user_recv_perception?: string
  create_time?: string
  /** WAIT_USER_CONFIRM 待确认，TAKING_EFFECT 生效中，CLOSED 已关闭。仅可向已生效的授权账户转账。 */
  state: string
  /** 生效中授权的信息页参数，有效期 10 分钟。过期后重新查询。 */
  package_info?: string
  [key: string]: unknown
}
export type AuthorizedTransfer = {
  mch_id: string
  /** 商户转账单号。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  appid: string
  /** 仅 SUCCESS 表示转账成功，其他结果须保留原单并进一步核实。 */
  state: string
  /** 商家转账金额，单位为分。 */
  transfer_amount: number
  transfer_remark: string
  fail_reason?: string
  /** 平台返回姓名时，SDK 验签解密后返回明文，请勿记录。 */
  user_name?: string
  create_time: string
  update_time: string
  [key: string]: unknown
}
export type TransferReceiptApplication = {
  /** 受理状态。即使返回 FINISHED，仍须查询电子回单以取得下载地址和摘要。 */
  state: string
  create_time: string
  [key: string]: unknown
}
export type TransferReceipt = {
  /** 仅 FINISHED 可下载。GENERATING 时建议至少 2 分钟后再查，FAILED 时停止轮询并排查原因。 */
  state: string
  create_time: string
  update_time: string
  /** 文件摘要算法。运行环境须支持该算法。 */
  hash_type?: 'SHA256' | 'SM3' | 'SHA1'
  /** 回单原始字节摘要，SDK 校验成功后才返回文件。 */
  hash_value?: string
  /** 仅 FINISHED 时返回。10 分钟内用同一客户端传入查询结果原对象下载，过期后重新查询。 */
  download_url?: string
  [key: string]: unknown
}
export type TransferBatchNotificationData = {
  /** 商家批次单号，须与本地申请、发起商户及批次总额核对。 */
  out_batch_no: string
  /** 微信批次单号。 */
  batch_id: string
  /** 存量商家转账到零钱的批次终态。FINISHED 仅表示处理完成，各明细结果请另行查单。 */
  batch_status: 'FINISHED' | 'CLOSED'
  /** 批次转账总笔数。 */
  total_num: number
  /** 批次转账总金额，单位为分。 */
  total_amount: number
  /** 批次完成时的转账成功金额，单位为分。 */
  success_amount?: number
  /** 批次完成时的转账成功笔数。 */
  success_num?: number
  /** 批次完成时的转账失败金额，单位为分。 */
  fail_amount?: number
  /** 批次完成时的转账失败笔数。 */
  fail_num?: number
  /** 商户号。关闭通知必填，完成通知仅示例包含，返回时须与配置一致。 */
  mchid?: string
  /** 仅批次关闭时提供的关闭原因，保留平台新增值。 */
  close_reason?: string
  /** 批次更新时间，遵循 RFC 3339。 */
  update_time: string
  [key: string]: unknown
}
export type TransferNotificationData = {
  /** 商户转账单号，业务系统需与本地申请核对。 */
  out_bill_no: string
  /** 微信转账单号。 */
  transfer_bill_no: string
  /** 仅 SUCCESS 表示已向用户转账。FAIL 为失败，CANCELLED 为已撤销。 */
  state: 'SUCCESS' | 'FAIL' | 'CANCELLED'
  /** 发起转账的商户号，须与通知配置的 mchId 一致。 */
  mch_id: string
  /** 转账总金额，单位为分。 */
  transfer_amount: number
  /** 收款用户在发起转账的应用下的 OpenID。 */
  openid: string
  fail_reason?: string
  create_time: string
  update_time: string
  /** 用户收款方式，CFT 为微信零钱，WPHK 为香港钱包零钱。 */
  payment_method_type?: string
  [key: string]: unknown
}
export type TransferAuthorizationNotificationData = {
  /** 商户侧免确认收款授权单号。 */
  out_authorization_no: string
  /** 授权所属的商户 AppID，须与通知配置的 appId 一致。 */
  appid: string
  /** 授权用户在商户应用下的 OpenID。 */
  openid: string
  /** 用户在商户侧的账户展示名，最长 32 个字符，不能含表情。 */
  user_display_name: string
  /** 微信免确认收款授权单号。 */
  authorization_id: string
  /** TAKING_EFFECT 为已生效，CLOSED 为已关闭。已关闭的授权不能因迟到的确认通知而恢复。 */
  state: 'TAKING_EFFECT' | 'CLOSED'
  authorize_time: string
  /** 仅关闭通知带有关闭时间和原因。 */
  close_info?: TransferAuthorizationCloseInfo
  [key: string]: unknown
}
export type PartnerMedia = {
  /** 上传成功后用于进件等场景的文件标识。 */
  media_id: string
  [key: string]: unknown
}
export type InactiveVerificationCreated = {
  /** 受理后请保存核实单号并查询终态。 */
  verification_id: string
  [key: string]: unknown
}
export type InactiveVerification = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  verification_id: string
  /** PROCESSING 核实中，SUCCESS 成功，FAIL 失败。未知状态须人工确认。 */
  state: string
  /** 失败时返回 MATERIALS_ABNORMAL 或 PROCESS_TIMEOUT。 */
  fail_reason?: string
  create_time: string
  finish_time?: string
  [key: string]: unknown
}
export type BankPageLinks = {
  next?: string
  prev?: string
  self?: string
  [key: string]: unknown
}
export type BankInfo = {
  bank_alias: string
  bank_alias_code: string
  account_bank: string
  account_bank_code: number
  /** 为 true 时，请按银行别名编码和城市编码查询支行。 */
  need_bank_branch: boolean
  [key: string]: unknown
}
export type BankBranch = {
  bank_branch_name: string
  bank_branch_id: string
  [key: string]: unknown
}
export type BankList = {
  total_count: number
  count: number
  offset: number
  links: BankPageLinks
  data?: Array<BankInfo>
  [key: string]: unknown
}
export type BankBranchList = {
  total_count: number
  count: number
  offset: number
  links: BankPageLinks
  bank_alias: string
  bank_alias_code: string
  account_bank: string
  account_bank_code: number
  data?: Array<BankBranch>
  [key: string]: unknown
}
export type SubApplicationCreated = {
  /** 微信支付申请单号。超过安全整数范围时使用十进制字符串。 */
  applyment_id: string | number
  [key: string]: unknown
}
export type SubApplicationAuditDetail = {
  /** 申请资料字段名。 */
  field: string
  /** 申请资料字段名称。 */
  field_name: string
  /** 资料驳回原因。 */
  reject_reason: string
  [key: string]: unknown
}
export type SubApplication = {
  /** 服务商提交时使用的业务申请编号。 */
  business_code: string
  /** 微信支付申请单号。超过安全整数范围时使用十进制字符串。 */
  applyment_id: string | number
  /** 待签约、开通权限中或已完成时返回的特约商户号。 */
  sub_mchid?: string
  /** 仅供超级管理员核对资料及签约的链接，请勿记录。 */
  sign_url: string
  /** 申请单状态。仅 APPLYMENT_STATE_FINISHED 表示入驻完成。 */
  applyment_state: string
  /** 申请状态说明。 */
  applyment_state_msg: string
  /** 申请被驳回时返回的资料审核详情。 */
  audit_detail?: Array<SubApplicationAuditDetail>
  [key: string]: unknown
}
export type SubSettlementModifyResponse = {
  /** 微信支付返回的修改申请单号。请与子商户号一起保存并查询审核状态。 */
  application_no: string
  [key: string]: unknown
}
export type SubSettlement = {
  account_type: 'ACCOUNT_TYPE_BUSINESS' | 'ACCOUNT_TYPE_PRIVATE'
  account_bank: string
  bank_name?: string
  bank_branch_id?: string
  /** 当前生效的结算账号，按指定规则掩码显示。 */
  account_number: string
  /** 当前结算账户验证结果。VERIFY_SUCCESS 已通过，VERIFY_FAIL 未通过，VERIFYING 验证中。未知值保留原文。 */
  verify_result: string
  verify_fail_reason?: string
  [key: string]: unknown
}
export type SubSettlementApplication = {
  account_type: 'ACCOUNT_TYPE_BUSINESS' | 'ACCOUNT_TYPE_PRIVATE'
  account_bank: string
  bank_name?: string
  bank_branch_id?: string
  /** 本次申请修改的结算账号，按指定规则掩码显示。 */
  account_number: string
  /** 掩码显示的申请开户名称。 */
  account_name: string
  /** 本次修改申请审核结果。AUDIT_SUCCESS 已通过，AUDIT_FAIL 已驳回，AUDITING 审核中。审核中或状态未知时不要再次提交。 */
  verify_result: string
  verify_fail_reason?: string
  /** 审核结果更新时间，采用 RFC 3339 格式。 */
  verify_finish_time?: string
  [key: string]: unknown
}
export type SubMerchantRecoverySpecification = {
  /** 管控单据号，可与管控流水通知中的 business_code 关联。 */
  limitation_case_id?: string
  limitation_reason_type?: string
  limitation_reason?: string
  limitation_reason_describe?: string
  relate_limitations?: Array<string>
  other_relate_limitations?: string
  recover_way?: string
  /** 含义取决于解脱路径，可能包含多条以英文逗号分隔的记录单号。 */
  recover_way_param?: string
  recover_help_url?: string
  limitation_action_type?: string
  /** 延迟管控的预计开始时间，不能据此判断已生效。 */
  limitation_start_date?: string
  /** 实际管控时间，延迟管控未生效时不返回。 */
  limitation_date?: string
  [key: string]: unknown
}
export type SubMerchantLimitations = {
  /** 返回的子商户号，应与请求参数 sub_mchid 一致。 */
  mchid: string
  /** 当前受限能力。可能包含新增能力值。 */
  limited_functions?: Array<string>
  other_limited_functions?: string
  /** 各条管控原因及对应的解脱路径。 */
  recovery_specifications?: Array<SubMerchantRecoverySpecification>
  [key: string]: unknown
}
export type MerchantSubscriptionTopic = {
  /** 与已订阅的主题标识核对后再分派业务。 */
  topic_english_name: string
  topic_chinese_name: string
  [key: string]: unknown
}
export type MerchantSubscriptionContent = {
  /** 按主题返回的商户号。绑定子商户时必须存在且一致。 */
  merchant_code?: string
  merchant_company_name?: string
  business_time?: string
  /** 业务单号。管控流水主题可用此字段关联补查结果。 */
  business_code?: string
  business_state?: string
  [key: string]: unknown
}
export type MerchantSubscriptionData = {
  /** 消息字段因主题而异，扩展字段需在业务层校验。 */
  message_content: MerchantSubscriptionContent
  topic_name: MerchantSubscriptionTopic
  [key: string]: unknown
}
export type ComplaintOrder = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 关联订单金额，单位为分。 */
  amount: number
  [key: string]: unknown
}
export type ComplaintEvidence = {
  media_type: string
  /** 图片凭证的请求地址。仅用官方地址中的媒体标识调用投诉图片下载接口。 */
  media_url: Array<string>
  [key: string]: unknown
}
export type ComplaintServiceOrder = {
  /** 微信支付分账单号。 */
  order_id?: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no?: string
  /** 发起投诉时的服务订单状态，不随业务进程更新。 */
  state?: string
  [key: string]: unknown
}
export type ComplaintReturnAddress = {
  return_address?: string
  longitude?: string
  latitude?: string
  [key: string]: unknown
}
export type ComplaintSharePower = {
  return_time?: string
  return_address_info?: ComplaintReturnAddress
  is_returned_to_same_machine?: boolean
  [key: string]: unknown
}
export type ComplaintAdditionalInfo = {
  type?: string
  share_power_info?: ComplaintSharePower
  [key: string]: unknown
}
export type ComplaintSummary = {
  complaint_id: string
  complaint_time: string
  complaint_detail: string
  /** PENDING 待处理，PROCESSING 处理中，PROCESSED 已处理完成。其他状态需核实。 */
  complaint_state: string
  /** 投诉人联系方式。通过验签和商户归属校验后由 SDK 解密，禁止记录。 */
  payer_phone?: string
  complaint_order_info?: Array<ComplaintOrder>
  complaint_full_refunded: boolean
  incoming_user_response: boolean
  user_complaint_times: number
  complaint_media_list?: Array<ComplaintEvidence>
  problem_description: string
  /** REFUND 申请退款，SERVICE_NOT_WORK 服务权益未生效，OTHERS 其他类型。 */
  problem_type?: string
  /** 仅申请退款时有值，单位为分。 */
  apply_refund_amount?: number
  /** TRUSTED 表示满足极速退款条件，HIGH_RISK 表示高风险投诉。 */
  user_tag_list?: Array<string>
  service_order_info?: Array<ComplaintServiceOrder>
  additional_info?: ComplaintAdditionalInfo
  /** 平台协助期间，商户发出的留言用户不可见。 */
  in_platform_service?: boolean
  /** 是否需要即时服务。 */
  need_immediate_service?: boolean
  is_agent_mode?: boolean
  [key: string]: unknown
}
export type PartnerComplaintSummary = {
  complaint_id: string
  complaint_time: string
  complaint_detail: string
  /** PENDING 待处理，PROCESSING 处理中，PROCESSED 已处理完成。其他状态需核实。 */
  complaint_state: string
  /** 投诉人联系方式。通过验签和商户归属校验后由 SDK 解密，禁止记录。 */
  payer_phone?: string
  complaint_order_info?: Array<ComplaintOrder>
  complaint_full_refunded: boolean
  incoming_user_response: boolean
  user_complaint_times: number
  complaint_media_list?: Array<ComplaintEvidence>
  problem_description: string
  /** REFUND 申请退款，SERVICE_NOT_WORK 服务权益未生效，OTHERS 其他类型。 */
  problem_type?: string
  /** 仅申请退款时有值，单位为分。 */
  apply_refund_amount?: number
  /** TRUSTED 表示满足极速退款条件，HIGH_RISK 表示高风险投诉。 */
  user_tag_list?: Array<string>
  service_order_info?: Array<ComplaintServiceOrder>
  additional_info?: ComplaintAdditionalInfo
  /** 平台协助期间，商户发出的留言用户不可见。 */
  in_platform_service?: boolean
  /** 是否需要即时服务。 */
  need_immediate_service?: boolean
  is_agent_mode?: boolean
  /** 该投诉所属的子商户号，请与可信业务记录核对。 */
  complainted_mchid: string
  [key: string]: unknown
}
export type Complaint = {
  complaint_id: string
  complaint_time: string
  complaint_detail: string
  /** PENDING 待处理，PROCESSING 处理中，PROCESSED 已处理完成。其他状态需核实。 */
  complaint_state: string
  /** 投诉人联系方式。通过验签和商户归属校验后由 SDK 解密，禁止记录。 */
  payer_phone?: string
  complaint_order_info?: Array<ComplaintOrder>
  complaint_full_refunded: boolean
  incoming_user_response: boolean
  user_complaint_times: number
  complaint_media_list?: Array<ComplaintEvidence>
  problem_description: string
  /** REFUND 申请退款，SERVICE_NOT_WORK 服务权益未生效，OTHERS 其他类型。 */
  problem_type?: string
  /** 仅申请退款时有值，单位为分。 */
  apply_refund_amount?: number
  /** TRUSTED 表示满足极速退款条件，HIGH_RISK 表示高风险投诉。 */
  user_tag_list?: Array<string>
  service_order_info?: Array<ComplaintServiceOrder>
  additional_info?: ComplaintAdditionalInfo
  /** 平台协助期间，商户发出的留言用户不可见。 */
  in_platform_service?: boolean
  /** 是否需要即时服务。 */
  need_immediate_service?: boolean
  is_agent_mode?: boolean
  payer_openid?: string
  [key: string]: unknown
}
export type PartnerComplaint = {
  complaint_id: string
  complaint_time: string
  complaint_detail: string
  /** PENDING 待处理，PROCESSING 处理中，PROCESSED 已处理完成。其他状态需核实。 */
  complaint_state: string
  /** 投诉人联系方式。通过验签和商户归属校验后由 SDK 解密，禁止记录。 */
  payer_phone?: string
  complaint_order_info?: Array<ComplaintOrder>
  complaint_full_refunded: boolean
  incoming_user_response: boolean
  user_complaint_times: number
  complaint_media_list?: Array<ComplaintEvidence>
  problem_description: string
  /** REFUND 申请退款，SERVICE_NOT_WORK 服务权益未生效，OTHERS 其他类型。 */
  problem_type?: string
  /** 仅申请退款时有值，单位为分。 */
  apply_refund_amount?: number
  /** TRUSTED 表示满足极速退款条件，HIGH_RISK 表示高风险投诉。 */
  user_tag_list?: Array<string>
  service_order_info?: Array<ComplaintServiceOrder>
  additional_info?: ComplaintAdditionalInfo
  /** 平台协助期间，商户发出的留言用户不可见。 */
  in_platform_service?: boolean
  /** 是否需要即时服务。 */
  need_immediate_service?: boolean
  is_agent_mode?: boolean
  /** 该投诉所属的子商户号，请与可信业务记录核对。 */
  complainted_mchid: string
  payer_openid?: string
  [key: string]: unknown
}
export type ComplaintList = {
  limit: number
  offset: number
  /** 总条数，通常仅在 offset 为 0 时返回。 */
  total_count?: number
  data?: Array<ComplaintSummary>
  [key: string]: unknown
}
export type PartnerComplaintList = {
  limit: number
  offset: number
  /** 总条数，通常仅在 offset 为 0 时返回。 */
  total_count?: number
  data?: Array<PartnerComplaintSummary>
  [key: string]: unknown
}
export type ComplaintHistoryText = {
  text?: string
  color?: string
  is_bold?: boolean
  [key: string]: unknown
}
export type ComplaintHistoryImage = {
  media_id?: string
  image_style_type?: string
  [key: string]: unknown
}
export type ComplaintHistoryMiniProgram = {
  appid?: string
  path?: string
  [key: string]: unknown
}
export type ComplaintHistoryMessageInfo = {
  content: string
  custom_data?: string
  [key: string]: unknown
}
export type ComplaintHistoryAction = {
  action_type?: string
  jump_url?: string
  mini_program_jump_info?: ComplaintHistoryMiniProgram
  message_info?: ComplaintHistoryMessageInfo
  action_id?: string
  [key: string]: unknown
}
export type ComplaintHistoryInvalidInfo = {
  expired_time?: string
  multi_clickable?: boolean
  [key: string]: unknown
}
export type ComplaintHistoryControl = {
  text?: string
  action?: ComplaintHistoryAction
  invalid_info?: ComplaintHistoryInvalidInfo
  [key: string]: unknown
}
export type ComplaintHistoryFAQ = {
  faq_id?: string
  faq_title?: string
  action?: ComplaintHistoryAction
  [key: string]: unknown
}
export type ComplaintHistoryFAQList = {
  faqs?: Array<ComplaintHistoryFAQ>
  [key: string]: unknown
}
export type ComplaintHistoryButton = {
  text?: string
  action?: ComplaintHistoryAction
  [key: string]: unknown
}
export type ComplaintHistoryButtonGroup = {
  buttons?: Array<ComplaintHistoryButton>
  button_layout?: string
  invalid_info?: ComplaintHistoryInvalidInfo
  [key: string]: unknown
}
export type ComplaintHistoryBlock = {
  type?: string
  text?: ComplaintHistoryText
  image?: ComplaintHistoryImage
  link?: ComplaintHistoryControl
  faq_list?: ComplaintHistoryFAQList
  button?: ComplaintHistoryControl
  button_group?: ComplaintHistoryButtonGroup
  [key: string]: unknown
}
export type ComplaintHistoryMessage = {
  blocks?: Array<ComplaintHistoryBlock>
  sender_identity?: string
  custom_data?: string
  [key: string]: unknown
}
export type ComplaintHistoryClick = {
  message_content?: string
  action_id?: string
  /** 触发点击的原消息操作流水号。 */
  clicked_log_id?: string
  [key: string]: unknown
}
export type ComplaintHistoryEntry = {
  /** 本条记录的操作流水号。 */
  log_id: string
  operator: string
  operate_time: string
  /** 协商动作。保留未知类型，处理前核对业务规则。 */
  operate_type: string
  operate_details?: string
  /** @deprecated 旧版图片字段，请优先使用 complaint_media_list。 */
  image_list?: Array<string>
  /** 该次协商记录的凭证对象。投诉详情和列表中的同名字段为数组。 */
  complaint_media_list?: ComplaintEvidence
  /** @deprecated 用户申请平台协助原因。 */
  user_appy_platform_service_reason?: string
  /** @deprecated 申请平台协助的原因描述。 */
  user_appy_platform_service_reason_description?: string
  /** 商户通过即时服务接口发送的消息。 */
  normal_message?: ComplaintHistoryMessage
  /** 用户点击即时服务消息后的回复内容。 */
  click_message?: ComplaintHistoryClick
  [key: string]: unknown
}
export type ComplaintHistory = {
  limit: number
  offset: number
  /** 总条数，通常仅在 offset 为 0 时返回。 */
  total_count?: number
  data?: Array<ComplaintHistoryEntry>
  [key: string]: unknown
}
export type ComplaintNotificationAddress = {
  /** 创建回调地址的商户号或合作伙伴号，应与签名身份一致。 */
  mchid: string
  /** 已登记的 HTTPS 投诉通知地址。 */
  url: string
  [key: string]: unknown
}
export type ComplaintNotificationData = {
  /** 投诉单号。通知不含被诉商户号，请使用可信入口对应的客户端查询详情并核对归属。 */
  complaint_id: string
  /** CREATE_COMPLAINT 表示用户提交投诉。状态变更可含用户留言、平台介入及退款等动作，未知动作保留原文。 */
  action_type: string
  [key: string]: unknown
}
export type PartnerComplaintNotificationData = {
  /** 投诉单号。通知不含被诉商户号，请使用可信入口对应的客户端查询详情并核对归属。 */
  complaint_id: string
  /** CREATE_COMPLAINT 表示用户提交投诉。状态变更可含用户留言、平台介入及退款等动作，未知动作保留原文。 */
  action_type: string
  [key: string]: unknown
}
export type ComplaintImmediateResponse = {
  /** 回复操作流水号，与投诉单协商历史的 log_id 对应。 */
  log_id: string
  [key: string]: unknown
}
export type ComplaintImageUploaded = {
  /** 微信支付返回的反馈图片标识，用于投诉回复或退款审批凭证。 */
  media_id: string
  [key: string]: unknown
}
export type EcommerceApplicationCreated = {
  /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。 */
  applyment_id: string | number
  /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。 */
  out_request_no: string
  [key: string]: unknown
}
export type EcommerceApplicationRevoked = {
  /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。 */
  applyment_id: string | number
  /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。 */
  out_request_no: string
  [key: string]: unknown
}
export type EcommerceApplicationValidation = {
  /** 付款户名。已验签并解密。 */
  account_name: string
  /** 指定的付款卡号。已验签并解密。 */
  account_no?: string
  /** 验证汇款金额，单位为分。 */
  pay_amount: number
  /** 收款卡号。 */
  destination_account_number: string
  /** 收款户名。 */
  destination_account_name: string
  /** 开户银行。 */
  destination_account_bank: string
  /** 省市信息。 */
  city: string
  /** 备注信息。 */
  remark: string
  /** 汇款截止时间。 */
  deadline: string
  [key: string]: unknown
}
export type EcommerceApplicationAudit = {
  /** 参数名称。 */
  param_name: string
  /** 驳回原因。 */
  reject_reason: string
  [key: string]: unknown
}
export type EcommerceApplication = {
  /** 微信支付申请单号。超出安全整数范围时使用十进制字符串。 */
  applyment_id: string | number
  /** 业务申请编号。驳回后沿用编号重新提交将覆盖原申请。 */
  out_request_no: string
  /** 申请状态。仅 FINISH 表示入驻完成。CHECKING、ACCOUNT_NEED_VERIFY、AUDITING、REJECTED、NEED_SIGN 和 FROZEN 允许申请撤销。 */
  applyment_state: string
  /** 申请状态说明。 */
  applyment_state_desc: string
  /** 管理员签约链接，勿记录完整地址。 */
  sign_url?: string
  /** 二级商户号，待签约或完成时返回。 */
  sub_mchid?: string
  /** 待账户验证时返回的汇款资料，含敏感明文。 */
  account_validation?: EcommerceApplicationValidation
  /** 申请被驳回或冻结时的审核详情。 */
  audit_detail?: Array<EcommerceApplicationAudit>
  /** 法人账户验证链接。 */
  legal_validation_url?: string
  /** 签约状态，签约完成后仍需确认申请状态。 */
  sign_state?: string
  /** 申请驳回时，是否需要改由微信支付签约。 */
  wxpay_sign_required?: boolean
  [key: string]: unknown
}
export type EcommerceCancellationEligibility = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  merchant_state: 'NORMAL' | 'HAS_BEEN_CANCELLED'
  /** 仅在商户正常、资格通过且没有阻塞原因时继续。 */
  validate_result: 'ALLOW_CANCEL_WITHDRAW' | 'NOT_ALLOW_CANCEL_WITHDRAW'
  /** 已开通账户的实时余额快照，提交前可能变化。 */
  account_info?: Array<EcommerceCancellationBalance>
  block_reasons?: Array<EcommerceCancellationBlockReason>
  [key: string]: unknown
}
export type EcommerceCancellationBalance = {
  out_account_type: 'BASIC_ACCOUNT' | 'OPERATE_ACCOUNT' | 'MARGIN_ACCOUNT' | 'TRADE_FEE_ACCOUNT'
  /** 账户金额，单位为分。 */
  amount: number
  [key: string]: unknown
}
export type EcommerceCancellationBlockReason = {
  type?:
    | 'CONSUMER_COMPLAINT_UNPROCESSED'
    | 'HAS_BLOCKING_CONTROL'
    | 'FUNDS_PENDING_PROCESSING'
    | 'OTHER_REASON'
  description?: string
  [key: string]: unknown
}
export type EcommerceCancellationCreated = {
  /** 微信支付注销提现申请单号。 */
  applyment_id?: string
  /** 商户注销申请单号。 */
  out_request_no?: string
  [key: string]: unknown
}
export type EcommerceCancellation = {
  /** 微信支付注销提现申请单号。 */
  applyment_id: string
  /** 商户注销申请单号。 */
  out_request_no: string
  /** 申请进度。CANCELED 表示已注销，REVOKED 表示申请已撤销。 */
  cancel_state:
    | 'ACCEPTED'
    | 'REVIEWING'
    | 'REJECTED'
    | 'WAITING_MERCHANT_CONFIRM'
    | 'REVOKED'
    | 'SYSTEM_PROCESSING'
    | 'CANCELED'
    | 'FUND_PROCESSING'
    | 'FINISH'
  cancel_state_description: string
  withdraw?: 'NOT_APPLY_WITHDRAW' | 'APPLY_WITHDRAW'
  withdraw_state?: 'WITHDRAW_PROCESSING' | 'WITHDRAW_EXCEPTION' | 'WITHDRAW_SUCCEED'
  withdraw_state_description?: string
  /** 各出款子账户付款结果。请逐笔核对银行入账流水。 */
  account_withdraw_result?: Array<EcommerceCancellationWithdrawal>
  modify_time?: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  account_info?: Array<EcommerceCancellationBalance>
  confirm_cancel?: EcommerceCancellationConfirmation
  [key: string]: unknown
}
export type EcommerceCancellationWithdrawal = {
  out_account_type: 'BASIC_ACCOUNT' | 'OPERATE_ACCOUNT' | 'MARGIN_ACCOUNT' | 'TRADE_FEE_ACCOUNT'
  pay_state: 'PAY_PROCESSING' | 'PAY_SUCCEED' | 'PAY_FAIL' | 'BANK_REFUNDED'
  state_description: string
  [key: string]: unknown
}
export type EcommerceCancellationConfirmation = {
  /** 仅在等待商户确认时，供管理员扫码确认注销。 */
  confirm_cancel_url?: string
  [key: string]: unknown
}
export type EcommerceSubjectList = {
  /** 与调用方有效绑定且未注销的子商户列表。 */
  data: Array<EcommerceSubjectListItem>
  offset: number
  limit: number
  total_count: number
  [key: string]: unknown
}
export type EcommerceSubjectListItem = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  merchant_shortname: string
  /** 签约时间。暂无签约时间时为空字符串。 */
  sign_time: string
  [key: string]: unknown
}
export type EcommerceSubjectChangeCreated = {
  /** 微信支付申请单号，若未返回请用原商户号和业务编号查询。 */
  apply_id?: string
  [key: string]: unknown
}
export type EcommerceSubjectChangeRevoked = {
  /** SUCCESS 表示撤销成功，FAIL 表示撤销失败。 */
  result: 'SUCCESS' | 'FAIL'
  [key: string]: unknown
}
export type EcommerceSubjectChange = {
  merchant_code: string
  apply_id: string
  out_request_no: string
  /** MODIFING 表示资料修改中，EDITTING 表示编辑中。保留微信支付原始拼写。 */
  state: string
  audit_reject_reason?: string
  /** 仅驳回时可能返回审核明细。 */
  audit_reject_detail?: Array<EcommerceSubjectChangeRejection>
  [key: string]: unknown
}
export type EcommerceSubjectChangeRejection = {
  param_name?: string
  reject_reason?: string
  [key: string]: unknown
}
export type PartnerEcommerceCombineTransactionOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id?: string
  trade_type?: string
  bank_type?: string
  attach?: string
  success_time?: string
  promotion_detail?: Array<PaymentPromotion>
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: PaidCombineAmount
  [key: string]: unknown
}
export type PartnerEcommerceCombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: TransactionScene
  combine_payer_info?: TransactionPayer
  /** 下单时普通商户提供 2 至 10 笔商品单，服务商提供 1 至 50 笔。关单须提交全部原商品单。 */
  sub_orders?: Array<PartnerEcommerceCombineTransactionOrder>
  [key: string]: unknown
}
export type EcommerceSharingDetail = {
  /** 该接收方的分账金额，单位为分。 */
  amount: number
  description: string
  /** PENDING 表示待处理，SUCCESS 表示成功，CLOSED 表示已关闭。 */
  result: string
  finish_time: string
  fail_reason?: string
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  receiver_account: string
  /** 微信分账明细单号，对应资金账单中的业务凭证号。 */
  detail_id: string
  [key: string]: unknown
}
export type EcommerceSharingCreated = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付分账单号。 */
  order_id: string
  receivers: Array<EcommerceSharingDetail>
  /** 可能省略。受理后应以原分账单号查询每笔结果。 */
  status?: string
  [key: string]: unknown
}
export type EcommerceSharingOrder = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信支付分账单号。 */
  order_id: string
  /** PROCESSING 表示处理中。FINISHED 表示已完成，各接收方仍可能失败。 */
  status: string
  receivers: Array<EcommerceSharingDetail>
  /** 查询分账完结结果时返回的解冻金额，单位为分。 */
  finish_amount?: number
  finish_description?: string
  [key: string]: unknown
}
export type EcommerceSharingReturn = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付分账单号。 */
  order_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 商户回退单号，在商户后台唯一。同一笔回退保存并复用该单号和原始参数。 */
  out_return_no: string
  /** 微信分账回退单号。 */
  return_no: string
  /** 原分账接收方的商户号。仅支持分账给商户号的成功明细。 */
  return_mchid: string
  /** 本次回退的金额，单位为分。 */
  amount: number
  /** PROCESSING 时使用原单号继续查询。SUCCESS 成功，FAILED 失败。 */
  result: string
  fail_reason?: string
  finish_time: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  [key: string]: unknown
}
export type EcommerceSharingUnfrozen = {
  /** 原分账出资方的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 微信分账单号。解冻为异步操作，须另行查单确认结果。 */
  order_id: string
  [key: string]: unknown
}
export type EcommerceSharingRemaining = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 订单剩余待分金额，单位为分。 */
  unsplit_amount: number
  [key: string]: unknown
}
export type EcommerceSharingReceiver = {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 整个平台共享的接收方商户号或平台应用下的 OpenID。 */
  account: string
  [key: string]: unknown
}
export type EcommerceSubsidyCanceled = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
  result: 'SUCCESS' | 'FAIL'
  [key: string]: unknown
}
export type EcommerceSubsidy = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
  /** SUCCESS 表示成功，FAIL 表示失败，REFUND 表示已经全额回退。 */
  result: 'SUCCESS' | 'FAIL' | 'REFUND'
  subsidy_id: string
  /** 补差金额，单位为分。 */
  amount?: number
  out_subsidy_no?: string
  success_time: string
  [key: string]: unknown
}
export type EcommerceSubsidySource = {
  /** 补差回退金额，单位为分。 */
  amount: number
  account: 'AVAILABLE' | 'UNAVAILABLE'
  [key: string]: unknown
}
export type EcommerceSubsidyReturn = {
  /** 本次交易的二级商户号。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  description: string
  result: 'SUCCESS' | 'FAIL'
  subsidy_refund_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  refund_id?: string
  /** 补差回退金额，单位为分。 */
  amount: number
  subsidy_id?: string
  from?: Array<EcommerceSubsidySource>
  success_time: string
  [key: string]: unknown
}
export type EcommerceRefundSource = {
  account: 'AVAILABLE' | 'UNAVAILABLE'
  /** 该账户实际出资金额，单位为分。 */
  amount: number
  [key: string]: unknown
}
export type EcommerceRefundAmount = {
  /** 本次退款金额，单位为分，不得超过原订单总金额。 */
  refund: number
  from?: Array<EcommerceRefundSource>
  /** 已扣除优惠的用户退款金额，单位为分。 */
  payer_refund: number
  /** 本次退款分摊的优惠金额，单位为分。 */
  discount_refund?: number
  currency?: 'CNY'
  /** 已垫付金额，单位为分，回补时核对。 */
  advance?: number
  [key: string]: unknown
}
export type EcommerceRefundPromotion = {
  promotion_id: string
  scope: string
  type: string
  /** 优惠券面额，单位为分。 */
  amount: number
  refund_amount: number
  [key: string]: unknown
}
export type EcommerceRefundCreated = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  create_time: string
  /** 金额对象，人民币以分为单位。 */
  amount: EcommerceRefundAmount
  promotion_detail?: Array<EcommerceRefundPromotion>
  /** 实际出资方，尚未扣款时可能缺失，需继续查单。 */
  refund_account?: string
  [key: string]: unknown
}
export type EcommerceRefund = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  create_time: string
  /** 金额对象，人民币以分为单位。 */
  amount: EcommerceRefundAmount
  promotion_detail?: Array<EcommerceRefundPromotion>
  /** 实际出资方。仅在确认平台垫付后发起回补。 */
  refund_account?: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  channel?: string
  user_received_account?: string
  success_time?: string
  /** 退款结果。仅 SUCCESS 表示成功，ABNORMAL 时核对原单后可申请异常退款。 */
  status: string
  funds_account?: string
  [key: string]: unknown
}
export type EcommerceRefundAdvanceReturn = {
  refund_id: string
  /** 微信支付生成的回补单号，补查时与已保存的单号核对。 */
  advance_return_id: string
  /** 二级商户向平台回补的金额，单位为分。 */
  return_amount: number
  /** 回补出款方，须与原二级商户号一致。 */
  payer_mchid: string
  payer_account: string
  /** 回补入账方，须与当前签名平台商户号一致。 */
  payee_mchid: string
  payee_account: string
  /** PROCESSING 时按原退款单补查，SUCCESS 已回补，FAILED 不可重新发起。 */
  result: string
  success_time?: string
  [key: string]: unknown
}
export type PartnerEcommercePaidTransaction = {
  /** 服务商的 AppID。 */
  sp_appid: string
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 平台收付通的二级商户号，须和本地订单核对。 */
  sub_mchid: string
  scene_info?: DeviceScene
  promotion_detail?: Array<Promotion>
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  payer: PartnerPaidPayer
  /** 金额对象，人民币以分为单位。 */
  amount: PaidAmount
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  trade_type: string
  trade_state_desc: string
  bank_type: string
  attach?: string
  success_time: string
  [key: string]: unknown
}
export type PartnerEcommercePaidCombineOrder = {
  mchid: string
  /** 商户订单号。 */
  out_trade_no: string
  promotion_detail?: Array<PaymentPromotion>
  /** 交易状态，只有 SUCCESS 表示支付成功。 */
  trade_state: 'SUCCESS'
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  success_time: string
  /** 金额对象，人民币以分为单位。 */
  amount: PaidCombineAmount
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 与子商户绑定的 AppID，使用 sub_openid 时必填。 */
  sub_appid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  /** 平台合单支付通知中的商品单附加数据。 */
  attach: string
  trade_type: string
  bank_type: string
  [key: string]: unknown
}
export type PartnerEcommercePaidCombineTransaction = {
  /** 合单发起方的 AppID。 */
  combine_appid: string
  /** 合单发起方的商户号。 */
  combine_mchid: string
  /** 合单商户订单号，在同一合单发起方下唯一。 */
  combine_out_trade_no: string
  scene_info?: DeviceScene
  combine_payer_info: PaidPayer
  /** 平台合单内的全部商品单。逐笔核对二级商户、订单号和金额。 */
  sub_orders: Array<PartnerEcommercePaidCombineOrder>
  [key: string]: unknown
}
export type PartnerEcommerceProfitSharingNotificationData = {
  /** 发起分账的平台商户号。通知密钥属于接收方。 */
  sp_mchid: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 微信支付分账单号。 */
  order_id: string
  /** 商户分账单号，商户系统内唯一。同一笔分账或解冻使用原单号核实结果。 */
  out_order_no: string
  /** 接收动账通知的商户。分账和回退共用同一事件名，按本地单据核实方向。 */
  receiver: ProfitSharingNotificationReceiver
  success_time: string
  [key: string]: unknown
}
export type PartnerEcommerceRefundNotificationData = {
  /** 签名服务商的商户号。 */
  sp_mchid: string
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundNotificationAmount
  /** 商户订单号。 */
  out_trade_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  refund_id: string
  /** 退款通知状态，与事件类型一致。 */
  refund_status: 'SUCCESS' | 'ABNORMAL' | 'CLOSED'
  /** 退款成功时返回的时间。 */
  success_time?: string
  user_received_account: string
  /** 平台垫资退款参数。实际出款账户以退款受理或查询结果为准。 */
  refund_account?: 'REFUND_SOURCE_PARTNER_ADVANCE' | 'REFUND_SOURCE_SUB_MERCHANT'
  [key: string]: unknown
}
export type EcommerceBalance = {
  /** 可用余额，单位为分。仅此部分可用于提现。 */
  available_amount: number
  /** 不可用余额，单位为分。字段缺失时不要据此推断总余额。 */
  pending_amount?: number
  [key: string]: unknown
}
export type EcommerceSubMerchantBalance = {
  /** 可用余额，单位为分。仅此部分可用于提现。 */
  available_amount: number
  /** 不可用余额，单位为分。字段缺失时不要据此推断总余额。 */
  pending_amount?: number
  /** 平台收付通二级商户号，由微信支付分配。 */
  sub_mchid: string
  /** 微信支付回显的二级商户账户类型，可能省略。 */
  account_type?: 'BASIC' | 'OPERATION' | 'FEES' | 'DEPOSIT'
  [key: string]: unknown
}
export type EcommerceSubMerchantDayEndBalance = {
  /** 可用余额，单位为分。仅此部分可用于提现。 */
  available_amount: number
  /** 不可用余额，单位为分。字段缺失时不要据此推断总余额。 */
  pending_amount?: number
  /** 平台收付通二级商户号，由微信支付分配。 */
  sub_mchid: string
  /** 微信支付回显的二级商户账户类型，可能省略。 */
  account_type?: 'BASIC' | 'DEPOSIT'
  [key: string]: unknown
}
export type PartnerEcommerceWithdrawalNotificationData = {
  out_request_no: string
  /** 微信支付提现单号。平台预约提现通知不含二级商户号，须按可信回调路由和本地提现单核对。 */
  withdraw_id: string
  /** 预约提现成功、失败、退票或关单，按日终余额提现为完成或异常。银行后续发生退票仍可再次通知。 */
  status: 'SUCCESS' | 'FAIL' | 'REFUND' | 'CLOSE' | 'FINISHED' | 'ABNORMAL'
  create_time: string
  update_time: string
  account_type: 'BASIC' | 'OPERATION' | 'FEES'
  account_number: string
  account_bank: string
  [key: string]: unknown
}
export type EcommerceWithdrawalSubMerchantCreated = {
  /** 原预约提现的二级商户号。 */
  sub_mchid: string
  /** 微信支付预约提现单号，按原始字符串保存。 */
  withdraw_id: string
  /** 申请时的商户预约提现单号。 */
  out_request_no: string
  [key: string]: unknown
}
export type EcommerceWithdrawalSubMerchantDetail = {
  /** 发起提现的平台商户号。 */
  sp_mchid: string
  /** 原预约提现的二级商户号。 */
  sub_mchid: string
  /** INIT 可核实后按原参数重试，CREATE_SUCCESS 等待查单。SUCCESS 后仍可能发生银行退票。 */
  status: 'CREATE_SUCCESS' | 'SUCCESS' | 'FAIL' | 'REFUND' | 'CLOSE' | 'INIT'
  /** 微信支付预约提现单号，按原始字符串保存。 */
  withdraw_id: string
  /** 申请时的商户预约提现单号。 */
  out_request_no: string
  /** 预约提现金额，单位分，最大 8 亿元。 */
  amount: number
  /** 提交预约的时间，格式为 RFC 3339。 */
  create_time: string
  /** 状态更新时间，格式为 RFC 3339。处理通知时注意重复及乱序。 */
  update_time: string
  /** 提现失败、退票或关单时的原因。 */
  reason: string
  /** 商户提现备注。 */
  remark: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo: string
  /** 出款账户类型。BASIC 为基本账户，FEES 为手续费账户，OPERATION 为运营账户。 */
  account_type: 'BASIC' | 'FEES' | 'OPERATION'
  /** 入账银行账号后四位。 */
  account_number: string
  /** 入账开户银行。 */
  account_bank: string
  /** 入账银行全称，含支行。 */
  bank_name?: string
  [key: string]: unknown
}
export type EcommerceWithdrawalCreated = {
  /** 微信支付预约提现单号，按原始字符串保存。 */
  withdraw_id: string
  /** 申请时的商户预约提现单号。 */
  out_request_no: string
  [key: string]: unknown
}
export type EcommerceWithdrawalDetail = {
  /** INIT 可核实后按原参数重试，CREATE_SUCCESS 等待查单。SUCCESS 后仍可能发生银行退票。 */
  status: 'CREATE_SUCCESS' | 'SUCCESS' | 'FAIL' | 'REFUND' | 'CLOSE' | 'INIT'
  /** 微信支付预约提现单号，按原始字符串保存。 */
  withdraw_id: string
  /** 申请时的商户预约提现单号。 */
  out_request_no: string
  /** 预约提现金额，单位分，最大 8 亿元。 */
  amount: number
  /** 提交预约的时间，格式为 RFC 3339。 */
  create_time: string
  /** 状态更新时间，格式为 RFC 3339。处理通知时注意重复及乱序。 */
  update_time: string
  /** 提现失败、退票或关单时的原因。 */
  reason: string
  /** 商户提现备注。 */
  remark: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo: string
  /** 出款账户类型。BASIC 为基本账户，FEES 为手续费账户，OPERATION 为运营账户。 */
  account_type: 'BASIC' | 'FEES' | 'OPERATION'
  /** 提现失败、退票或关单时的处理建议。 */
  solution: string
  /** 入账银行账号后四位。 */
  account_number: string
  /** 入账开户银行。 */
  account_bank: string
  /** 入账银行全称，含支行。 */
  bank_name?: string
  [key: string]: unknown
}
export type EcommerceWithdrawalDayEndDetail = {
  /** 发起提现的平台商户号。 */
  sp_mchid: string
  /** 原预约提现的二级商户号。 */
  sub_mchid: string
  /** CREATED 可核实后按原参数重试，PROCESSING 等待查单。FINISHED 后仍可能因银行退票变为 ABNORMAL。 */
  status: 'CREATED' | 'PROCESSING' | 'FINISHED' | 'ABNORMAL'
  /** 微信支付预约提现单号，按原始字符串保存。 */
  withdraw_id: string
  /** 申请时的商户预约提现单号。 */
  out_request_no: string
  /** 发起提现的金额，单位分。 */
  total_amount: number
  /** 提现成功金额，单位分。若发生退票，成功金额会相应扣减。 */
  success_amount?: number
  /** 提现失败金额，单位分，包含关单金额。 */
  fail_amount?: number
  /** 银行退票金额，单位分。大于零时请核实入账账户。 */
  refund_amount?: number
  /** 提交预约的时间，格式为 RFC 3339。 */
  create_time: string
  /** 状态更新时间，格式为 RFC 3339。处理通知时注意重复及乱序。 */
  update_time: string
  /** 提现失败、退票或关单时的原因。 */
  reason?: string
  /** 商户提现备注。 */
  remark?: string
  /** 银行附言，最多 32 个数字、字母或汉字。展示效果取决于银行。 */
  bank_memo?: string
  /** 出款账户类型。BASIC 为基本账户，FEES 为手续费账户，OPERATION 为运营账户。 */
  account_type: 'BASIC' | 'FEES' | 'OPERATION'
  /** 入账银行账号后四位。 */
  account_number: string
  /** 入账开户银行。 */
  account_bank: string
  /** 入账银行全称，含支行。 */
  bank_name?: string
  [key: string]: unknown
}
export type EcommerceOverseasRemaining = {
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 扣除累计出境金额后的余额，单位为人民币分，可为零。 */
  available_abroad_amount: number
  [key: string]: unknown
}
export type EcommerceOverseasOrder = {
  /** 原商户出境单号。 */
  out_order_id: string
  /** 申请资金出境的二级商户号，最多 64 位数字。 */
  sub_mchid: string
  /** 微信出境单号。 */
  order_id: string
  /** ACCEPT 表示已受理，须继续查询。SUCCESS 表示成功，FAIL 表示失败。 */
  result: 'ACCEPT' | 'SUCCESS' | 'FAIL'
  /** FAIL 时的失败原因，排查后再决定是否重新申请。 */
  fail_reason?: string
  /** 申请出境的人民币金额，单位为分。 */
  amount: number
  /** 成功时的实际外币金额，单位为收款币种的最小计价单位。 */
  foreign_amount?: number
  /** 申请时指定的境外收款币种。 */
  foreign_currency: string
  /** 购汇成功时的汇率乘以 10 的 8 次方。 */
  rate?: number
  /** 购汇成功时的实际购汇时间。 */
  exchange_rate_time?: string
  /** 受理后可能返回的预计购汇时间。 */
  estimate_exchange_rate_time?: string
  /** 实际出境人民币分。二级商户承担且未收支分离时扣除手续费。 */
  departure_amount?: number
  /** 出境手续费，单位为人民币分。 */
  fee?: number
  /** 承担手续费的平台或二级商户号。 */
  charge_mchid?: string
  /** 手续费承担账户，BASIC 为基本账户，FEES 为手续费账户。 */
  charge_account_type?: 'BASIC' | 'FEES'
  [key: string]: unknown
}
export type FavorStockCreated = {
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 创建时间。 */
  create_time: string
  [key: string]: unknown
}
export type FavorStockStarted = {
  /** 批次激活时间。 */
  start_time: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  [key: string]: unknown
}
export type FavorStockPaused = {
  /** 批次暂停发放时间。 */
  pause_time: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  [key: string]: unknown
}
export type FavorStockRestarted = {
  /** 批次恢复发放时间。 */
  restart_time: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  [key: string]: unknown
}
export type FavorNormalCouponInfo = {
  /** 券面额，单位为分。 */
  coupon_amount: number
  /** 使用门槛，单位为分。 */
  transaction_minimum: number
  [key: string]: unknown
}
export type FavorDiscountInfo = {
  /** 最高折扣金额，单位为分。 */
  discount_amount_max: number
  /** 折扣百分比，例如 88 表示八八折。 */
  discount_percent: number
  /** 使用门槛，单位为分。 */
  transaction_minimum?: number
  [key: string]: unknown
}
export type FavorCutToInfo = {
  /** 单品最高价格，单位为分。 */
  single_price_max: number
  /** 减至价格，单位为分。 */
  cut_to_price: number
  [key: string]: unknown
}
export type FavorStockRules = {
  /** 发放总上限，创建时为 5 至 1000 万张。 */
  max_coupons: number
  /** 总预算，单位为分。固定面额时等于面额乘以发放总上限。 */
  max_amount: number
  /** 每日预算上限，单位为分，创建时不可超过总预算。 */
  max_amount_by_day: number
  /** 固定面额满减券规则。 */
  fixed_normal_coupon?: FavorNormalCouponInfo
  /** 每人可领张数，创建时为 1 至 60，不能超过发放总上限。 */
  max_coupons_per_user: number
  /** 券类型，NORMAL 为满减券，CUT_TO 为减至券。 */
  coupon_type?: 'NORMAL' | 'CUT_TO'
  /** 订单优惠标记，须与下单时提供的值一致。 */
  goods_tag?: Array<string>
  /** 可使用此券的支付方式。 */
  trade_type?: Array<'MICROAPP' | 'APPPAY' | 'PPAY' | 'CARD' | 'FACE' | 'OTHER'>
  /** 能否与同一商户创建的其他券叠加。 */
  combine_use?: boolean
  fixed_discount_coupon?: FavorDiscountInfo
  [key: string]: unknown
}
export type FavorRegion = {
  type?: 'PROVINCE' | 'CITY' | 'DISTRICT' | 'COUNTRY'
  province?: string
  city?: string
  district?: string
  country?: string
  [key: string]: unknown
}
export type FavorStock = {
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
  /** 批次名称，最多 9 个汉字或 20 个英文字母。 */
  stock_name: string
  /** 未激活、审核中、运行中、已停止或暂停发放。 */
  status: 'unactivated' | 'audit' | 'running' | 'stoped' | 'paused'
  /** 创建时间。 */
  create_time: string
  /** 用户可见的使用说明。 */
  description: string
  /** 批次发放规则。 */
  stock_use_rule?: FavorStockRules
  /** 可用开始时间，使用 RFC 3339 格式。 */
  available_begin_time: string
  /** 可用结束时间，使用 RFC 3339 格式。 */
  available_end_time: string
  /** 已发放的数量。 */
  distributed_coupons: number
  /** true 为免充值，false 为预充值。预充值批次激活时锁定预算。 */
  no_cash: boolean
  /** 批次激活时间。 */
  start_time?: string
  /** 批次停止时间。 */
  stop_time?: string
  cut_to_message?: FavorCutToInfo
  /** 是否为单品券。 */
  singleitem: boolean
  /** 批次类型。新建批次仅支持 NORMAL 固定面额满减券。 */
  stock_type: 'NORMAL' | 'DISCOUNT_CUT' | 'OTHER'
  card_id?: string
  /** MULTIUSE 表示消费金。 */
  business_type?: 'MULTIUSE'
  available_region_list?: Array<FavorRegion>
  available_industry_list?: Array<string>
  [key: string]: unknown
}
export type FavorStockPage = {
  /** 符合查询条件的记录数。 */
  total_count: number
  data?: Array<FavorStock>
  /** 每页条数。 */
  limit: number
  /** 分页页码，从 0 开始。 */
  offset: number
  [key: string]: unknown
}
export type FavorStockMerchants = {
  /** 符合查询条件的记录数。 */
  total_count: number
  data?: Array<string>
  /** 分页页码，从 0 开始。 */
  offset: number
  /** 每页条数。 */
  limit: number
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  [key: string]: unknown
}
export type FavorStockItems = {
  /** 符合查询条件的记录数。 */
  total_count: number
  data?: Array<string>
  /** 分页页码，从 0 开始。 */
  offset: number
  /** 每页条数。 */
  limit: number
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  [key: string]: unknown
}
export type FavorCouponSent = {
  /** 微信支付券号，最长 20 个字符。 */
  coupon_id: string
  [key: string]: unknown
}
export type FavorCoupon = {
  /** 批次创建方商户号。跨商户发券前须取得授权。 */
  stock_creator_mchid: string
  /** 微信支付代金券批次号，最长 20 个字符。 */
  stock_id: string
  /** 微信支付券号，最长 20 个字符。 */
  coupon_id: string
  cut_to_message?: FavorCutToInfo
  /** 代金券或消费金名称。 */
  coupon_name: string
  /** 可用、已实扣、已过期、已回收或已失效。 */
  status: 'SENDED' | 'USED' | 'EXPIRED' | 'RECOVER' | 'REVOKED'
  /** 用户可见的使用说明。 */
  description: string
  /** 创建时间。 */
  create_time: string
  /** 券类型，NORMAL 为满减券，CUT_TO 为减至券。 */
  coupon_type: 'NORMAL' | 'CUT_TO'
  /** true 为免充值，false 为预充值。预充值批次激活时锁定预算。 */
  no_cash: boolean
  /** 可用开始时间，使用 RFC 3339 格式。 */
  available_begin_time: string
  /** 可用结束时间，使用 RFC 3339 格式。 */
  available_end_time: string
  /** 是否为单品券。 */
  singleitem: boolean
  normal_coupon_information?: FavorNormalCouponInfo
  /** 商户单据号，建议由商户号、日期和流水号组成。保存原单号并确保全局唯一。 */
  out_request_no?: string
  /** 消费金剩余金额，单位为分。 */
  available_balance?: number
  /** MULTIUSE 表示消费金。 */
  business_type?: 'MULTIUSE'
  discount_msg?: FavorDiscountInfo
  [key: string]: unknown
}
export type FavorCouponPage = {
  data?: Array<FavorCoupon>
  /** 符合查询条件的记录数。 */
  total_count: number
  /** 每页条数。 */
  limit?: number
  /** 分页页码，从 0 开始。 */
  offset?: number
  [key: string]: unknown
}
export type FavorCallback = {
  /** 代金券核销回调地址，须为不带参数的 HTTPS 地址。 */
  notify_url: string
  /** 回传用户 OpenID 使用的 AppID。 */
  appid?: string
  /** 设置通知的创建方商户号。 */
  mchid: string
  [key: string]: unknown
}
export type FavorCallbackUpdated = {
  /** 更新时间。 */
  update_time: string
  /** 代金券核销回调地址，须为不带参数的 HTTPS 地址。 */
  notify_url: string
  /** 回传用户 OpenID 使用的 AppID。 */
  appid?: string
  [key: string]: unknown
}
export type BusinessCircleAuthorization = {
  /** 顾客在对应 AppID 下的 OpenID。 */
  openid: string
  /** 未授权、已授权或已取消授权。 */
  authorize_state: 'UNAUTHORIZED' | 'AUTHORIZED' | 'DEAUTHORIZED'
  /** 成功授权的时间。 */
  authorize_time?: string
  /** 取消授权的时间。 */
  deauthorize_time?: string
  [key: string]: unknown
}
export type BusinessCirclePointsStatus = {
  /** PENDING 可引导用户提交积分申请，FINISHED 表示当前没有待提交记录。未返回时状态未知。 */
  points_commit_status?: 'PENDING' | 'FINISHED'
  [key: string]: unknown
}
export type SmartGuidePage = {
  /** 符合条件的服务人员列表。 */
  data?: Array<SmartGuideInfo>
  /** 符合筛选条件的服务人员总数。 */
  total_count?: number
  /** 每页最多 10 人。 */
  limit?: number
  /** 起始位置，默认为 0。 */
  offset?: number
  [key: string]: unknown
}
export type SmartGuideInfo = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id?: string
  /** 门店在微信支付商户平台的唯一标识。 */
  store_id?: number
  /** SDK 验签并核对归属后解密的服务人员姓名。 */
  name?: string
  /** SDK 验签并核对归属后解密的服务人员手机号。 */
  mobile?: string
  /** 企业微信通讯录中的员工 ID。 */
  userid?: string
  /** 个人微信商家通过小程序登记的服务人员工号。 */
  work_id?: string
  [key: string]: unknown
}
export type SmartGuideCreated = {
  /** 服务人员在支付即服务系统中的唯一标识。 */
  guide_id: string
  [key: string]: unknown
}
export type MarketingUseSingleItem = {
  /** 单品最高优惠价格，单位分。 */
  single_price_max?: number
  [key: string]: unknown
}
export type MarketingUseDiscountTo = {
  /** 优惠后单价，单位分。 */
  cut_to_price?: number
  /** 可享受优惠的最高价格，单位分。 */
  max_price?: number
  [key: string]: unknown
}
export type MarketingUseNormalCoupon = {
  /** 券或消费金面额，单位分。 */
  coupon_amount: number
  /** 满减门槛，单位分。 */
  transaction_minimum: number
  [key: string]: unknown
}
export type MarketingUseGoods = {
  /** 单品编码。 */
  goods_id: string
  /** 本单单品数量。 */
  quantity: number
  /** 单品单价，单位分。 */
  price: number
  /** 本单该商品优惠金额，单位分。 */
  discount_amount: number
  [key: string]: unknown
}
export type MarketingUseConsumption = {
  /** 核销时间。 */
  consume_time: string
  /** 收款商户号。间连模式可能为清算机构商户号，实际二级商户需查核销明细。 */
  consume_mchid: string
  /** 核销交易对应的微信支付订单号。 */
  transaction_id: string
  /** 本次核销金额，单位分，仅消费金 MULTIUSE 可能返回。 */
  consume_amount?: number
  /** 商户下单时传入的单品信息。 */
  goods_detail?: Array<MarketingUseGoods>
  [key: string]: unknown
}
export type MarketingFavorUseData = {
  /** 代金券批次创建方商户号，按接收通知的商户号核对。 */
  stock_creator_mchid: string
  /** 微信支付分配的批次号。 */
  stock_id: string
  /** 代金券或消费金标识。同一消费金可多次使用，去重还需核对交易号。 */
  coupon_id: string
  /** 单品优惠信息。 */
  singleitem_discount_off?: MarketingUseSingleItem
  /** 减至券优惠限定。 */
  discount_to?: MarketingUseDiscountTo
  /** 代金券或消费金名称。 */
  coupon_name: string
  /** 当前券状态。入账前仍须核对实际核销记录。 */
  status: 'SENDED' | 'USED' | 'EXPIRED'
  /** 代金券或消费金说明。 */
  description: string
  /** 用户领券时间。 */
  create_time: string
  /** NORMAL 为满减券，CUT_TO 为减至券。 */
  coupon_type: 'NORMAL' | 'CUT_TO'
  /** 是否无资金流。 */
  no_cash: boolean
  /** 可用开始时间。 */
  available_begin_time: string
  /** 可用结束时间。 */
  available_end_time: string
  /** 是否单品优惠。 */
  singleitem: boolean
  /** 满减券或消费金的面额和门槛。 */
  normal_coupon_information?: MarketingUseNormalCoupon
  /** 核销记录。缺少明细时先补查，勿直接确认核销。 */
  consume_information?: MarketingUseConsumption
  /** 消费金可能返回 MULTIUSE。 */
  business_type?: 'MULTIUSE'
  /** 核销用户在设置回调地址时指定的 AppID 下的 OpenID。 */
  openid?: string
  [key: string]: unknown
}
export type MarketingCircleAuthorizationData = {
  /** 商圈会员在授权小程序中的 OpenID。 */
  openid: string
  /** 用户领取会员卡后获得的卡号。 */
  code: string
  /** 用户开卡时的商圈商户号。服务商可用 forSubMerchant 绑定该商户号。 */
  mchid: string
  /** REGISTERED_MODE 仅开卡，REGISTERED_AND_AUTHORIZATION_MODE 才已授权积分服务。 */
  auth_type: 'REGISTERED_MODE' | 'REGISTERED_AND_AUTHORIZATION_MODE'
  [key: string]: unknown
}
export type MarketingCirclePaymentData = {
  /** 商圈商户号。服务商代管时用 forSubMerchant 绑定。 */
  mchid: string
  /** 商圈商户名称。 */
  merchant_name: string
  /** 商圈小程序登记的门店名称。 */
  shop_name: string
  /** 商圈门店编号，须与本地门店对应。 */
  shop_number: string
  /** 会员授权积分的小程序 AppID。 */
  appid: string
  /** 会员在授权小程序中的 OpenID。 */
  openid: string
  /** 微信支付交易完成时间。 */
  time_end: string
  /** 会员实际消费金额，单位分。 */
  amount: number
  /** 微信支付订单号。核实授权后再发放积分。 */
  transaction_id: string
  /** 手动申请积分的提交标记，自动提交时不返回。 */
  commit_tag?: string
  /** 商圈会员卡号。 */
  code?: string
  [key: string]: unknown
}
export type MarketingCircleRefundData = {
  /** 商圈商户号。服务商代管时用 forSubMerchant 绑定。 */
  mchid: string
  /** 商圈商户名称。 */
  merchant_name: string
  /** 商圈小程序登记的门店名称。 */
  shop_name: string
  /** 商圈门店编号，须与本地门店对应。 */
  shop_number: string
  /** 会员授权积分的小程序 AppID。 */
  appid: string
  /** 会员在授权小程序中的 OpenID。 */
  openid: string
  /** 退款完成时间。 */
  refund_time: string
  /** 会员原交易实际消费金额，单位分。 */
  pay_amount: number
  /** 本次退款金额，单位分。须累计核对已退金额。 */
  refund_amount: number
  /** 原微信支付订单号。 */
  transaction_id: string
  /** 微信支付退款单号。同一笔消费可能有多笔退款。 */
  refund_id: string
  /** 商圈会员卡号。 */
  code?: string
  [key: string]: unknown
}
export type PartnerMarketingFavorUseData = {
  /** 代金券批次创建方商户号，按接收通知的商户号核对。 */
  stock_creator_mchid: string
  /** 微信支付分配的批次号。 */
  stock_id: string
  /** 代金券或消费金标识。同一消费金可多次使用，去重还需核对交易号。 */
  coupon_id: string
  /** 单品优惠信息。 */
  singleitem_discount_off?: MarketingUseSingleItem
  /** 减至券优惠限定。 */
  discount_to?: MarketingUseDiscountTo
  /** 代金券或消费金名称。 */
  coupon_name: string
  /** 代金券或消费金说明。 */
  description: string
  /** 用户领券时间。 */
  create_time: string
  /** NORMAL 为满减券，CUT_TO 为减至券。 */
  coupon_type: 'NORMAL' | 'CUT_TO'
  /** 是否无资金流。 */
  no_cash: boolean
  /** 可用开始时间。 */
  available_begin_time: string
  /** 可用结束时间。 */
  available_end_time: string
  /** 是否单品优惠。 */
  singleitem: boolean
  /** 满减券或消费金的面额和门槛。 */
  normal_coupon_information?: MarketingUseNormalCoupon
  /** 核销记录。缺少明细时先补查，勿直接确认核销。 */
  consume_information?: MarketingUseConsumption
  /** 消费金可能返回 MULTIUSE。 */
  business_type?: 'MULTIUSE'
  /** 核销用户在设置回调地址时指定的 AppID 下的 OpenID。 */
  openid?: string
  /** 当前券状态。入账前仍须核对实际核销记录。 */
  status: 'SENDED' | 'USED' | 'EXPIRED' | 'RECOVER'
  [key: string]: unknown
}
export type PartnerMarketingCircleAuthorizationData = {
  /** 商圈会员在授权小程序中的 OpenID。 */
  openid: string
  /** 用户领取会员卡后获得的卡号。 */
  code: string
  /** 用户开卡时的商圈商户号。服务商可用 forSubMerchant 绑定该商户号。 */
  mchid: string
  /** REGISTERED_MODE 仅开卡，REGISTERED_AND_AUTHORIZATION_MODE 才已授权积分服务。 */
  auth_type: 'REGISTERED_MODE' | 'REGISTERED_AND_AUTHORIZATION_MODE'
  [key: string]: unknown
}
export type PartnerMarketingCirclePaymentData = {
  /** 商圈商户号。服务商代管时用 forSubMerchant 绑定。 */
  mchid: string
  /** 商圈商户名称。 */
  merchant_name: string
  /** 商圈小程序登记的门店名称。 */
  shop_name: string
  /** 商圈门店编号，须与本地门店对应。 */
  shop_number: string
  /** 会员授权积分的小程序 AppID。 */
  appid: string
  /** 会员在授权小程序中的 OpenID。 */
  openid: string
  /** 微信支付交易完成时间。 */
  time_end: string
  /** 会员实际消费金额，单位分。 */
  amount: number
  /** 微信支付订单号。核实授权后再发放积分。 */
  transaction_id: string
  /** 手动申请积分的提交标记，自动提交时不返回。 */
  commit_tag?: string
  /** 商圈会员卡号。 */
  code?: string
  [key: string]: unknown
}
export type PartnerMarketingCircleRefundData = {
  /** 商圈商户号。服务商代管时用 forSubMerchant 绑定。 */
  mchid: string
  /** 商圈商户名称。 */
  merchant_name: string
  /** 商圈小程序登记的门店名称。 */
  shop_name: string
  /** 商圈门店编号，须与本地门店对应。 */
  shop_number: string
  /** 会员授权积分的小程序 AppID。 */
  appid: string
  /** 会员在授权小程序中的 OpenID。 */
  openid: string
  /** 退款完成时间。 */
  refund_time: string
  /** 会员原交易实际消费金额，单位分。 */
  pay_amount: number
  /** 本次退款金额，单位分。须累计核对已退金额。 */
  refund_amount: number
  /** 原微信支付订单号。 */
  transaction_id: string
  /** 微信支付退款单号。同一笔消费可能有多笔退款。 */
  refund_id: string
  /** 商圈会员卡号。 */
  code?: string
  [key: string]: unknown
}
export type MarketingImage = {
  /** 营销图片永久地址，用于券、支付有礼等营销场景。 */
  media_url: string
  [key: string]: unknown
}
export type FavorFlow = {
  /** 含下载凭证，30 秒内将原始响应传给本客户端的 marketing.favor.stocks.download 或 marketing.favor.stocks.downloadToFile。 */
  url: string
  hash_type: 'SHA1' | 'sha1'
  /** 文件原文的 SHA1 摘要，下载时自动校验。 */
  hash_value: string
  [key: string]: unknown
}
export type MarketingPartnerInfo = {
  type: 'APPID' | 'MERCHANT'
  appid?: string
  merchant_id?: string
  [key: string]: unknown
}
export type MarketingAuthorizedStock = {
  business_type: 'FAVOR_STOCK' | 'BUSIFAVOR_STOCK'
  stock_id: string
  [key: string]: unknown
}
export type MarketingPartnership = {
  partner: MarketingPartnerInfo
  authorized_data: MarketingAuthorizedStock
  build_time: string
  create_time: string
  update_time: string
  /** ESTABLISHED 为已建立，TERMINATED 为已终止。 */
  state: 'ESTABLISHED' | 'TERMINATED'
  [key: string]: unknown
}
export type MarketingPartnershipEntry = {
  partner: MarketingPartnerInfo
  authorized_data: MarketingAuthorizedStock
  build_time: string
  create_time: string
  update_time: string
  /** 终止合作的时间。 */
  terminate_time?: string
  [key: string]: unknown
}
export type MarketingPartnershipPage = {
  data?: Array<MarketingPartnershipEntry>
  offset: number
  limit: number
  /** 第一页或查询结果为空时返回。 */
  total_count?: number
  [key: string]: unknown
}
export type BusiFavorInfoDayRange = {
  begin_time?: number
  end_time?: number
  [key: string]: unknown
}
export type BusiFavorInfoWeek = {
  week_day?: Array<number>
  available_day_time?: Array<BusiFavorInfoDayRange>
  [key: string]: unknown
}
export type BusiFavorInfoDateRange = {
  begin_time?: string
  end_time?: string
  [key: string]: unknown
}
export type BusiFavorInfoAvailability = {
  available_begin_time: string
  available_end_time: string
  available_day_after_receive?: number
  available_week?: BusiFavorInfoWeek
  irregulary_avaliable_time?: Array<BusiFavorInfoDateRange>
  wait_days_after_receive?: number
  available_second_after_receive?: number
  [key: string]: unknown
}
export type BusiFavorInfoFixed = {
  discount_amount?: number
  transaction_minimum?: number
  [key: string]: unknown
}
export type BusiFavorInfoDiscount = {
  discount_percent?: number
  transaction_minimum?: number
  [key: string]: unknown
}
export type BusiFavorInfoExchange = {
  exchange_price?: number
  transaction_minimum?: number
  [key: string]: unknown
}
export type BusiFavorInfoUseRule = {
  coupon_available_time: BusiFavorInfoAvailability
  fixed_normal_coupon?: BusiFavorInfoFixed
  discount_coupon?: BusiFavorInfoDiscount
  exchange_coupon?: BusiFavorInfoExchange
  use_method: 'OFF_LINE' | 'MINI_PROGRAMS' | 'PAYMENT_CODE' | 'SELF_CONSUME'
  mini_programs_appid?: string
  mini_programs_path?: string
  [key: string]: unknown
}
export type BusiFavorInfoMiniProgram = {
  mini_programs_appid: string
  mini_programs_path: string
  entrance_words: string
  guiding_words?: string
  [key: string]: unknown
}
export type BusiFavorInfoEntrance = {
  mini_programs_info?: BusiFavorInfoMiniProgram
  appid?: string
  hall_id?: string
  store_id?: string
  code_display_mode?: 'NOT_SHOW' | 'BARCODE' | 'QRCODE'
  [key: string]: unknown
}
export type BusiFavorInfoFinder = {
  finder_id?: string
  finder_video_id?: string
  finder_video_cover_image_url?: string
  [key: string]: unknown
}
export type BusiFavorInfoDisplay = {
  description?: string
  merchant_logo_url?: string
  merchant_name?: string
  background_color?: string
  coupon_image_url?: string
  finder_info?: BusiFavorInfoFinder
  [key: string]: unknown
}
export type BusiFavorStockCreated = {
  stock_id: string
  create_time: string
  [key: string]: unknown
}
export type BusiFavorCoupon = {
  belong_merchant: string
  stock_name: string
  comment?: string
  goods_name: string
  stock_type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  transferable?: boolean
  shareable?: boolean
  /** 可用、已核销、已过期、已删除或已失效。 */
  coupon_state?: 'SENDED' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  display_pattern_info?: BusiFavorInfoDisplay
  coupon_use_rule: BusiFavorInfoUseRule
  custom_entrance?: BusiFavorInfoEntrance
  coupon_code?: string
  stock_id?: string
  available_start_time?: string
  expire_time?: string
  receive_time?: string
  send_request_no?: string
  use_request_no?: string
  use_time?: string
  associate_out_trade_no?: string
  return_request_no?: string
  return_time?: string
  deactivate_request_no?: string
  deactivate_time?: string
  deactivate_reason?: string
  [key: string]: unknown
}
export type BusiFavorCouponPage = {
  data?: Array<BusiFavorCoupon>
  total_count: number
  limit: number
  offset: number
  [key: string]: unknown
}
export type BrandApplicationReceipt = {
  /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。 */
  applyment_id: string
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  [key: string]: unknown
}
export type BrandApplication = {
  /** 微信支付生成的品牌入驻申请单号，按数字字符串传入。 */
  applyment_id: string
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 先核对申请单号和业务编号，仅 FINISH 终态可使用品牌 ID。 */
  applyment_state:
    | 'APPLYMENT_STATE_UNKNOWN'
    | 'APPLYMENT_STATE_UNSUBMITTED'
    | 'APPLYMENT_STATE_WAITING_VALIDATE'
    | 'APPLYMENT_STATE_WAITING_AUDIT'
    | 'APPLYMENT_STATE_WAITING_AUTH'
    | 'APPLYMENT_STATE_OPEN_ACCOUNT'
    | 'APPLYMENT_STATE_FINISH'
    | 'APPLYMENT_STATE_AUDIT_REJECTED'
    | 'APPLYMENT_STATE_CANCELED'
  /** 各并行处理阶段的状态说明。 */
  applyment_state_desc: string
  /** 仅供该申请的管理员微信扫码，勿记录或公开链接。 */
  authorization_confirmation_qr_code?: string
  /** 审核驳回时的原因，按原业务编号修改资料后重新申请。 */
  reject_reason?: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id?: string
  [key: string]: unknown
}
export type BrandCardPreview = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 微信支付返回的商家名片申请单号。 */
  applyment_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 供品牌方核验名片跳转的预览二维码链接，不可泄露。 */
  card_preview_url: string
  /** 二维码过期时间，提交发布前可重新申请。 */
  url_expired_time: string
  [key: string]: unknown
}
export type BrandCardPublication = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 微信支付返回的商家名片申请单号。 */
  applyment_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  publish_type: 'IMMEDIATE_PUBLISH' | 'SCHEDULED_PUBLISH'
  scheduled_publish_time?: string
  [key: string]: unknown
} & (
  | { publish_type: 'IMMEDIATE_PUBLISH'; scheduled_publish_time?: never }
  | { publish_type: 'SCHEDULED_PUBLISH'; scheduled_publish_time: string }
)
export type BrandCardCancellation = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 微信支付返回的商家名片申请单号。 */
  applyment_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  applyment_state: 'CANCELED'
  [key: string]: unknown
}
export type BrandCardConfiguration = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 微信支付返回的商家名片申请单号。 */
  applyment_id: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 名片发布进度，PUBLISHED 表示已上线。 */
  applyment_state:
    | 'STATE_UNKNOWN'
    | 'DRAFTING'
    | 'AUDITING'
    | 'AUDIT_REJECTED'
    | 'PENDING_PUBLISH'
    | 'PUBLISHED'
    | 'CANCELED'
  scheduled_publish_time?: string
  reject_reason?: string
  /** 名片实际发布时间。 */
  actual_publish_time?: string
  [key: string]: unknown
}
export type BrandCardLinkCreated = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  appid?: string
  card_link_mchid?: string
  service_id?: string
  [key: string]: unknown
}
export type BrandCardLinkUnbound = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  appid?: string
  card_link_mchid?: string
  service_id?: string
  [key: string]: unknown
}
export type BrandCardLinkCanceled = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  [key: string]: unknown
}
export type BrandCardLink = {
  /** 业务申请编号，仅限英文字母、数字与下划线，须保存并保证唯一。 */
  business_code: string
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  appid?: string
  card_link_mchid?: string
  service_id?: string
  /** 仅 IN_EFFECT 已生效，可解除。WAITING_CONFIRMATION 需商户管理员确认。 */
  configuration_state:
    | 'STATE_UNKNOWN'
    | 'WAITING_AUDIT'
    | 'AUDIT_REJECT'
    | 'WAITING_CONFIRMATION'
    | 'MERCHANT_ADMIN_REJECT'
    | 'IN_EFFECT'
    | 'CANCELED'
  reject_reason?: string
  [key: string]: unknown
}
export type BrandCardActiveLink = {
  payment_scene: 'MINI_PROGRAM' | 'APP' | 'PAYMENT_SCORE' | 'PAYMENT_CODE'
  /** 收银类小程序连接可能包含多个 AppID。 */
  appid_list?: Array<string>
  card_link_mchid?: string
  service_id?: string
  [key: string]: unknown
}
export type BrandCardLinkPage = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  total_num: number
  active_link_list?: Array<BrandCardActiveLink>
  page_index?: number
  page_size?: number
  [key: string]: unknown
}
export type BrandStoreBasicsInfo = {
  store_reference_id?: string
  branch_name?: string
  [key: string]: unknown
}
export type BrandStoreAddressInfo = {
  address_code: string
  address_detail: string
  address_complements?: string
  longitude?: string
  latitude?: string
  [key: string]: unknown
}
export type BrandStoreBusinessInfo = {
  service_phone?: string
  business_hours?: string
  [key: string]: unknown
}
export type BrandStoreRecipient = {
  /** 已关联的收款商户号。 */
  mchid?: string
  company_name?: string
  /** 收款绑定进度，CONFIRMED 表示已生效。 */
  recipient_state?: 'CONFIRMED' | 'ADMIN_REJECTED' | 'CONFIRMING' | 'TIMEOUT_REJECTED'
  [key: string]: unknown
}
export type BrandStore = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 微信支付分配的品牌门店 ID。 */
  store_id?: string
  /** 当前营业状态，修改资料只改变审核状态。 */
  store_state?: 'OPEN' | 'CREATING' | 'CLOSED'
  /** 资料审核状态，驳回后可按原因修改。 */
  audit_state?: 'SUCCESS' | 'PROCESSING' | 'REJECTED'
  /** 资料未通过审核的原因。 */
  review_reject_reason?: string
  store_basics?: BrandStoreBasicsInfo
  store_address?: BrandStoreAddressInfo
  store_business?: BrandStoreBusinessInfo
  /** 门店收款商户及各自的绑定状态。 */
  store_recipient?: Array<BrandStoreRecipient>
  [key: string]: unknown
}
export type BrandStorePage = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  data?: Array<BrandStore>
  offset?: number
  limit?: number
  total_count?: number
  [key: string]: unknown
}
export type BrandStoreState = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 微信支付分配的品牌门店 ID。 */
  store_id?: string
  store_state?: 'OPEN' | 'CREATING' | 'CLOSED'
  [key: string]: unknown
}
export type BrandAuthority = {
  /** 入驻成功取得的品牌 ID，与品牌商户号分开。 */
  brand_id: string
  /** 全托管或部分授权。 */
  authorization_type: 'AUTHORIZATION_TYPE_HOSTING' | 'AUTHORIZATION_TYPE_PARTLY'
  /** 当前生效的已授权产品列表。 */
  authorization_product?: Array<
    | 'BRAND_PRODUCT_AUTHORITY_MERCHANT_CARD'
    | 'BRAND_PRODUCT_AUTHORITY_CARD_LINK'
    | 'BRAND_PRODUCT_AUTHORITY_PRODUCT_COUPON'
    | 'BRAND_PRODUCT_AUTHORITY_SHAKE_COUPON'
    | 'BRAND_PRODUCT_AUTHORITY_BRAND_PAY_GIFT'
    | 'BRAND_PRODUCT_AUTHORITY_BRAND_STORE'
    | 'BRAND_PRODUCT_AUTHORITY_PAYMENT_MERCHANT_MANAGE'
    | 'BRAND_PRODUCT_AUTHORITY_APPID_MANAGE'
    | 'BRAND_PRODUCT_AUTHORITY_FINDER_MANAGE'
    | 'BRAND_PRODUCT_AUTHORITY_CATEGORY_MANAGE'
    | 'BRAND_PRODUCT_AUTHORITY_MULTI_DISCOUNT'
  >
  /** 平台记录的最近权限更新时间。 */
  update_time: string
  [key: string]: unknown
}
export type BrandSharingDetail = {
  /** 接收方身份，须与账号类型一致。 */
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  /** 商户号、服务商 AppID 下的 OpenID 或品牌主 AppID 下的 OpenID。 */
  account: string
  /** 金额为正整数，单位分。回退不得超过该接收方已分得的可回退金额。 */
  amount: number
  description: string
  /** PENDING 待分账，SUCCESS 已成功，CLOSED 已关闭。 */
  result: 'PENDING' | 'SUCCESS' | 'CLOSED'
  finish_time: string
  /** 失败时的原因码，例如 ACCOUNT_ABNORMAL 或 NO_AUTH。 */
  fail_reason?: string
  /** 分账明细单号，用于核对资金账单。 */
  detail_id: string
  [key: string]: unknown
}
export type BrandSharingCreated = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  /** 微信分账单号。 */
  order_id: string
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 分账接收方列表，最多 50 名。逐项核对账号、金额和处理结果。 */
  receivers: Array<BrandSharingDetail>
  /** FINISHED 表示处理结束。仍须逐条核对接收方结果。 */
  status?: 'PROCESSING' | 'FINISHED'
  [key: string]: unknown
}
export type BrandSharingOrder = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  /** 微信分账单号。 */
  order_id: string
  /** FINISHED 表示处理结束。仍须逐条核对接收方结果。 */
  status: 'PROCESSING' | 'FINISHED'
  /** 分账接收方列表，最多 50 名。逐项核对账号、金额和处理结果。 */
  receivers: Array<BrandSharingDetail>
  /** 完结时解冻的金额，单位分。 */
  finish_amount?: number
  finish_description?: string
  [key: string]: unknown
}
export type BrandSharingReturn = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信分账单号。 */
  order_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  /** 商户回退单号，处理期间不可更换。 */
  out_return_no: string
  return_no: string
  /** 已成功分得资金且开通回退的商户号接收方。 */
  return_mchid: string
  /** 金额为正整数，单位分。回退不得超过该接收方已分得的可回退金额。 */
  amount: number
  /** PROCESSING 需按原单查询，SUCCESS 已成功，FAIL 已失败。 */
  result: 'PROCESSING' | 'SUCCESS' | 'FAIL'
  /** 失败时的原因码，例如 ACCOUNT_ABNORMAL 或 NO_AUTH。 */
  fail_reason?: string
  finish_time: string
  [key: string]: unknown
}
export type BrandSharingUnfrozen = {
  /** 原订单收款商户号，可以是品牌主商户号或门店商户号。 */
  sub_mchid: string
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 商户分账单号。分账和解冻分别使用不同单号，提交前保存。 */
  out_order_no: string
  /** 微信分账单号。 */
  order_id: string
  [key: string]: unknown
}
export type BrandSharingRemaining = {
  /** 微信支付订单号，最多 32 个字符。 */
  transaction_id: string
  /** 尚未分出的金额，单位分。 */
  unsplit_amount: number
  [key: string]: unknown
}
export type BrandSharingRatio = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 万分比，2000 表示 20%。 */
  max_ratio: number
  [key: string]: unknown
}
export type BrandSharingReceiver = {
  /** 品牌主商户号。与品牌 ID、服务商商户号分别核对。 */
  brand_mchid: string
  /** 接收方身份，须与账号类型一致。 */
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID' | 'PERSONAL_SUB_OPENID'
  /** 商户号、服务商 AppID 下的 OpenID 或品牌主 AppID 下的 OpenID。 */
  account: string
  [key: string]: unknown
}
export type BrandMemberValidityInfo = {
  /** 固定起止时间、领取后自然天数或永久有效。 */
  type: 'FIX_TIME_RANGE' | 'FIX_TERM' | 'PERMANENT'
  /** 绝对有效期的开始时间，使用 RFC 3339。 */
  available_begin_time?: string
  /** 绝对有效期的结束时间，使用 RFC 3339。 */
  available_end_time?: string
  /** 相对有效期的自然天数，1 至 10958。 */
  available_day_after_receive?: number
  [key: string]: unknown
} & (
  | { type: 'PERMANENT' }
  | { type: 'FIX_TIME_RANGE'; available_begin_time: string; available_end_time: string }
  | { type: 'FIX_TERM'; available_day_after_receive: number }
)
export type BrandMemberCenterInfo = {
  /** 已与品牌绑定的小程序 AppID。 */
  jump_appid: string
  /** 小程序页面路径。 */
  jump_path: string
  [key: string]: unknown
}
export type BrandMemberJumpInfo = {
  /** 已与品牌绑定的小程序 AppID。 */
  jump_appid?: string
  /** 小程序页面路径。 */
  jump_path?: string
  [key: string]: unknown
}
export type BrandMemberPurchaseInfo = {
  /** 已与品牌绑定的小程序 AppID。 */
  jump_appid?: string
  /** 小程序页面路径。 */
  jump_path?: string
  /** 付费会员价格，单位为分。 */
  price?: number
  [key: string]: unknown
}
export type BrandMemberCustomFieldInfo = {
  type?: 'CHECK_BOX' | 'RADIO'
  name?: string
  /** 可选值 1 至 10 项，每项最多 8 个字符。 */
  values?: Array<string>
  [key: string]: unknown
}
export type BrandMemberFormInfo = {
  /** 平台通用开卡字段，不得重复。 */
  common_field_list?: Array<
    | 'USER_FORM_FLAG_SEX'
    | 'USER_FORM_FLAG_NAME'
    | 'USER_FORM_FLAG_BIRTHDAY'
    | 'USER_FORM_FLAG_ADDRESS'
    | 'USER_FORM_FLAG_EMAIL'
    | 'USER_FORM_FLAG_CITY'
  >
  /** 商家自定义开卡项，最多一项。 */
  custom_field_list?: Array<BrandMemberCustomFieldInfo>
  [key: string]: unknown
}
export type BrandMemberCard = {
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 与品牌绑定、用于获取会员 OpenID 的应用。 */
  appid: string
  /** 会员卡类型。 */
  card_type: 'NORMAL' | 'PURCHASE' | 'BALANCE'
  /** 卡名称，最多 10 个字符。 */
  card_title: string
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color: string
  /** 系统分配或商家分配会员卡号。 */
  code_mode: 'SYSTEM_ALLOCATE' | 'MERCHANT_ALLOCATE'
  /** 会员码展示方式，跳转小程序需提供跳转信息。 */
  code_type: 'NONE_CODE' | 'BAR_CODE' | 'QR_CODE' | 'BAR_CODE_AND_QR_CODE' | 'JUMP_MINI_PROGRAM'
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 从会员码跳转到小程序。 */
  code_jump_information?: BrandMemberJumpInfo
  /** 用户主动入会时必需的会员权益说明。 */
  benefits?: string
  /** 由商家接收开卡等事件的 HTTPS 回调地址。 */
  notify_url?: string
  /** 是否置顶展示。 */
  need_pinned?: boolean
  /** 是否在卡面展示等级。 */
  need_display_level?: boolean
  /** 展示等级时的会员初始等级。 */
  init_level?: string
  /** 卡详情页展示的服务电话。 */
  service_phone?: string
  /** 主动入会时展示的纯文本协议，最多 20480 个字符。 */
  legal_agreement?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information: BrandMemberValidityInfo
  /** 点击卡面时跳转的会员中心。 */
  member_information: BrandMemberCenterInfo
  /** 启用积分功能时的小程序跳转信息。 */
  points_information?: BrandMemberJumpInfo
  /** 储值卡的小程序跳转信息。 */
  balance_information?: BrandMemberJumpInfo
  /** 付费卡价格和小程序跳转信息。 */
  purchase_information?: BrandMemberPurchaseInfo
  /** 开卡表单配置。 */
  user_information?: BrandMemberFormInfo
  /** 会员卡模板当前生效或已作废。 */
  state: 'CARD_EFFECTIVE' | 'CARD_INVALID'
  /** 创建时间。 */
  create_time: string
  /** 最后修改时间。 */
  modify_time: string
  /** 是否允许用户在微信支付内主动入会。 */
  support_user_active_join?: boolean
  /** 是否为付费会员的独立标记。 */
  purchase_membership?: boolean
  [key: string]: unknown
}
export type BrandMemberCardPage = {
  data?: Array<BrandMemberCard>
  /** 匹配记录总数。 */
  total_count: number
  /** 记录偏移量，从 0 开始。 */
  offset: number
  /** 每页 1 至 20 条。 */
  limit: number
  [key: string]: unknown
}
export type BrandMemberPersonalFieldInfo = {
  name?:
    | 'USER_FORM_FLAG_SEX'
    | 'USER_FORM_FLAG_NAME'
    | 'USER_FORM_FLAG_BIRTHDAY'
    | 'USER_FORM_FLAG_ADDRESS'
    | 'USER_FORM_FLAG_EMAIL'
    | 'USER_FORM_FLAG_CITY'
  /** 用户填入的明文，SDK 负责加解密。 */
  value?: string
  [key: string]: unknown
}
export type BrandMemberChoiceInfo = {
  name?: string
  /** 用户选择的值，每项明文最多 8 个字符，SDK 逐项加解密。 */
  user_chosen_values?: Array<string>
  [key: string]: unknown
}
export type BrandMemberPersonalDetails = {
  /** 平台通用开卡字段，不得重复。 */
  common_field_list?: Array<BrandMemberPersonalFieldInfo>
  /** 商家自定义开卡项，最多一项。 */
  custom_field_list?: Array<BrandMemberChoiceInfo>
  [key: string]: unknown
}
export type BrandMemberUserCard = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 以 # 开头的六位十六进制 RGB 颜色。 */
  card_color?: string
  /** 图片上传接口返回的会员卡背景图 URL。 */
  card_picture_url?: string
  /** 会员卡类型。 */
  card_type: 'NORMAL' | 'PURCHASE' | 'BALANCE'
  /** 会员手机号，SDK 负责请求加密和响应验签后的解密。 */
  phone_number?: string
  /** 用户的当前会员等级。 */
  level?: string
  /** 会员卡有效期。设置时须使用与模板一致的有效期类型。 */
  valid_date_information: BrandMemberValidityInfo
  /** 用户领取会员卡的时间。 */
  pickup_time: string
  /** 会员资料。 */
  user_information?: BrandMemberPersonalDetails
  /** 商家自定义数据包，最多 256 个字符。 */
  attach?: string
  /** 待激活、生效、过期或作废。 */
  user_card_state: 'UNACTIVATED' | 'EFFECTIVE' | 'EXPIRED' | 'INVALID'
  /** 用户卡作废原因。 */
  invalid_reason?: string
  /** 用户卡作废时间。 */
  invalid_time?: string
  /** 创建时间。 */
  create_time: string
  /** 最后修改时间。 */
  modify_time: string
  [key: string]: unknown
}
export type BrandMemberUserCardPage = {
  data?: Array<BrandMemberUserCard>
  /** 匹配记录总数。 */
  total_count: number
  /** 记录偏移量，从 0 开始。 */
  offset: number
  /** 每页 1 至 20 条。 */
  limit: number
  [key: string]: unknown
}
export type BrandMemberPreAuthToken = {
  /** 入会组件凭证，仅传给对应的用户。 */
  token: string
  /** 生成凭证一小时后过期。 */
  expire_time: string
  [key: string]: unknown
}
export type BrandMemberFeed = {
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 会员动态内容，例如 15_1200_1。 */
  cell: string
  [key: string]: unknown
}
export type BrandMemberExchange = {
  /** 验签解密后取得的积分兑券记录 ID。 */
  record_id: string
  /** 积分兑券模板 ID。 */
  exchange_coupon_template_id: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 平台兑券最终状态。失败时按原记录回滚已扣积分。 */
  state: 'POINT_EXCHANGE_COUPON_SUCCESS' | 'POINT_EXCHANGE_COUPON_FAIL'
  /** 商品券 ID。 */
  product_coupon_id: string
  /** 商品券的批次类型。 */
  product_coupon_stock_type:
    | 'PRODUCT_COUPON_STOCK_TYPE_BUSI_FAVOR'
    | 'PRODUCT_COUPON_STOCK_TYPE_CASH_FAVOR'
    | 'PRODUCT_COUPON_STOCK_TYPE_BRAND_FAVOR'
  /** 券批次 ID。 */
  stock_id: string
  /** 兑券成功后取得的券码。 */
  coupon_code?: string
  /** 商家拒绝兑券的原因。 */
  reject_reason?: string
  [key: string]: unknown
} & (
  | { state: 'POINT_EXCHANGE_COUPON_SUCCESS'; coupon_code: string }
  | { state: 'POINT_EXCHANGE_COUPON_FAIL' }
)
export type BrandMemberPoints = {
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  /** 用户在会员卡模板绑定的 AppID 下的 OpenID。 */
  openid: string
  /** 同一模板下唯一的会员卡号，允许英文、数字和半角标点。 */
  user_card_code: string
  /** 会员当前积分余额。 */
  point_balance: number
  [key: string]: unknown
}
export type BrandMemberSingleCouponRuleInfo = {
  /** 商品券 ID。 */
  product_coupon_id?: string
  /** 券批次 ID。 */
  stock_id: string
  [key: string]: unknown
}
export type BrandMemberMultiCouponRuleInfo = {
  /** 商品券 ID。 */
  product_coupon_id?: string
  /** 多次优惠商品券的批次组 ID。 */
  stock_bundle_id?: string
  /** 券批次 ID。 */
  stock_id?: string
  [key: string]: unknown
}
export type BrandMemberGiftStockInfo = {
  /** 商品券 ID。 */
  product_coupon_id: string
  /** 券批次 ID。 */
  stock_id: string
  [key: string]: unknown
}
export type BrandMemberGiftRuleInfo = {
  /** 按轮次填写 2 至 15 个不重复的批次。 */
  stock_list: Array<BrandMemberGiftStockInfo>
  /** 活动图片上传后获得的地址。 */
  image: string
  /** 优惠名称，最多 11 个字符。 */
  promotion_name: string
  /** 使用说明，最多 1000 个字符。 */
  remark?: string
  [key: string]: unknown
}
export type BrandMemberDiscountActivity = {
  /** 先持久化唯一请求单号。限英文字母、数字、连字符和下划线。 */
  out_request_no: string
  /** 已授权当前普通服务商代运营的品牌 ID。 */
  brand_id: string
  /** 所属品牌的会员卡模板 ID。 */
  card_id: string
  name: string
  /** 活动开始时间，创建新活动时须晚于当前时间。 */
  begin_time: string
  /** 活动结束时间，活动至少持续 7 天。 */
  end_time: string
  /** 活动库存 1 至 10 亿，须核对关联券批次的剩余库存。 */
  quota: number
  /** 按单券、多次优惠或会员有礼三种玩法选择相应规则。 */
  activity_type: 'SINGLE_COUPON' | 'MULTI_COUPON' | 'MEMBER_GIFT'
  /** 会员有礼仅支持商家私域场景。 */
  scene: 'UNLIMITED' | 'MERCHANT_OWNED'
  /** 商家券或商品券。 */
  gift_coupon_type: 'BUSI_FAVOR' | 'PRODUCT_COUPON'
  /** 会员有礼活动允许领券的用户范围。 */
  activity_gift_rule?: 'MEMBER_ONLY' | 'NEW_MEMBER_JOIN' | 'ALL_USERS'
  /** 单券规则。商品券须同时指定商品券 ID 和批次 ID。 */
  single_coupon_rule?: BrandMemberSingleCouponRuleInfo
  /** 商家券指定批次，商品券指定商品券 ID 和批次组。 */
  multi_coupon_rule?: BrandMemberMultiCouponRuleInfo
  /** 会员有礼的商品券批次和活动展示配置。 */
  member_gift_rule?: BrandMemberGiftRuleInfo
  /** 已使用的库存。 */
  quota_used?: number
  /** 会员优惠活动 ID。 */
  activity_id: string
  /** 活动状态。CREATED 包含审核中和审核驳回两种情况。 */
  activity_state: 'CREATED' | 'RUNNING' | 'PAUSED' | 'FINISHED'
  /** 审核状态，须与活动状态一起判断。 */
  review_state: 'REVIEW_REVIEWING' | 'REVIEW_REJECTED' | 'REVIEW_APPROVED'
  /** 暂停或结束的原因。 */
  state_reason?:
    | 'TERMINATED'
    | 'FINISH_EXPIRED'
    | 'STOCK_EXHAUSTED'
    | 'PAUSE_MANUAL_PAUSED'
    | 'PAUSE_STOCK_EXHAUSTED'
    | 'PAUSE_REVIEW_TRIGGERED'
  /** 创建时间。 */
  create_time: string
  /** 最后修改时间。 */
  modify_time: string
  [key: string]: unknown
} & (
  | ({
      activity_type: 'SINGLE_COUPON'
      multi_coupon_rule?: never
      member_gift_rule?: never
      activity_gift_rule?: never
    } & (
      | {
          gift_coupon_type: 'BUSI_FAVOR'
          single_coupon_rule: { stock_id: string; product_coupon_id?: never }
        }
      | {
          gift_coupon_type: 'PRODUCT_COUPON'
          single_coupon_rule: { stock_id: string; product_coupon_id: string }
        }
    ))
  | ({
      activity_type: 'MULTI_COUPON'
      single_coupon_rule?: never
      member_gift_rule?: never
      activity_gift_rule?: never
    } & (
      | {
          gift_coupon_type: 'BUSI_FAVOR'
          multi_coupon_rule: {
            stock_id: string
            product_coupon_id?: never
            stock_bundle_id?: never
          }
        }
      | {
          gift_coupon_type: 'PRODUCT_COUPON'
          multi_coupon_rule: {
            stock_id?: never
            product_coupon_id: string
            stock_bundle_id: string
          }
        }
    ))
  | {
      activity_type: 'MEMBER_GIFT'
      scene: 'MERCHANT_OWNED'
      gift_coupon_type: 'PRODUCT_COUPON'
      activity_gift_rule: 'MEMBER_ONLY' | 'NEW_MEMBER_JOIN' | 'ALL_USERS'
      single_coupon_rule?: never
      multi_coupon_rule?: never
      member_gift_rule: BrandMemberGiftRuleInfo
    }
)
export type BrandMemberNoticeValidity = {
  /** 固定起止时间、领卡后若干天或永久有效。 */
  type: 'FIX_TIME_RANGE' | 'FIX_TERM' | 'PERMANENT'
  /** 固定有效期开始时间。 */
  available_begin_time?: string
  /** 固定有效期结束时间，须晚于开始时间。 */
  available_end_time?: string
  /** 领卡后有效天数，最长 30 年。 */
  available_day_after_receive?: number
  [key: string]: unknown
}
export type BrandMemberNoticeCommonField = {
  /** 用户填写的开卡信息名称。 */
  name?:
    | 'USER_FORM_FLAG_SEX'
    | 'USER_FORM_FLAG_NAME'
    | 'USER_FORM_FLAG_BIRTHDAY'
    | 'USER_FORM_FLAG_ADDRESS'
    | 'USER_FORM_FLAG_EMAIL'
    | 'USER_FORM_FLAG_CITY'
  /** 用户填写的内容，可能包含个人信息。 */
  value?: string
  [key: string]: unknown
}
export type BrandMemberNoticeCustomField = {
  /** 商户自定义的开卡字段名称。 */
  name?: string
  /** 用户选择的自定义选项，最多 10 个。 */
  user_chosen_values?: Array<string>
  [key: string]: unknown
}
export type BrandMemberNoticeUserInformation = {
  /** 平台提供的通用开卡字段。 */
  common_field_list?: Array<BrandMemberNoticeCommonField>
  /** 商户自定义的开卡字段。 */
  custom_field_list?: Array<BrandMemberNoticeCustomField>
  [key: string]: unknown
}
export type PartnerBrandMemberCardNotificationData = {
  /** 会员所属品牌 ID，须核对本地授权关系。 */
  brand_id: string
  /** 会员卡模板 ID。 */
  card_id: string
  /** 用户在模板 AppID 下的 OpenID。 */
  openid: string
  /** 平台分配时开卡通知中有值，商家分配时由商家确认开卡时填写。删卡通知也可能无卡码。 */
  user_card_code?: string
  /** 卡面 RGB 颜色，格式为 #RRGGBB。 */
  card_color: string
  /** 会员卡背景图。 */
  card_picture_url: string
  /** 付费、普通、储值三种会员卡。 */
  card_type: 'PURCHASE' | 'NORMAL' | 'BALANCE'
  /** 已解密的注册手机号。须保护个人信息，不应记录通知明文。 */
  phone_number?: string
  /** 商户自定义的会员等级。 */
  level?: string
  /** 会员有效期。 */
  valid_date_information: BrandMemberNoticeValidity
  /** 用户领卡时间。 */
  pickup_time: string
  /** 用户开卡时填写的资料。 */
  user_information?: BrandMemberNoticeUserInformation
  /** 商户自定义数据，不能代替归属核验。 */
  attach?: string
  /** 已领取未激活、生效、过期或失效，删除事件需按 event_type 判断。 */
  user_card_state: 'UNACTIVATED' | 'EFFECTIVE' | 'EXPIRED' | 'INVALID'
  /** 商户作废会员卡时提供的原因。 */
  invalid_reason?: string
  /** 商户作废会员卡的时间。 */
  invalid_time?: string
  /** 会员卡创建时间。 */
  create_time: string
  /** 会员卡更新时间。乱序或重开卡时须核对本地记录。 */
  modify_time: string
  [key: string]: unknown
}
export type PartnerBrandMemberExchangeNotificationData = {
  /** 积分兑券记录 ID，决策和回滚均按记录幂等。 */
  record_id: string
  /** 会员所属品牌 ID，须核对本地授权关系。 */
  brand_id: string
  /** 会员卡模板 ID。 */
  card_id: string
  /** 用户在模板 AppID 下的 OpenID。 */
  openid: string
  /** 会员卡在当前模板下的唯一码。 */
  user_card_code: string
  /** 会员卡模板的商家 AppID，不是服务商的应用。 */
  appid: string
  /** 积分兑券模板 ID。 */
  exchange_coupon_template_id: string
  /** 兑券消耗积分。超出安全整数时返回原始十进制字符串。 */
  deduct_points: string | number
  /** 商品券 ID。 */
  product_coupon_id: string
  /** 商家券、代金券或商品券 2.0 批次。 */
  product_coupon_stock_type:
    | 'PRODUCT_COUPON_STOCK_TYPE_BUSI_FAVOR'
    | 'PRODUCT_COUPON_STOCK_TYPE_CASH_FAVOR'
    | 'PRODUCT_COUPON_STOCK_TYPE_BRAND_FAVOR'
  /** 本次兑券批次 ID。 */
  stock_id: string
  [key: string]: unknown
}
export type PartnerBrandMemberPointsNotificationData = {
  /** 会员所属品牌 ID，须核对本地授权关系。 */
  brand_id: string
  /** 会员卡模板 ID。 */
  card_id: string
  /** 用户在模板 AppID 下的 OpenID。 */
  openid: string
  /** 会员卡在当前模板下的唯一码。 */
  user_card_code: string
  [key: string]: unknown
}
export type PartnerBrandProfitSharingNotificationData = {
  /** 分账发起方服务商号，不是接收通知的商户号。 */
  sp_mchid: string
  /** 分账出资商户号。可用 forSubMerchant 绑定。 */
  sub_mchid: string
  /** 原微信支付订单号。 */
  transaction_id: string
  /** 微信分账或回退单号。 */
  order_id: string
  /** 发起方的分账或回退单号。 */
  out_order_no: string
  /** 分账接收方，只有商户号类型可接收动账通知。 */
  receiver: ProfitSharingNotificationReceiver
  /** 分账或回退成功时间。 */
  success_time: string
  [key: string]: unknown
}
export type GoldPlanMerchant = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  [key: string]: unknown
}
export type DeliveryPlan = {
  plan_id: string
  plan_state: 'CREATED' | 'TERMINATED' | 'EXPIRED' | 'DELIVERING' | 'PAUSED'
  plan_name: string
  total_count: number
  user_limit: number
  daily_limit: number
  delivery_start_time: string
  delivery_end_time: string
  recommend_word?: string
  product_coupon_id: string
  usage_mode: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
  stock_id?: string
  stock_bundle_id?: string
  brand_id: string
  reuse_coupon_config: boolean
  exclude_expired_coupon_from_limit?: boolean
  [key: string]: unknown
} & (
  | { usage_mode: 'SINGLE'; stock_id: string; stock_bundle_id?: never }
  | {
      usage_mode: 'PROGRESSIVE_BUNDLE'
      stock_bundle_id: string
      stock_id?: never
      reuse_coupon_config: false
    }
)
export type DeliveryPlanResult = {
  plan: DeliveryPlan
  [key: string]: unknown
}
export type DeliveryPlanPage = {
  total_count: number
  plan_list?: Array<DeliveryPlan>
  [key: string]: unknown
}
export type DeliveryPlanCallback = {
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  [key: string]: unknown
}
export type ProductCouponImage = {
  image_url: string
  [key: string]: unknown
}
export type ProductCouponChoiceInfo = {
  name: string
  price: number
  count: number
  image_url?: string
  mini_program_appid?: string
  mini_program_path?: string
  [key: string]: unknown
} & (
  | { mini_program_appid: string; mini_program_path: string }
  | { mini_program_appid?: never; mini_program_path?: never }
)
export type ProductCouponPackageInfo = {
  name: string
  pick_count: number
  choice_list: Array<ProductCouponChoiceInfo>
  [key: string]: unknown
}
export type ProductCouponDisplayInfo = {
  name: string
  image_url: string
  background_url: string
  detail_image_url_list?: Array<string>
  original_price?: number
  combo_package_list?: Array<ProductCouponPackageInfo>
  [key: string]: unknown
}
export type ProductCouponSingleInfo = {
  normal_coupon?: ProductStockNormalInfo
  discount_coupon?: ProductStockDiscountInfo
  [key: string]: unknown
} & (
  | { normal_coupon?: never; discount_coupon: ProductStockDiscountInfo }
  | { normal_coupon: ProductStockNormalInfo; discount_coupon?: never }
)
export type ProductCouponProgressiveInfo = {
  count: number
  interval_days?: number
  [key: string]: unknown
}
export type ProductCoupon = {
  product_coupon_id: string
  scope: 'ALL' | 'SINGLE' | 'CATEGORY'
  type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  usage_mode: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
  single_usage_info?: ProductCouponSingleInfo
  progressive_bundle_usage_info?: ProductCouponProgressiveInfo
  display_info: ProductCouponDisplayInfo
  out_product_no?: string
  state: 'AUDITING' | 'EFFECTIVE' | 'DEACTIVATED'
  brand_id: string
  available_product_no_list?: Array<string>
  business_mode: 'FREE'
  deactivate_request_no?: string
  deactivate_time?: string
  deactivate_reason?: string
  [key: string]: unknown
} & (
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'NORMAL'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info: { normal_coupon: ProductStockNormalInfo }
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'DISCOUNT'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info: { discount_coupon: ProductStockDiscountInfo }
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'EXCHANGE'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'EXCHANGE'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
)
export type ProductCouponCreated = {
  product_coupon_id: string
  scope: 'ALL' | 'SINGLE' | 'CATEGORY'
  type: 'NORMAL' | 'DISCOUNT' | 'EXCHANGE'
  usage_mode: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
  single_usage_info?: ProductCouponSingleInfo
  progressive_bundle_usage_info?: ProductCouponProgressiveInfo
  display_info: ProductCouponDisplayInfo
  out_product_no?: string
  state: 'AUDITING' | 'EFFECTIVE' | 'DEACTIVATED'
  brand_id: string
  available_product_no_list?: Array<string>
  business_mode: 'FREE'
  stock?: ProductStock
  stock_bundle?: ProductStockBundle
  [key: string]: unknown
} & (
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'NORMAL'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
      stock?: never
      stock_bundle: ProductStockBundle
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock: ProductStock
      stock_bundle?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'NORMAL'
      progressive_bundle_usage_info?: never
      single_usage_info: { normal_coupon: ProductStockNormalInfo }
      stock: ProductStock
      stock_bundle?: never
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'DISCOUNT'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
      stock?: never
      stock_bundle: ProductStockBundle
    } & (
      | { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } }
      | ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' })
    ))
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock: ProductStock
      stock_bundle?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'DISCOUNT'
      progressive_bundle_usage_info?: never
      single_usage_info: { discount_coupon: ProductStockDiscountInfo }
      stock: ProductStock
      stock_bundle?: never
    } & ({ scope: 'ALL'; available_product_no_list?: never } | { scope: 'CATEGORY' }))
  | ({
      usage_mode: 'PROGRESSIVE_BUNDLE'
      type: 'EXCHANGE'
      single_usage_info?: never
      progressive_bundle_usage_info: ProductCouponProgressiveInfo
      stock?: never
      stock_bundle: ProductStockBundle
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
  | ({
      usage_mode: 'SINGLE'
      type: 'EXCHANGE'
      progressive_bundle_usage_info?: never
      single_usage_info?: never
      stock: ProductStock
      stock_bundle?: never
    } & { scope: 'SINGLE'; display_info: { combo_package_list: ProductCouponPackageInfo[] } })
)
export type ProductCouponCallback = {
  /** 公网 HTTPS 回调地址，不携带查询参数。 */
  notify_url: string
  update_time: string
  [key: string]: unknown
}
export type ProductCouponImageReceipt = {
  task_id: string
  brand_id: string
  [key: string]: unknown
}
export type ProductCouponImageResult = {
  image_url: string
  [key: string]: unknown
}
export type ProductCouponImageTask = {
  task_id: string
  brand_id: string
  image_generation_type: 'COMBINE_IMAGE' | 'CUT_OUT'
  task_state: 'PROCESSING' | 'FAIL' | 'SUCCESS'
  combine_image_result?: ProductCouponImageResult
  cut_out_result?: ProductCouponImageResult
  [key: string]: unknown
} & (
  | { task_state: 'PROCESSING' | 'FAIL'; combine_image_result?: never; cut_out_result?: never }
  | {
      task_state: 'SUCCESS'
      image_generation_type: 'COMBINE_IMAGE'
      combine_image_result: ProductCouponImageResult
      cut_out_result?: never
    }
  | {
      task_state: 'SUCCESS'
      image_generation_type: 'CUT_OUT'
      cut_out_result: ProductCouponImageResult
      combine_image_result?: never
    }
)
export type ProductStockDayPeriodInfo = {
  /** 当日零点起算的秒数，须早于结束时刻。 */
  begin_time: number
  /** 当日零点起算的秒数，最大为 86399。 */
  end_time: number
  [key: string]: unknown
}
export type ProductStockWeeklyInfo = {
  /** 可用的星期数，不可重复。 */
  day_list: Array<
    'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'
  >
  /** 最多三个当天有效时段，省略时全天有效。 */
  day_period_list?: Array<ProductStockDayPeriodInfo>
  [key: string]: unknown
}
export type ProductStockIntervalInfo = {
  begin_time: string
  end_time: string
  [key: string]: unknown
}
export type ProductStockPeriodInfo = {
  /** 批次起始时间，RFC 3339。创建时最晚为当前时间后 90 天。 */
  available_begin_time: string
  /** 批次截止时间，最长有效期 366 天。 */
  available_end_time: string
  /** 券生效后的可用天数，最多 365 天。 */
  available_days?: number
  /** 领券后等待天数，最多 30 天，须同时提供可用天数。 */
  wait_days_after_receive?: number
  /** 每周固定时段，可与按天有效期取交集。 */
  weekly_available_period?: ProductStockWeeklyInfo
  /** 最多两个不重叠区间，不能叠加按天、按周或按秒规则。 */
  irregular_available_period_list?: Array<ProductStockIntervalInfo>
  /** 立即生效的秒数，整小时且最多 86400 秒，与其他细分规则互斥。 */
  available_seconds?: number
  [key: string]: unknown
}
export type ProductStockNormalInfo = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 减免金额，单位为分。 */
  discount_amount: number
  [key: string]: unknown
}
export type ProductStockDiscountInfo = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 减免百分比，30 表示减免 30%，即七折。 */
  percent_off: number
  [key: string]: unknown
}
export type ProductStockExchangeInfo = {
  /** 优惠门槛，金额以分为单位，允许 0。 */
  threshold: number
  /** 兑换金额，单位为分，可为 0。 */
  exchange_price: number
  [key: string]: unknown
}
export type ProductStockSingleRuleInfo = {
  coupon_available_period: ProductStockPeriodInfo
  /** 满减规则，单券全场或品类优惠从商品券继承。 */
  normal_coupon?: ProductStockNormalInfo
  /** 折扣规则，单券全场或品类优惠从商品券继承。 */
  discount_coupon?: ProductStockDiscountInfo
  /** 兑换规则，仅部分商品适用。 */
  exchange_coupon?: ProductStockExchangeInfo
  [key: string]: unknown
}
export type ProductStockSendRuleInfo = {
  /** 总发放次数上限，最多一亿次。 */
  max_count: number
  /** 每日发放次数上限，最多一亿次。批次组仅首轮受限。 */
  max_count_per_day?: number
  /** 每位用户可领次数，最多 100 次。 */
  max_count_per_user: number
  [key: string]: unknown
}
export type ProductStockStoreDisplayInfo = {
  description: string
  mini_program_appid?: string
  mini_program_path?: string
  [key: string]: unknown
}
export type ProductStockUsageInfo = {
  /** 核销方式，投放计划暂不支持 OFFLINE。 */
  coupon_usage_method_list: Array<'OFFLINE' | 'MINI_PROGRAM' | 'APP' | 'PAYMENT_CODE'>
  /** 支持小程序核销时填写已绑定的小程序 AppID。 */
  mini_program_appid?: string
  /** 须与小程序 AppID 同传。 */
  mini_program_path?: string
  app_path?: string
  /** 券核销规则说明，最多 1000 字。 */
  usage_description: string
  coupon_available_store_info?: ProductStockStoreDisplayInfo
  /** APP 核销填写跳转方式，H5 填写 app_path，口令链接填写 passcode_link。 */
  app_jump_type?: 'H5' | 'PASSCODE_LINK' | 'USAGE_GUIDE'
  passcode_link?: string
  [key: string]: unknown
}
export type ProductStockMiniProgramInfo = {
  appid: string
  path: string
  entrance_wording: string
  guidance_wording: string
  [key: string]: unknown
}
export type ProductStockOfficialAccountInfo = {
  appid: string
  [key: string]: unknown
}
export type ProductStockDisplayInfo = {
  /** 隐藏、条形码或二维码。 */
  code_display_mode: 'INVISIBLE' | 'BARCODE' | 'QRCODE'
  /** 卡包背景色名称，默认 Color020。 */
  background_color?: string
  entrance_mini_program?: ProductStockMiniProgramInfo
  entrance_official_account?: ProductStockOfficialAccountInfo
  [key: string]: unknown
}
export type ProductStockNotifyInfo = {
  /** 品牌或服务商绑定的应用，用于计算事件通知中的用户 OpenID。 */
  notify_appid: string
  [key: string]: unknown
}
export type ProductStockStoreInfo = {
  /** 品牌门店 ID。 */
  store_id: string
  [key: string]: unknown
}
export type ProductStockSent = {
  total_count: number
  today_count: number
  [key: string]: unknown
}
export type ProductStockCodeCount = {
  total_count: number
  available_count: number
  [key: string]: unknown
}
export type ProductStockBundleInfo = {
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id: string
  /** 批次组内的轮次，从 0 开始。 */
  stock_bundle_index: number
  [key: string]: unknown
}
export type ProductStock = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  remark?: string
  coupon_code_mode: 'WECHATPAY' | 'UPLOAD' | 'API_ASSIGN'
  /** 仅预上传模式提供。 */
  coupon_code_count_info?: ProductStockCodeCount
  stock_send_rule: ProductStockSendRuleInfo
  single_usage_rule: ProductStockSingleRuleInfo
  usage_rule_display_info: ProductStockUsageInfo
  coupon_display_info: ProductStockDisplayInfo
  notify_config: ProductStockNotifyInfo
  store_scope: 'NONE' | 'ALL' | 'SPECIFIC'
  /** 累计及当日已发放数量。 */
  sent_count_info: ProductStockSent
  state: 'AUDITING' | 'SENDING' | 'PAUSED' | 'STOPPED' | 'DEACTIVATED'
  deactivate_request_no?: string
  deactivate_time?: string
  deactivate_reason?: string
  /** 已授权品牌 ID。 */
  brand_id: string
  [key: string]: unknown
}
export type ProductStockDetail = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  remark?: string
  coupon_code_mode: 'WECHATPAY' | 'UPLOAD' | 'API_ASSIGN'
  /** 仅预上传模式提供。 */
  coupon_code_count_info?: ProductStockCodeCount
  stock_send_rule: ProductStockSendRuleInfo
  single_usage_rule?: ProductStockSingleRuleInfo
  progressive_bundle_usage_rule?: ProductStockSingleRuleInfo
  /** 所属批次组及从 0 开始的轮次。 */
  stock_bundle_info?: ProductStockBundleInfo
  usage_rule_display_info: ProductStockUsageInfo
  coupon_display_info: ProductStockDisplayInfo
  notify_config: ProductStockNotifyInfo
  store_scope: 'NONE' | 'ALL' | 'SPECIFIC'
  /** 累计及当日已发放数量。 */
  sent_count_info: ProductStockSent
  state: 'AUDITING' | 'SENDING' | 'PAUSED' | 'STOPPED' | 'DEACTIVATED'
  deactivate_request_no?: string
  deactivate_time?: string
  deactivate_reason?: string
  /** 已授权品牌 ID。 */
  brand_id: string
  [key: string]: unknown
}
export type ProductStockBundleItem = {
  /** 微信支付分配的商品券 ID。 */
  product_coupon_id: string
  /** 批次 ID，多次优惠使用对应轮次的批次 ID。 */
  stock_id: string
  remark?: string
  coupon_code_mode: 'WECHATPAY' | 'UPLOAD'
  /** 仅预上传模式提供。 */
  coupon_code_count_info?: ProductStockCodeCount
  stock_send_rule: ProductStockSendRuleInfo
  progressive_bundle_usage_rule: ProductStockSingleRuleInfo
  /** 所属批次组及从 0 开始的轮次。 */
  stock_bundle_info: ProductStockBundleInfo
  usage_rule_display_info: ProductStockUsageInfo
  coupon_display_info: ProductStockDisplayInfo
  notify_config: ProductStockNotifyInfo
  store_scope: 'NONE' | 'ALL' | 'SPECIFIC'
  /** 累计及当日已发放数量。 */
  sent_count_info: ProductStockSent
  state: 'AUDITING' | 'SENDING' | 'PAUSED' | 'STOPPED' | 'DEACTIVATED'
  deactivate_request_no?: string
  deactivate_time?: string
  deactivate_reason?: string
  /** 已授权品牌 ID。 */
  brand_id: string
  [key: string]: unknown
}
export type ProductStockBundle = {
  /** 多次优惠的批次组 ID。 */
  stock_bundle_id: string
  stock_list: Array<ProductStockBundleItem>
  [key: string]: unknown
}
export type ProductStockPage = {
  /** 首批返回总数，续页时可省略。 */
  total_count?: number
  stock_list?: Array<ProductStockDetail>
  /** 有更多记录时返回，下一次查询须保持相同筛选条件。 */
  next_page_token?: string
  [key: string]: unknown
}
export type ProductStockStoreFailure = {
  /** 品牌门店 ID。 */
  store_id: string
  code: string
  message: string
  [key: string]: unknown
}
export type ProductStockStoreResult = {
  /** 请求门店去重后的总数。 */
  total_count: number
  success_store_list?: Array<ProductStockStoreInfo>
  /** 逐项处理失败的门店，不能仅按 HTTP 状态判定。 */
  failed_store_list?: Array<ProductStockStoreFailure>
  [key: string]: unknown
}
export type ProductStockStorePage = {
  /** 首批返回总数，续页时可省略。 */
  total_count?: number
  store_list?: Array<ProductStockStoreInfo>
  /** 有更多记录时返回，下一次查询须保持相同筛选条件。 */
  next_page_token?: string
  [key: string]: unknown
}
export type ProductStockCodeFailure = {
  coupon_code: string
  code: string
  message: string
  [key: string]: unknown
}
export type ProductStockCodeResult = {
  /** 请求券码去重后的总数。 */
  total_count: number
  success_code_list?: Array<string>
  failed_code_list?: Array<ProductStockCodeFailure>
  /** 系统中已经存在的券码。 */
  already_exist_code_list?: Array<string>
  /** 同一请求内重复的券码，也可能出现在成功列表。 */
  duplicate_code_list?: Array<string>
  [key: string]: unknown
}
export type ProductUserTagInfo = {
  /** 会员活动券可标记 MEMBER_ACTIVITY。 */
  coupon_tag_list?: Array<'MEMBER_ACTIVITY'>
  [key: string]: unknown
}
export type ProductUserPaymentInfo = {
  /** 微信支付单号，与商户订单号至少填一项，同时填写时指向同一支付单。 */
  transaction_id?: string
  /** 核销对应的商户订单号。 */
  out_trade_no?: string
  /** 关联订单的下单商户号，传商户侧订单号时必填。 */
  mchid?: string
  /** 关联订单的子商户号，服务商模式传商户侧订单号时必填。 */
  sub_mchid?: string
  [key: string]: unknown
}
export type ProductUserScorePaymentInfo = {
  /** 微信支付分服务单号，与商户服务订单号至少填一项。 */
  order_id?: string
  /** 商户服务订单号，仅允许数字、大小写字母、下划线、短横线和竖线。 */
  out_order_no?: string
  /** 关联订单的下单商户号，传商户侧订单号时必填。 */
  mchid?: string
  /** 关联订单的子商户号，服务商模式传商户侧订单号时必填。 */
  sub_mchid?: string
  [key: string]: unknown
}
export type ProductUserUsage = {
  /** 品牌方核销时的原始请求单号。 */
  use_request_no?: string
  /** 核销时间，带时区的 RFC 3339 日期时间。 */
  use_time?: string
  /** 品牌方退券时的原始请求单号。 */
  return_request_no?: string
  /** 退券时间。 */
  return_time?: string
  /** 核销关联的微信支付单。 */
  associated_order_info?: ProductUserPaymentInfo
  /** 核销关联的微信支付分服务单。 */
  associated_pay_score_order_info?: ProductUserScorePaymentInfo
  /** 券实际抵扣金额，单位为分，可为零。 */
  saved_amount?: number
  /** 本次核销的商品编码，须在该券的可用范围内。 */
  use_product_no_list?: Array<string>
  [key: string]: unknown
}
export type ProductUserBundleInfo = {
  /** 用户领券产生的券组 ID。 */
  user_coupon_bundle_id: string
  /** 从零开始的组内序号。 */
  user_coupon_bundle_index: number
  /** 用户券组的总使用次数。 */
  total_count: number
  /** 用户券组已使用次数。 */
  used_count: number
  [key: string]: unknown
}
export type ProductUserCoupon = {
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 券状态，CONFIRMING 表示待品牌方确认发放。 */
  coupon_state:
    'CONFIRMING' | 'PENDING' | 'EFFECTIVE' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  /** 本张券开始可用时间。 */
  valid_begin_time: string
  /** 本张券有效期结束时间。 */
  valid_end_time: string
  /** 用户领券时间。 */
  receive_time: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 发券渠道，不同渠道均需确认发放。 */
  send_channel: 'BRAND_MANAGE' | 'API' | 'RECEIVE_COMPONENT' | 'MEMBER' | 'STICKER_GIFT'
  /** 品牌确认发放的请求单号。 */
  confirm_request_no?: string
  /** 品牌确认发放的时间。 */
  confirm_time?: string
  /** 使券失效的请求单号。 */
  deactivate_request_no?: string
  /** 使券失效的时间。 */
  deactivate_time?: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason?: string
  /** 单券核销和退券流水，仅单券模式返回。 */
  single_usage_detail?: ProductUserUsage
  /** 多次优惠当前轮次的核销和退券流水。 */
  progressive_bundle_usage_detail?: ProductUserUsage
  /** 多次优惠下所持用户券组及进度。 */
  user_product_coupon_bundle_info?: ProductUserBundleInfo
  /** 本张券所属的商品券。 */
  product_coupon: ProductCoupon
  /** 本张券的实际发券批次。 */
  stock: ProductStockDetail
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 营销渠道附加信息，按发券渠道解析。 */
  channel_custom_info?: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTagInfo
  /** 已授权的品牌 ID。 */
  brand_id: string
  [key: string]: unknown
} & (
  | {
      product_coupon: { usage_mode: 'SINGLE' }
      stock: ProductStock
      single_usage_detail: ProductUserUsage
      progressive_bundle_usage_detail?: never
      user_product_coupon_bundle_info?: never
    }
  | {
      product_coupon: { usage_mode: 'PROGRESSIVE_BUNDLE' }
      stock: ProductStockBundleItem
      single_usage_detail?: never
      progressive_bundle_usage_detail: ProductUserUsage
      user_product_coupon_bundle_info: ProductUserBundleInfo
    }
)
export type ProductUserConfirmed = {
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 券状态，CONFIRMING 表示待品牌方确认发放。 */
  coupon_state:
    'CONFIRMING' | 'PENDING' | 'EFFECTIVE' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  /** 本张券开始可用时间。 */
  valid_begin_time: string
  /** 本张券有效期结束时间。 */
  valid_end_time: string
  /** 用户领券时间。 */
  receive_time: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 发券渠道，不同渠道均需确认发放。 */
  send_channel: 'BRAND_MANAGE' | 'API' | 'RECEIVE_COMPONENT' | 'MEMBER' | 'STICKER_GIFT'
  /** 使券失效的请求单号。 */
  deactivate_request_no?: string
  /** 使券失效的时间。 */
  deactivate_time?: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason?: string
  /** 单券核销和退券流水，仅单券模式返回。 */
  single_usage_detail?: ProductUserUsage
  /** 多次优惠当前轮次的核销和退券流水。 */
  progressive_bundle_usage_detail?: ProductUserUsage
  /** 多次优惠下所持用户券组及进度。 */
  user_product_coupon_bundle_info?: ProductUserBundleInfo
  /** 本张券所属的商品券。 */
  product_coupon: ProductCoupon
  /** 本张券的实际发券批次。 */
  stock: ProductStockDetail
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 营销渠道附加信息，按发券渠道解析。 */
  channel_custom_info?: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTagInfo
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 品牌确认发放的请求单号。 */
  confirm_request_no: string
  /** 品牌确认发放的时间。 */
  confirm_time: string
  [key: string]: unknown
} & (
  | {
      product_coupon: { usage_mode: 'SINGLE' }
      stock: ProductStock
      single_usage_detail: ProductUserUsage
      progressive_bundle_usage_detail?: never
      user_product_coupon_bundle_info?: never
    }
  | {
      product_coupon: { usage_mode: 'PROGRESSIVE_BUNDLE' }
      stock: ProductStockBundleItem
      single_usage_detail?: never
      progressive_bundle_usage_detail: ProductUserUsage
      user_product_coupon_bundle_info: ProductUserBundleInfo
    }
)
export type ProductUserReturned = {
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 券状态，CONFIRMING 表示待品牌方确认发放。 */
  coupon_state:
    'CONFIRMING' | 'PENDING' | 'EFFECTIVE' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  /** 本张券开始可用时间。 */
  valid_begin_time: string
  /** 本张券有效期结束时间。 */
  valid_end_time: string
  /** 用户领券时间。 */
  receive_time: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 发券渠道，不同渠道均需确认发放。 */
  send_channel: 'BRAND_MANAGE' | 'API' | 'RECEIVE_COMPONENT' | 'MEMBER' | 'STICKER_GIFT'
  /** 品牌确认发放的请求单号。 */
  confirm_request_no?: string
  /** 品牌确认发放的时间。 */
  confirm_time?: string
  /** 使券失效的请求单号。 */
  deactivate_request_no?: string
  /** 使券失效的时间。 */
  deactivate_time?: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason?: string
  /** 单券核销和退券流水，仅单券模式返回。 */
  single_usage_detail?: ProductUserUsage
  /** 多次优惠当前轮次的核销和退券流水。 */
  progressive_bundle_usage_detail?: ProductUserUsage
  /** 多次优惠下所持用户券组及进度。 */
  user_product_coupon_bundle_info?: ProductUserBundleInfo
  /** 本张券所属的商品券。 */
  product_coupon: ProductCoupon
  /** 本张券的实际发券批次。 */
  stock: ProductStockDetail
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 营销渠道附加信息，按发券渠道解析。 */
  channel_custom_info?: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTagInfo
  /** 已授权的品牌 ID。 */
  brand_id: string
  [key: string]: unknown
} & (
  | {
      product_coupon: { usage_mode: 'SINGLE' }
      stock: ProductStock
      single_usage_detail: ProductUserUsage
      progressive_bundle_usage_detail?: never
      user_product_coupon_bundle_info?: never
    }
  | {
      product_coupon: { usage_mode: 'PROGRESSIVE_BUNDLE' }
      stock: ProductStockBundleItem
      single_usage_detail?: never
      progressive_bundle_usage_detail: ProductUserUsage
      user_product_coupon_bundle_info: ProductUserBundleInfo
    }
)
export type ProductUserBundleItem = {
  /** 用户商品券的唯一券码。 */
  coupon_code: string
  /** 券状态，CONFIRMING 表示待品牌方确认发放。 */
  coupon_state:
    'CONFIRMING' | 'PENDING' | 'EFFECTIVE' | 'USED' | 'EXPIRED' | 'DELETED' | 'DEACTIVATED'
  /** 本张券开始可用时间。 */
  valid_begin_time: string
  /** 本张券有效期结束时间。 */
  valid_end_time: string
  /** 用户领券时间。 */
  receive_time: string
  /** 品牌侧唯一发券请求单号，6 至 128 位字母、数字、下划线或短横线。 */
  send_request_no: string
  /** 发券渠道，不同渠道均需确认发放。 */
  send_channel: 'BRAND_MANAGE' | 'API' | 'RECEIVE_COMPONENT' | 'MEMBER' | 'STICKER_GIFT'
  /** 品牌确认发放的请求单号。 */
  confirm_request_no?: string
  /** 品牌确认发放的时间。 */
  confirm_time?: string
  /** 使券失效的请求单号。 */
  deactivate_request_no?: string
  /** 使券失效的时间。 */
  deactivate_time?: string
  /** 使用户券失效的原因，最多 150 个字符。 */
  deactivate_reason?: string
  /** 单券核销和退券流水，仅单券模式返回。 */
  single_usage_detail?: ProductUserUsage
  /** 本张券所属的商品券。 */
  product_coupon: ProductCoupon
  /** 本张券的实际发券批次。 */
  stock: ProductStockDetail
  /** 品牌附加信息，最多 150 个字符，不写入日志。 */
  attach?: string
  /** 营销渠道附加信息，按发券渠道解析。 */
  channel_custom_info?: string
  /** 用户商品券标签。 */
  coupon_tag_info?: ProductUserTagInfo
  /** 已授权的品牌 ID。 */
  brand_id: string
  /** 多次优惠下所持用户券组及进度。 */
  user_product_coupon_bundle_info: ProductUserBundleInfo
  /** 多次优惠当前轮次的核销和退券流水。 */
  progressive_bundle_usage_detail: ProductUserUsage
  [key: string]: unknown
} & {
  product_coupon: { usage_mode: 'PROGRESSIVE_BUNDLE' }
  stock: ProductStockBundleItem
  single_usage_detail?: never
  progressive_bundle_usage_detail: ProductUserUsage
  user_product_coupon_bundle_info: ProductUserBundleInfo
}
export type ProductUserBundle = {
  /** 用户领券产生的券组 ID。 */
  user_coupon_bundle_id: string
  /** 本次返回的组内用户券，首次发放只返回第一张。 */
  user_product_coupon_list: Array<ProductUserBundleItem>
  [key: string]: unknown
}
export type ProductUserPreSendToken = {
  /** 预发券凭据，有效期 5 分钟，勿记录或共享。 */
  token: string
  [key: string]: unknown
}
export type ProductUserPage = {
  /** 满足条件的总数，仅第一页保证提供。 */
  total_count?: number
  /** 当前页匹配的商品券。 */
  user_coupon_list?: Array<ProductUserCoupon>
  /** 还有下一页时返回，作为不透明字符串使用。 */
  next_page_token?: string
  [key: string]: unknown
}
export type PartnerDeliveryPlanNotificationData = {
  /** 微信支付投放计划 ID。须与该服务商名下的原计划核对。 */
  plan_id: string
  /** 创建成功、投放中、暂停、终止或过期。与审核状态分别处理。 */
  plan_state: 'CREATED' | 'DELIVERING' | 'PAUSED' | 'TERMINATED' | 'EXPIRED'
  /** 待提审、审核中、通过或驳回。 */
  audit_state: 'INITIAL' | 'PROCESSING' | 'PASSED' | 'REJECTED'
  /** 计划状态或审核状态的变更原因。 */
  change_reason: string
  /** 平台记录的修改时间。用于识别乱序通知，同一时刻状态不一致时请补查。 */
  modify_time: string
  [key: string]: unknown
}
export type PartnerProductCouponNotificationData = {
  /** 本次领取的用户券码，兼容发券和预上传的 40 位上限。多次优惠按券逐次回调、逐券确认。 */
  coupon_code: string
  /** 商品券归属品牌 ID。请核对本地授权。 */
  brand_id: string
  /** 商品券 ID。 */
  product_coupon_id: string
  /** 本张券对应的批次 ID。 */
  stock_id: string
  /** 仅多次优惠提供，批次组 ID。 */
  stock_bundle_id?: string
  /** 仅多次优惠提供，用户券组 ID。不能用作单张券的去重键。 */
  user_coupon_bundle_id?: string
  /** 该批次配置的通知 AppID，用来确定用户 OpenID。 */
  appid: string
  /** 领券用户在通知 AppID 下的 OpenID。 */
  openid: string
  /** 领券用户在对应微信开放平台账号下的 UnionID。 */
  unionid: string
  /** 用户领取本张券的时间。 */
  receive_time: string
  /** 原发券请求流水号。 */
  send_request_no: string
  /** 发券渠道。会员卡积分兑券不发送此通知。 */
  send_channel: 'BRAND_MANAGE' | 'API' | 'RECEIVE_COMPONENT' | 'MEMBER' | 'STICKER_GIFT'
  /** 本张用户券可使用的开始时间。 */
  valid_begin_time: string
  /** 本张用户券的有效期结束时间。 */
  valid_end_time: string
  /** 用户授权后返回的手机号。请保护个人信息，勿记录明文。 */
  phone_number?: string
  /** 电话国际区号，不含加号。 */
  country_code?: string
  /** 发券或预发券时设置的附加信息，不能作为身份依据。 */
  attach?: string
  /** 发券渠道设置的活动信息，按原始字符串返回。 */
  channel_custom_info?: string
  [key: string]: unknown
} & (
  | { stock_bundle_id?: never; user_coupon_bundle_id?: never }
  | { stock_bundle_id: string; user_coupon_bundle_id: string }
)
export type ProductImageNoticeResult = {
  /** 图片生成成功后返回的图片地址。 */
  image_url: string
  [key: string]: unknown
}
export type PartnerProductImageNotificationData = {
  /** 品牌侧的图片任务 ID，按原任务和品牌核对。 */
  task_id: string
  /** 图片任务所属品牌 ID。 */
  brand_id: string
  /** 拼图或抠图。 */
  image_generation_type: 'COMBINE_IMAGE' | 'CUT_OUT'
  /** 任务执行中、成功或失败。仅成功时有对应类型的图片。 */
  task_state: 'PROCESSING' | 'SUCCESS' | 'FAIL'
  /** 拼图成功时的图片。 */
  combine_image_result?: ProductImageNoticeResult
  /** 抠图成功时的图片。 */
  cut_out_result?: ProductImageNoticeResult
  [key: string]: unknown
} & (
  | { task_state: 'PROCESSING' | 'FAIL'; combine_image_result?: never; cut_out_result?: never }
  | {
      task_state: 'SUCCESS'
      image_generation_type: 'COMBINE_IMAGE'
      combine_image_result: ProductImageNoticeResult
      cut_out_result?: never
    }
  | {
      task_state: 'SUCCESS'
      image_generation_type: 'CUT_OUT'
      cut_out_result: ProductImageNoticeResult
      combine_image_result?: never
    }
)
export type PayScoreOrderPaymentInfo = {
  name?: string
  /** 项目合计金额，单位为分。无需再乘以 count。 */
  amount?: number
  description?: string
  count?: number
  [key: string]: unknown
}
export type PayScoreOrderDiscountInfo = {
  name?: string
  description?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  count?: number
  [key: string]: unknown
}
export type PayScoreOrderRiskInfo = {
  /** 先享用 ESTIMATE_ORDER_COST。先免按场景使用押金、预付款或保证金。 */
  name: 'DEPOSIT' | 'ADVANCE' | 'CASH_DEPOSIT' | 'ESTIMATE_ORDER_COST'
  /** 风险金额，单位为分，不得超过服务 ID 上限。 */
  amount: number
  description?: string
  [key: string]: unknown
}
export type PayScoreOrderTimeRangeInfo = {
  /** yyyyMMdd 或 yyyyMMddHHmmss。创单可用 OnAccept 表示确认时开始。 */
  start_time?: string
  /** 按天可与开始日相同，按秒必须更晚。OnAccept 配合精确到秒的结束时间。 */
  end_time?: string
  start_time_remark?: string
  end_time_remark?: string
  [key: string]: unknown
}
export type PayScoreOrderLocationInfo = {
  start_location?: string
  end_location?: string
  [key: string]: unknown
}
export type PayScoreOrderCreated = {
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url?: string
  /** 微信侧的支付分服务订单号。 */
  order_id: string
  /** 调起支付分确认页所需的原始凭证，勿写入日志。 */
  package: string
  [key: string]: unknown
}
export type PayScoreOrderGoodsInfo = {
  goods_id: string
  quantity?: number
  unit_price?: number
  discount_amount?: number
  goods_remark?: string
  [key: string]: unknown
}
export type PayScoreOrderPromotionInfo = {
  coupon_id: string
  name?: string
  scope?: 'GLOBAL' | 'SINGLE'
  type?: 'CASH' | 'NOCASH'
  /** 金额对象，人民币以分为单位。 */
  amount: number
  stock_id?: string
  wechatpay_contribute?: number
  merchant_contribute?: number
  other_contribute?: number
  currency?: 'CNY'
  goods_detail?: Array<PayScoreOrderGoodsInfo>
  [key: string]: unknown
}
export type PayScoreOrderPaymentDetailInfo = {
  seq?: number
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  /** NEWTON 为支付分扣款，MCH 为其他渠道已收款。 */
  paid_type?: 'NEWTON' | 'MCH'
  paid_time?: string
  /** 微信支付扣款交易号，支付分退款使用此值。 */
  transaction_id?: string
  promotion_detail?: Array<PayScoreOrderPromotionInfo>
  [key: string]: unknown
}
export type PayScoreOrderCollectionInfo = {
  state: 'USER_PAYING' | 'USER_PAID'
  /** 商品单标价金额，人民币分。 */
  total_amount?: number
  paying_amount?: number
  paid_amount?: number
  details?: Array<PayScoreOrderPaymentDetailInfo>
  [key: string]: unknown
}
export type PayScoreOrderDetail = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount?: number
  need_collection?: boolean
  /** 完结后返回收款信息，零元订单不返回。 */
  collection?: PayScoreOrderCollectionInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url: string
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid?: string
  /** 微信侧的支付分服务订单号。 */
  order_id?: string
  [key: string]: unknown
}
export type PayScoreOrderCanceled = {
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 微信侧的支付分服务订单号。 */
  order_id: string
  [key: string]: unknown
}
export type PayScoreOrderEndLocationInfo = {
  end_location?: string
  [key: string]: unknown
}
export type PayScoreOrderCompleted = {
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount: number
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderEndLocationInfo
  /** 微信侧的支付分服务订单号。 */
  order_id?: string
  need_collection?: boolean
  [key: string]: unknown
}
export type PayScoreOrderModifiedPaymentInfo = {
  name: string
  /** 项目合计金额，单位为分。无需再乘以 count。 */
  amount?: number
  description?: string
  count?: number
  [key: string]: unknown
}
export type PayScoreOrderModified = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments: Array<PayScoreOrderModifiedPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount?: number
  need_collection?: boolean
  /** 完结后返回收款信息，零元订单不返回。 */
  collection?: PayScoreOrderCollectionInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url?: string
  /** 微信侧的支付分服务订单号。 */
  order_id?: string
  [key: string]: unknown
}
export type PayScoreOrderSyncedDiscountInfo = {
  name?: string
  description?: string
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  [key: string]: unknown
}
export type PayScoreOrderSyncedPaymentDetailInfo = {
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  /** NEWTON 为支付分扣款，MCH 为其他渠道已收款。 */
  paid_type?: 'NEWTON' | 'MCH'
  paid_time?: string
  /** 微信支付扣款交易号，支付分退款使用此值。 */
  transaction_id?: string
  [key: string]: unknown
}
export type PayScoreOrderSyncedCollectionInfo = {
  state: 'USER_PAYING' | 'USER_PAID'
  /** 商品单标价金额，人民币分。 */
  total_amount?: number
  paying_amount?: number
  paid_amount?: number
  details?: Array<PayScoreOrderSyncedPaymentDetailInfo>
  [key: string]: unknown
}
export type PayScoreOrderSynced = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderSyncedDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount?: number
  need_collection?: boolean
  /** 完结后返回收款信息，零元订单不返回。 */
  collection?: PayScoreOrderSyncedCollectionInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url?: string
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid: string
  /** 微信侧的支付分服务订单号。 */
  order_id: string
  [key: string]: unknown
}
export type PartnerPayScoreOrderCreated = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 服务商代特约商户创单时绑定的应用 ID。 */
  sub_appid?: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url?: string
  /** 微信侧的支付分服务订单号。 */
  order_id?: string
  /** 调起支付分确认页所需的原始凭证，勿写入日志。 */
  package?: string
  [key: string]: unknown
}
export type PartnerPayScoreOrderDetail = {
  /** 商户服务订单号，不能用作退款的 out_trade_no。 */
  out_order_no: string
  /** 微信支付分服务 ID，32 位数字。 */
  service_id: string
  /** 创单使用的应用 ID。 */
  appid: string
  /** 直连商户或服务商的签名商户号。 */
  mchid: string
  /** 服务商代特约商户创单时绑定的应用 ID。 */
  sub_appid?: string
  /** 实际提供服务的特约商户号。 */
  sub_mchid?: string
  /** 向用户展示的服务信息，最多 20 个字符。 */
  service_introduction: string
  /** 需结合 state_description 和 collection.state 判断。 */
  state: 'CREATED' | 'DOING' | 'DONE' | 'REVOKED' | 'EXPIRED'
  state_description?: 'USER_CONFIRM' | 'MCH_COMPLETE'
  /** 后付费明细，最多 100 项。项目名称及是否填写金额按行业说明确定。 */
  post_payments?: Array<PayScoreOrderPaymentInfo>
  /** 商户优惠，至多 30 项，优惠名称不能重复。 */
  post_discounts?: Array<PayScoreOrderDiscountInfo>
  risk_fund?: PayScoreOrderRiskInfo
  /** 收款总额，单位为分。先免不得超过创单风险金额，先享不得超过服务 ID 风险金额。 */
  total_amount?: number
  need_collection?: boolean
  /** 完结后返回收款信息，零元订单不返回。 */
  collection?: PayScoreOrderCollectionInfo
  /** 东八区服务时段，同一时段使用相同时间精度。 */
  time_range?: PayScoreOrderTimeRangeInfo
  location?: PayScoreOrderLocationInfo
  /** 商户数据包，创单前自行 URL 编码。 */
  attach?: string
  /** 接收确认订单与支付成功通知的地址。 */
  notify_url?: string
  /** 付款人在下单 AppID 下的 OpenID。 */
  openid?: string
  /** 付款人在子商户 AppID 下的 OpenID。 */
  sub_openid?: string
  /** 微信侧的支付分服务订单号。 */
  order_id?: string
  [key: string]: unknown
} & ({ sub_appid: string; openid?: never } | { sub_appid?: never; sub_openid?: never })
export type MobilePlusPresignToken = {
  /** 预签约码，两小时内用于拉起微信官方签约小程序，不要记录到日志。 */
  pre_sign_token: string
  [key: string]: unknown
}
export type MobilePlusPlateDetail = {
  /** 车牌号，省份简称开头，后接大写字母和号码。 */
  plate_no: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'UNKNOWN' | 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** CAR 为客车，TRUCK 为货车。 */
  car_type: 'UNKNOWN' | 'CAR' | 'TRUCK'
  [key: string]: unknown
}
export type MobilePlusContract = {
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no?: string
  /** 直连或服务商应用 ID。 */
  appid?: string
  /** 须与原签约用户一致，按商户签约号查询也必填。 */
  openid: string
  /** 审核通过的签约方案 ID。 */
  plan_id: string
  /** 签约状态，已解约为终态。 */
  contract_state: 'UNKNOWN' | 'NOT_SIGNED' | 'SIGNED' | 'TERMINATED'
  /** 创建时间，RFC 3339 格式。 */
  create_time?: string
  /** 预签约时提交的 out_contract_code。 */
  out_contract_no: string
  /** 解约时间，RFC 3339 格式。 */
  cancel_time?: string
  /** 本次签约车牌，解约前不能重复签约。 */
  plate?: MobilePlusPlateDetail
  /** 车牌绑定时间，RFC 3339 格式。 */
  plate_bind_time: string
  [key: string]: unknown
} & (
  | { contract_state: 'SIGNED'; contract_no: string }
  | { contract_state: 'TERMINATED'; cancel_time: string }
  | { contract_state: 'NOT_SIGNED' | 'UNKNOWN' }
)
export type PartnerMobilePlusContract = {
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no?: string
  /** 直连或服务商应用 ID。 */
  appid?: string
  /** 须与原签约用户一致，按商户签约号查询也必填。 */
  openid: string
  /** 审核通过的签约方案 ID。 */
  plan_id: string
  /** 签约状态，已解约为终态。 */
  contract_state: 'UNKNOWN' | 'NOT_SIGNED' | 'SIGNED' | 'TERMINATED'
  /** 创建时间，RFC 3339 格式。 */
  create_time?: string
  /** 预签约时提交的 out_contract_code。 */
  out_contract_no: string
  /** 解约时间，RFC 3339 格式。 */
  cancel_time?: string
  /** 本次签约车牌，解约前不能重复签约。 */
  plate?: MobilePlusPlateDetail
  /** 车牌绑定时间，RFC 3339 格式。 */
  plate_bind_time: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid?: string
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  /** 子商户应用下的用户标识。 */
  sub_openid?: string
  [key: string]: unknown
} & (
  | { contract_state: 'SIGNED'; contract_no: string }
  | { contract_state: 'TERMINATED'; cancel_time: string }
  | { contract_state: 'NOT_SIGNED' | 'UNKNOWN' }
)
export type MobilePlusTermination = {
  /** 有在途单时可能提示解约中，先查协议，切勿循环重试。 */
  error_message?: string
  [key: string]: unknown
}
export type MobilePlusOrderAcceptance = {
  /** 直连或服务商应用 ID。 */
  appid?: string
  [key: string]: unknown
}
export type PartnerMobilePlusOrderAcceptance = {
  /** 直连或服务商应用 ID。 */
  appid?: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid?: string
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  [key: string]: unknown
}
export type MobilePlusTripDetail = {
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'UNKNOWN' | 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 出场或出站时间，不早于入场或入站时间。 */
  end_time: string
  /** CAR 为客车，TRUCK 为货车。 */
  car_type: 'UNKNOWN' | 'CAR' | 'TRUCK'
  /** 高速入口站名。 */
  entrance: string
  /** 高速出口站名。 */
  exit: string
  /** 车辆核载人数。 */
  carrying_capacity?: number
  /** 核载人数区间，格式为数字-数字。 */
  carrying_range?: string
  /** 高速手机+通道，申请扣费时必须传 MOBILE_PLUS。 */
  channel_type?: 'UNKNOWN' | 'MOBILE_PLUS'
  [key: string]: unknown
}
export type MobilePlusSceneDetail = {
  /** 须与已签约的车牌及通行记录一致。 */
  mobile_plus_info: MobilePlusTripDetail
  [key: string]: unknown
}
export type MobilePlusPayer = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  [key: string]: unknown
}
export type MobilePlusAmount = {
  /** 订单总金额，正整数分。 */
  total: number
  /** 币种，默认人民币 CNY。 */
  currency?: string
  [key: string]: unknown
}
export type MobilePlusOrder = {
  /** 直连或服务商应用 ID。 */
  appid?: string
  /** 签名商户号。 */
  mchid: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 通行费描述。 */
  body?: string
  /** 通行费明细。 */
  detail?: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 代扣交易。 */
  trade_type: 'PAP'
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND' | 'CLOSED'
  /** 交易状态说明。 */
  trade_state_desc?: string
  /** 付款银行。 */
  bank_type?: string
  /** 支付完成时间。 */
  success_time?: string
  /** 实际付款用户。 */
  payer?: MobilePlusPayer
  /** 交易金额，单位为分。 */
  amount: MobilePlusAmount
  /** 终端设备 ID。 */
  device_id?: string
  /** 商户内部的用户标识。 */
  outer_id?: string
  /** 高速通行场景。 */
  scene_info: MobilePlusSceneDetail
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' | 'CLOSED' }
)
export type PartnerMobilePlusOrder = {
  /** 直连或服务商应用 ID。 */
  appid?: string
  /** 签名商户号。 */
  mchid: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** 微信侧协议号，对应签约通知的 contract_id。 */
  contract_no: string
  /** 通行费描述。 */
  body?: string
  /** 通行费明细。 */
  detail?: string
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 代扣交易。 */
  trade_type: 'PAP'
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND' | 'CLOSED'
  /** 交易状态说明。 */
  trade_state_desc?: string
  /** 付款银行。 */
  bank_type?: string
  /** 支付完成时间。 */
  success_time?: string
  /** 实际付款用户。 */
  payer?: MobilePlusPayer
  /** 交易金额，单位为分。 */
  amount: MobilePlusAmount
  /** 终端设备 ID。 */
  device_id?: string
  /** 商户内部的用户标识。 */
  outer_id?: string
  /** 高速通行场景。 */
  scene_info: MobilePlusSceneDetail
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid?: string
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' | 'CLOSED' }
)
export type ParkingEntry = {
  /** 微信分配的停车入场 ID，离场扣费时作为 parking_id。 */
  id: string
  /** 同一商户下唯一的入场编号，重试时须沿用原编号和完整原参数。 */
  out_parking_no: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 免费停车时长，秒。 */
  free_duration: number
  /** 本次入场的车牌服务状态。 */
  state: 'NORMAL' | 'BLOCKED'
  /** 停车服务不可用的原因，仅在 BLOCKED 时使用。 */
  block_reason?: 'PAUSE' | 'OVERDUE' | 'OUT_SERVICE' | 'EVALUATION_FAILED'
  [key: string]: unknown
} & ({ state: 'NORMAL'; block_reason?: never } | { state: 'BLOCKED'; block_reason: string })
export type ParkingService = {
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 停车服务开通时间。 */
  service_open_time?: string
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** OUT_SERVICE 时可引导开通，返回后须再次查询确认。 */
  service_state: 'NORMAL' | 'PAUSE' | 'OUT_SERVICE'
  [key: string]: unknown
}
export type ParkingInfo = {
  /** 本次入场返回的微信入场 ID，不能使用 out_parking_no。 */
  parking_id: string
  /** 车牌号，不含分隔符。 */
  plate_number: string
  /** 车牌颜色，黄绿色为 LIMEGREEN。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
  /** 入场或入站时间，RFC 3339 格式。 */
  start_time: string
  /** 出场或出站时间，不早于入场或入站时间。 */
  end_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 计费时长，秒。 */
  charging_duration: number
  /** 终端设备 ID。 */
  device_id: string
  [key: string]: unknown
}
export type ParkingPayer = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  [key: string]: unknown
}
export type PartnerParkingPayer = {
  /** 用户在对应应用下的 OpenID，请从已核实的服务端会话读取。 */
  openid: string
  /** 子商户应用下的用户标识。 */
  sub_openid?: string
  [key: string]: unknown
}
export type ParkingAmount = {
  /** 订单总金额，正整数分。 */
  total: number
  /** 停车仅支持人民币 CNY。 */
  currency?: 'CNY'
  /** 用户实付金额，单位为分。 */
  payer_total?: number
  /** 折扣金额，单位为分。 */
  discount_total?: number
  [key: string]: unknown
}
export type ParkingAcceptanceAmount = {
  /** 订单总金额，正整数分。 */
  total: number
  /** 用户实付金额，单位为分。 */
  payer_total?: number
  /** 折扣金额，单位为分。 */
  discount_total?: number
  /** 停车仅支持人民币 CNY。 */
  currency: 'CNY'
  [key: string]: unknown
}
export type ParkingPromotion = {
  /** 优惠券 ID。 */
  coupon_id: string
  /** 优惠名称。 */
  name?: string
  /** 全场或单品优惠。 */
  scope?: 'GLOBAL' | 'SINGLE'
  /** 充值或免充值代金券。 */
  type?: 'CASH' | 'NOCASH'
  /** 活动批次 ID。 */
  stock_id?: string
  /** 交易金额，单位为分。 */
  amount: number
  /** 微信出资，单位为分。 */
  wechatpay_contribute?: number
  /** 商户出资，单位为分。 */
  merchant_contribute?: number
  /** 其他出资，单位为分。 */
  other_contribute?: number
  /** 停车仅支持人民币 CNY。 */
  currency?: 'CNY'
  [key: string]: unknown
}
export type ParkingOrder = {
  /** 直连或服务商应用 ID。 */
  appid: string
  /** 停车接口使用此字段表示直连商户号或服务商号。 */
  sp_mchid: string
  /** 账单中的停车服务描述。 */
  description: string
  /** 创建时间，RFC 3339 格式。 */
  create_time: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND'
  /** 交易状态说明。 */
  trade_state_description?: string
  /** 支付完成时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 仅当 trade_state 为 SUCCESS 且 bank_type 为 BPA 时判断，Y 已还，N 未还。 */
  user_repaid?: 'Y' | 'N'
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info?: ParkingInfo
  /** 实际付款用户。 */
  payer: ParkingPayer
  /** 交易金额，单位为分。 */
  amount: ParkingAmount
  /** 优惠明细。 */
  promotion_detail?: Array<ParkingPromotion>
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' }
) & { parking_info: ParkingInfo }
export type PartnerParkingOrder = {
  /** 直连或服务商应用 ID。 */
  appid: string
  /** 停车接口使用此字段表示直连商户号或服务商号。 */
  sp_mchid: string
  /** 账单中的停车服务描述。 */
  description: string
  /** 创建时间，RFC 3339 格式。 */
  create_time: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND'
  /** 交易状态说明。 */
  trade_state_description?: string
  /** 支付完成时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 仅当 trade_state 为 SUCCESS 且 bank_type 为 BPA 时判断，Y 已还，N 未还。 */
  user_repaid?: 'Y' | 'N'
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info?: ParkingInfo
  /** 交易金额，单位为分。 */
  amount: ParkingAmount
  /** 优惠明细。 */
  promotion_detail?: Array<ParkingPromotion>
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
  /** 实际付款用户。 */
  payer: PartnerParkingPayer
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' }
) & { parking_info: ParkingInfo }
export type ParkingOrderAcceptance = {
  /** 直连或服务商应用 ID。 */
  appid: string
  /** 停车接口使用此字段表示直连商户号或服务商号。 */
  sp_mchid: string
  /** 账单中的停车服务描述。 */
  description: string
  /** 创建时间，RFC 3339 格式。 */
  create_time: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND'
  /** 交易状态说明。 */
  trade_state_description?: string
  /** 支付完成时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 仅当 trade_state 为 SUCCESS 且 bank_type 为 BPA 时判断，Y 已还，N 未还。 */
  user_repaid?: 'Y' | 'N'
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info?: ParkingInfo
  /** 实际付款用户。 */
  payer: ParkingPayer
  /** 优惠明细。 */
  promotion_detail?: Array<ParkingPromotion>
  /** 交易金额，单位为分。 */
  amount: ParkingAcceptanceAmount
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' }
) & { parking_info: ParkingInfo }
export type PartnerParkingOrderAcceptance = {
  /** 直连或服务商应用 ID。 */
  appid: string
  /** 停车接口使用此字段表示直连商户号或服务商号。 */
  sp_mchid: string
  /** 账单中的停车服务描述。 */
  description: string
  /** 创建时间，RFC 3339 格式。 */
  create_time: string
  /** 原商户订单号。发生超时应先用原单号查证。 */
  out_trade_no: string
  /** 微信支付订单号，入账前须核对原单和金额。 */
  transaction_id?: string
  /** ACCEPTED 仅表示受理，支付结果以通知或查单核实。 */
  trade_state: 'SUCCESS' | 'ACCEPTED' | 'PAY_FAIL' | 'REFUND'
  /** 交易状态说明。 */
  trade_state_description?: string
  /** 支付完成时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 仅当 trade_state 为 SUCCESS 且 bank_type 为 BPA 时判断，Y 已还，N 未还。 */
  user_repaid?: 'Y' | 'N'
  /** 商户附加数据，请勿携带敏感信息。 */
  attach?: string
  /** 停车扣费固定为 PARKING。 */
  trade_scene: 'PARKING'
  /** 扣费申请须提交本次停车入场及离场信息。 */
  parking_info?: ParkingInfo
  /** 优惠明细。 */
  promotion_detail?: Array<ParkingPromotion>
  /** 子商户已绑定的应用 ID。 */
  sub_appid?: string
  /** 已授权的子商户号，须与原签约或停车记录一致。 */
  sub_mchid: string
  /** 实际付款用户。 */
  payer: PartnerParkingPayer
  /** 交易金额，单位为分。 */
  amount: ParkingAcceptanceAmount
  [key: string]: unknown
} & (
  | { trade_state: 'SUCCESS' | 'REFUND'; transaction_id: string }
  | { trade_state: 'ACCEPTED' | 'PAY_FAIL' }
) & { parking_info: ParkingInfo }
export type ParkingReminderInfoInterval = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  first_duration?: number
  first_amount?: number
  interval_duration?: number
  interval_amount?: number
  interval_max_amount?: number
  max_fee_per_day?: number
  free_period_charging_mode?:
    | 'FREE_PERIOD_CHARGING_UNKNOWN'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_ENTRY'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_24_HOURS'
    | 'FREE_PERIOD_CHARGING_ONCE_PER_CALENDAR_DAY'
    | 'FREE_PERIOD_CHARGING_CUMULATIVE_QUOTA_CALCULATION'
  free_period_calculation_mode?:
    | 'FREE_PERIOD_CAL_UNKNOWN'
    | 'FREE_PERIOD_CAL_CONCURRENT_START'
    | 'FREE_PERIOD_CAL_SEQUENTIAL_START'
  is_green_vehicle_free_parking?: boolean
  first_duration_mode?:
    | 'FIRST_DURATION_MODE_UNKNOWN'
    | 'FIRST_DURATION_MODE_ONLY_FIRST_DURATION'
    | 'FIRST_DURATION_MODE_EVERY_FIRST_DURATION'
  [key: string]: unknown
}
export type ParkingReminderInfoSegment = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  charge_mode?: 'UNKNOWN' | 'INTERVAL' | 'ONE_TIME'
  duration_from?: number
  duration_to?: number
  fixed_amount?: number
  interval_min?: number
  interval_amount?: number
  interval_max_amount?: number
  max_fee_per_day?: number
  [key: string]: unknown
}
export type ParkingReminderInfoPerEntry = {
  day_type?: 'DAY_TYPE_UNKNOWN' | 'DAY_TYPE_WEEKDAY' | 'DAY_TYPE_HOLIDAY' | 'DAY_TYPE_ALL_DAY'
  start_time?: string
  end_time?: string
  vehicle_type?:
    | 'VEHICLE_TYPE_UNKNOWN'
    | 'VEHICLE_TYPE_SMALL'
    | 'VEHICLE_TYPE_LARGE'
    | 'VEHICLE_TYPE_EXTRA_LARGE'
    | 'VEHICLE_TYPE_ALL_TYPE'
  plate_type?:
    | 'PLATE_TYPE_UNKNOWN'
    | 'PLATE_TYPE_TEMPORARY'
    | 'PLATE_TYPE_MONTHLY'
    | 'PLATE_TYPE_FREE'
    | 'PLATE_TYPE_PREPAID'
    | 'PLATE_TYPE_OTHERS'
  /** 金额对象，人民币以分为单位。 */
  amount?: number
  max_fee_per_day?: number
  [key: string]: unknown
}
export type ParkingReminderInfoChargingRule = {
  fee_limit_type?: 'FEE_LIMIT_UNKNOWN' | 'FEE_LIMIT_AGGREGATE' | 'FEE_LIMIT_SINGLE'
  daily_limit_type?: 'DAILY_LIMIT_UNKNOWN' | 'DAILY_LIMIT_ROLLING_24H' | 'DAILY_LIMIT_CALENDAR_DAY'
  time_rounding_type?: 'TIME_ROUND_UNKNOWN' | 'TIME_ROUND_DOWN' | 'TIME_ROUND_UP'
  free_entry_duration?: number
  free_exit_duration?: number
  fixed_interval_rule?: Array<ParkingReminderInfoInterval>
  duration_segment_rule?: Array<ParkingReminderInfoSegment>
  pre_entry_rule?: Array<ParkingReminderInfoPerEntry>
  holiday_mode?:
    | 'HOLIDAY_MODE_UNKNOWN'
    | 'HOLIDAY_MODE_LEGAL_MODY'
    | 'HOLIDAY_MODE_CALENDAR_MODY'
    | 'HOLIDAY_MODE_FINANCIAL_MODY'
  aggregate_limit_mode?:
    'AGGREGATE_LIMIT_MODE_UNKNOWN' | 'AGGREGATE_LIMIT_MODE_NORMAL' | 'AGGREGATE_LIMIT_MODE_MIN'
  first_charge_time_mode?:
    | 'FIRST_CHARGE_TIME_MODE_UNKNOWN'
    | 'FIRST_CHARGE_TIME_MODE_ENTER'
    | 'FIRST_CHARGE_TIME_MODE_AFTER_FREE'
  rule_type:
    | 'CHARGING_RULE_UNKNOWN'
    | 'CHARGING_RULE_FIXED_INTERVAL'
    | 'CHARGING_RULE_SEGMENT'
    | 'CHARGING_RULE_PER_ENTRY'
  [key: string]: unknown
}
export type ParkingReminderInfoLot = {
  parking_lot_name: string
  out_parking_lot_id: string
  parking_lot_address: string
  longitude: string
  latitude: string
  parking_lot_type:
    | 'PARKING_LOT_TYPE_UNKNOWN'
    | 'PARKING_LOT_TYPE_BUSINESS_DISTRICT'
    | 'PARKING_LOT_TYPE_OFFICE_BUILDING'
    | 'PARKING_LOT_TYPE_TRANSPORTATION_HUB'
    | 'PARKING_LOT_TYPE_RESIDENTIAL_AREA'
    | 'PARKING_LOT_TYPE_PARK_AREA'
    | 'PARKING_LOT_TYPE_OTHER_PUBLIC_FACILITY'
  phone_number: string
  parking_sign_url?: string
  notification_text_list?: Array<string>
  payment_mini_prog_appid?: string
  payment_path: string
  parking_order_mini_prog_appid?: string
  parking_order_path?: string
  charging_rule?: ParkingReminderInfoChargingRule
  [key: string]: unknown
}
export type ParkingReminderReviewField = {
  field: string
  comment: string
  [key: string]: unknown
}
export type ParkingReminderReview = {
  fields?: Array<ParkingReminderReviewField>
  recommendation: string
  [key: string]: unknown
}
export type ParkingReminderApplication = {
  parking_lot_audit_no?: string
  audit_status?:
    | 'AUDIT_STATUS_UNKNOWN'
    | 'AUDIT_STATUS_PENDING'
    | 'AUDIT_STATUS_WITHDRAWN'
    | 'AUDIT_STATUS_APPROVED'
    | 'AUDIT_STATUS_REJECTED'
  submit_time?: number
  parking_lot?: ParkingReminderInfoLot
  audit_comment?: ParkingReminderReview
  [key: string]: unknown
}
export type ParkingReminderCreated = {
  code?: string
  message?: string
  parking_lot_audit_no: string
  [key: string]: unknown
}
export type ParkingReminderDetail = {
  code?: string
  message?: string
  wx_parking_lot_id?: string
  application: ParkingReminderApplication
  [key: string]: unknown
}
export type ParkingReminderPage = {
  code?: string
  message?: string
  application_list?: Array<ParkingReminderApplication>
  wx_parking_lot_id?: string
  [key: string]: unknown
}
export type ParkingReminderAccepted = {
  code?: string
  message?: string
  [key: string]: unknown
}
export type ParkingReminderEntered = {
  code?: string
  message?: string
  serial_number: string
  [key: string]: unknown
}
export type ParkingReminderLotDetail = {
  code?: string
  message?: string
  payment_mini_prog_appid?: string
  payment_mini_prog_path?: string
  parking_order_mini_prog_appid?: string
  parking_order_mini_prog_path?: string
  /** 退款原因，最多 80 个 UTF-8 字节。 */
  reason?: string
  wx_parking_lot_id: string
  out_parking_lot_id: string
  parking_lot_name: string
  parking_lot_address: string
  enabled_state:
    | 'ENABLED_STATE_UNKNOWN'
    | 'ENABLED_STATE_NOT_ENABLED'
    | 'ENABLED_STATE_ENABLED'
    | 'ENABLED_STATE_OFFLINE'
  [key: string]: unknown
}
export type ParkingReminderFee = {
  code?: string
  message?: string
  pay_state?: 'PAY_STATUS_UNKNOWN' | 'PAY_STATUS_UNPAID' | 'PAY_STATUS_PAID'
  allowed_exit_timestamp?: number
  next_raise_price?: number
  next_raise_timestamp?: number
  payable_amount?: number
  paid_amount?: number
  /** 商品单标价金额，人民币分。 */
  total_amount: number
  parking_timestamp: number
  parking_state:
    | 'PARKING_STATE_UNKNOWN'
    | 'PARKING_STATE_ENTERED'
    | 'PARKING_STATE_EXIT_GATE'
    | 'PARKING_STATE_EXITED'
    | 'PARKING_STATE_UNEXPECTED_CLOSE'
  [key: string]: unknown
}
export type PartnerParkingFeeQueryData = {
  out_serial_number: string
  plate_number?: string
  out_parking_id?: string
  [key: string]: unknown
}
export type TrafficRefund = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  channel: string
  user_received_account: string
  /** 退款状态，PROCESSING 表示仍在处理中。 */
  status: string
  funds_account: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundAmount
  promotion_detail?: Array<RefundPromotion>
  create_time: string
  success_time?: string
  [key: string]: unknown
}
export type PayScoreRefund = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  channel: string
  user_received_account: string
  /** 退款状态，PROCESSING 表示仍在处理中。 */
  status: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundAmount
  promotion_detail?: Array<RefundPromotion>
  create_time: string
  success_time?: string
  /** 直连支付分退款可能不返回出资账户。 */
  funds_account?: string
  [key: string]: unknown
}
export type PartnerPayScoreRefund = {
  refund_id: string
  /** 商户退款单号，同一笔退款保持不变。 */
  out_refund_no: string
  /** 微信支付订单号，以字符串传递。 */
  transaction_id: string
  /** 商户订单号。 */
  out_trade_no: string
  channel: string
  user_received_account: string
  /** 退款状态，PROCESSING 表示仍在处理中。 */
  status: string
  funds_account: string
  /** 金额对象，人民币以分为单位。 */
  amount: RefundAmount
  promotion_detail?: Array<RefundPromotion>
  create_time: string
  success_time?: string
  [key: string]: unknown
}
export type TrafficNoticeAmount = {
  /** 订单总金额，单位为分。 */
  total: number
  /** 用户实际支付金额，单位为分。可以全额抵扣。 */
  payer_total?: number
  /** 未指定币种时可省略。 */
  currency?: 'CNY'
  [key: string]: unknown
}
export type TrafficNoticeParkingAmount = {
  /** 订单总金额，单位为分。 */
  total: number
  /** 实际支付金额，单位为分。 */
  payer_total?: number
  /** 订单币种。 */
  currency?: 'CNY'
  /** 停车订单优惠总金额，单位为分。 */
  discount_total?: number
  [key: string]: unknown
}
export type TrafficNoticeDevice = {
  /** 通行设备号。 */
  device_id?: string
  /** 下单设备 IP，支持 IPv4 和 IPv6。 */
  device_ip?: string
  [key: string]: unknown
}
export type TrafficNoticeMobilePromotion = {
  /** 优惠 ID。 */
  promotion_id?: string
  /** 优惠名称。 */
  name?: string
  /** 优惠范围。 */
  scope?: string
  /** 优惠类型。 */
  type?: string
  /** 优惠券面额，单位为分。 */
  amount?: number
  /** 活动批次 ID。 */
  activity_id?: string
  /** 微信支付出资，单位为分。 */
  wxpay_contribute?: number
  /** 商户出资，单位为分。 */
  merchant_contribute?: number
  /** 其他出资，单位为分。 */
  other_contribute?: number
  [key: string]: unknown
}
export type TrafficNoticeScoreGoods = {
  /** 商品编码。 */
  goods_id: string
  /** 商品数量。 */
  quantity?: number
  /** 商品单价，单位为分。 */
  unit_price?: number
  /** 商品优惠，单位为分。 */
  discount_amount?: number
  /** 商品备注。 */
  goods_remark?: string
  [key: string]: unknown
}
export type TrafficNoticeScorePromotion = {
  /** 代金券 ID。 */
  coupon_id: string
  /** 适用全场或单品。 */
  scope?: 'GLOBAL' | 'SINGLE'
  /** 充值券或免充值券。 */
  type?: 'CASH' | 'NOCASH'
  /** 本张代金券优惠金额，单位为分。 */
  amount: number
  /** 微信支付出资，单位为分。 */
  wechatpay_contribute?: number
  /** 商户出资，单位为分。 */
  merchant_contribute?: number
  /** 其他出资，单位为分。 */
  other_contribute?: number
  /** 优惠币种。 */
  currency?: 'CNY'
  /** 代金券名称。 */
  name?: string
  /** 代金券对应批次。 */
  stock_id?: string
  /** 适用商品明细。 */
  goods_detail?: Array<TrafficNoticeScoreGoods>
  [key: string]: unknown
}
export type TrafficNoticeParkingPromotion = {
  /** 代金券 ID。 */
  coupon_id: string
  /** 适用全场或单品。 */
  scope?: 'GLOBAL' | 'SINGLE'
  /** 充值券或免充值券。 */
  type?: 'CASH' | 'NOCASH'
  /** 本张代金券优惠金额，单位为分。 */
  amount: number
  /** 微信支付出资，单位为分。 */
  wechatpay_contribute?: number
  /** 商户出资，单位为分。 */
  merchant_contribute?: number
  /** 其他出资，单位为分。 */
  other_contribute?: number
  /** 优惠币种。 */
  currency?: 'CNY'
  /** 优惠名称。 */
  name?: string
  /** 活动批次 ID。 */
  activity_id?: string
  [key: string]: unknown
}
export type TrafficNoticeScorePayment = {
  /** 付费项目名称。按行业规范填写。 */
  name?: string
  /** 付费项目合计金额，单位为分。 */
  amount?: number
  /** 项目计费说明。 */
  description?: string
  /** 付费数量。 */
  count?: number
  [key: string]: unknown
}
export type TrafficNoticeScoreDiscount = {
  /** 同单不可重复的优惠名称。 */
  name?: string
  /** 已抵扣金额，单位为分。 */
  amount?: number
  /** 优惠条件说明。 */
  description?: string
  [key: string]: unknown
}
export type TrafficNoticeScoreRisk = {
  /** 前三种属于先免模式，预估费用属于先享模式。 */
  name: 'DEPOSIT' | 'ADVANCE' | 'CASH_DEPOSIT' | 'ESTIMATE_ORDER_COST'
  /** 风险金额，单位为分。先免模式下也是实际收款上限。 */
  amount: number
  /** 风险金说明。 */
  description?: string
  [key: string]: unknown
}
export type TrafficNoticeScoreRange = {
  /** 服务开始时间，支持 yyyyMMdd、yyyyMMddHHmmss 或 OnAccept。 */
  start_time: string
  /** 开始时间备注。 */
  start_time_remark?: string
  /** 服务结束时间，支持 yyyyMMdd 或 yyyyMMddHHmmss。 */
  end_time?: string
  /** 结束时间备注。 */
  end_time_remark?: string
  [key: string]: unknown
}
export type TrafficNoticeScoreLocation = {
  /** 服务开始位置。 */
  start_location?: string
  /** 服务结束位置。 */
  end_location?: string
  [key: string]: unknown
}
export type TrafficNoticeScoreCollectionDetail = {
  /** 收款明细序号，从 1 起算。 */
  seq?: number
  /** 此笔收款金额，单位为分。 */
  amount: number
  /** NEWTON 表示通过支付分收款，MCH 表示商户同步其他渠道的收款。 */
  paid_type?: 'NEWTON' | 'MCH'
  /** 收款成功时间，格式为 yyyyMMddHHmmss。 */
  paid_time: string
  /** 支付分渠道的微信支付交易单号。退款时使用此单号，不能用服务订单号替代。 */
  transaction_id?: string
  /** 使用的代金券及单品明细。 */
  promotion_detail?: Array<TrafficNoticeScorePromotion>
  [key: string]: unknown
} & (
  | { paid_type: 'NEWTON'; transaction_id: string }
  | { paid_type: 'MCH'; transaction_id?: never }
  | { paid_type?: never }
)
export type TrafficNoticeScoreCollection = {
  /** 支付成功通知中的收款状态。 */
  state: 'USER_PAID'
  /** 订单最终收款金额，单位为分。 */
  total_amount: number
  /** 支付成功后待收金额为零。 */
  paying_amount: number
  /** 收款成功时等于收款总额。 */
  paid_amount: number
  /** 收款明细。按实际扣款渠道处理退款。 */
  details?: Array<TrafficNoticeScoreCollectionDetail>
  [key: string]: unknown
}
export type TrafficNoticeParkingInfo = {
  /** 创建停车入场时取得的微信停车入场标识。 */
  parking_id: string
  /** 车牌号，与车牌颜色和入场单共同核对。请勿记录明文。 */
  plate_number: string
  /** 车牌颜色。 */
  plate_color: 'BLUE' | 'GREEN' | 'YELLOW' | 'BLACK' | 'WHITE' | 'LIMEGREEN'
  /** 入场时间。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 出场时间。 */
  end_time: string
  /** 计费时长，单位为秒。 */
  charging_duration: number
  /** 停车设备号。 */
  device_id: string
  [key: string]: unknown
}
export type TrafficNoticePayer = {
  /** 付款人在调用方应用内的标识。 */
  openid: string
  [key: string]: unknown
}
export type TrafficMobileContractNotificationData = {
  /** 字段表中的商户号，服务商模式下为服务商号。与 mch_id 二选一。 */
  mchid?: string
  /** 开发指引及示例中的商户号。与 mchid 二选一。 */
  mch_id?: string
  /** 商户申请签约时的应用 ID。 */
  appid: string
  /** 商户 AppID 对应的用户标识。 */
  openid: string
  /** 签约方案 ID。 */
  plan_id: string
  /** 微信支付签约协议号，对应查约的 contract_no。 */
  contract_id: string
  /** 商户签约号，对应预签约的 out_contract_code。 */
  contract_code: string
  /** ADD 表示已签约。DELETE 是已解约终态，同一协议不应被迟到的 ADD 恢复。 */
  change_type: 'ADD' | 'DELETE'
  /** 签约或解约发生时间。 */
  operate_time: string
  /** 签约车牌号，须与原始协议核对。请勿记录明文。 */
  plate_number: string
  /** 字段表为颜色字符串，指引也使用 1 至 6，依次代表蓝、黄、黑、白、绿、黄绿。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN' | 1 | 2 | 3 | 4 | 5 | 6
  [key: string]: unknown
} & ({ mchid: string; mch_id?: never } | { mchid?: never; mch_id: string }) & {
    sub_mchid?: ''
    sub_appid?: ''
    sub_openid?: ''
  }
export type TrafficMobilePaymentNotificationData = {
  /** 提交业务请求的商户号，服务商模式下为服务商号。 */
  mchid: string
  /** 创建扣款订单的应用 ID。 */
  appid: string
  /** 下单使用的商户订单号。 */
  out_trade_no: string
  /** 成功扣款后返回的微信支付交易单号。 */
  transaction_id?: string
  /** 创建订单时配置的附加数据，不能作为身份依据。 */
  attach?: string
  /** 高速手机免密扣费。 */
  trade_type: 'AUTH'
  /** 仅成功或失败事件。接口受理不能作为到账凭证。 */
  trade_state: 'SUCCESS' | 'PAY_FAIL'
  /** 本次扣款结果说明。 */
  trade_state_desc?: string
  /** 付款银行。失败时可为空。 */
  bank_type?: string
  /** 扣款成功时间。 */
  success_time?: string
  /** 付款人的服务商或直连应用标识，以及可选的特约商户标识。 */
  payer: TrafficNoticePayer
  /** 订单金额，须与本地订单核对。 */
  amount: TrafficNoticeAmount
  /** 优惠总金额，单位为分。 */
  discount_total?: number
  /** 下单设备信息。 */
  device_info?: TrafficNoticeDevice
  /** 高速扣款优惠明细。 */
  promotion_detail?: Array<TrafficNoticeMobilePromotion>
  [key: string]: unknown
} & (
  | {
      trade_state: 'SUCCESS'
      transaction_id: string
      success_time: string
      bank_type: string
      amount: { payer_total: number }
    }
  | { trade_state: 'PAY_FAIL'; transaction_id?: never; success_time?: never }
)
export type TrafficPayScoreNotificationData = {
  /** 提交业务请求的商户号，服务商模式下为服务商号。 */
  mchid: string
  /** 商户应用下的用户标识。 */
  openid: string
  /** 直连支付成功时的通知地址。 */
  notify_url?: string
  /** 创建服务订单的应用 ID。 */
  appid: string
  /** 商户服务订单号。与实际扣款的交易单号不同。 */
  out_order_no: string
  /** 商户获准使用的支付分服务 ID。 */
  service_id: string
  /** DOING 表示用户已确认，DONE 表示支付成功。 */
  state: 'DOING' | 'DONE'
  /** 仅用户确认时返回。 */
  state_description?: 'USER_CONFIRM'
  /** 完结后的订单总金额，单位为分。零元完结时没有收款对象。 */
  total_amount?: number
  /** 服务介绍。 */
  service_introduction: string
  /** 按行业约定的后付费项目。 */
  post_payments: Array<TrafficNoticeScorePayment>
  /** 商户优惠，最多 30 项。 */
  post_discounts?: Array<TrafficNoticeScoreDiscount>
  /** 风险金及模式。 */
  risk_fund: TrafficNoticeScoreRisk
  /** 服务时间。 */
  time_range: TrafficNoticeScoreRange
  /** 服务地点。 */
  location?: TrafficNoticeScoreLocation
  /** 原单附加数据，不能作为身份或金额凭据。 */
  attach?: string
  /** 微信支付分服务单号。 */
  order_id?: string
  /** 是否需要收款。 */
  need_collection?: true
  /** 收款信息。用户确认时尚未收款。 */
  collection?: TrafficNoticeScoreCollection
  [key: string]: unknown
} & (
  | { state: 'DOING'; state_description: 'USER_CONFIRM'; collection?: never; notify_url?: never }
  | { state: 'DONE'; state_description?: never; notify_url: string }
) &
  (
    | { state: 'DOING' }
    | { state: 'DONE'; collection: TrafficNoticeScoreCollection }
    | { state: 'DONE'; total_amount: 0; collection?: never }
  )
export type TrafficParkingEntryNotificationData = {
  /** 调用接口的商户号，直连场景也使用此字段。 */
  sp_mchid: string
  /** 创建停车入场时取得的微信停车入场标识。 */
  parking_id: string
  /** 车牌号，与车牌颜色和入场单共同核对。请勿记录明文。 */
  plate_number: string
  /** 车牌颜色。 */
  plate_color: 'BLUE' | 'GREEN' | 'YELLOW' | 'BLACK' | 'WHITE' | 'LIMEGREEN'
  /** 入场时间。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 商户入场编号。请同时核对微信入场标识。 */
  out_parking_no: string
  /** 免费停车时长，单位为秒。 */
  free_duration: number
  /** 本次入场可用或不可用。入场状态不代表已支付。 */
  parking_state: 'NORMAL' | 'BLOCKED'
  /** 不可用原因，分别表示暂停服务、欠费或移除车牌。 */
  blocked_state_description?: 'PAUSE' | 'OVERDUE' | 'REMOVE'
  /** 状态变动时间，保留毫秒精度，用于防止旧通知覆盖新状态。 */
  state_update_time: string
  [key: string]: unknown
} & (
  | { parking_state: 'BLOCKED'; blocked_state_description: 'PAUSE' | 'OVERDUE' | 'REMOVE' }
  | { parking_state: 'NORMAL'; blocked_state_description?: never }
)
export type TrafficParkingPaymentNotificationData = {
  /** 调用接口的商户号，直连场景也使用此字段。 */
  sp_mchid: string
  /** 扣费商户或服务商的应用 ID。 */
  appid: string
  /** 商户扣费订单号。 */
  out_trade_no: string
  /** 微信支付交易单号。 */
  transaction_id?: string
  /** 扣费服务描述。 */
  description: string
  /** 解密后的停车扣费订单时间，区别于通知信封的创建时间。 */
  create_time: string
  /** 扣费成功或失败。垫资还款事件也使用 SUCCESS。 */
  trade_state: 'SUCCESS' | 'PAY_FAIL'
  /** 扣费状态说明。 */
  trade_state_description?: string
  /** 扣费成功时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 下单附加数据。 */
  attach?: string
  /** 仅垫资成功时有效。收到还款通知不能再次入账。 */
  user_repaid?: 'Y' | 'N'
  /** 停车场景。 */
  trade_scene: 'PARKING'
  /** 本次停车及计费信息。 */
  parking_info: TrafficNoticeParkingInfo
  /** 付款人标识。 */
  payer?: TrafficNoticePayer
  /** 订单金额，须与本地订单核对。 */
  amount: TrafficNoticeParkingAmount
  /** 停车优惠。 */
  promotion_detail?: Array<TrafficNoticeParkingPromotion>
  [key: string]: unknown
} & (
  | { trade_state: 'PAY_FAIL'; user_repaid?: never; success_time?: never }
  | { trade_state: 'SUCCESS'; bank_type: 'BPA' }
  | { trade_state: 'SUCCESS'; user_repaid?: never }
)
export type TrafficRefundNotificationData = {
  /** 提交业务请求的商户号，服务商模式下为服务商号。 */
  mchid: string
  /** 原扣款订单号。支付分下是扣费时生成的订单号，不是 out_order_no。 */
  out_trade_no: string
  /** 原扣款交易单号。须与原支付分收款明细或交通扣款记录核对。 */
  transaction_id: string
  /** 申请退款时传入的商户退款单号。 */
  out_refund_no: string
  /** 微信支付退款单号。 */
  refund_id: string
  /** 退款成功、异常或关闭。异常时处理后主动查单。 */
  refund_status: 'SUCCESS' | 'ABNORMAL' | 'CLOSED'
  /** 退款成功时间，仅在退款成功时返回。 */
  success_time?: string
  /** 退款入账方，须避免记录敏感信息。 */
  user_received_account: string
  /** 原扣款、退款及用户实付实退金额，单位为分。 */
  amount: RefundNotificationAmount
  [key: string]: unknown
} & (
  | { refund_status: 'SUCCESS'; success_time: string }
  | { refund_status: 'CLOSED' | 'ABNORMAL'; success_time?: never }
)
export type PartnerTrafficNoticePayer = {
  /** 付款人在调用方应用内的标识。 */
  openid: string
  /** 特约商户应用内的用户标识。 */
  sub_openid?: string
  [key: string]: unknown
}
export type PartnerTrafficMobileContractNotificationData = {
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 特约商户的应用 ID。 */
  sub_appid?: string
  /** 特约商户应用内的用户标识。 */
  sub_openid?: string
  /** 字段表中的商户号，服务商模式下为服务商号。与 mch_id 二选一。 */
  mchid?: string
  /** 开发指引及示例中的商户号。与 mchid 二选一。 */
  mch_id?: string
  /** 商户申请签约时的应用 ID。 */
  appid: string
  /** 商户 AppID 对应的用户标识。 */
  openid: string
  /** 签约方案 ID。 */
  plan_id: string
  /** 微信支付签约协议号，对应查约的 contract_no。 */
  contract_id: string
  /** 商户签约号，对应预签约的 out_contract_code。 */
  contract_code: string
  /** ADD 表示已签约。DELETE 是已解约终态，同一协议不应被迟到的 ADD 恢复。 */
  change_type: 'ADD' | 'DELETE'
  /** 签约或解约发生时间。 */
  operate_time: string
  /** 签约车牌号，须与原始协议核对。请勿记录明文。 */
  plate_number: string
  /** 字段表为颜色字符串，指引也使用 1 至 6，依次代表蓝、黄、黑、白、绿、黄绿。 */
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN' | 1 | 2 | 3 | 4 | 5 | 6
  [key: string]: unknown
} & ({ mchid: string; mch_id?: never } | { mchid?: never; mch_id: string }) &
  ({ sub_appid: string; sub_openid: string } | { sub_appid?: never; sub_openid?: never })
export type PartnerTrafficMobilePaymentNotificationData = {
  /** 提交业务请求的商户号，服务商模式下为服务商号。 */
  mchid: string
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 特约商户的应用 ID。 */
  sub_appid?: string
  /** 创建扣款订单的应用 ID。 */
  appid: string
  /** 下单使用的商户订单号。 */
  out_trade_no: string
  /** 成功扣款后返回的微信支付交易单号。 */
  transaction_id?: string
  /** 创建订单时配置的附加数据，不能作为身份依据。 */
  attach?: string
  /** 高速手机免密扣费。 */
  trade_type: 'AUTH'
  /** 仅成功或失败事件。接口受理不能作为到账凭证。 */
  trade_state: 'SUCCESS' | 'PAY_FAIL'
  /** 本次扣款结果说明。 */
  trade_state_desc?: string
  /** 付款银行。失败时可为空。 */
  bank_type?: string
  /** 扣款成功时间。 */
  success_time?: string
  /** 付款人的服务商或直连应用标识，以及可选的特约商户标识。 */
  payer: PartnerTrafficNoticePayer
  /** 订单金额，须与本地订单核对。 */
  amount: TrafficNoticeAmount
  /** 优惠总金额，单位为分。 */
  discount_total?: number
  /** 下单设备信息。 */
  device_info?: TrafficNoticeDevice
  /** 高速扣款优惠明细。 */
  promotion_detail?: Array<TrafficNoticeMobilePromotion>
  [key: string]: unknown
} & (
  | {
      trade_state: 'SUCCESS'
      transaction_id: string
      success_time: string
      bank_type: string
      amount: { payer_total: number }
    }
  | { trade_state: 'PAY_FAIL'; transaction_id?: never; success_time?: never }
) &
  (
    | { sub_appid: string; payer: { sub_openid: string } }
    | { sub_appid?: never; payer: { sub_openid?: never } }
  )
export type PartnerTrafficPayScoreNotificationData = {
  /** 提交业务请求的商户号，服务商模式下为服务商号。 */
  mchid: string
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 特约商户的应用 ID。 */
  sub_appid?: string
  /** 特约商户应用内的用户标识。 */
  sub_openid?: string
  /** 未指定子商户应用时使用的服务商侧用户标识。 */
  openid?: string
  /** 创建服务订单的应用 ID。 */
  appid: string
  /** 商户服务订单号。与实际扣款的交易单号不同。 */
  out_order_no: string
  /** 商户获准使用的支付分服务 ID。 */
  service_id: string
  /** DOING 表示用户已确认，DONE 表示支付成功。 */
  state: 'DOING' | 'DONE'
  /** 仅用户确认时返回。 */
  state_description?: 'USER_CONFIRM'
  /** 完结后的订单总金额，单位为分。零元完结时没有收款对象。 */
  total_amount?: number
  /** 服务介绍。 */
  service_introduction: string
  /** 按行业约定的后付费项目。 */
  post_payments: Array<TrafficNoticeScorePayment>
  /** 商户优惠，最多 30 项。 */
  post_discounts?: Array<TrafficNoticeScoreDiscount>
  /** 风险金及模式。 */
  risk_fund: TrafficNoticeScoreRisk
  /** 服务时间。 */
  time_range: TrafficNoticeScoreRange
  /** 服务地点。 */
  location?: TrafficNoticeScoreLocation
  /** 原单附加数据，不能作为身份或金额凭据。 */
  attach?: string
  /** 微信支付分服务单号。 */
  order_id?: string
  /** 是否需要收款。 */
  need_collection?: true
  /** 收款信息。用户确认时尚未收款。 */
  collection?: TrafficNoticeScoreCollection
  [key: string]: unknown
} & (
  | { sub_appid: string; sub_openid: string; openid?: never }
  | { sub_appid?: never; sub_openid?: never; openid: string }
) &
  ({ state: 'DOING'; collection?: never } | { state: 'DONE'; state_description?: never }) &
  (
    | { state: 'DOING' }
    | { state: 'DONE'; collection: TrafficNoticeScoreCollection }
    | { state: 'DONE'; total_amount: 0; collection?: never }
  )
export type PartnerTrafficParkingEntryNotificationData = {
  /** 调用接口的商户号，直连场景也使用此字段。 */
  sp_mchid: string
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 创建停车入场时取得的微信停车入场标识。 */
  parking_id: string
  /** 车牌号，与车牌颜色和入场单共同核对。请勿记录明文。 */
  plate_number: string
  /** 车牌颜色。 */
  plate_color: 'BLUE' | 'GREEN' | 'YELLOW' | 'BLACK' | 'WHITE' | 'LIMEGREEN'
  /** 入场时间。 */
  start_time: string
  /** 停车场名称。 */
  parking_name: string
  /** 商户入场编号。请同时核对微信入场标识。 */
  out_parking_no: string
  /** 免费停车时长，单位为秒。 */
  free_duration: number
  /** 本次入场可用或不可用。入场状态不代表已支付。 */
  parking_state: 'NORMAL' | 'BLOCKED'
  /** 不可用原因，分别表示暂停服务、欠费或移除车牌。 */
  blocked_state_description?: 'PAUSE' | 'OVERDUE' | 'REMOVE'
  /** 状态变动时间，保留毫秒精度，用于防止旧通知覆盖新状态。 */
  state_update_time: string
  [key: string]: unknown
} & (
  | { parking_state: 'BLOCKED'; blocked_state_description: 'PAUSE' | 'OVERDUE' | 'REMOVE' }
  | { parking_state: 'NORMAL'; blocked_state_description?: never }
)
export type PartnerTrafficParkingPaymentNotificationData = {
  /** 调用接口的商户号，直连场景也使用此字段。 */
  sp_mchid: string
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 特约商户的应用 ID。 */
  sub_appid?: string
  /** 扣费商户或服务商的应用 ID。 */
  appid: string
  /** 商户扣费订单号。 */
  out_trade_no: string
  /** 微信支付交易单号。 */
  transaction_id?: string
  /** 扣费服务描述。 */
  description: string
  /** 解密后的停车扣费订单时间，区别于通知信封的创建时间。 */
  create_time: string
  /** 扣费成功或失败。垫资还款事件也使用 SUCCESS。 */
  trade_state: 'SUCCESS' | 'PAY_FAIL'
  /** 扣费状态说明。 */
  trade_state_description?: string
  /** 扣费成功时间。 */
  success_time?: string
  /** BPA 表示微信垫资。 */
  bank_type?: string
  /** 下单附加数据。 */
  attach?: string
  /** 仅垫资成功时有效。收到还款通知不能再次入账。 */
  user_repaid?: 'Y' | 'N'
  /** 停车场景。 */
  trade_scene: 'PARKING'
  /** 本次停车及计费信息。 */
  parking_info: TrafficNoticeParkingInfo
  /** 付款人标识。 */
  payer?: PartnerTrafficNoticePayer
  /** 订单金额，须与本地订单核对。 */
  amount: TrafficNoticeParkingAmount
  /** 停车优惠。 */
  promotion_detail?: Array<TrafficNoticeParkingPromotion>
  [key: string]: unknown
} & (
  | { trade_state: 'PAY_FAIL'; user_repaid?: never; success_time?: never }
  | { trade_state: 'SUCCESS'; bank_type: 'BPA' }
  | { trade_state: 'SUCCESS'; user_repaid?: never }
)
export type PartnerTrafficRefundNotificationData = {
  /** 申请退款的服务商号。 */
  sp_mchid: string
  /** 特约商户号。固定回调入口可用 forSubMerchant 在初始化时绑定。 */
  sub_mchid: string
  /** 原扣款订单号。支付分下是扣费时生成的订单号，不是 out_order_no。 */
  out_trade_no: string
  /** 原扣款交易单号。须与原支付分收款明细或交通扣款记录核对。 */
  transaction_id: string
  /** 申请退款时传入的商户退款单号。 */
  out_refund_no: string
  /** 微信支付退款单号。 */
  refund_id: string
  /** 退款成功、异常或关闭。异常时处理后主动查单。 */
  refund_status: 'SUCCESS' | 'ABNORMAL' | 'CLOSED'
  /** 退款成功时间，仅在退款成功时返回。 */
  success_time?: string
  /** 退款入账方，须避免记录敏感信息。 */
  user_received_account: string
  /** 原扣款、退款及用户实付实退金额，单位为分。 */
  amount: RefundNotificationAmount
  [key: string]: unknown
} & (
  | { refund_status: 'SUCCESS'; success_time: string }
  | { refund_status: 'CLOSED' | 'ABNORMAL'; success_time?: never }
)
export type MedicalCashAddInfo = {
  /** 补充费用，单位分。 */
  cash_add_fee: number
  /** 补充费用类别。 */
  cash_add_type: 'DEFAULT_ADD_TYPE' | 'FREIGHT' | 'OTHER_MEDICAL_EXPENSES'
  [key: string]: unknown
}
export type MedicalCashReduceInfo = {
  /** 减免金额，单位分。 */
  cash_reduce_fee: number
  /** 减免类别。 */
  cash_reduce_type:
    | 'DEFAULT_REDUCE_TYPE'
    | 'HOSPITAL_REDUCE'
    | 'PHARMACY_DISCOUNT'
    | 'DISCOUNT'
    | 'PRE_PAYMENT'
    | 'DEPOSIT_DEDUCTION'
  [key: string]: unknown
}
export type MedicalOrder = {
  /** 微信医保自费混合订单号。 */
  mix_trade_no: string
  /** 整单状态。只收到自费支付成功通知不能确认整单成功。 */
  mix_pay_status: 'MIX_PAY_CREATED' | 'MIX_PAY_SUCCESS' | 'MIX_PAY_REFUND' | 'MIX_PAY_FAIL'
  /** 微信自费部分的支付状态。 */
  self_pay_status:
    'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL' | 'NO_SELF_PAY'
  /** 医保部分的支付状态。 */
  med_ins_pay_status:
    | 'MED_INS_PAY_CREATED'
    | 'MED_INS_PAY_SUCCESS'
    | 'MED_INS_PAY_REFUND'
    | 'MED_INS_PAY_FAIL'
    | 'NO_MED_INS_PAY'
  /** 整单支付时间，RFC 3339。 */
  paid_time?: string
  /** 医保机构透传的响应数据。 */
  passthrough_response_content?: string
  /** 下单方的应用 ID。 */
  appid: string
  /** 按是否向微信支付、医保局实际下单选择纯自费、纯医保或混合。 */
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  /** 医疗业务订单类型。 */
  order_type:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 用户在下单方 appid 下的标识。 */
  openid: string
  /** 代亲属支付时传 true，并提供亲属身份。 */
  pay_for_relatives?: boolean
  /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。 */
  out_trade_no: string
  /** 医疗机构订单号，须与费用明细上传的 medOrgOrd 一致。 */
  serial_no: string
  /** 医保局支付单 ID，含医保时必填。 */
  pay_order_id?: string
  /** 同一笔医保授权的支付授权码。 */
  pay_auth_no?: string
  /** 经度,纬度。含医保时必填。 */
  geo_location?: string
  /** 接入时分配的城市 ID。 */
  city_id: string
  /** 医疗机构名称。 */
  med_inst_name: string
  /** 医保局分配的医疗机构编码。 */
  med_inst_no: string
  /** 医保局下单时间，RFC 3339。 */
  med_ins_order_create_time?: string
  /** 总费用，单位分。包括现金减免，不重复计入结算后自费项。 */
  total_fee: number
  /** 医保统筹支付金额，单位分。含医保时为零也需填写。 */
  med_ins_gov_fee?: number
  /** 医保个账支付金额，单位分。 */
  med_ins_self_fee?: number
  /** 统筹、个账之外的医保支付金额，单位分。 */
  med_ins_other_fee?: number
  /** 医保结算后应自费的金额，未加收或减免，单位分。 */
  med_ins_cash_fee?: number
  /** 实际由微信支付的自费金额，单位分。纯医保时省略。 */
  wechat_pay_cash_fee?: number
  /** 运费等补充费用。 */
  cash_add_detail?: Array<MedicalCashAddInfo>
  /** 预交金等减免明细。 */
  cash_reduce_detail?: Array<MedicalCashReduceInfo>
  /** 混合收款成功的 HTTPS 回调地址，不允许查询参数。 */
  callback_url: string
  /** 含自费时用同笔微信预支付会话标识，有效期两小时。 */
  prepay_id?: string
  /** 地方医保业务数据，不重复放入顶层医保授权字段。 */
  passthrough_request_content?: string
  /** 与微信医保约定的扩展字段。 */
  extends?: string
  /** 查询与混合收款通知原样返回的附加数据。 */
  attach?: string
  /** 分配给医疗机构的渠道号。 */
  channel_no?: string
  /** 仅切换医保局测试环境，不改变自费支付环境。 */
  med_ins_test_env?: boolean
  /** 仅医保支付失败时返回的原因。 */
  med_ins_fail_reason?: string
  [key: string]: unknown
} & (
  | {
      mix_pay_type: 'CASH_ONLY'
      pay_order_id?: never
      pay_auth_no?: never
      geo_location?: never
      med_ins_order_create_time?: never
      med_ins_gov_fee?: never
      med_ins_self_fee?: never
      med_ins_other_fee?: never
      med_ins_cash_fee?: never
      wechat_pay_cash_fee: number
      prepay_id?: string
      med_ins_pay_status: 'NO_MED_INS_PAY'
      self_pay_status: 'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL'
    }
  | {
      mix_pay_type: 'INSURANCE_ONLY'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee?: never
      prepay_id?: never
      med_ins_pay_status:
        'MED_INS_PAY_CREATED' | 'MED_INS_PAY_SUCCESS' | 'MED_INS_PAY_REFUND' | 'MED_INS_PAY_FAIL'
      self_pay_status: 'NO_SELF_PAY'
    }
  | {
      mix_pay_type: 'CASH_AND_INSURANCE'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee: number
      prepay_id?: string
      med_ins_pay_status:
        'MED_INS_PAY_CREATED' | 'MED_INS_PAY_SUCCESS' | 'MED_INS_PAY_REFUND' | 'MED_INS_PAY_FAIL'
      self_pay_status: 'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL'
    }
) & { sub_mchid?: never; sub_appid?: never; sub_openid?: never }
export type PartnerMedicalOrder = {
  /** 微信医保自费混合订单号。 */
  mix_trade_no: string
  /** 整单状态。只收到自费支付成功通知不能确认整单成功。 */
  mix_pay_status: 'MIX_PAY_CREATED' | 'MIX_PAY_SUCCESS' | 'MIX_PAY_REFUND' | 'MIX_PAY_FAIL'
  /** 微信自费部分的支付状态。 */
  self_pay_status:
    'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL' | 'NO_SELF_PAY'
  /** 医保部分的支付状态。 */
  med_ins_pay_status:
    | 'MED_INS_PAY_CREATED'
    | 'MED_INS_PAY_SUCCESS'
    | 'MED_INS_PAY_REFUND'
    | 'MED_INS_PAY_FAIL'
    | 'NO_MED_INS_PAY'
  /** 整单支付时间，RFC 3339。 */
  paid_time?: string
  /** 医保机构透传的响应数据。 */
  passthrough_response_content?: string
  /** 下单方的应用 ID。 */
  appid: string
  /** 按是否向微信支付、医保局实际下单选择纯自费、纯医保或混合。 */
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  /** 医疗业务订单类型。 */
  order_type:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 代亲属支付时传 true，并提供亲属身份。 */
  pay_for_relatives?: boolean
  /** 下单方订单号。含自费时与基础支付下单一致，纯医保时沿用医院单号。 */
  out_trade_no: string
  /** 医疗机构订单号，须与费用明细上传的 medOrgOrd 一致。 */
  serial_no: string
  /** 医保局支付单 ID，含医保时必填。 */
  pay_order_id?: string
  /** 同一笔医保授权的支付授权码。 */
  pay_auth_no?: string
  /** 经度,纬度。含医保时必填。 */
  geo_location?: string
  /** 接入时分配的城市 ID。 */
  city_id: string
  /** 医疗机构名称。 */
  med_inst_name: string
  /** 医保局分配的医疗机构编码。 */
  med_inst_no: string
  /** 医保局下单时间，RFC 3339。 */
  med_ins_order_create_time?: string
  /** 总费用，单位分。包括现金减免，不重复计入结算后自费项。 */
  total_fee: number
  /** 医保统筹支付金额，单位分。含医保时为零也需填写。 */
  med_ins_gov_fee?: number
  /** 医保个账支付金额，单位分。 */
  med_ins_self_fee?: number
  /** 统筹、个账之外的医保支付金额，单位分。 */
  med_ins_other_fee?: number
  /** 医保结算后应自费的金额，未加收或减免，单位分。 */
  med_ins_cash_fee?: number
  /** 实际由微信支付的自费金额，单位分。纯医保时省略。 */
  wechat_pay_cash_fee?: number
  /** 运费等补充费用。 */
  cash_add_detail?: Array<MedicalCashAddInfo>
  /** 预交金等减免明细。 */
  cash_reduce_detail?: Array<MedicalCashReduceInfo>
  /** 混合收款成功的 HTTPS 回调地址，不允许查询参数。 */
  callback_url: string
  /** 含自费时用同笔微信预支付会话标识，有效期两小时。 */
  prepay_id?: string
  /** 地方医保业务数据，不重复放入顶层医保授权字段。 */
  passthrough_request_content?: string
  /** 与微信医保约定的扩展字段。 */
  extends?: string
  /** 查询与混合收款通知原样返回的附加数据。 */
  attach?: string
  /** 分配给医疗机构的渠道号。 */
  channel_no?: string
  /** 仅切换医保局测试环境，不改变自费支付环境。 */
  med_ins_test_env?: boolean
  /** 仅医保支付失败时返回的原因。 */
  med_ins_fail_reason?: string
  /** 本笔医疗机构的商户号。 */
  sub_mchid: string
  /** 医疗机构应用 ID。传 sub_openid 时用于调起。 */
  sub_appid: string
  /** 用户在下单方 appid 下的标识。 */
  openid?: string
  /** 用户在医疗机构 sub_appid 下的标识。 */
  sub_openid?: string
  [key: string]: unknown
} & (
  | {
      mix_pay_type: 'CASH_ONLY'
      pay_order_id?: never
      pay_auth_no?: never
      geo_location?: never
      med_ins_order_create_time?: never
      med_ins_gov_fee?: never
      med_ins_self_fee?: never
      med_ins_other_fee?: never
      med_ins_cash_fee?: never
      wechat_pay_cash_fee: number
      prepay_id?: string
      med_ins_pay_status: 'NO_MED_INS_PAY'
      self_pay_status: 'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL'
    }
  | {
      mix_pay_type: 'INSURANCE_ONLY'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee?: never
      prepay_id?: never
      med_ins_pay_status:
        'MED_INS_PAY_CREATED' | 'MED_INS_PAY_SUCCESS' | 'MED_INS_PAY_REFUND' | 'MED_INS_PAY_FAIL'
      self_pay_status: 'NO_SELF_PAY'
    }
  | {
      mix_pay_type: 'CASH_AND_INSURANCE'
      pay_order_id: string
      pay_auth_no: string
      geo_location: string
      med_ins_order_create_time: string
      med_ins_gov_fee: number
      med_ins_self_fee: number
      med_ins_other_fee: number
      med_ins_cash_fee: number
      wechat_pay_cash_fee: number
      prepay_id?: string
      med_ins_pay_status:
        'MED_INS_PAY_CREATED' | 'MED_INS_PAY_SUCCESS' | 'MED_INS_PAY_REFUND' | 'MED_INS_PAY_FAIL'
      self_pay_status: 'SELF_PAY_CREATED' | 'SELF_PAY_SUCCESS' | 'SELF_PAY_REFUND' | 'SELF_PAY_FAIL'
    }
) &
  ({ openid: string; sub_openid?: never } | { sub_openid: string; openid?: never })
export type MedicalNoticeCashAdd = {
  cash_add_fee: string | number
  cash_add_type: 'DEFAULT_ADD_TYPE' | 'FREIGHT' | 'OTHER_MEDICAL_EXPENSES'
  [key: string]: unknown
}
export type MedicalNoticeCashReduce = {
  cash_reduce_fee: string | number
  cash_reduce_type:
    | 'DEFAULT_REDUCE_TYPE'
    | 'HOSPITAL_REDUCE'
    | 'PHARMACY_DISCOUNT'
    | 'DISCOUNT'
    | 'PRE_PAYMENT'
    | 'DEPOSIT_DEDUCTION'
  [key: string]: unknown
}
export type MedicalPaymentNotificationData = {
  /** 医保自费混合订单号。核对本地原单及支付状态后再处理，不能以自费交易成功替代混合收款成功。 */
  mix_trade_no: string
  mix_pay_status: 'MIX_PAY_SUCCESS'
  self_pay_status?: 'SELF_PAY_SUCCESS' | 'NO_SELF_PAY'
  med_ins_pay_status?: 'MED_INS_PAY_SUCCESS' | 'NO_MED_INS_PAY'
  paid_time?: string
  passthrough_response_content?: string
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  order_type?:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 医疗机构的应用 ID。 */
  appid: string
  /** 用户在 appid 下的标识。 */
  openid: string
  pay_for_relatives?: boolean
  /** 医疗机构订单号。 */
  out_trade_no: string
  /** 医疗机构订单号。通知字段表上限为 20 个字符。 */
  serial_no?: string
  pay_order_id?: string
  /** 医保局支付授权码。敏感信息不得写入日志。 */
  pay_auth_no?: string
  geo_location?: string
  city_id: string
  med_inst_name: string
  med_inst_no: string
  med_ins_order_create_time?: string
  /** 订单总金额，单位为分。通知中的金额按 uint64 核验，超出安全整数范围时保留十进制字符串。 */
  total_fee: string | number
  med_ins_gov_fee?: string | number
  med_ins_self_fee?: string | number
  med_ins_other_fee?: string | number
  med_ins_cash_fee?: string | number
  wechat_pay_cash_fee?: string | number
  /** 通知中的现金补充明细是单个对象。 */
  cash_add_detail?: MedicalNoticeCashAdd
  /** 通知中的现金减免明细是单个对象。 */
  cash_reduce_detail?: MedicalNoticeCashReduce
  callback_url: string
  /** 自费基础支付的预支付标识。以混合订单状态确认整笔收款。 */
  prepay_id?: string
  passthrough_request_content?: string
  extends?: string
  attach?: string
  channel_no?: string
  /** 与原单医保授权环境核对，避免将测试通知计入正式账本。 */
  med_ins_test_env?: boolean
  [key: string]: unknown
} & { sub_mchid?: never; sub_appid?: never; sub_openid?: never } & (
    | {
        mix_pay_type: 'CASH_ONLY'
        self_pay_status?: 'SELF_PAY_SUCCESS'
        med_ins_pay_status?: 'NO_MED_INS_PAY'
        pay_order_id?: never
        pay_auth_no?: never
        geo_location?: never
        med_ins_order_create_time?: never
        med_ins_gov_fee?: never
        med_ins_self_fee?: never
        med_ins_other_fee?: never
        med_ins_cash_fee?: never
      }
    | {
        mix_pay_type: 'INSURANCE_ONLY'
        self_pay_status?: 'NO_SELF_PAY'
        med_ins_pay_status?: 'MED_INS_PAY_SUCCESS'
        prepay_id?: never
        wechat_pay_cash_fee?: never
      }
    | {
        mix_pay_type: 'CASH_AND_INSURANCE'
        self_pay_status?: 'SELF_PAY_SUCCESS'
        med_ins_pay_status?: 'MED_INS_PAY_SUCCESS'
      }
  )
export type PartnerMedicalPaymentNotificationData = {
  /** 医保自费混合订单号。核对本地原单及支付状态后再处理，不能以自费交易成功替代混合收款成功。 */
  mix_trade_no: string
  mix_pay_status: 'MIX_PAY_SUCCESS'
  self_pay_status?: 'SELF_PAY_SUCCESS' | 'NO_SELF_PAY'
  med_ins_pay_status?: 'MED_INS_PAY_SUCCESS' | 'NO_MED_INS_PAY'
  paid_time?: string
  passthrough_response_content?: string
  mix_pay_type: 'CASH_ONLY' | 'INSURANCE_ONLY' | 'CASH_AND_INSURANCE'
  order_type?:
    | 'REG_PAY'
    | 'DIAG_PAY'
    | 'COVID_EXAM_PAY'
    | 'IN_HOSP_PAY'
    | 'PHARMACY_PAY'
    | 'INSURANCE_PAY'
    | 'INT_REG_PAY'
    | 'INT_RE_DIAG_PAY'
    | 'INT_RX_PAY'
    | 'COVID_ANTIGEN_PAY'
    | 'MED_PAY'
  /** 从业机构或服务商的应用 ID。 */
  appid: string
  pay_for_relatives?: boolean
  /** 从业机构或服务商订单号。 */
  out_trade_no: string
  /** 医疗机构订单号。通知字段表上限为 20 个字符。 */
  serial_no?: string
  pay_order_id?: string
  /** 医保局支付授权码。敏感信息不得写入日志。 */
  pay_auth_no?: string
  geo_location?: string
  city_id: string
  med_inst_name: string
  med_inst_no: string
  med_ins_order_create_time?: string
  /** 订单总金额，单位为分。通知中的金额按 uint64 核验，超出安全整数范围时保留十进制字符串。 */
  total_fee: string | number
  med_ins_gov_fee?: string | number
  med_ins_self_fee?: string | number
  med_ins_other_fee?: string | number
  med_ins_cash_fee?: string | number
  wechat_pay_cash_fee?: string | number
  /** 通知中的现金补充明细是单个对象。 */
  cash_add_detail?: MedicalNoticeCashAdd
  /** 通知中的现金减免明细是单个对象。 */
  cash_reduce_detail?: MedicalNoticeCashReduce
  callback_url: string
  /** 自费基础支付的预支付标识。以混合订单状态确认整笔收款。 */
  prepay_id?: string
  passthrough_request_content?: string
  extends?: string
  attach?: string
  channel_no?: string
  /** 与原单医保授权环境核对，避免将测试通知计入正式账本。 */
  med_ins_test_env?: boolean
  /** 医疗机构商户号。 */
  sub_mchid: string
  /** 医疗机构应用 ID。 */
  sub_appid: string
  /** 用户在 appid 下的标识。与 sub_openid 二选一。 */
  openid?: string
  /** 用户在 sub_appid 下的标识。与 openid 二选一。 */
  sub_openid?: string
  [key: string]: unknown
} & ({ openid: string; sub_openid?: never } | { openid?: never; sub_openid: string }) &
  (
    | {
        mix_pay_type: 'CASH_ONLY'
        self_pay_status?: 'SELF_PAY_SUCCESS'
        med_ins_pay_status?: 'NO_MED_INS_PAY'
        pay_order_id?: never
        pay_auth_no?: never
        geo_location?: never
        med_ins_order_create_time?: never
        med_ins_gov_fee?: never
        med_ins_self_fee?: never
        med_ins_other_fee?: never
        med_ins_cash_fee?: never
      }
    | {
        mix_pay_type: 'INSURANCE_ONLY'
        self_pay_status?: 'NO_SELF_PAY'
        med_ins_pay_status?: 'MED_INS_PAY_SUCCESS'
        prepay_id?: never
        wechat_pay_cash_fee?: never
      }
    | {
        mix_pay_type: 'CASH_AND_INSURANCE'
        self_pay_status?: 'SELF_PAY_SUCCESS'
        med_ins_pay_status?: 'MED_INS_PAY_SUCCESS'
      }
  )
export type InvoiceNoticeItem = {
  /** 商户发票单号，须核对该发票与本地申请单的关联。 */
  fapiao_id: string
  /** 单张发票的开具或冲红状态，不能代表整个申请单。 */
  fapiao_status:
    | 'ISSUE_ACCEPTED'
    | 'ISSUED'
    | 'ISSUE_FAILED'
    | 'REVERSE_ACCEPTED'
    | 'REVERSED'
    | 'REVERSE_FAILED'
  /** 单张发票的微信卡包状态，与开票状态分别处理。 */
  card_status: 'INSERT_ACCEPTED' | 'INSERTED' | 'DISCARD_ACCEPTED' | 'DISCARDED'
  [key: string]: unknown
}
export type InvoiceCardNoticeItem = {
  /** 商户发票单号，须核对该发票与本地申请单的关联。 */
  fapiao_id: string
  /** 单张发票的开具或冲红状态，不能代表整个申请单。 */
  fapiao_status: 'ISSUE_ACCEPTED' | 'ISSUED' | 'REVERSE_ACCEPTED' | 'REVERSED'
  /** 单张发票的微信卡包状态，与开票状态分别处理。 */
  card_status: 'INSERT_ACCEPTED' | 'INSERTED' | 'DISCARD_ACCEPTED' | 'DISCARDED'
  [key: string]: unknown
}
export type InvoiceTitleNotificationData = {
  /** 接收通知的服务商商户号。 */
  mchid: string
  /** 子商户号可省略。绑定子商户的入口要求此字段存在且匹配。 */
  sub_mchid?: string
  /** 发票申请单号。微信支付账单开票时为微信支付订单号。 */
  fapiao_apply_id: string
  /** 用户完成抬头填写的时间，采用 RFC3339 格式。 */
  apply_time: string
  [key: string]: unknown
} & { fapiao_information?: never }
export type InvoiceIssueNotificationData = {
  /** 接收通知的服务商商户号。 */
  mchid: string
  /** 服务商模式下的子商户号。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时为微信支付订单号。 */
  fapiao_apply_id: string
  /** 申请单下全部发票的状态快照，按商户发票单号逐张核对。 */
  fapiao_information: Array<InvoiceNoticeItem>
  [key: string]: unknown
} & { apply_time?: never; fapiao_information: [InvoiceNoticeItem, ...InvoiceNoticeItem[]] }
export type InvoiceReverseNotificationData = {
  /** 接收通知的服务商商户号。 */
  mchid: string
  /** 服务商模式下的子商户号。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时为微信支付订单号。 */
  fapiao_apply_id: string
  /** 申请单下全部发票的状态快照，按商户发票单号逐张核对。 */
  fapiao_information: Array<InvoiceNoticeItem>
  [key: string]: unknown
} & { apply_time?: never; fapiao_information: [InvoiceNoticeItem, ...InvoiceNoticeItem[]] }
export type InvoiceInsertNotificationData = {
  /** 接收通知的服务商商户号。 */
  mchid: string
  /** 服务商模式下的子商户号。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时为微信支付订单号。 */
  fapiao_apply_id: string
  /** 申请单下全部发票的状态快照，按商户发票单号逐张核对。 */
  fapiao_information: Array<InvoiceCardNoticeItem>
  [key: string]: unknown
} & { apply_time?: never; fapiao_information: [InvoiceCardNoticeItem, ...InvoiceCardNoticeItem[]] }
export type InvoiceDiscardNotificationData = {
  /** 接收通知的服务商商户号。 */
  mchid: string
  /** 服务商模式下的子商户号。 */
  sub_mchid: string
  /** 发票申请单号。微信支付账单开票时为微信支付订单号。 */
  fapiao_apply_id: string
  /** 申请单下全部发票的状态快照，按商户发票单号逐张核对。 */
  fapiao_information: Array<InvoiceCardNoticeItem>
  [key: string]: unknown
} & { apply_time?: never; fapiao_information: [InvoiceCardNoticeItem, ...InvoiceCardNoticeItem[]] }
export type InvoiceInviteUrl = {
  invite_url: string
  miniprogram_appid: string
  miniprogram_path: string
  [key: string]: unknown
}
export type InvoiceInviteLinks = {
  next?: string
  prev?: string
  self?: string
  [key: string]: unknown
}
export type InvoiceInvitedMerchant = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid?: string
  mch_invite_status: 'MCH_INVITE_SUCC' | 'MCH_INVITE_FAILED'
  ep_name: string
  tax_id: string
  invite_code: string
  operate_time: string
  invite_failed_code?:
    | 'UNKNOWN_TAX_INFO'
    | 'INVALID_COMPANY_INFO'
    | 'NOT_MEET_ACCESS_CONDITION'
    | 'NOT_IN_PILOT_SCOPE'
    | 'MISSING_TAX_AUTHORITY_CODE'
    | 'MERCHANT_INFO_NOT_SET'
    | 'UNKNOWN_ERROR'
  invite_failed_reason?: string
  [key: string]: unknown
} & (
  | { mch_invite_status: 'MCH_INVITE_SUCC'; sub_mchid: string }
  | {
      mch_invite_status: 'MCH_INVITE_FAILED'
      invite_failed_code: string
      invite_failed_reason: string
    }
)
export type InvoiceInvitedPage = {
  total_count: number
  offset: number
  limit: number
  links?: InvoiceInviteLinks
  mch_invite_result_list?: Array<InvoiceInvitedMerchant>
  [key: string]: unknown
}
export type InvoiceThirdMode = {
  /** 第三方开票接入状态。 */
  status: 'DISABLED' | 'ENABLED'
  [key: string]: unknown
}
export type InvoiceBillingPerson = {
  id?: string
  name?: string
  [key: string]: unknown
}
export type InvoiceAbility = {
  type:
    'BASE_ABILITY' | 'REAL_ESTATE_ABILITY' | 'PASSENGER_TRANSPORT_ABILITY' | 'REFINED_OIL_ABILITY'
  /** 当前能力的授权状态。 */
  status: 'AUTHORIZED' | 'AUTHORIZE_PENDING' | 'DEAUTHORIZED' | 'AUTHORIZE_FAILED'
  authorize_fail_reason?: string
  [key: string]: unknown
}
export type InvoiceDigitalTaxMode = {
  /** 数电发票接入进度。 */
  status:
    | 'APPROVAL_PENDING'
    | 'ACCESS_CONFIRMED_PENDING'
    | 'ABILITY_CONFIRMED_PENDING'
    | 'BILLING_PERSON_REGISTER_PENDING'
    | 'BILLING_PERSON_CONFIRMED_PENDING'
    | 'SECURITY_SETTING_PENDING'
    | 'APPLY_FAILED'
    | 'DISABLED'
    | 'ENABLED'
    | 'RESOURCE_EXPIRED'
  billing_person_info?: Array<InvoiceBillingPerson>
  access_time?: string
  expired_time?: string
  access_fail_reason?: string
  ability_info?: Array<InvoiceAbility>
  [key: string]: unknown
}
export type InvoiceMerchantStatus = {
  /** 本次交易的子商户号（特约商户号）。 */
  sub_mchid: string
  third_mode?: InvoiceThirdMode
  digital_tax_mode?: InvoiceDigitalTaxMode
  [key: string]: unknown
}
export type InvoiceTemplate = {
  card_appid: string
  card_id: string
  special_fapiao_card_id: string
  [key: string]: unknown
}
export type InvoiceConfiguration = {
  callback_url: string
  show_fapiao_cell?: boolean
  support_vat_fapiao?: boolean
  [key: string]: unknown
}
export type InvoiceTitleUrl = {
  miniprogram_appid: string
  miniprogram_path: string
  miniprogram_user_name?: string
  [key: string]: unknown
}
export type InvoiceBuyer = {
  type: 'INDIVIDUAL' | 'ORGANIZATION'
  name: string
  taxpayer_id?: string
  address?: string
  telephone?: string
  bank_name?: string
  /** 票面开户行的银行账号。 */
  bank_account?: string
  /** 用户手机号。 */
  phone?: string
  /** 用户邮箱。 */
  email?: string
  /** 订单金额，单位为分。 */
  amount?: number
  /** 商户订单号。 */
  out_trade_no?: string
  fapiao_bill_type?: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  user_apply_message?: string
  [key: string]: unknown
} & ({ type: 'INDIVIDUAL' } | { type: 'ORGANIZATION'; taxpayer_id: string })
export type InvoiceTitle = {
  type: 'INDIVIDUAL' | 'ORGANIZATION'
  name: string
  taxpayer_id?: string
  address?: string
  telephone?: string
  bank_name?: string
  /** 票面开户行的银行账号。 */
  bank_account?: string
  /** 用户手机号。 */
  phone?: string
  /** 用户邮箱。 */
  email?: string
  /** 订单金额，单位为分。 */
  amount?: number
  /** 商户订单号。 */
  out_trade_no?: string
  fapiao_bill_type?: 'COMM_FAPIAO' | 'VAT_FAPIAO'
  user_apply_message?: string
  [key: string]: unknown
} & ({ type: 'INDIVIDUAL' } | { type: 'ORGANIZATION'; taxpayer_id: string })
export type InvoiceDocument = {
  fapiao_number: string
  fapiao_code?: string
  fapiao_time: string
  check_code?: string
  password?: string
  [key: string]: unknown
} & (
  | { fapiao_code: string; check_code: string; password: string }
  | { fapiao_code?: never; check_code?: never; password?: never }
)
export type InvoiceCard = {
  card_appid: string
  card_openid: string
  card_id?: string
  card_code?: string
  card_status: 'INSERT_ACCEPTED' | 'INSERTED' | 'DISCARD_ACCEPTED' | 'DISCARDED'
  [key: string]: unknown
} & ({ card_status: 'INSERT_ACCEPTED' } | { card_id: string; card_code: string })
export type InvoiceSeller = {
  name: string
  taxpayer_id: string
  address?: string
  telephone?: string
  bank_name?: string
  /** 票面开户行的银行账号。 */
  bank_account?: string
  [key: string]: unknown
}
export type InvoiceExtra = {
  drawer: string
  [key: string]: unknown
}
export type InvoiceItem = {
  tax_code: string
  goods_name: string
  specification?: string
  unit?: string
  quantity: number
  unit_price: number
  /** 不含税金额，单位为分。 */
  amount: number
  /** 税额，单位为分。 */
  tax_amount: number
  /** 价税合计，单位为分。 */
  total_amount: number
  tax_rate: number
  tax_prefer_mark?:
    'NO_FAVORABLE' | 'OUTSIDE_VAT' | 'VAT_EXEMPT' | 'NORMAL_ZERO_RATED' | 'EXPORT_ZERO_RATED'
  discount: boolean
  [key: string]: unknown
}
export type InvoiceInformation = {
  /** 商户发票单号，唯一标识一张发票。 */
  fapiao_id: string
  /** 单张发票的开具或冲红状态。 */
  status:
    | 'ISSUE_ACCEPTED'
    | 'ISSUED'
    | 'REVERSE_ACCEPTED'
    | 'REVERSED'
    | 'ISSUE_FAILED'
    | 'REVERSE_FAILED'
  blue_fapiao?: InvoiceDocument
  red_fapiao?: InvoiceDocument
  card_information?: InvoiceCard
  /** 价税合计，单位为分。 */
  total_amount: number
  /** 税额，单位为分。 */
  tax_amount: number
  /** 不含税金额，单位为分。 */
  amount: number
  seller_information: InvoiceSeller
  buyer_information: InvoiceBuyer
  extra_information: InvoiceExtra
  items?: Array<InvoiceItem>
  remark?: string
  fapiao_error_code?: string
  fapiao_error_message?: string
  [key: string]: unknown
}
export type InvoiceApplication = {
  total_count: number
  /** 逐张检查开票、冲红及卡券状态。联系方式在验签后解密。 */
  fapiao_information?: Array<InvoiceInformation>
  [key: string]: unknown
}
export type InvoiceFileInfo = {
  /** 商户发票单号，唯一标识一张发票。 */
  fapiao_id?: string
  /** 短效凭据，禁止记录或转发。 */
  download_url?: string
  /** 单张发票的开具或冲红状态。 */
  status?:
    | 'ISSUE_ACCEPTED'
    | 'ISSUED'
    | 'REVERSE_ACCEPTED'
    | 'REVERSED'
    | 'ISSUE_FAILED'
    | 'REVERSE_FAILED'
  [key: string]: unknown
}
export type InvoiceFiles = {
  /** 下载时将整个查询结果原样传入同一客户端的 newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download。 */
  fapiao_download_info_list?: Array<InvoiceFileInfo>
  [key: string]: unknown
}
export type InvoiceFileUpload = {
  /** 有效期三天，用于将自行开具的发票插入卡包。 */
  fapiao_media_id: string
  [key: string]: unknown
}
export type PayGiftTimeInfo = {
  begin_time: string
  end_time: string
  [key: string]: unknown
}
export type PayGiftDayTimeInfo = {
  begin_day_time: string
  end_day_time: string
  [key: string]: unknown
}
export type PayGiftPeriodsInfo = {
  available_time?: Array<PayGiftTimeInfo>
  available_day_time?: Array<PayGiftDayTimeInfo>
  [key: string]: unknown
}
export type PayGiftBaseInfo = {
  activity_name: string
  activity_second_title: string
  merchant_logo_url: string
  background_color?: string
  begin_time: string
  end_time: string
  available_periods?: PayGiftPeriodsInfo
  out_request_no: string
  delivery_purpose: 'OFF_LINE_PAY' | 'JUMP_MINI_APP'
  mini_programs_appid?: string
  mini_programs_path?: string
  [key: string]: unknown
}
export type PayGiftAwardInfo = {
  stock_id: string
  original_image_url: string
  thumbnail_url?: string
  [key: string]: unknown
}
export type PayGiftRuleInfo = {
  transaction_amount_minimum: number
  send_content: 'SINGLE_COUPON' | 'GIFT_PACKAGE'
  award_type: 'BUSIFAVOR'
  award_list: Array<PayGiftAwardInfo>
  merchant_option: 'MANUAL_INPUT_MERCHANT' | 'IN_SEVICE_COUPON_MERCHANT'
  merchant_id_list?: Array<string>
  [key: string]: unknown
}
export type PayGiftAdvancedInfo = {
  delivery_user_category?: 'DELIVERY_ALL_PERSON' | 'DELIVERY_MEMBER_PERSON'
  merchant_member_appid?: string
  goods_tags?: Array<string>
  payment_mode?: PayGiftPaymentMode
  payment_method_information?: PayGiftPaymentMethod
  [key: string]: unknown
}
export type PayGiftPaymentMode = {
  payment_scene_list?: Array<
    | 'APP_SCENE'
    | 'SWING_CARD_SCENE'
    | 'NO_SECRET_SCENE'
    | 'MINIAPP_SCENE'
    | 'FACE_PAY_SCENE'
    | 'OTHER_SCENE'
  >
  [key: string]: unknown
}
export type PayGiftPaymentMethod = {
  payment_method: 'CFT' | 'SPECIFIC_BANK_CARD'
  bank_abbreviation?: string
  [key: string]: unknown
}
export type PayGiftAwardInfoSet = {
  full_send_rule?: PayGiftRuleInfo
  [key: string]: unknown
}
export type PayGiftCreated = {
  activity_id: string
  create_time: string
  [key: string]: unknown
}
export type PayGiftActivity = {
  activity_id: string
  activity_type?: 'FULL_SEND_ACT_TYPE' | 'STEP_SEND_ACT_TYPE' | 'SPECIFIC_SEND_ACT_TYPE'
  activity_base_info: PayGiftBaseInfo
  award_send_rule: PayGiftAwardInfoSet
  advanced_setting?: PayGiftAdvancedInfo
  activity_status:
    | 'ACT_STATUS_UNKNOWN'
    | 'CREATE_ACT_STATUS'
    | 'ONGOING_ACT_STATUS'
    | 'TERMINATE_ACT_STATUS'
    | 'STOP_ACT_STATUS'
    | 'OVER_TIME_ACT_STATUS'
    | 'CREATE_ACT_FAILED'
  creator_merchant_id: string
  belong_merchant_id: string
  pause_time?: string
  recovery_time?: string
  create_time?: string
  update_time?: string
  [key: string]: unknown
}
export type PayGiftSummary = {
  activity_id?: string
  activity_type?: 'FULL_SEND_ACT_TYPE' | 'STEP_SEND_ACT_TYPE' | 'SPECIFIC_SEND_ACT_TYPE'
  activity_base_info?: PayGiftBaseInfo
  award_send_rule?: PayGiftAwardInfoSet
  advanced_setting?: PayGiftAdvancedInfo
  activity_status?:
    | 'ACT_STATUS_UNKNOWN'
    | 'CREATE_ACT_STATUS'
    | 'ONGOING_ACT_STATUS'
    | 'TERMINATE_ACT_STATUS'
    | 'STOP_ACT_STATUS'
    | 'OVER_TIME_ACT_STATUS'
    | 'CREATE_ACT_FAILED'
  creator_merchant_id?: string
  belong_merchant_id?: string
  create_time?: string
  update_time?: string
  [key: string]: unknown
}
export type PayGiftPage = {
  /** 存量活动列表，记录可能仅返回部分字段。发券商户以独立商户列表为准。 */
  data?: Array<PayGiftSummary>
  total_count?: number
  offset?: number
  limit?: number
  [key: string]: unknown
}
export type PayGiftTerminated = {
  terminate_time: string
  activity_id: string
  [key: string]: unknown
}
export type PayGiftMerchant = {
  mchid: string
  merchant_name?: string
  create_time?: string
  update_time?: string
  [key: string]: unknown
}
export type PayGiftMerchantPage = {
  data?: Array<PayGiftMerchant>
  total_count: number
  offset: number
  limit: number
  activity_id: string
  [key: string]: unknown
}
export type PayGiftInvalidMerchant = {
  mchid?: string
  invalid_reason?: string
  [key: string]: unknown
}
export type PayGiftMerchantsAdded = {
  activity_id?: string
  /** 未通过校验的商户，应按活动查询实际发券商户后核对。 */
  invalid_merchant_id_list?: Array<PayGiftInvalidMerchant>
  add_time?: string
  [key: string]: unknown
}
export type PayGiftMerchantsRemoved = {
  activity_id: string
  delete_time?: string
  [key: string]: unknown
}
export type PayGiftGoods = {
  goods_id: string
  create_time: string
  update_time: string
  [key: string]: unknown
}
export type PayGiftGoodsPage = {
  data?: Array<PayGiftGoods>
  total_count: number
  offset: number
  limit: number
  activity_id: string
  [key: string]: unknown
}
export type LegacyViolationAddress = {
  /** 已配置的处置通知地址。可能省略，回包值不可直接用于发送请求。 */
  notify_url?: string
  [key: string]: unknown
}
export type LegacyCancellationApplication = {
  /** 原商户注销申请单号。 */
  out_apply_no?: string
  /** 申请注销的二级商户号，须与原单核对。 */
  sub_mchid?: string
  /** 驳回原因。 */
  reject_reason?: string
  /** 审核中、驳回或注销成功。注销成功不代表已提现。 */
  cancel_state?: 'REVIEWING' | 'REJECTED' | 'CANCEL_SUCCESS'
  /** 最后更新时间。 */
  update_time?: string
  [key: string]: unknown
}
export type LegacyCancellationImage = {
  /** 旧版注销申请书图片标识。 */
  media_id: string
  [key: string]: unknown
}
export type LegacyCancellationWithdrawalCreated = {
  /** 原样保存微信支付申请单号。提交受理不代表出款成功。 */
  applyment_id?: string
  /** 提交的商户提现申请单号。 */
  out_request_no?: string
  [key: string]: unknown
}
export type LegacyCancellationWithdrawal = {
  /** 旧版提现申请单据，字段拼写沿用官方接口。 */
  withdrawl_apply: LegacyCancellationWithdrawalOrder
  [key: string]: unknown
}
export type LegacyCancellationWithdrawalOrder = {
  /** 微信支付提现申请单号。 */
  applyment_id: string
  /** 商户提现申请单号。 */
  out_request_no: string
  /** PASSED 表示付款执行中。PAY_SUCCEED 后仍可能发生 BANK_REFUNDED。 */
  state: 'SUBMITTED' | 'PASSED' | 'PAY_SUCCEED' | 'REJECTED' | 'PAY_FAILED' | 'BANK_REFUNDED'
  /** 付款关闭、失败或退票原因。 */
  fail_reason?: string
  /** 申请单最后更新时间。 */
  modify_time?: string
  [key: string]: unknown
}
export type LegacyViolationData = {
  /** 收到平台处置记录的子商户号。按受理关系核对，建议在可信入口绑定。 */
  sub_mchid: string
  company_name: string
  /** 旧处置记录标识。与子商户、事件类型一同核对，勿直接当成订阅流水编号。 */
  record_id: string
  /** 平台给出的处罚方案原文，不能按固定枚举判断是否恢复权限。 */
  punish_plan: string
  /** 平台处置时间，采用 RFC 3339 格式。 */
  punish_time: string
  punish_description: string
  /** 处置风险类型。申诉成功后仍须查询是否解除管控。 */
  risk_type:
    | 'ONE_YUAN_PURCHASES'
    | 'MULTI_LEVEL_DISTRIBUTION_REBATE'
    | 'PROHIBITED_BUSINESS_CATEGORIES'
    | 'CASH_ADVANCE_VIA_CREDIT_CARD'
    | 'INDUCING_USERS_TO_MAKE_PAYMENTS'
    | 'FRAUD'
    | 'MALICIOUS_FAN_COUNT_BOOSTING'
    | 'CROSS_CATEGORY_ACTIVITIES'
    | 'CROSS_CATEGORY_BUSINESS'
    | 'GAMBLING'
    | 'LEWD_CONTENT'
    | 'UNLICENSED_PAYMENT_AND_SETTLEMENT_BUSINESS'
    | 'INVESTMENT'
    | 'TRANSACTION_DISPUTE'
    | 'CROSS_BORDER_USE_OF_DOMESTIC_PAYMENT_API'
    | 'OVERSEAS_ACTIVITIES_OUTSIDE_THE_BUSINESS_SCOPE_APPROVED_BY_REGULATORY_AUTHORITIES'
    | 'UNUSUAL_TRANSACTION'
    | 'UNLICENSED_BUSINESS'
    | 'WEALTH_INVESTMENT'
    | 'AFFILIATED_TO_A_VIOLATING_ENTITY'
    | 'INVOLVED_IN_A_JUDICIAL_CASE'
    | 'INCORRECT_INFORMATION_SUBMITTED'
    | 'APPEAL_SUCCESSFUL'
    | 'REPORTED_BY_OTHERS'
    | 'VIOLATING_SMART_CATERING_ACTIVITIES'
    | 'MORE_THAN_ONE_MERCHANT_UNDER_A_SINGLE_MERCHANT_ID'
    | 'CROSS_REGION_USE_OF_INTERNATIONAL_PAYMENT_API'
    | 'UNUSUAL_REAL_TIME_TRANSACTION'
    | 'UNACCEPTABLE_DOCUMENTS'
    | 'LARGE_AMOUNT_TRANSACTION'
    | 'ALL_MERCHANTS_HAVE_CONFIRMED_THE_WILLINGNESS_TO_OPEN_AN_ACCOUNT'
    | 'UNCONFIRMED_WILLINGNESS_TO_OPEN_AN_ACCOUNT'
    | 'INACTIVE_TRANSACTION'
    | 'OTHER_UNUSUAL_ACTIVITIES'
  risk_description: string
  [key: string]: unknown
}
export type OpeningApplicationCreated = {
  /** 微信支付分配的申请单编号。超出安全整数范围时原样返回十进制字符串。 */
  applyment_id: string | number
  [key: string]: unknown
}
export type OpeningApplication = {
  /** 申请单审核进度。PASSED 后还须核实指定商户号的授权状态。 */
  applyment_state:
    | 'APPLYMENT_STATE_EDITTING'
    | 'APPLYMENT_STATE_WAITTING_FOR_AUDIT'
    | 'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_CONTACT'
    | 'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_LEGALPERSON'
    | 'APPLYMENT_STATE_PASSED'
    | 'APPLYMENT_STATE_REJECTED'
    | 'APPLYMENT_STATE_FREEZED'
    | 'APPLYMENT_STATE_CANCELED'
  /** 用于确认或授权的小程序码，Base64 编码，有效期 30 天。仅向经核实的经办人展示。 */
  qrcode_data?: string
  /** 审核驳回或冻结时涉及的字段名。 */
  reject_param?: string
  /** 审核驳回或冻结时的原因，可能包含个人信息，请勿记录到日志。 */
  reject_reason?: string
  [key: string]: unknown
}
export type OpeningConfirmationState = {
  /** 仅 AUTHORIZE_STATE_AUTHORIZED 表示该商户号已授权。新申请还需核实申请单审核通过。 */
  authorize_state: 'AUTHORIZE_STATE_UNAUTHORIZED' | 'AUTHORIZE_STATE_AUTHORIZED'
  [key: string]: unknown
}
