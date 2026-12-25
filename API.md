# 微信支付 API 索引

## API v3

由 spec 生成。普通商户使用 `WeChatPay`，服务商使用 `PartnerClient` 并逐次指定 `sub_mchid`。全部出站请求由客户端绑定的商户签名，成功响应需平台验签。默认不重试。仅标明允许的 GET 可显式开启重试。时间为协议核对日期，离线覆盖不代表实际商户授权。

### 出站请求

请求方法支持直接调用和解构传递。服务商的 `out_trade_no` 和 `out_refund_no` 各自在同一服务商号下跨子商户唯一。可用 `isPaidTransaction(order)` 检查成功状态、交易号、总额和币种，入账前仍须核对本地订单与商户归属。

V3 请求文本支持 1 至 3 字节的 UTF-8 字符。服务商预付订单可按权限传 `funds_account: "PREPAID"`。退款补查时使用 `matchesRefundAmount(expected, actual)` 核对总额、退款额、币种以及双方均提供的出资明细。

| 客户端 | 调用与参数 | 路由 | 成功 | 允许重试 | 依据 |
| --- | --- | --- | --- | --- | --- |
| WeChatPay | `transactions.get` · `TransactionGetParams` | `GET /v3/pay/transactions/out-trade-no/{out_trade_no}` | 200 `Transaction` | 是 | [按商户订单号查单](https://pay.wechatpay.cn/doc/v3/merchant/4012791859) · official 2026-12-25 |
| WeChatPay | `transactions.get` · `TransactionGetParams` | `GET /v3/pay/transactions/id/{transaction_id}` | 200 `TransactionById` | 是 | [按微信支付订单号查单](https://pay.wechatpay.cn/doc/v3/merchant/4012791858) · official 2026-12-25 |
| WeChatPay | `transactions.close` · `TransactionCloseParams` | `POST /v3/pay/transactions/out-trade-no/{out_trade_no}/close` | 204 `void` | 否 | [关闭未支付订单](https://pay.wechatpay.cn/doc/v3/merchant/4012791860) · official 2026-12-25 |
| WeChatPay | `transactions.native.prepay` · `NativePrepayParams` | `POST /v3/pay/transactions/native` | 200 `NativePrepayResponse` | 否 | [Native 下单，获取二维码链接](https://pay.wechatpay.cn/doc/v3/merchant/4012791877) · official 2026-12-25 |
| WeChatPay | `transactions.jsapi.prepay` · `JsapiPrepayParams` | `POST /v3/pay/transactions/jsapi` | 200 `JsapiPrepayResponse` | 否 | [JSAPI 或小程序下单，获取预支付标识](https://pay.wechatpay.cn/doc/v3/merchant/4012791856) / [小程序](https://pay.wechatpay.cn/doc/v3/merchant/4012791897) · official 2026-12-25 |
| WeChatPay | `refunds.create` · `RefundCreateParams` | `POST /v3/refund/domestic/refunds` | 200 `Refund` | 否 | [申请境内退款，受理后需另行确认最终结果](https://pay.wechatpay.cn/doc/v3/merchant/4012791862) · official 2026-12-25 |
| WeChatPay | `refunds.get` · `RefundGetParams` | `GET /v3/refund/domestic/refunds/{out_refund_no}` | 200 `Refund` | 是 | [按商户退款单号查询退款](https://pay.wechatpay.cn/doc/v3/merchant/4012791863) · official 2026-12-25 |
| PartnerClient | `transactions.get` · `PartnerTransactionGetParams` | `GET /v3/pay/partner/transactions/out-trade-no/{out_trade_no}` | 200 `PartnerTransaction` | 是 | [按商户订单号查单](https://pay.wechatpay.cn/doc/v3/partner/4012739008) · official 2026-12-25 |
| PartnerClient | `transactions.get` · `PartnerTransactionGetParams` | `GET /v3/pay/partner/transactions/id/{transaction_id}` | 200 `PartnerTransactionById` | 是 | [按微信支付订单号查单](https://pay.wechatpay.cn/doc/v3/partner/4012738964) · official 2026-12-25 |
| PartnerClient | `transactions.close` · `PartnerTransactionCloseParams` | `POST /v3/pay/partner/transactions/out-trade-no/{out_trade_no}/close` | 204 `void` | 否 | [关闭未支付订单](https://pay.wechatpay.cn/doc/v3/partner/4012739019) · official 2026-12-25 |
| PartnerClient | `transactions.native.prepay` · `PartnerNativePrepayParams` | `POST /v3/pay/partner/transactions/native` | 200 `NativePrepayResponse` | 否 | [Native 下单，获取二维码链接](https://pay.wechatpay.cn/doc/v3/partner/4012738659) · official 2026-12-25 |
| PartnerClient | `transactions.jsapi.prepay` · `PartnerJsapiPrepayParams` | `POST /v3/pay/partner/transactions/jsapi` | 200 `JsapiPrepayResponse` | 否 | [JSAPI 或小程序下单，获取预支付标识](https://pay.wechatpay.cn/doc/v3/partner/4012738519) / [小程序](https://pay.wechatpay.cn/doc/v3/partner/4012759974) · official 2026-12-25 |
| PartnerClient | `refunds.create` · `PartnerRefundCreateParams` | `POST /v3/refund/domestic/refunds` | 200 `Refund` | 否 | [申请境内退款，受理后需另行确认最终结果](https://pay.wechatpay.cn/doc/v3/partner/4012739034) · official 2026-12-25 |
| PartnerClient | `refunds.get` · `PartnerRefundGetParams` | `GET /v3/refund/domestic/refunds/{out_refund_no}` | 200 `Refund` | 是 | [按商户退款单号查询退款](https://pay.wechatpay.cn/doc/v3/partner/4012739043) · official 2026-12-25 |

### 本地调起签名

调用 `frontend.payment({ channel, prepay_id })`。由子商户应用调起时，服务商还需传入下单使用的 `sub_appid`。调起后使用查单或通知确认结果。

- 普通商户 [jsapi](https://pay.wechatpay.cn/doc/v3/merchant/4012791857) · official 2026-12-25
- 普通商户 [miniapp](https://pay.wechatpay.cn/doc/v3/merchant/4012791898) · official 2026-12-25
- 服务商 [jsapi](https://pay.wechatpay.cn/doc/v3/partner/4012069855) · official 2026-12-25
- 服务商 [miniapp](https://pay.wechatpay.cn/doc/v3/partner/4012085827) · official 2026-12-25

### 通知

在 `wechatpay-next/callbacks` 创建 `Notifications` 实例。通过可信路由选择场景，固定子商户入口在启动时调用 `receiver.forSubMerchant(subMchId)`，随后使用绑定实例的 `parse`。共享入口使用 `receiver.parse`。核对归属并完成持久化后再应答。

| 场景 | 事件 | 明文类型 | 依据 |
| --- | --- | --- | --- |
| `payment` | `TRANSACTION.SUCCESS` | `PaidTransaction` | [支付成功](https://pay.wechatpay.cn/doc/v3/merchant/4012791861) · official 2026-12-25 |
| `refund` | `REFUND.SUCCESS` | `RefundNotificationData` | [退款成功](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
| `refund` | `REFUND.ABNORMAL` | `RefundNotificationData` | [退款异常](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
| `refund` | `REFUND.CLOSED` | `RefundNotificationData` | [退款关闭](https://pay.wechatpay.cn/doc/v3/merchant/4012791865) · official 2026-12-25 |
| `partner_payment` | `TRANSACTION.SUCCESS` | `PartnerPaidTransaction` | [支付成功](https://pay.wechatpay.cn/doc/v3/partner/4012085146) · official 2026-12-25 |
| `partner_refund` | `REFUND.SUCCESS` | `PartnerRefundNotificationData` | [退款成功](https://pay.wechatpay.cn/doc/v3/partner/4012085298) · official 2026-12-25 |
| `partner_refund` | `REFUND.ABNORMAL` | `PartnerRefundNotificationData` | [退款异常](https://pay.wechatpay.cn/doc/v3/partner/4012085298) · official 2026-12-25 |
| `partner_refund` | `REFUND.CLOSED` | `PartnerRefundNotificationData` | [退款关闭](https://pay.wechatpay.cn/doc/v3/partner/4012085298) · official 2026-12-25 |

## API v2

使用 `PayV2Client`。所有请求均签名后以 POST 发送一次。算法标为可选的接口使用客户端的 `signType`，默认为 MD5，也支持 HMAC-SHA256。响应中的签名只要存在就会核验。企业微信接口依据参考实现和接口资料整理，需确认商户权限并联调。

| 方法 | 路径 | 商户证书 | 请求签名算法 | 返回 | 依据 |
| --- | --- | --- | --- | --- | --- |
| `transactions.prepay` | `/pay/unifiedorder` | 否 | 可选 | 必须验签 | [统一下单](https://pay.wechatpay.cn/doc/v2/merchant/4011936530) |
| `transactions.get` | `/pay/orderquery` | 否 | 可选 | 必须验签 | [查询订单](https://pay.wechatpay.cn/doc/v2/merchant/4011937320) |
| `transactions.close` | `/pay/closeorder` | 否 | 可选 | 必须验签 | [关闭订单](https://pay.wechatpay.cn/doc/v2/merchant/4011935216) |
| `transactions.micropay` | `/pay/micropay` | 否 | 可选 | 必须验签 | [付款码支付](https://pay.wechatpay.cn/doc/v2/merchant/4011937125) |
| `transactions.reverse` | `/secapi/pay/reverse` | 是 | 可选 | 必须验签 | [撤销付款码订单](https://pay.wechatpay.cn/doc/v2/merchant/4011937361) |
| `refunds.create` | `/secapi/pay/refund` | 是 | 可选 | 必须验签 | [申请退款](https://pay.wechatpay.cn/doc/v2/merchant/4011937624) |
| `refunds.get` | `/pay/refundquery` | 否 | 可选 | 必须验签 | [查询退款](https://pay.wechatpay.cn/doc/v2/merchant/4011939577) |
| `bills.trade` | `/pay/downloadbill` | 否 | 可选 | 账单文件 | [下载交易账单](https://pay.wechatpay.cn/doc/v2/merchant/4011939627) |
| `bills.fundFlow` | `/pay/downloadfundflow` | 是 | HMAC-SHA256 | 账单文件 | [下载资金账单](https://pay.wechatpay.cn/doc/v2/merchant/4011935220) |
| `tools.authCodeToOpenId` | `/tools/authcodetoopenid` | 否 | MD5 | 必须验签 | [付款码换取 OpenID](https://pay.wechatpay.cn/doc/v2/merchant/4011940944) |
| `reports.submit` | `/payitil/report` | 否 | MD5 | 可选签名 | [交易保障上报](https://pay.wechatpay.cn/doc/v2/merchant/4011939966) |
| `redPackets.send` | `/mmpaymkttransfers/sendredpack` | 是 | MD5 | 可选签名 | [发放普通红包](https://pay.wechatpay.cn/doc/v2/merchant/4011974053) |
| `redPackets.get` | `/mmpaymkttransfers/gethbinfo` | 是 | MD5 | 可选签名 | [查询红包记录](https://pay.wechatpay.cn/doc/v2/merchant/4011981612) |
| `work.redPackets.send` | `/mmpaymkttransfers/sendworkwxredpack` | 是 | MD5 | 必须验签 | [发放企业红包](https://developer.work.weixin.qq.com/document/path/90275) |
| `work.redPackets.get` | `/mmpaymkttransfers/queryworkwxredpack` | 是 | MD5 | 必须验签 | [查询企业红包](https://developer.work.weixin.qq.com/document/path/90276) |
| `work.payments.create` | `/mmpaymkttransfers/promotion/paywwsptrans2pocket` | 是 | MD5 | 可选签名 | [向员工付款](https://developer.work.weixin.qq.com/document/path/90278) |
| `work.payments.get` | `/mmpaymkttransfers/promotion/querywwsptrans2pocket` | 是 | MD5 | 可选签名 | [查询员工付款](https://developer.work.weixin.qq.com/document/path/90279) |
| `customs.declare` | `/cgi-bin/mch/customs/customdeclareorder` | 否 | MD5 | 必须验签 | [提交报关](https://pay.wechatpay.cn/doc/v2/merchant/4011985151) |
| `customs.get` | `/cgi-bin/mch/customs/customdeclarequery` | 否 | MD5 | 必须验签 | [查询报关](https://pay.wechatpay.cn/doc/v2/merchant/4011985273) |
| `customs.redeclare` | `/cgi-bin/mch/newcustoms/customdeclareredeclare` | 否 | MD5 | 必须验签 | [重新报关](https://pay.wechatpay.cn/doc/v2/merchant/4011985318) |
| `face.getAuthInfo` | `/face/get_wxpayface_authinfo` | 否 | 可选 | 必须验签 | [获取刷脸终端调用凭证](https://pay.wechatpay.cn/wiki/doc/wxfacepay/develop/android/facepay.html) |

本地调用包括 `frontend.payment`、`frontend.scoreDetail`、`frontend.couponPlugin`、`frontend.couponUrl`。服务商 APP 调起必须传下单使用的 `sub_mch_id`，由子商户应用调起时还须传 `sub_appid`。

`reports.submit` 支持批量上报（`trades`）和[服务商按次上报](https://pay.wechatpay.cn/doc/v2/partner/4011941350)（`sub_mch_id`、`execute_time_`、`return_code`、`result_code`）。两种报文互斥，都要填写 `interface_url` 和 `user_ip`。普通商户批量上报地址固定为 `https://api.mch.weixin.qq.com/pay/batchreport/micropay/total`，[服务商批量上报](https://pay.wechatpay.cn/doc/v2/partner/4011941680)按所报接口填写。普通红包小于 100 分或大于 20000 分时须传 `scene_id`。

通过 `V2Notifications` 实例的 `parse` 处理[支付通知](https://pay.wechatpay.cn/doc/v2/merchant/4011937152)和[退款通知](https://pay.wechatpay.cn/doc/v2/merchant/4011940955)。

从 `wechatpay-next/v2` 导入 `findV2Refund(result, { out_refund_no })` 可在当前页查找退款明细。超过一年半的订单可用 `refunds.get({ transaction_id, refund_id })` 同时核对两个微信单号。

服务商下载交易账单时，省略 `sub_mch_id` 表示全量，显式传入缺值会被拒绝。资金账单如有 `Digest` 会先校验，随后可通过 `.withResponse()` 读取摘要。两种账单均返回原始字节。调用 `await validateV2Bill(kind, bytes, { signal })` 分批核对现行格式的明细表头和汇总，交易账单传 `trade`，资金账单传 `fundFlow`。
