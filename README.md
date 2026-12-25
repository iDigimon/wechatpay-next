# wechatpay-next

[![NPM version][npm-image]][npm-url]
[![Node.js CI][ci-image]][ci-url]
[![codecov][cov-image]][cov-url]
[![npm download][download-image]][download-url]

[npm-image]: https://img.shields.io/npm/v/wechatpay-next.svg?style=flat-square
[npm-url]: https://www.npmjs.com/package/wechatpay-next
[ci-image]: https://github.com/iDigimon/wechatpay-next/actions/workflows/ci.yml/badge.svg
[ci-url]: https://github.com/iDigimon/wechatpay-next/actions/workflows/ci.yml
[cov-image]: https://codecov.io/gh/iDigimon/wechatpay-next/branch/main/graph/badge.svg
[cov-url]: https://codecov.io/gh/iDigimon/wechatpay-next
[download-image]: https://img.shields.io/npm/dm/wechatpay-next.svg?style=flat-square
[download-url]: https://www.npmjs.com/package/wechatpay-next

**wechatpay-next** 是面向 Node.js 服务端的微信支付 TypeScript SDK，支持 API v3 和 API v2，适用于普通商户直连和服务商代特约商户收款。

SDK 提供请求和响应类型，处理参数校验、请求签名、响应验签和通知解密。应用负责保存订单、核对交易归属与金额，并保证重复通知只入账一次。JavaScript 和 TypeScript 项目均可使用，支持 [ESM 和 CommonJS](#模块与类型)。

## 选择客户端

| 接入场景                                  | 客户端          | 配置与调用                                       |
| ----------------------------------------- | --------------- | ------------------------------------------------ |
| [API v3 普通商户直连](#第一次调用-api-v3) | `WeChatPay`     | 使用商户自己的凭据下单、查单和退款               |
| [API v3 服务商与子商户](#服务商与子商户)  | `PartnerClient` | 使用服务商凭据，每次请求传入子商户号 `sub_mchid` |
| [API v2](#api-v2)                         | `PayV2Client`   | 使用 APIv2 密钥，按接口要求配置商户证书          |

API v3 的两种[接入模式](https://pay.wechatpay.cn/doc/v3/partner/4012081931)均支持 Native 扫码、JSAPI 和小程序支付，可在服务端生成调起参数、查询或关闭订单、申请境内退款并[接收支付和退款通知](#接收通知)。

API v2 提供统一下单、付款码支付、退款、账单下载、红包等 21 个接口。各接口的方法名、请求路径、签名算法和证书要求见 [API 索引](API.md)。

## 安装

需要 Node.js 22.0.0 或更高版本。

> 本文对应 `1.0.0` 源码。`0.1.1` 仅支持普通商户 API v3。如需在 `1.0.0` 发布前使用服务商或 API v2 功能，请按[本地预览](#本地预览)安装。

在应用项目的根目录执行以下命令，从 [npm][npm-url] 安装已发布的稳定版和 Zod 4。

```sh
npm install wechatpay-next zod@4
```

### 本地预览

在当前源码仓库的根目录执行以下命令，使用 `package.json` 指定的 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm pack --pack-destination ./package-output
```

在应用项目中，将示例路径替换为上一步输出的归档路径。安装后可检查服务商和 API v2 入口是否可用。

```sh
npm install "/path/to/package-output/wechatpay-next-1.0.0.tgz" zod@4
node --input-type=module -e "import { PartnerClient, PayV2Client } from 'wechatpay-next'; import V2 from 'wechatpay-next/v2'; if (typeof PartnerClient !== 'function' || V2 !== PayV2Client) process.exit(1); console.log('V3 + V2 OK')"
```

项目测试使用合成凭据和本地回环服务，尚未做真实商户联调。

## 第一次调用 API v3

商户应用负责读取配置，私钥和 APIv3 密钥只保留在服务端。下面使用 ESM，凭据变量均来自应用的安全配置。导入 SDK 时不会读取文件、环境变量或发起网络请求。

```ts
import { readFileSync } from 'node:fs'
import WeChatPay, { APIError, ConfigurationError, RequestValidationError } from 'wechatpay-next'

const platformKeys = [
  { kind: 'publicKey' as const, id: platformKeyId, publicKey: readFileSync(platformPemPath) },
]

let pay: WeChatPay
try {
  pay = new WeChatPay({
    mchId,
    appId,
    merchantSerialNo,
    merchantPrivateKey: readFileSync(merchantKeyPath),
    platformKeys,
  })
  const { data, response } = await pay.transactions
    .get({ out_trade_no: orderNo }, { timeout: 5_000, maxRetries: 1 })
    .withResponse()
  // 应用按本地订单核对商户、AppID、单号、金额、币种与交易状态。
  console.log(data.trade_state, response.headers.get('request-id'))
} catch (error) {
  if (error instanceof RequestValidationError || error instanceof ConfigurationError) {
    console.error(error.operation, error.field, error.code)
  } else if (error instanceof APIError) {
    console.error(error.operation, error.status, error.code)
  }
  throw error
}
```

- `merchantSerialNo` 是商户 API 证书序列号，`merchantPrivateKey` 是对应的 RSA 私钥。`platformKeys` 放微信支付公钥或平台证书。证书项形如 `{ kind: 'certificate', certificate: pem }`。只传 PEM 内容或 Node 密钥／证书对象。下单和调起支付需要 `appId`。
- 支持[公钥切换](https://pay.wechatpay.cn/doc/v3/merchant/4012154180)。同时配置多个受信材料时，设置 `activePlatformId` 指定出站使用的公钥 ID 或平台证书序列号。轮换时先并存，再切换，最后移除旧项。SDK 不自动下载证书。入站和出站均按平台返回的标识严格验签，保持服务器时钟同步。
- 查询支持 `{ transaction_id }` 或 `{ out_trade_no }`，恰选一个。普通 `await` 直接返回业务数据。保存同一个 `APIPromise` 后调用 `.withResponse()` 可获得状态码与筛选后的响应头，共用一次执行。
- 客户端配置与请求仅支持已声明字段。未知字段只报告父路径和 `unknown_field`，避免把未受信的字段名写入日志。金额为安全整数分，币种为 CNY。公网回调地址使用 HTTPS 且不带查询串和片段。当前不支持专线 HTTP 回调地址。

## 下单与退款

下单前先保存商户订单号。JSAPI 与小程序共用下单方法，付款人的 OpenID、下单 AppID 和调起 AppID 应一致。

```ts
const params = {
  description: '示例商品',
  out_trade_no: orderNo,
  notify_url: 'https://merchant.example/notify/payment',
  amount: { total: 125 },
}
const { prepay_id } = await pay.transactions.jsapi.prepay({ ...params, payer: { openid } })
const launch = await pay.frontend.payment({ channel: 'miniapp', prepay_id })
// 只把 launch 交给小程序。公众号页面改用 channel: 'jsapi'。

// Native 是另一笔订单。应用将 code_url 转换成二维码展示给用户。
const { code_url } = await pay.transactions.native.prepay({ ...params, out_trade_no: otherOrderNo })
```

`time_expire` 需包含秒和时区，例如 `2030-10-10T12:45:00+08:00`。服务端返回的 `prepay_id` 与调起接口共用校验规则。调起参数在本地生成。支付结果以[服务端通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791861)或主动查单为准。仅关闭已确认未支付的订单，`await pay.transactions.close({ out_trade_no })` 成功返回 `undefined`，HTTP 状态为 204。

```ts
// 已核实原订单已支付 125 分，数据库中已为本次 50 分退款保留额度和退款单号。
const accepted = await pay.refunds.create({
  out_trade_no: orderNo,
  out_refund_no: refundNo,
  notify_url: 'https://merchant.example/notify/refund',
  amount: { total: 125, refund: 50, currency: 'CNY' },
})
// 在后续核实任务中按原单号查询，避免频繁轮询。
const current = await pay.refunds.get({ out_refund_no: refundNo })
```

[申请退款](https://pay.wechatpay.cn/doc/v3/merchant/4012791862)成功表示受理。结合查询与退款通知确认最终状态。申请未收到 200 或结果不明时，保留退款额度并按原退款单号核实。429 限频时退款可能仍在受理，[示例](examples/merchant.ts)默认等待 60 秒再查一次，生产环境可用持久化任务安排补查。核对原交易标识、退款单号、总额、退款额和币种，冲突或查询失败时保持待核实状态，切勿换号重提。详见[退款最佳实践](https://pay.wechatpay.cn/doc/v3/merchant/4014959631)。

分次退款的累计额由商户数据库约束。`amount.from` 指定账户时不得重复，出资总和应等于本次退款额。SDK 对申请和返回的出资明细按账户核对，顺序可以不同。补查时可从根入口导入 `matchesRefundAmount`，用 `matchesRefundAmount(saved.amount, result.amount)` 对比总额、退款额和币种。只有两边都提供 `from` 时才能核对分配。若原响应校验失败，补查又缺少已指定的出资明细，[退款示例](examples/merchant.ts)会保留待核实状态。

V3 请求文本只接受占用 1 至 3 个 UTF-8 字节的字符。四字节字符和不完整的代理项会在发送前触发 `RequestValidationError`，可通过 `field` 定位。关单遇到 `ORDERPAID` 或 `TRADE_ERROR` 时，示例按原单号补查，无法确认终态时抛出原错误。

`isKnownTradeState(value)` 和 `isKnownRefundStatus(value)` 可识别已知状态。查询会保留未来新增的状态值，遇到未知状态请保留待核实状态。

查单成功状态 `SUCCESS` 必须带有非空的微信支付交易号。下例用 `isPaidTransaction` 检查状态、交易号、正整数总金额和人民币币种。金额信息不全时保留待核实状态。核对本地订单并完成幂等处理后才能入账。

```ts
import { isPaidTransaction } from 'wechatpay-next'

const order = await pay.transactions.get({ out_trade_no: orderNo })
if (isPaidTransaction(order)) {
  // 由应用在事务内核对本地商户、应用、单号、交易号、金额和币种。
  await orders.verifyAndCommitOnce(order)
}
```

## 服务商与子商户

服务商使用具名导出 `PartnerClient`。配置中的 `mchId`、`appId`、证书序列号和私钥都属于服务商。SDK 按接口注入 `sp_mchid` 和 `sp_appid`。子商户由服务商代调用，无需向子商户分发私钥。请先确认产品权限、子商户授权和应用绑定。

```ts
import { PartnerClient } from 'wechatpay-next'

const partner = new PartnerClient({
  mchId: spMchId,
  appId: spAppId,
  merchantSerialNo: spSerialNo,
  merchantPrivateKey: spPrivateKey,
  platformKeys,
})

// 从服务端已授权的商户配置和登录用户中取得子商户号、AppID 和 OpenID。
const { prepay_id } = await partner.transactions.jsapi.prepay({
  sub_mchid,
  sub_appid,
  payer: { sub_openid },
  description: '示例商品',
  out_trade_no: orderNo,
  notify_url: 'https://partner.example/notify/payment',
  amount: { total: 125 },
})
const launch = await partner.frontend.payment({ channel: 'miniapp', prepay_id, sub_appid })
// 后续按原子商户号和单号核对订单。
const order = await partner.transactions.get({ sub_mchid, out_trade_no: orderNo })
```

**跨子商户统一发号。** [商户订单号](https://pay.wechatpay.cn/doc/v3/partner/4012738519)在同一服务商商户号下唯一，[商户退款单号](https://pay.wechatpay.cn/doc/v3/partner/4012739034)在服务商系统内唯一。建议数据库分别为 `(sp_mchid, out_trade_no)` 和 `(sp_mchid, out_refund_no)` 建立唯一约束。两家子商户使用同一服务商时也不能各自从相同的编号开始。应用仍须保存 `sub_mchid` 并在查询、授权和入账时核对归属。

- [JSAPI 和小程序下单](https://pay.wechatpay.cn/doc/v3/partner/4012738519)的 `payer` 只传一种 OpenID。使用子商户应用时传 `sub_appid` 和 `payer.sub_openid`，调起时传相同的 `sub_appid`。使用服务商应用时传 `payer.sp_openid`，调起时省略 `sub_appid`。Native 下单传 `sub_mchid`，无需 `payer`。
- 每次下单、查单、关单、[申请退款](https://pay.wechatpay.cn/doc/v3/partner/4012739034)和[查询退款](https://pay.wechatpay.cn/doc/v3/partner/4012739043)都传 `sub_mchid`。例如 `partner.refunds.get({ sub_mchid, out_refund_no })`。退款接口可能不回传子商户号，应用应按服务商号、子商户号和原单号隔离订单与退款记录。
- 服务商为有权限的预付订单申请退款时可传 `funds_account: 'PREPAID'`。普通商户不能使用这个值。
- 一个客户端可以并发服务多家子商户。请按服务端授权关系确定子商户号，避免直接使用前端传来的商户标识。服务商与普通商户客户端互相独立。

## 接收通知

回调入口仅需商户号、受信平台材料和 32 字节 APIv3 密钥。HTTP 框架应预先限制正文大小、检查签名头重复情况并保留原始字节。不要将解析后的 JSON 再序列化用于验签。下例展示固定支付路由，退款路由传 `scenario: 'refund'`。

```ts
import { Notifications } from 'wechatpay-next/callbacks'

const notifications = new Notifications({ mchId, platformKeys, apiV3Key })

async function handlePayment(headers: Headers, rawBody: Uint8Array) {
  try {
    const event = await notifications.parse({ scenario: 'payment', headers, rawBody })
    await orders.commitOnce(event)
    return notifications.acknowledge()
  } catch {
    return notifications.reject()
  }
}
```

服务商接收[支付通知](https://pay.wechatpay.cn/doc/v3/partner/4012085146)和[退款通知](https://pay.wechatpay.cn/doc/v3/partner/4012085298)时，配置服务商号和服务商 APIv3 密钥。用服务端固定路由选择 `partner_payment` 或 `partner_refund`。SDK 会核对 `sp_mchid`。固定子商户的路由可在启动时调用 `forSubMerchant`。配置缺失或无效会立即报错，绑定后仅接收这家子商户的两种服务商通知。

```ts
const receiver = new Notifications({ mchId: spMchId, platformKeys, apiV3Key: spApiV3Key })
const fixedReceiver = receiver.forSubMerchant(expectedSubMchId)
const event = await fixedReceiver.parse({
  scenario: 'partner_payment',
  headers,
  rawBody,
})
```

多家子商户共用入口时调用 `receiver.parse({ scenario: 'partner_payment', headers, rawBody })`。如需逐次指定预期子商户，传入可信的 `subMchId`。拼错字段或显式传入 `undefined` 会触发 `CallbackError`，固定入口也拒绝再次指定子商户。入账前必须按 `event.plaintext.sub_mchid` 和订单号定位本地订单，核对服务商、子商户和下单应用。不要根据未验签的正文选择场景或密钥。

`orders.commitOnce` 由应用实现。事务内按通知 ID 去重，核对商户、AppID、订单、交易号、金额和币种，以订单状态条件防止同一交易被多次入账。退款还要核对原交易、退款单和金额。可靠持久化或确认重复后才返回 204，失败返回 500。Fetch 框架可直接使用 `new Response(reply.body, reply)`。成功应答的 `body` 为 `null`，失败应答为 JSON 字符串。Node 示例见下方链接。在 5 秒内完成验证和可靠接收，耗时任务异步处理。应用需要通过查单补偿漏通知。

参见[出站示例](examples/merchant.ts)和[通知与幂等处理示例](examples/notifications.ts)。`receive` 可直接接收 `receiver.forSubMerchant(id)` 返回的实例，此时不能在单次调用中改绑。直连和服务商的支付通知明文都可传给 `isPaidTransaction`。示例中的内存仓储只用于演示，生产需替换为数据库事务、唯一约束和可靠任务队列。

## API v3 的超时、错误与安全

默认总时限 10 秒，覆盖请求、退避和正文读取。单次选项 `timeout`（毫秒）、`signal`、`maxRetries` 覆盖客户端默认值。默认不重试。仅显式开启的只读查询会在临时连接故障或无业务错误的 502、503、504 时重试并重新签名。默认传输使用 Node 原生 HTTP 客户端，每次尝试只发送一次，不跟随重定向，收到 421 也不会重放写请求。自定义传输抛出的未知异常默认不重试，必要时可用 `new ConnectionError(operation, true)` 标示临时故障。超时、断连、取消或验签失败后可能已执行，请用原业务单号核实结果。

| 错误类别                                                          | 处理                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `ConfigurationError`、`PermissionError`、`RequestValidationError` | 核对凭据、权限和字段路径。校验失败不发请求                         |
| `APIError`                                                        | 已验签的平台业务错误。可读取 `code`、`status` 和可选的 `requestId` |
| `HTTPError`                                                       | 跳转、异常状态或未签名的 HTTP 错误。SDK 不使用未验签的业务内容     |
| `SigningError`、`SignatureError`、`ResponseValidationError`       | 核对密钥、报文和时钟，不能把结果当作成功                           |
| `TimeoutError`、`AbortError`、`ConnectionError`                   | 区分总时限、主动取消与网络异常。应用决定何时查询                   |
| `CallbackError`                                                   | 通过 `code` 区分输入、验签、信封、解密和业务资源错误，对外统一失败 |

全部错误继承 `WeChatPayError`。签名时间允许与服务端相差 300 秒，响应及通知上限各为 2 MiB。SDK 默认不记录日志。V2 和 V3 的 `onRequest` 每次 HTTP 尝试结束时只提供 `protocol`（`v2` 或 `v3`）、操作名、尝试次数、耗时和可用的 HTTP 状态。观测函数抛错或异步拒绝不会改变请求结果。

V3 每次尝试均设置 `User-Agent: wechatpay-next/<包版本>`。自定义传输应透传此头。传输的 `ConnectionError` 会保留 `retryable`，操作名与观测事件一致。仅向可信实现注入 `transport`，它能看到签名和完整请求。禁止记录密钥、支付凭据、完整 URL、原始报文或用户信息。

## API v2

从 `wechatpay-next/v2` 导入 `PayV2Client`，也可使用根入口的同名具名导出。每个客户端绑定一个商户号、AppID 和 32 字节 APIv2 密钥。APIv2 密钥和 APIv3 密钥分别配置，只保留在服务端。[签名算法](https://pay.wechatpay.cn/doc/v2/merchant/4011985891)可选的接口默认使用 MD5，下单、调起和支付通知共用 `signType`。固定算法的接口由 SDK 自动选择。

### 下单和查单

```ts
import PayV2Client from 'wechatpay-next/v2'

const payV2 = new PayV2Client({ mchId, appId, apiV2Key, signType: 'HMAC-SHA256' })
const { prepay_id } = await payV2.transactions.prepay({
  trade_type: 'JSAPI',
  body: '示例商品',
  out_trade_no: orderNo,
  total_fee: 125,
  spbill_create_ip: clientIp,
  notify_url: 'https://merchant.example/v2/payment',
  openid,
})
const launch = await payV2.frontend.payment({ channel: 'miniapp', prepay_id })
// 交给小程序调起，后续按原订单号核实。
const order = await payV2.transactions.get({ out_trade_no: orderNo })
```

- [统一下单](https://pay.wechatpay.cn/doc/v2/merchant/4011936530)支持 JSAPI（含小程序）、NATIVE、APP、MWEB。Native 传 `product_id`，H5 传 `scene_info`。付款码支付调用 `transactions.micropay`。
- [服务商](https://pay.wechatpay.cn/doc/v2/partner/4011939925)使用自己的凭据，在支持的接口上传 `sub_mch_id`（V3 写作 `sub_mchid`）。用子商户应用下单时用 `sub_appid`、`sub_openid` 替换示例中的 `openid`，调起时传相同的 `sub_appid`。
- 请求金额使用整数分。响应和通知保留 XML 字段名和字符串值，例如 `order.total_fee === '125'`。入账前核对商户、应用、订单号、交易号、金额、币种和 `trade_state`。Native 和 H5 分别按 `trade_type` 推导出必填的 `code_url` 和 `mweb_url`。
- 已支付查单、付款码支付成功和支付通知均要求现金金额，支持零现金。返回券额时，现金与券额之和须等于订单总额。
- H5 的 `scene_info` 可以传 `V2H5Scene` 对象或对应的 JSON 文本。参数校验失败时通过 `RequestValidationError.field` 定位字段。可选的 `sub_mch_id` 和 `sub_appid` 不使用时直接省略，显式传入 `undefined` 会被拒绝。
- [服务商 APP 调起](https://pay.wechatpay.cn/doc/v2/partner/4011941437)必须传入下单时的 `sub_mch_id`，SDK 用它填写 `partnerid`，签名密钥仍由服务商提供。使用服务商应用时省略 `sub_appid`，使用子商户应用时传入原值。直连 APP 调起时两个字段都省略。

```ts
const appLaunch = await payV2.frontend.payment({
  channel: 'app',
  prepay_id: appPrepayId,
  sub_mch_id: subMchId,
  sub_appid: subAppId,
})
```

### 交易保障

批量调用 `reports.submit` 时传 `trades` 数组，元素类型为 `V2ReportTrade`。SDK 将明细放入 XML 的 CDATA 节点。

- [普通商户付款码批量上报](https://pay.wechatpay.cn/doc/v2/merchant/4011939966)的 `interface_url` 固定为 `https://api.mch.weixin.qq.com/pay/batchreport/micropay/total`。单独定义参数对象时可用 `as const` 保留地址的字面量类型。
- [服务商批量上报](https://pay.wechatpay.cn/doc/v2/partner/4011941680)需包含 `sub_mch_id`，并按所报接口填写完整 URL。
- [服务商按次上报](https://pay.wechatpay.cn/doc/v2/partner/4011941350)不传 `trades`，应保留 `execute_time_` 末尾的下划线。下例上报一次统一下单调用。

```ts
await payV2.reports.submit({
  sub_mch_id: '1900000109',
  interface_url: 'https://api.mch.weixin.qq.com/pay/unifiedorder',
  user_ip: '192.0.2.1',
  execute_time_: 125, // 实际接口耗时，单位为毫秒
  return_code: 'SUCCESS',
  result_code: 'SUCCESS',
  out_trade_no: orderNo,
})
```

### 证书与退款

```ts
import { readFileSync } from 'node:fs'
import PayV2Client, { findV2Refund } from 'wechatpay-next/v2'

const payV2 = new PayV2Client({
  mchId,
  appId,
  apiV2Key,
  certificate: { cert: readFileSync(certPath), key: readFileSync(keyPath) },
})
await payV2.refunds.create({
  out_trade_no: orderNo,
  out_refund_no: refundNo,
  total_fee: 125,
  refund_fee: 50,
  notify_url: 'https://merchant.example/v2/refund',
})
// 退款受理后按单号定位当前页的明细，避免取错第一行。
const page = await payV2.refunds.get({ out_refund_no: refundNo })
const refund = findV2Refund(page, { out_refund_no: refundNo })
// 金额保留 XML 字符串。核对退款单号、原订单、金额和最终状态后再确认结果。
const status = refund?.refund_status
```

返回值保留所有原始下标字段。`findV2Refund` 也可以按 `{ refund_id }` 查找，当前页未命中返回 `undefined`，此时应继续查证。[查询退款](https://pay.wechatpay.cn/doc/v2/merchant/4011939577)通常只传一个标识。对超过一年半的订单，可传 `{ transaction_id }` 或 `{ transaction_id, refund_id }`。后者会同时核对微信订单号和当前页的微信退款单号。SDK 无法从请求参数判断订单年龄。

[普通红包](https://pay.wechatpay.cn/doc/v2/merchant/4011974053)小于 100 分或大于 20000 分时必须传 `scene_id`，取值为 `PRODUCT_1` 至 `PRODUCT_8`。发放成功必须包含 `send_listid`，遇到不完整的响应请按原 `mch_billno` 查证，避免重复发放。

退款申请、撤销、资金账单、红包和员工付款等接口需要商户双向 TLS 证书。可以传上例的 PEM 内容，也可传 `certificate: { pfx: readFileSync(pfxPath), passphrase }`。仅证书接口会使用这些凭据。自定义传输时，`transport` 只接管普通请求，证书请求使用 `certificate` 或单独配置的 `certificateTransport`，二选一。传输能看到完整请求，请勿记录报文、签名、付款码或密钥。

详见 [21 个接口及证书要求](API.md#api-v2)。企业微信的 4 个接口根据参考实现和接口资料整理，需先确认产品权限并联调。发放企业红包和向员工付款还需配置 `workSecret`。

### 交易账单和资金账单

服务商调用 `bills.trade` 时，省略 `sub_mch_id` 会下载全量交易账单。只下载一家子商户的账单时，应从已授权的配置中取得子商户号并显式传入。传入空值会在发送前失败。

下载返回原始 `Buffer`，保留 GZIP 压缩格式。传输和解压上限各为 64 MiB。下载阶段检查文件开头、压缩格式和解压是否成功。[资金账单](https://pay.wechatpay.cn/doc/v2/merchant/4011935220)若带 `Digest`，SDK 会校验 `SHA=` 后的 40 位十六进制摘要。协议未明确 GZIP 摘要覆盖范围，SDK 接受与下载字节或解压原文匹配的值。格式错误或不匹配会抛出 `ResponseValidationError`。通过 `.withResponse()` 读取 `response.headers.get('digest')`，未提供摘要时返回 `null`，下载仍可成功。

处理现行格式的[交易账单](https://pay.wechatpay.cn/doc/v2/merchant/4011939627)和资金账单时，建议再用 `validateV2Bill` 核对关键表头、明细列数、笔数和金额汇总。

```ts
import { validateV2Bill } from 'wechatpay-next/v2'

const raw = await payV2.bills.trade({ bill_date: '20261201', tar_type: 'GZIP' })
await validateV2Bill('trade', raw, { maxOutputBytes: 16 * 1024 * 1024 })
// 资金账单使用 await validateV2Bill('fundFlow', rawFundFlow)
```

校验器自动识别 GZIP，文件不完整或汇总不符时抛出 `ResponseValidationError`。校验明细时分批让出事件循环，可传入 `{ signal }` 取消。校验器在解压前后和批次之间检查取消信号，取消时抛出 `AbortError`。大账单建议放在独立对账任务或 Worker 中运行，避免拖慢支付通知。历史格式的列名可能不同，可按相应版本处理原始字节。文件摘要和内部汇总都通过后，应用仍需核对商户、账单日期与本地流水。

### 支付和退款通知

```ts
import { V2Notifications } from 'wechatpay-next/v2'

const notifications = new V2Notifications({ mchId, appId, apiV2Key, signType: 'HMAC-SHA256' })
async function handlePayment(rawBody: Uint8Array) {
  try {
    const payment = await notifications.parse({ scenario: 'payment', rawBody })
    await orders.verifyAndCommitOnce(payment)
    return notifications.acknowledge()
  } catch {
    return notifications.reject()
  }
}
```

也可直接使用 `payV2.notifications`。HTTP 框架应限制 XML 正文在 2 MiB 以内并保留原始字节。服务商应从可信配置传入预期的 `subMchId`，可同时传 `subAppId`。SDK 校验[支付通知](https://pay.wechatpay.cn/doc/v2/merchant/4011937152)签名。应用实现 `verifyAndCommitOnce`，核对本地订单、金额和交易状态并幂等入账，可靠持久化后再应答。成功和失败均返回 HTTP 200 和 XML，可用 `new Response(reply.body, reply)` 发送。

[退款通知](https://pay.wechatpay.cn/doc/v2/merchant/4011940955)使用 `scenario: 'refund'`。SDK 解密 `req_info` 并返回退款字段。退款通知通常没有独立签名，应用应按本地退款单号主动查询，核对原交易、退款标识、金额与状态后再更新账务。

### 调用失败

V2 通知错误的 `operation` 为 `v2.notifications.parse`，V3 保留 `notifications.parse`。

V2 默认超时 10 秒，单次可传 `timeout` 和 `signal`，所有请求均不自动重试。通信或业务失败抛出 `V2APIError`，`stage` 分别为 `return_code` 或 `result_code`。仅在 `signed` 为真时将 `code` 作为已验签的错误码。签名不匹配抛出 `SignatureError`。遇到超时、断连、验签失败、付款码支付返回 `USERPAYING` 等情况，应保留原单号查单，避免重复扣款或退款。

## 模块与类型

同一安装包的 ESM 和 CommonJS 入口共享运行时类和声明。V2 和 V3 的资源方法均可解构后调用，例如 `const { get } = pay.transactions`。单独加载 `wechatpay-next/v2` 无需初始化 V3 的 Zod 规则。

封装库可从 `wechatpay-next/v2` 导入 `APIPromise`、`WithResponse` 和 `ResponseInfo`。直接导出客户端资源时，声明文件可引用 `TransactionsResource`、`RefundsResource` 等公共类型。通知参数和 V2 客户端选项用联合类型表达互斥关系，扩展选项时可用 `type Options = V2ClientOptions & { label: string }`。

```js
// ESM
import WeChatPay from 'wechatpay-next'
import { Notifications } from 'wechatpay-next/callbacks'
```

```js
// CommonJS
const { WeChatPay } = require('wechatpay-next')
const { Notifications } = require('wechatpay-next/callbacks')
```

```ts
// TypeScript .mts
import WeChatPay, { type ClientOptions } from 'wechatpay-next'
const connect = (config: ClientOptions) => new WeChatPay(config)
```

```ts
// TypeScript .cts
import SDK = require('wechatpay-next')
const connect = (config: SDK.ClientOptions) => new SDK.WeChatPay(config)
```

## 开发与验证

运行 `pnpm build` 后可用 `node --expose-gc scripts/benchmark-bills.mjs` 测量 10 万条合成资金流水的校验耗时、首次让出事件循环的延迟和进程常驻内存采样值。

主分支推送、标签推送和 PR 都运行验证。发布作业按 npm 渠道排队，稳定版使用 `latest`，预发布使用 `next`。发布前检查归档与版本标签一致，且目标版本高于渠道当前版本。补发较旧版本需要另设维护标签。发布后核对渠道指向，再安装确切版本验证入口。

独立操作预期见 `tests/fixtures/`。修改 `spec/` 后运行 `pnpm api:generate`，同时交付生成代码和索引。执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm test:types`、`pnpm api:check`、`pnpm build`、`pnpm test:pack`。pnpm 的 `saxes@6.0.0` 补丁只修正开发时的声明类型，不修改 XML 解析代码。常规测试禁止外网，仅用合成数据和本地回环服务。验包在临时项目安装依赖，可能访问 npm 仓库。MIT 许可证。
