# 微信支付 API v3 索引

由 spec 生成。适用普通商户，全部出站请求使用商户签名，成功响应需平台验签。默认不重试。仅标明允许的 GET 可显式开启重试。时间为协议核对日期，离线覆盖不代表实际商户授权。

## 出站请求

| 调用与参数 | 路由 | 成功 | 允许重试 | 依据 |
| --- | --- | --- | --- | --- |
| `transactions.get` · `TransactionGetParams` | `GET /v3/pay/transactions/out-trade-no/{out_trade_no}` | 200 `Transaction` | 是 | [按商户订单号查单](https://pay.wechatpay.cn/doc/v3/merchant/4012791859) · official 2026-12-25 |
| `transactions.get` · `TransactionGetParams` | `GET /v3/pay/transactions/id/{transaction_id}` | 200 `TransactionById` | 是 | [按微信支付订单号查单](https://pay.wechatpay.cn/doc/v3/merchant/4012791858) · official 2026-12-25 |
| `transactions.close` · `TransactionCloseParams` | `POST /v3/pay/transactions/out-trade-no/{out_trade_no}/close` | 204 `void` | 否 | [关闭未支付订单](https://pay.wechatpay.cn/doc/v3/merchant/4012791860) · official 2026-12-25 |
| `transactions.native.prepay` · `NativePrepayParams` | `POST /v3/pay/transactions/native` | 200 `NativePrepayResponse` | 否 | [Native 下单，获取二维码链接](https://pay.wechatpay.cn/doc/v3/merchant/4012791877) · official 2026-12-25 |
| `transactions.jsapi.prepay` · `JsapiPrepayParams` | `POST /v3/pay/transactions/jsapi` | 200 `JsapiPrepayResponse` | 否 | [JSAPI 或小程序下单，获取预支付标识](https://pay.wechatpay.cn/doc/v3/merchant/4012791856) / [小程序](https://pay.wechatpay.cn/doc/v3/merchant/4012791897) · official 2026-12-25 |
| `refunds.create` · `RefundCreateParams` | `POST /v3/refund/domestic/refunds` | 200 `Refund` | 否 | [申请境内退款，受理后需另行确认最终结果](https://pay.wechatpay.cn/doc/v3/merchant/4012791862) · official 2026-12-25 |
| `refunds.get` · `RefundGetParams` | `GET /v3/refund/domestic/refunds/{out_refund_no}` | 200 `Refund` | 是 | [按商户退款单号查询退款](https://pay.wechatpay.cn/doc/v3/merchant/4012791863) · official 2026-12-25 |

## 本地调起签名

调用 `frontend.payment({ channel, prepay_id })`。调起后使用查单或通知确认结果。

- [jsapi](https://pay.wechatpay.cn/doc/v3/merchant/4012791857) · official 2026-12-25
- [miniapp](https://pay.wechatpay.cn/doc/v3/merchant/4012791898) · official 2026-12-25

## 通知

在 `wechatpay-next/callbacks` 使用 `Notifications.parse`。可信路由选择场景，应用完成持久化后再应答。

| 场景 | 事件 | 明文类型 | 依据 |
| --- | --- | --- | --- |
| `payment` | `TRANSACTION.SUCCESS` | `PaidTransaction` | [支付成功](https://pay.wechatpay.cn/doc/v3/merchant/4012791861) · official 2026-12-25 |
| `refund` | `REFUND.SUCCESS` | `RefundNotificationData` | [退款成功](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
| `refund` | `REFUND.ABNORMAL` | `RefundNotificationData` | [退款异常](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
| `refund` | `REFUND.CLOSED` | `RefundNotificationData` | [退款关闭](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
