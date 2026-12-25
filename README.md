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

微信支付 API v3 的 Node.js 服务端 TypeScript SDK。首版面向普通商户，支持 Native、JSAPI 和小程序下单、查单、关单、境内退款、调起签名与支付和退款通知。完整范围见 [API 索引](API.md)。

## 安装

需要 Node.js 22.0.0 或更高版本。在应用项目的根目录执行以下命令，从 [npm][npm-url] 安装已发布的稳定版和 Zod 4。

```sh
npm install wechatpay-next zod@4
```

项目测试使用合成凭据和本地回环服务，尚未做真实商户联调。

## 第一次调用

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
- 客户端配置与请求仅支持已声明字段。未知字段只报告父路径和 `unknown_field`，避免把未受信的字段名写入日志。金额为安全整数分，首版币种为 CNY。公网回调地址使用 HTTPS 且不带查询串和片段。当前不支持专线 HTTP 回调地址。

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

分次退款的累计额由商户数据库约束。`amount.from` 指定账户时不得重复，出资总和应等于本次退款额，部分资金来源需要额外权限。

`isKnownTradeState(value)` 和 `isKnownRefundStatus(value)` 可识别已知状态。查询会保留未来新增的状态值，遇到未知状态请保留待核实状态。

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

`orders.commitOnce` 由应用实现。事务内按通知 ID 去重，核对商户、AppID、订单、交易号、金额和币种，以订单状态条件防止同一交易被多次入账。退款还要核对原交易、退款单和金额。可靠持久化或确认重复后才返回 204，失败返回 500。Fetch 框架可直接使用 `new Response(reply.body, reply)`。成功应答的 `body` 为 `null`，失败应答为 JSON 字符串。Node 示例见下方链接。在 5 秒内完成验证和可靠接收，耗时任务异步处理。应用需要通过查单补偿漏通知。

参见[出站示例](examples/merchant.ts)和[通知与幂等处理示例](examples/notifications.ts)。示例中的内存仓储只用于演示，生产需替换为数据库事务、唯一约束和可靠任务队列。

## 超时、错误与安全

默认总时限 10 秒，覆盖请求、退避和正文读取。单次选项 `timeout`（毫秒）、`signal`、`maxRetries` 覆盖客户端默认值。默认不重试。仅显式开启的只读查询会在临时连接故障或无业务错误的 502、503、504 时重试并重新签名。默认传输使用 Node 原生 HTTP 客户端，每次尝试只发送一次，不跟随重定向，收到 421 也不会重放写请求。自定义传输抛出的未知异常默认不重试，必要时可用 `new ConnectionError(operation, true)` 标示临时故障。超时、断连、取消或验签失败后可能已执行，请用原业务单号核实结果。

| 错误类别                                                          | 处理                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `ConfigurationError`、`PermissionError`、`RequestValidationError` | 核对凭据、权限和字段路径。校验失败不发请求                         |
| `APIError`                                                        | 已验签的平台业务错误。可读取 `code`、`status` 和可选的 `requestId` |
| `HTTPError`                                                       | 跳转、异常状态或未签名的 HTTP 错误。SDK 不使用未验签的业务内容     |
| `SigningError`、`SignatureError`、`ResponseValidationError`       | 核对密钥、报文和时钟，不能把结果当作成功                           |
| `TimeoutError`、`AbortError`、`ConnectionError`                   | 区分总时限、主动取消与网络异常。应用决定何时查询                   |
| `CallbackError`                                                   | 通过 `code` 区分输入、验签、信封、解密和业务资源错误，对外统一失败 |

全部错误继承 `WeChatPayError`。签名时间允许与服务端相差 300 秒，响应及通知上限各为 2 MiB。SDK 默认不记录日志。`onRequest` 只提供操作、尝试次数、耗时和状态。仅向可信实现注入 `transport`，它能看到签名和完整请求。禁止记录密钥、支付凭据、完整 URL、原始报文或用户信息。

## 模块与类型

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

独立操作预期见 `tests/fixtures/`。修改 `spec/` 后运行 `pnpm api:generate`，同时交付生成代码和索引。执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm test:types`、`pnpm api:check`、`pnpm build`、`pnpm test:pack`。常规测试禁止外网，仅用合成数据和本地回环服务。验包在临时项目安装依赖，可能访问 npm 仓库。MIT 许可证。
