// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type { Operation } from '../core/operation.js'
import type * as Types from './models.js'
export interface RequestMap {
  'transactions.get': {
    params: Types.TransactionGetParams
    result: Types.Transaction | Types.TransactionById
  }
  'transactions.close': { params: Types.TransactionCloseParams; result: void }
  'transactions.native.prepay': {
    params: Types.NativePrepayParams
    result: Types.NativePrepayResponse
  }
  'transactions.jsapi.prepay': {
    params: Types.JsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'refunds.create': { params: Types.RefundCreateParams; result: Types.Refund }
  'refunds.get': { params: Types.RefundGetParams; result: Types.Refund }
}
export const operations: readonly Operation[] = [
  {
    id: 'v3.transactions.getByOutTradeNo',
    name: 'transactions.get',
    title: '按商户订单号查单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/pay/transactions/out-trade-no/{out_trade_no}',
    inject: { 'query.mchid': 'mchId' },
    params: 'TransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Transaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791859',
  },
  {
    id: 'v3.transactions.getByTransactionId',
    name: 'transactions.get',
    title: '按微信支付订单号查单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/pay/transactions/id/{transaction_id}',
    inject: { 'query.mchid': 'mchId' },
    params: 'TransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransactionById',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791858',
  },
  {
    id: 'v3.transactions.close',
    name: 'transactions.close',
    title: '关闭未支付订单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/out-trade-no/{out_trade_no}/close',
    inject: { 'body.mchid': 'mchId' },
    params: 'TransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791860',
  },
  {
    id: 'v3.transactions.native.prepay',
    name: 'transactions.native.prepay',
    title: 'Native 下单，获取二维码链接',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/native',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'NativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791877',
  },
  {
    id: 'v3.transactions.jsapi.prepay',
    name: 'transactions.jsapi.prepay',
    title: 'JSAPI 或小程序下单，获取预支付标识',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/jsapi',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'JsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791856',
    miniapp: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791897',
  },
  {
    id: 'v3.refunds.create',
    name: 'refunds.create',
    title: '申请境内退款，受理后需另行确认最终结果',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'RefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791862',
  },
  {
    id: 'v3.refunds.get',
    name: 'refunds.get',
    title: '按商户退款单号查询退款',
    role: 'merchant',
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'RefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791863',
  },
]
