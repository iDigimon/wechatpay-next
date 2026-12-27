# wechatpay-next

[![NPM version][npm-image]][npm-url]
[![npm download][download-image]][download-url]

[npm-image]: https://img.shields.io/npm/v/wechatpay-next.svg?style=flat-square
[npm-url]: https://www.npmjs.com/package/wechatpay-next
[download-image]: https://img.shields.io/npm/dm/wechatpay-next.svg?style=flat-square
[download-url]: https://www.npmjs.com/package/wechatpay-next

**wechatpay-next** 是面向 Node.js 服务端的微信支付 SDK，可在 JavaScript 和 TypeScript 中使用。SDK 支持微信支付 API v3 和 API v2，适用于普通商户直连和服务商代特约商户收款。SkillHub 开发者可使用独立的 AI 支付客户端。

SDK 负责参数校验、请求签名、响应验签和通知解密。应用负责保存订单、核对交易归属与金额，并确保重复通知只入账一次。

## 安装

需要 Node.js 22 或更高版本。**本文示例适用于 SDK 2.0.1**。新项目可从[选择客户端](#选择客户端)开始，已有项目请阅读[升级指南](#升级指南)。

**从当前源码安装**　在 SDK 仓库根目录使用 pnpm 12.3.4 构建本地安装包。开发期间可直接使用这个包运行下文示例。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm pack --pack-destination package-output
```

在应用目录里用上一步实际生成的 `.tgz` 路径安装 SDK 和 Zod 4。请将以下示例路径替换为本地文件的绝对路径。

```sh
npm install /path/to/wechatpay-next/package-output/wechatpay-next-2.0.1.tgz zod@4
```

**从 npm 安装**　2.0.1 发布后，在应用目录运行以下命令。

```sh
npm install wechatpay-next@2.0.1 zod@4
```

支持 [ESM 和 CommonJS](#模块与类型)。私钥和 API 密钥只保存在服务端。

## 升级指南

**从 1.2.0 升级**　2.0.1 将凭据、客户端和业务 API 分开。现有客户端和资源路径可以继续使用。以普通商户查单为例，已有的 `WeChatPay` 实例可以直接传给 `OrderAPI`，无需重新加载密钥或更改传输配置。

```ts
import type { WeChatPay } from 'wechatpay-next'
import { OrderAPI } from 'wechatpay-next/v3/api/pay'

export function bindOrders(client: WeChatPay) {
  const orders = new OrderAPI(client)
  // 原调用为 client.pay.transactions({ out_trade_no })
  return (out_trade_no: string) => orders.query({ out_trade_no })
}
```

服务商可将根入口的 `PartnerClient` 传给 `PartnerOrderAPI`。如果改用 `wechatpay-next/v3` 的 `PartnerClient`，构造时传入 `{ credentials, partnerType }`。下载账单或调起医保支付时，请复用申请账单或创建订单的同一客户端。详见[从 1.2.0 升级](CHANGELOG.md#从-120-升级)。

**从 1.1.0 或更早版本升级**　请先按[路径变更表](CHANGELOG.md#从-110-升级)核对 V3 方法名。旧版文档可按版本查阅 [1.2.0](https://github.com/iDigimon/wechatpay-next/blob/v1.2.0/README.md)、[1.1.0](https://github.com/iDigimon/wechatpay-next/blob/v1.1.0/README.md) 和 [1.0.0](https://github.com/iDigimon/wechatpay-next/blob/v1.0.0/README.md)。

## 选择客户端

应用启动时先创建凭据，再用它创建绑定身份的客户端。业务模块只需引入所需的 API 类。同一客户端可以供多个 API 复用，新的客户端会获得独立的下载、仿真或交付状态。

| 接入场景                              | 凭据和客户端的导入路径 | 凭据            | 客户端                                     | 示例                                            |
| ------------------------------------- | ---------------------- | --------------- | ------------------------------------------ | ----------------------------------------------- |
| [API v3 普通商户](#第一次调用-api-v3) | `wechatpay-next/v3`    | `V3Credentials` | `Client`                                   | [订单和退款](examples/v3-entities.ts)           |
| [API v3 合作伙伴](#服务商与子商户)    | `wechatpay-next/v3`    | `V3Credentials` | `PartnerClient`                            | [服务商与平台订单](examples/v3-entities.ts)     |
| [API v2](#api-v2)                     | `wechatpay-next/v2`    | `Credentials`   | `Client`、`PartnerClient`、`SandboxClient` | [直连、服务商和仿真](examples/v2-entities.ts)   |
| [AI 支付 x402](#ai-支付-x402)         | `wechatpay-next/x402`  | `Credentials`   | `Client`                                   | [预下单与一次性交付](examples/x402-entities.ts) |

下文各产品仍包含原有客户端的调用示例。按业务类查找方法，请参阅 [V3 逐项对照](API.md#出站请求)、[V2 业务类](API.md#v2-业务类)和 [x402 订单](API.md#ai-支付-x402)。

### 按业务查找示例

各接口的参数、返回类型、商户权限和证书要求见 [API 索引](API.md)。

- **收款与退款**　[下单与退款](#下单与退款) · [APP 与 H5](#app-与-h5) · [微信内网页与 Native 二维码](#微信内网页与-native-二维码) · [合单支付](#合单支付) · [接收通知](#接收通知)
- **资金与对账**　[分账与回退](#分账与回退) · [商家转账](#商家转账) · [账单下载](#api-v3-账单) · [委托代扣与预扣费通知](#委托代扣与预扣费通知)
- **服务商与平台商户**　[特约商户管理](#特约商户管理) · [开户意愿确认](#商户开户意愿确认) · [平台收付通商户管理](#平台收付通商户管理) · [平台收付通交易与退款](#平台收付通交易分账与退款) · [账户、账单与跨境付款](#平台收付通账户账单与跨境付款)
- **行业与运营**　[医保支付](#医保支付) · [支付分与交通](#支付分与交通) · [微信电子发票](#微信电子发票) · [营销与运营](#营销与运营) · [品牌与会员](#品牌与会员) · [投放与商品券](#投放与商品券) · [消费者投诉](#消费者投诉)
- **存量业务**　[存量接口与迁移](#存量接口与迁移) · [批次转账](#存量批次转账) · [红包与银行卡付款](#存量红包与银行卡付款) · [Native 短链接](#native-短链接)

## 第一次调用 API v3

下面使用 ESM 按商户订单号查询交易。请从应用的安全配置中读取商户号、AppID、证书序列号和密钥文件路径，并将 `orderNo` 设置为下单时使用的商户订单号。导入 SDK 时不会读取文件、环境变量或发起网络请求。

```ts
import { readFileSync } from 'node:fs'
import {
  APIError,
  Client,
  ConfigurationError,
  RequestValidationError,
  V3Credentials,
} from 'wechatpay-next/v3'
import { OrderAPI } from 'wechatpay-next/v3/api/pay'

const platformKeys = [
  { kind: 'publicKey' as const, id: platformKeyId, publicKey: readFileSync(platformPemPath) },
]

try {
  const credentials = new V3Credentials({
    mchId,
    appId,
    merchantSerialNo,
    merchantPrivateKey: readFileSync(merchantKeyPath),
    platformKeys,
  })
  const client = new Client({ credentials })
  const orders = new OrderAPI(client)
  const query = orders.query({ out_trade_no: orderNo }, { timeout: 5_000, maxRetries: 1 })
  const { data, response } = await query.withResponse()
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
- 按微信支付订单号查单可用 `await orders.query({ transaction_id: '1217752501201407033233368018' })`。SDK 从客户端配置的 `mchId` 自动填入 `mchid`。按商户订单号查单时调用 `orders.query({ out_trade_no })`，两种订单号只传一个。普通 `await` 直接返回业务数据。保存同一个 `APIPromise` 后调用 `.withResponse()` 可获得状态码与筛选后的响应头，共用一次执行。
- 客户端配置与请求仅支持已声明字段。未知字段只报告父路径和 `unknown_field`，避免把未受信的字段名写入日志。金额为安全整数分，币种为 CNY。公网回调地址使用 HTTPS 且不带查询串和片段。当前不支持专线 HTTP 回调地址。

### 按产品使用业务类

`OrderAPI` 支持 `query`、`close`、`jsapi`、`native`、`app` 和 `h5`。同一路径的产品可能需要不同的权限和参数模型。例如普通退款和支付分退款可以通过导入别名区分。

```ts
import { RefundAPI } from 'wechatpay-next/v3/api/pay'
import { RefundAPI as ScoreRefundAPI } from 'wechatpay-next/v3/api/pay/score'

// client 可以是新建的 Client，也可以是应用已有的 WeChatPay 实例。
const refunds = new RefundAPI(client)
const scoreRefunds = new ScoreRefundAPI(client)
```

服务商使用自己的签名身份，子商户号按笔传入。平台收付通使用 `wechatpay-next/v3/api/pay/ecommerce` 中的 `PartnerOrderAPI`。普通服务商示例如下。

```ts
import { PartnerClient, V3Credentials } from 'wechatpay-next/v3'
import { PartnerOrderAPI } from 'wechatpay-next/v3/api/pay'

const partner = new PartnerClient({
  credentials: new V3Credentials(partnerConfig),
  partnerType: 'service_provider',
})
const orders = new PartnerOrderAPI(partner)
const order = await orders.query({ sub_mchid: subMerchant, out_trade_no: orderNo })
```

本地调起继续使用 `client.frontend`，通知解析从 `wechatpay-next/callbacks` 导入。密钥轮换时创建新凭据和客户端。已申请的文件须在有效期内由原客户端完成下载，即使两个客户端使用同一凭据也不能转移授权。详见[文件下载对照](API.md#动态文件下载)。

### V3 路径与调用方法

本节和后续产品示例使用根入口的 `WeChatPay`、`PartnerClient` 和原有的 V2 路径客户端。V3 和 V2 的这些方法按请求路径组织。V3 省略 `/v3/`，后续路径段用点连接，多词段用小驼峰。商户号、订单号等动态值通过参数传入。客户端实例分别记作 `client`（直连）和 `partner`（服务商）。

| 操作       | 请求路径                                                      | SDK 调用                                                |
| ---------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| 直连下单   | `POST /v3/pay/transactions/jsapi`                             | `client.pay.transactions.jsapi(params)`                 |
| 直连查单   | `GET /v3/pay/transactions/out-trade-no/{out_trade_no}`        | `client.pay.transactions({ out_trade_no })`             |
| 直连关单   | `POST /v3/pay/transactions/out-trade-no/{out_trade_no}/close` | `client.pay.transactions.close({ out_trade_no })`       |
| 服务商下单 | `POST /v3/pay/partner/transactions/jsapi`                     | `partner.pay.partner.transactions.jsapi(params)`        |
| 申请退款   | `POST /v3/refund/domestic/refunds`                            | `client.refund.domestic.refunds.create(params)`         |
| 查询退款   | `GET /v3/refund/domestic/refunds/{out_refund_no}`             | `client.refund.domestic.refunds.get({ out_refund_no })` |

普通支付和合单支付可直接调用 `client.pay.transactions(params)` 或 `client.combineTransactions(params)` 查单，SDK 根据传入的单号选择查询路径。同一资源支持多种操作时，方法名用 `create`、`get`、`list` 等区分。平台收付通、支付分和交通退款等共用路径按产品区分参数与返回值，见 [API 索引](API.md#出站请求)。

## 下单与退款

下单前先保存商户订单号。JSAPI 与小程序共用下单方法，付款人的 OpenID、下单 AppID 和调起 AppID 应一致。

```ts
const params = {
  description: '示例商品',
  out_trade_no: orderNo,
  notify_url: 'https://merchant.example/notify/payment',
  amount: { total: 125 },
}
const { prepay_id } = await client.pay.transactions.jsapi({ ...params, payer: { openid } })
const launch = await client.frontend.payment({ channel: 'miniapp', prepay_id })
// 只把 launch 交给小程序。公众号页面改用 channel: 'jsapi'。

// Native 是另一笔订单。应用将 code_url 转换成二维码展示给用户。
const { code_url } = await client.pay.transactions.native({ ...params, out_trade_no: otherOrderNo })
```

`time_expire` 需包含秒和时区，例如 `2030-10-10T12:45:00+08:00`。服务端返回的 `prepay_id` 与调起接口共用校验规则。调起参数在本地生成。支付结果以[服务端通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791861)或主动查单为准。仅关闭已确认未支付的订单，`await client.pay.transactions.close({ out_trade_no })` 成功返回 `undefined`，HTTP 状态为 204。

```ts
// 已核实原订单已支付 125 分，数据库中已为本次 50 分退款保留额度和退款单号。
const accepted = await client.refund.domestic.refunds.create({
  out_trade_no: orderNo,
  out_refund_no: refundNo,
  notify_url: 'https://merchant.example/notify/refund',
  amount: { total: 125, refund: 50, currency: 'CNY' },
})
// 在后续核实任务中按原单号查询，避免频繁轮询。
const current = await client.refund.domestic.refunds.get({ out_refund_no: refundNo })
```

[申请退款](https://pay.wechatpay.cn/doc/v3/merchant/4012791862)成功表示受理。结合查询与退款通知确认最终状态。申请未收到 200 或结果不明时，保留退款额度并按原退款单号核实。429 限频时退款可能仍在受理，[示例](examples/merchant.ts)默认等待 60 秒再查一次，生产环境可用持久化任务安排补查。核对原交易标识、退款单号、总额、退款额和币种，冲突或查询失败时保持待核实状态，切勿换号重提。详见[退款最佳实践](https://pay.wechatpay.cn/doc/v3/merchant/4014959631)。

分次退款的累计额由商户数据库约束。`amount.from` 指定账户时不得重复，出资总和应等于本次退款额。SDK 对申请和返回的出资明细按账户核对，顺序可以不同。补查时可从根入口导入 `matchesRefundAmount`，用 `matchesRefundAmount(saved.amount, result.amount)` 对比总额、退款额和币种。只有两边都提供 `from` 时才能核对分配。若原响应校验失败，补查又缺少已指定的出资明细，[退款示例](examples/merchant.ts)会保留待核实状态。

V3 请求文本只接受占用 1 至 3 个 UTF-8 字节的字符。四字节字符和不完整的代理项会在发送前触发 `RequestValidationError`，可通过 `field` 定位。关单遇到 `ORDERPAID` 或 `TRADE_ERROR` 时，示例按原单号补查，无法确认终态时抛出原错误。

`isKnownTradeState(value)` 和 `isKnownRefundStatus(value)` 可识别已知状态。查询会保留未来新增的状态值，遇到未知状态请保留待核实状态。

查单成功状态 `SUCCESS` 必须带有非空的微信支付交易号。下例用 `isPaidTransaction` 检查状态、交易号、正整数总金额和人民币币种。金额信息不全时保留待核实状态。核对本地订单并完成幂等处理后才能入账。

```ts
import { isPaidTransaction } from 'wechatpay-next'

const order = await client.pay.transactions({ out_trade_no: orderNo })
if (isPaidTransaction(order)) {
  // 由应用在事务内核对本地商户、应用、单号、交易号、金额和币种。
  await orders.verifyAndCommitOnce(order)
}
```

### APP 与 H5

[APP 下单](https://pay.weixin.qq.com/doc/v3/merchant/4013070347.md)后，在服务端生成调起参数。下例的 `order` 包含已保存的 `out_trade_no`、`description`、`notify_url` 和 `amount`。

```ts
const { prepay_id } = await client.pay.transactions.app(order)
const launch = await client.frontend.payment({ channel: 'app', platform: 'ios', prepay_id })
```

`platform` 可选 `ios`、`android` 或 `harmony`。签名原文使用原始 `prepay_id`。客户端使用 `sign`，iOS 取 `package`，Android 与鸿蒙取 `packageValue`。[服务商 APP](https://pay.weixin.qq.com/doc/v3/partner/4013080233.md)下单传 `sub_mchid`。用子商户应用时下单另传 `sub_appid`，调起时同时传这两个值。用服务商应用调起时两者都省略。

[H5 下单](https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md)直连用 `client.pay.transactions.h5`，服务商用 `partner.pay.partner.transactions.h5` 并传 `sub_mchid`。`scene_info.payer_client_ip` 填真实客户端 IP，`scene_info.h5_info.type` 按实际场景填 `Wap`、`iOS` 或 `Android`。返回的 `h5_url` 有效期 5 分钟。保持原链接及查询串不变，指定回跳页面时仅追加 `&redirect_url=` 和经过 `encodeURIComponent` 编码的可信地址。回跳后按本地订单查单，客户端调起结果不能作为入账依据。见 [APP 与 H5 示例](examples/channels.ts)。

### 异常退款

用原 `out_refund_no` 调用 `refund.domestic.refunds.get`，确认状态为 `ABNORMAL` 并核对原交易与金额后，再调用 `refund.domestic.refunds.applyAbnormalRefund`。传入微信支付退款号 `refund_id`、原商户退款单号 `out_refund_no` 和 `type`。服务商另传 `sub_mchid`。

- `USER_BANK_CARD` 需提供 `bank_type`、`bank_account` 和 `real_name`。服务端传明文，SDK 用当前出站平台材料加密卡号和姓名。禁止记录敏感字段。
- `MERCHANT_BANK_CARD` 退至商户银行卡，省略上述三个用户字段。结果不明时按原退款单号补查。见[异常退款处理示例](examples/security.ts)。

### 微信内网页与 Native 二维码

公众号网页使用 [JS-SDK](https://pay.weixin.qq.com/doc/v3/merchant/4054250943.md) 时，服务端调用 `await client.frontend.chooseWXPay({ prepay_id })`，返回小写 `timestamp`、`nonceStr`、`package`、`signType` 和 `paySign`。[服务商](https://pay.weixin.qq.com/doc/v3/partner/4054250946.md)用子商户应用下单时还传入原 `sub_appid`。网页另行取得同一应用的页面签名，在 `wx.config` 声明接口，等 `wx.ready` 后调用 `wx.chooseWXPay`，见[网页示例](examples/channels.ts)。直接调用 JSBridge 和小程序支付仍用 `frontend.payment` 的 `timeStamp`。前端回调只触发原单确认，履约依据服务端查单或已验签通知。

[Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791877.md) 把 `code_url` 原样生成二维码，保留 `/bizpayurl` 或 `/bizpayurl/up` 和原查询串。不要拼接参数、替换域名或将含支付凭据的链接写入日志。

## 服务商与子商户

服务商使用具名导出 `PartnerClient`。配置中的 `mchId`、`appId`、证书序列号和私钥都属于服务商。SDK 按接口注入 `sp_mchid` 和 `sp_appid`。子商户由服务商代调用，无需向子商户分发私钥。请先确认产品权限、子商户授权和应用绑定。

`partnerType` 默认为普通服务商（`service_provider`）。平台商户使用 `platform`，通过[平台收付通专用入口](#平台收付通交易分账与退款)下单。两种身份都可查单、关单和申请账单。查单时可使用商户订单号或微信订单号。身份不匹配时，SDK 会在发送前抛出 `PermissionError`。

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
const { prepay_id } = await partner.pay.partner.transactions.jsapi({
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
const order = await partner.pay.partner.transactions({ sub_mchid, out_trade_no: orderNo })
```

**跨子商户统一发号。** [商户订单号](https://pay.wechatpay.cn/doc/v3/partner/4012738519)在同一服务商商户号下唯一，[商户退款单号](https://pay.wechatpay.cn/doc/v3/partner/4012739034)在服务商系统内唯一。建议数据库分别为 `(sp_mchid, out_trade_no)` 和 `(sp_mchid, out_refund_no)` 建立唯一约束。两家子商户使用同一服务商时也不能各自从相同的编号开始。应用仍须保存 `sub_mchid` 并在查询、授权和入账时核对归属。

- [JSAPI 和小程序下单](https://pay.wechatpay.cn/doc/v3/partner/4012738519)的 `payer` 只传一种 OpenID。使用子商户应用时传 `sub_appid` 和 `payer.sub_openid`，调起时传相同的 `sub_appid`。使用服务商应用时传 `payer.sp_openid`，调起时省略 `sub_appid`。Native 下单传 `sub_mchid`，无需 `payer`。
- 普通订单每次下单、查单、关单、[申请退款](https://pay.wechatpay.cn/doc/v3/partner/4012739034)和[查询退款](https://pay.wechatpay.cn/doc/v3/partner/4012739043)都传 `sub_mchid`。例如 `partner.refund.domestic.refunds.get({ sub_mchid, out_refund_no })`。退款接口可能不回传子商户号，应用应按服务商号、子商户号和原单号隔离订单与退款记录。
- 服务商为有权限的预付订单申请退款时可传 `funds_account: 'PREPAID'`。普通商户不能使用这个值。
- 一个客户端可以并发服务多家子商户。请按服务端授权关系确定子商户号，避免直接使用前端传来的商户标识。服务商与普通商户客户端互相独立。

## 特约商户管理

按签名凭据的实际归属设置 `partnerType`，不要让外部请求选择身份。下表列出不同身份可调用的特约商户管理接口。微信支付还会检查产品权限和受理关系。

| `partnerType`                                                      | 可调用的管理接口                                     |
| ------------------------------------------------------------------ | ---------------------------------------------------- |
| `service_provider`（默认）                                         | 文件和视频上传、进件、银行与支行、结算账户、管控查询 |
| `platform`（平台商户）                                             | 结算账户、不活跃商户身份核实                         |
| `channel`、`bank`、`payment_institution`（渠道商、银行、支付机构） | 管控查询、[商户开户意愿确认](#商户开户意愿确认)      |

### 资料上传和进件

```ts
// 使用前文的 partner。服务端已验证文件来源、类型和所属商户。
const { media_id } = await partner.merchant.media.upload({
  filename: 'license.jpg',
  file: licenseBytes,
})
const applications = partner.applyment4sub.applyment
// 提交前先持久化唯一的 business_code，按主体和场景组装 SubApplicationCreateParams。
const input = buildApplication(business_code, media_id)
const { applyment_id } = await applications.create(input)
await saveApplicationId(business_code, applyment_id)
const status = await applications.get({ applyment_id })
```

- [文件上传](examples/partner-media.ts)传 `Uint8Array` 或 `Buffer`，文件名含后缀且不含路径。JPG/JPEG、PNG、BMP 和[视频](https://pay.weixin.qq.com/doc/v3/partner/4012761084.md)上限为 5 MiB。视频使用 `merchant.media.videoUpload`。[进件上传正文](https://pay.weixin.qq.com/doc/v3/partner/4012760490.md)的 `file` 条目还允许最大 7.5 MiB 的 PDF，文件名说明仍只列图片。仅在业务明确接受 PDF 时使用。SDK 检查后缀和大小，计算 SHA-256，用 `meta` 的 JSON 原文签名并发送 multipart。文件内容与用途由业务方确认。
- [提交进件](https://pay.weixin.qq.com/doc/v3/partner/4012719997.md)时，资料字段使用上传返回的 `media_id`，禁止填路径或 URL。联系人、证件持有人、受益人、开户人等需加密的字段传明文，SDK 在签名前完成加密。不要记录资料、账户、签约链接及驳回详情。进件账号按[开户行长度表](https://pay.weixin.qq.com/doc/v3/partner/4012082813.md)校验。优惠费率分别使用 `debit_activities_rate`、`credit_activities_rate`，已停用的 `activities_rate` 不再接受。
- [补查进度](examples/sub-applications.ts)时只传 `applyment_id` 或 `business_code` 之一。超过安全整数范围的单号返回十进制字符串，原样保存和传回。提交超时用 `applyment4sub.applyment.get({ business_code })` 补查。核对两种编号及已绑定的子商户，仅 `APPLYMENT_STATE_FINISHED` 表示完成。待签约与开通权限中也可能已有商户号。按[查询字段表](https://pay.weixin.qq.com/doc/v3/partner/4012697052.md)仅驳回状态接受 `audit_detail`。

### 结算账户与身份核实

1. 通过 `partner.capital.capitalLhh.banks.personalBanking` 或 `partner.capital.capitalLhh.banks.corporateBanking` 查询开户银行。若 `need_bank_branch` 为真，带 `bank_alias_code` 和 `city_code` 调用 `partner.capital.capitalLhh.banks.branches`。翻页保留原筛选条件，按 `offset` 和 `limit` 递进。见[银行和支行示例](examples/partner-banks.ts)。
2. [修改结算账户](examples/sub-settlement.ts)使用 `apply4sub.subMerchants.modifySettlement`。银行账号传数字字符串，最多 32 位，保留前导零。账号和可选户名由 SDK 加密。“其他银行”须在支行全名与联行号中选一项。保存 `sub_mchid` 和 `application_no`，用 `apply4sub.subMerchants.application.get` 查询审核状态，再用 `apply4sub.subMerchants.settlement.get` 核对生效账户的验证状态。响应中的账户信息已掩码。审核中禁止重复提交。
3. [不活跃商户身份核实](examples/inactive-verifications.ts)按[支持商户表](https://pay.weixin.qq.com/doc/v3/partner/4012471357.md)仅对 `new PartnerClient({ ...credentials, partnerType: 'platform' })` 开放。`compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid })` 只表示受理。用 `compliance.inactiveMerchantIdentityVerification.merchants.verifications.get({ sub_mchid, verification_id })` 补查，仅 `SUCCESS` 表示通过。超时未取得申请号或核实单号时保留提交记录，先人工核实。

### 经营管控和订阅通知

`partner.mchOperationManage.merchantLimitations.get({ sub_mchid })` 查询受限能力和解除方式。返回的 `mchid` 指被查询的子商户。延迟管控的预计时间不代表已生效。

先在合作伙伴平台[订阅并调试接收地址](https://pay.weixin.qq.com/doc/v3/partner/4016022264.md)。用可信路由指定 `partner_merchant_notify`，由 SDK 验签和解密 `MERCHANT_NOTIFY.NOTIFY`。固定子商户用 `forSubMerchant` 绑定，缺少或不匹配 `message_content.merchant_code` 时拒收。按服务商与通知 ID 幂等落库后应答。管控或解除消息可能乱序，按实际订阅主题和 `business_code` 关联管控单，补查当前状态。见[地址调试、入库与补查示例](examples/merchant-subscription.ts)。

## 商户开户意愿确认

[开户意愿确认](https://pay.weixin.qq.com/doc/v3/partner/4012064820.md)用于核实商户主体身份和真实开户意愿。先通过银行或支付机构取得实际门店的特约商户号。已有商户可先用 `apply4subject.applyment.merchants.state` 核实是否已授权。对本次新申请，[接入准备第 3.8 节](https://pay.weixin.qq.com/doc/v3/partner/4012064824.md)要求**申请单审核通过且对应商户号已授权**。

仅下表中的三种身份可调用 [`partner.apply4subject.applyment`](API.md#商户开户意愿确认)。默认普通服务商、平台商户和清算机构在发送前收到 `PermissionError`，直连客户端不提供此入口。调用资格由微信支付核定，已验签的 403 `NO_AUTH` 应核对产品权限与受理关系。

| 签名方   | `partnerType`         | 提交时的 `channel_id`          |
| -------- | --------------------- | ------------------------------ |
| 渠道商   | `channel`             | 省略，使用渠道商自身凭据签名   |
| 银行     | `bank`                | 必须填写该银行下属的渠道商户号 |
| 支付机构 | `payment_institution` | 必须填写该机构下属的渠道商户号 |

`mchId`、API 证书序列号和商户私钥均属于实际签名方，另需微信支付公钥或平台证书。办理开户意愿确认无需 AppID。查询和撤销不传 `channel_id`。从服务端记录中取出申请、渠道商和门店的绑定，避免让外部请求决定签名身份。

```ts
import { PartnerClient } from 'wechatpay-next'

// 以下以已保存申请的渠道商为例。credentials 含签名凭据与验签材料。
const partner = new PartnerClient({ ...credentials, partnerType: 'channel' })
const api = partner.apply4subject.applyment
const review = await api.get({ business_code })
const confirmed =
  review.applyment_state === 'APPLYMENT_STATE_PASSED' &&
  (await api.merchants.state({ sub_mchid })).authorize_state === 'AUTHORIZE_STATE_AUTHORIZED'
```

### 提交资料与补查

- [提交申请](https://pay.weixin.qq.com/doc/v3/partner/4012722388.md)用 `create(input)`。每个签名商户号最多 5 QPS。先持久化唯一的 `business_code` 和原始申请，编号仅允许 1 至 128 位字母、数字和下划线。可通过 `addition_info.confirm_mchid_list` 指定至多 20 个待确认商户号，逐户核对授权。申请主体本身的金融资质与调用身份分别校验。
- 联系人、证件及受益人敏感字段传明文，SDK 使用指定的微信支付公钥或平台证书加密，发送 `Wechatpay-Serial` 并对密文签名。证件有效期按专页传 JSON 数组字符串，例如 `JSON.stringify(['2020-01-01', '长期'])`。最新提交页已提示 `identification_info.owner` 和 `ubo_info_list` 即将下线，新申请无需填写。
- **材料上传须单独核实权限。** [配套图片上传](https://pay.weixin.qq.com/doc/v3/partner/4012760509.md)复用 `merchant.media.upload`，该页仅列普通服务商。SDK 保持原权限。请向微信支付确认当前签名主体可使用的材料来源和 MediaID 归属，勿借用其他身份或跨账号复用材料。
- 成功后保存返回的 `applyment_id`。超出安全整数范围的编号用十进制字符串原样往返。提交结果不明时按原 `business_code` [查询审核结果](https://pay.weixin.qq.com/doc/v3/partner/4012697715.md)。查询上限为每商户号 20 QPS，[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4012064832.md)建议每 5 分钟查一次。查询和撤销都支持传任一编号或同一原单的两个编号。
- 待确认联系人、待账户验证和审核通过时，按状态引导对应人员扫码。若已冻结，先核实原因和指定联系人。仅向获授权的人展示 `qrcode_data`，勿记录原码、个人资料或驳回详情。[小程序码有效期为 30 天](https://pay.weixin.qq.com/doc/v3/partner/4016644196.md)。示例从首次提交起保守计时，到期转人工核实。
- 已驳回需修改材料或确认码已过期时，先核实[撤销条件](https://pay.weixin.qq.com/doc/v3/partner/4012697627.md)和授权，再调用 `cancel`。成功返回 HTTP 204。撤销结果不明时复查原单，确认作废后再按要求换号。SDK 不自动重放提交或撤销。审核通过后仍需[按商户号查授权](https://pay.weixin.qq.com/doc/v3/partner/4012467549.md)。

见[单门店申请、补查和撤销示例](examples/opening-confirmations.ts)，包括提交前去重、处理八种审核状态和断连后的原单核对。

## 存量接口与迁移

标有 `@deprecated` 的接口仅供已有相关业务和权限的商户使用。新接入请按下表选择替代方案。SDK 不探测生产权限，不自动重放写请求，也不在新旧流程之间自动切换。完整路径、角色与下线记录见 [API 索引](API.md#存量接口与迁移)。

| 业务             | 老系统可用的 SDK 入口                                                                       | 新接入与限制                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 支付有礼         | 普通商户和普通服务商使用 `marketing.payGiftActivity`                                        | 旧入口自 2025-12-01 起逐步停止新增，优先评估[投放计划](#设置投放计划)                                                   |
| 商户平台处置通知 | 普通服务商、渠道商、银行及支付机构可查询、删除旧地址，解析 3 种旧事件                       | 创建、修改已下线。新接入使用[合作伙伴订阅](#经营管控和订阅通知)                                                         |
| 平台收付通旧流程 | 分别使用 `ecommerce.account.cancelApplications` 注销、`mchOperate.risk.withdrawlApply` 提现 | [旧流程将逐步下线](https://pay.weixin.qq.com/doc/v3/partner/4018153750.md)，新申请优先使用[一体化注销提现](#注销与提现) |

### 支付有礼

[普通商户公告](https://pay.weixin.qq.com/doc/v3/merchant/4012064295.md)和[服务商公告](https://pay.weixin.qq.com/doc/v3/partner/4012072117.md)说明，存量在投活动保留至生效期结束。各接口专页仍有成功响应，但无法据此判断某个商户能否继续创建。已由摇优惠覆盖的活动应[复用投放计划](https://pay.weixin.qq.com/doc/v3/partner/4055251397.md)。普通商户不要改用服务商身份绕过权限。

```ts
// client 是原创建方的 WeChatPay 或普通服务商 PartnerClient。
const gifts = client.marketing.payGiftActivity.activities
const activity = await gifts.get({ activity_id })
const merchants = await gifts.merchants.list({ activity_id, offset: 0, limit: 50 })
const goods = await gifts.goods.list({ activity_id, offset: 0, limit: 50 })
```

- `marketing.payGiftActivity.activities.list` 按页查询活动，`offset` 是页码，`limit` 最大 100。名称支持模糊查询。核对原 `out_request_no`、创建商户和归属商户，再使用活动 ID。活动详情可能省略完整发券名单。
- 仍具权限时，`marketing.payGiftActivity.uniqueThresholdActivity` 的商户请求号按商户号、日期和流水组成。单券填 1 张，礼包填 3 至 5 张并提供缩略图。活动最长 90 天，另核实库存、同品牌关系、商家券有效期与使用场景。营销图片用 `marketing.favor.media.imageUpload`。服务商接口不自行补入 `sub_mchid`。
- `marketing.payGiftActivity.activities.merchants.add` 和 `marketing.payGiftActivity.activities.merchants.delete` 保留各自的变更单号。新增即使返回 HTTP 200 也要核对 `invalid_merchant_id_list`。删除后核对完整分页名单。`marketing.payGiftActivity.activities.terminate` 使用空正文 POST，终止前核对活动归属。超时或结果不明时只补查，禁止直接重复操作。见[活动核对与发券名单变更](examples/pay-gift.ts)。

### 商户平台处置通知

[创建](https://pay.weixin.qq.com/doc/v3/partner/4012471333.md)与[修改](https://pay.weixin.qq.com/doc/v3/partner/4012471330.md)专页已明确下线，列明 HTTP 400 和 `INVALID_REQUEST`。该错误码还有其他含义。SDK 不提供这两个方法。仍有存量配置时，用 `partner.merchantRiskManage.violationNotifications.get({})` [查询地址](https://pay.weixin.qq.com/doc/v3/partner/4012471327.md)。已验签的 404 `NOT_FOUND` 可确认不存在，成功回包省略 `notify_url` 时仍须核实。**删除后无法通过旧接口恢复**，只在核对原地址、覆盖范围和停用授权后调用 `merchantRiskManage.violationNotifications.delete({})`。见[核对与停用示例](examples/legacy-violation-address.ts)。

```ts
// 在受信任的旧回调路由中使用原始字节，接收方凭据和子商户号取自服务端。
const notice = await notifications.forSubMerchant(subMchId).parse({
  scenario: 'partner_legacy_violation',
  headers,
  rawBody,
})
const { record_id, sub_mchid } = notice.plaintext
```

[旧通知](https://pay.weixin.qq.com/doc/v3/partner/4012079216.md)有处罚 `VIOLATION.PUNISH`、拦截 `VIOLATION.INTERCEPT` 和申诉 `VIOLATION.APPEAL`。按接收方和通知 ID 幂等落库，关联子商户、事件和 `record_id`，保留同一记录的后续进展。5 秒内完成验签、解密和持久化后用 `acknowledge()` 返回 204。失败用 `reject()`，重试可持续 48 小时。不要记录公司名称或处罚明文。

另设入口接收 `partner_merchant_notify`。官方[订阅指引](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md)确认新增管控流水可触发补查，未确认覆盖每一次拦截或申诉进度。用订阅的 `business_code` 关联 `limitation_case_id`，勿套用旧 `record_id`。[申诉成功后仍须确认管控实际解除](https://pay.weixin.qq.com/doc/v3/partner/4016550707.md)。见[两种通知并行接收与合并补查](examples/legacy-violation.ts)。

### 平台收付通旧版注销和提现

[存量示例](examples/legacy-cancellation.ts)要求先保存申请、核实授权和余额，再按原单查证。下表按各专页“支持商户”栏限制身份。特别注意提交注销和查询注销的角色不同，须使用实际获授权且能核实同一原单的客户端，不能临时修改角色配置。

| 服务商或平台客户端方法                        | `partnerType`                    | 使用要求                                                                                                                                                                                               |
| --------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ecommerce.account.cancelApplications.media`  | `platform` 或 `service_provider` | [申请书专用上传](https://pay.weixin.qq.com/doc/v3/partner/4012691710.md)，JPG、BMP、PNG，不超过 2 MiB。SDK 对 `file_name`、`file_digest` 组成的原始 meta 签名                                          |
| `ecommerce.account.cancelApplications.create` | `platform`                       | [提交注销](https://pay.weixin.qq.com/doc/v3/partner/4012476217.md)须分别提供平台与二级商户的申请书。普通余额按[常见问题](https://pay.weixin.qq.com/doc/v3/partner/4015943239.md)先行处理               |
| `ecommerce.account.cancelApplications.get`    | `service_provider`               | [查注销进度](https://pay.weixin.qq.com/doc/v3/partner/4012476223.md)用 `out_apply_no`。只有 `CANCEL_SUCCESS` 表示已注销                                                                                |
| `mchOperate.risk.withdrawlApply.create`       | `platform`                       | [提交注销后提现](https://pay.weixin.qq.com/doc/v3/partner/4012488950.md)仅用于符合受限提现条件且已注销的二级商户。金额为分，先核对出款子账户可用余额、收款主体和函件。SDK 加密户名、账号和证件信息     |
| `mchOperate.risk.withdrawlApply.get`          | `platform`                       | [商户提现申请单号](https://pay.weixin.qq.com/doc/v3/partner/4012476164.md) `out_request_no` 与[微信支付单号](https://pay.weixin.qq.com/doc/v3/partner/4012778400.md) `applyment_id` 二选一，均为字符串 |

```ts
const cancellation = await provider.ecommerce.account.cancelApplications.get({ out_apply_no })
const withdrawal = await platform.mchOperate.risk.withdrawlApply.get({ out_request_no })
const state = withdrawal.withdrawl_apply.state
```

注销完成后不自动发起提现。提现证明材料使用[通用图片上传](https://pay.weixin.qq.com/doc/v3/partner/4012760432.md)，与注销申请书分开。提交错误、断连或缺少可核对单号时保留原申请和资金预留。补查原单，不换号，不向新接口再次提交。`withdrawl_apply` 保留官方拼写。`PASSED` 表示付款执行中，`PAY_SUCCEED` 之后仍可能出现 `BANK_REFUNDED`，应核对原单、账户和银行流水。

## 平台收付通商户管理

用 `PartnerClient` 管理平台二级商户。按凭据实际开通的权限设置 `partnerType`。SDK 会在发送前检查身份，微信支付还会核验平台与商户的绑定关系。各接口的权限要求见 [API 索引](API.md#平台收付通商户管理)。

| 资源                                     | 方法                      | 可调用身份                    |
| ---------------------------------------- | ------------------------- | ----------------------------- |
| `ecommerce.applyments`                   | `create`、`get`、`revoke` | 平台商户 `platform`           |
| `ecommerce`                              | `subjectSubMerchants`     | 平台商户                      |
| `ecommerce.account.applyCancelWithdraw`  | `validateCancel`          | 普通服务商 `service_provider` |
| `ecommerce.account.applyCancelWithdraw`  | `create`、`get`           | 平台商户                      |
| `mchAlterApply.mchSubjectAlterApplyment` | `create`、`get`、`revoke` | 普通服务商、平台商户          |

### 二级商户进件

```ts
import { PartnerClient } from 'wechatpay-next'

const platform = new PartnerClient({ ...platformConfig, partnerType: 'platform' })
const applications = platform.ecommerce.applyments

// 先持久化本次申请的 out_request_no、资料快照和发送标记。只在首次提交时调用。
const accepted = await applications.create(application)
const row = await applications.get({ applyment_id: accepted.applyment_id })
if (row.out_request_no !== application.out_request_no) throw new Error('进件申请不匹配')
if (row.applyment_state === 'FINISH' && row.sub_mchid) {
  await saveMerchantOnce(row.out_request_no, row.sub_mchid)
}
```

- [二级商户进件](https://pay.weixin.qq.com/doc/v3/partner/4012713017.md)使用 `/v3/ecommerce/applyments/` 和 `out_request_no`。普通服务商特约商户进件仍用 `applyment4sub.applyment` 和 `business_code`。两者的参数结构不同。
- 按主体类型提供证照、受益人、账户和联系人，店铺链接与二维码二选一。`business_time`、`qualifications`、`business_addition_pics` 按官方请求示例传 JSON 数组字符串。商户简称最多 64 个 UTF-8 字节。[文件上传](https://pay.weixin.qq.com/doc/v3/partner/4012760432.md)和[银行与支行](examples/partner-banks.ts)沿用普通服务商入口，须确认材料和商户的归属。平台商户可复用 [结算账户接口](examples/sub-settlement.ts) 管理结算账户。
- 提交超时或断线时，用 `ecommerce.applyments.get({ out_request_no })` 查原申请。查询与撤销均可在业务编号、微信申请单号中选一个。微信申请单号是 int64，超过安全整数范围时用十进制字符串保存和传递。驳回后以同一业务编号提交修订资料会覆盖原申请。
- `ACCOUNT_NEED_VERIFY` 时，SDK 在验签和核对申请单后解密汇款验证的付款户名和卡号。`NEED_SIGN` 时可能已分配商户号，仍需确认入驻完成。[撤销](https://pay.weixin.qq.com/doc/v3/partner/4015616720.md)仅允许资料校验中、待账户验证、审核中、已驳回、待签约或已冻结。见[进件与撤销补查示例](examples/ecommerce-applications.ts)。

### 主体查询和修改

`platform.ecommerce.subjectSubMerchants({ organization_type, cert_number, offset, limit })` [分页查询](https://pay.weixin.qq.com/doc/v3/partner/4033742105.md)当前平台下仍有绑定且未注销的子商户。每页默认 20 条，最多 200 条。暂无签约时间时 `sign_time` 为空字符串。翻页时保留原始主体条件，见 [listSubjectMerchants](examples/ecommerce-cancellations.ts)。

[修改主体](https://pay.weixin.qq.com/doc/v3/partner/4014090649.md)时可选择全部资料、经营证件或受益所有人。查询使用 `mchAlterApply.mchSubjectAlterApplyment.get({ apply_id })` 或 `mchAlterApply.mchSubjectAlterApplyment.get({ merchant_code, out_request_no })`。创建应答可省略 `apply_id`，且按单号查询最多支持 32 个字符，缺少单号或单号过长时沿用原商户号和业务编号查询。编辑中、审核中、已驳回的申请才可撤销。撤销返回 HTTP 200 时仍可能收到 `result: 'FAIL'`，需再次查询确认。见[主体变更示例](examples/ecommerce-subject-changes.ts)。

### 注销与提现

按[注销提现新流程](https://pay.weixin.qq.com/doc/v3/partner/4018153750.md)分别核实注销资格、商户意愿和资金清退结果。历史申请另用[旧流程](#平台收付通旧版注销和提现)查证，两套单号与申请流程相互独立。

1. [资格校验](https://pay.weixin.qq.com/doc/v3/partner/4016420099.md)的角色栏标明普通服务商，调用 `partner.ecommerce.account.applyCancelWithdraw.validateCancel({ sub_mchid })`。首次注销示例仅在商户状态为 `NORMAL`、结果为 `ALLOW_CANCEL_WITHDRAW` 且没有阻塞原因时继续。余额为查询时的快照。
2. 平台商户用 `platform.ecommerce.account.applyCancelWithdraw.create(params)` [提交申请](https://pay.weixin.qq.com/doc/v3/partner/4013892756.md)。先锁定商户、复核授权并保存唯一的 `out_request_no`。申请提现时传 `withdraw: 'APPLY_WITHDRAW'` 和 `payee_info`，对私收款还需证件资料。按主体、证照状态及是否再次提现核实材料要求。
3. 用 `ecommerce.account.applyCancelWithdraw.get({ out_request_no })` 或 `ecommerce.account.applyCancelWithdraw.get({ applyment_id })` 补查。这里的微信单号是字符串。只在 `WAITING_MERCHANT_CONFIRM` 时向已授权人员展示确认链接。`REVOKED` 表示申请已撤销，`CANCELED` 表示商户已注销，不能回退到可交易状态。
4. 涉及提现时，即使 `cancel_state` 为 `FINISH`，也要核对 `withdraw_state` 和各账户打款结果。银行退票或异常入金后的再次提现需单独核实并补充材料。见[资格校验、预占与查单示例](examples/ecommerce-cancellations.ts)。

**敏感信息与重试**　将需加密的姓名、证件号、住址和银行账号作为明文参数传入服务端 SDK。SDK 按接口字段表加密，主体列表的证件号也会在进入 GET 查询串前加密。请求加密与 `Wechatpay-Serial` 使用同一份平台材料。不要记录完整 URL、签约链接、账户信息或原始报文。提交与撤销均不自动重放。示例中的进程内标记只用于演示，生产环境须以持久化记录、唯一约束和事务处理并发及重启恢复。

## 平台收付通交易、分账与退款

用 `PartnerClient` 接入。根据签名方的身份设置 `partnerType`，并核实产品权限及与二级商户的绑定关系。下表的请求均由对应的合作伙伴商户号签名。

| 入口                                                                                     | 可调用身份           | 用途                           |
| ---------------------------------------------------------------------------------------- | -------------------- | ------------------------------ |
| `pay.partner.transactions.ecommerce.jsapi` 等渠道方法                                    | 平台商户             | 普通支付下单                   |
| `pay.partner.transactions.ecommerce(params)`、`pay.partner.transactions.ecommerce.close` | 平台商户、普通服务商 | 普通支付查单和关单             |
| `combineTransactions.ecommerce.jsapi` 等渠道方法                                         | 平台商户、普通服务商 | 合单下单                       |
| `combineTransactions.ecommerce(params)`、`combineTransactions.ecommerce.close`           | 平台商户、普通服务商 | 合单查询和关闭                 |
| `ecommerce.profitSharing`                                                                | 平台商户             | 分账、解冻、回退、接收方管理   |
| `ecommerce.subsidies`                                                                    | 普通服务商           | 请求补差、取消补差、补差回退   |
| `ecommerce.refunds`                                                                      | 平台商户             | 商品单退款、异常退款、垫付回补 |

平台收付通的普通支付和合单支付共用已有请求路径，在对应资源下选择 `ecommerce`。普通服务商的下单方法不接受平台专用字段。分账和退款分别使用 `ecommerce.profitSharing` 和 `ecommerce.refunds`。参数和返回类型见 [API 索引](API.md#平台收付通交易分账与退款)。

### 下单、调起和核账

```ts
import { PartnerClient } from 'wechatpay-next'

const platform = new PartnerClient({ ...platformConfig, partnerType: 'platform' })
// 先持久化平台、二级商户、订单号、金额和补差上限。下单只执行一次。
const { prepay_id } = await platform.pay.partner.transactions.ecommerce.jsapi({
  sub_mchid: order.sub_mchid,
  out_trade_no: order.out_trade_no,
  description: '茶具',
  amount: { total: 1200, currency: 'CNY' },
  settle_info: { profit_sharing: true, subsidy_amount: 100 },
  payer: { sp_openid: order.sp_openid },
  notify_url: 'https://shop.example/notifications/ecommerce/payment',
})
const launch = await platform.frontend.payment({ channel: 'jsapi', prepay_id })
```

- [普通支付](https://pay.weixin.qq.com/doc/v3/partner/4012714678.md)在订单上指定 `settle_info`，[合单](https://pay.weixin.qq.com/doc/v3/partner/4012760615.md)在各项 `sub_orders` 上分别指定。传入补差金额时必须开启分账，每笔补差为 1 至 500000 分。无需补差可省略该金额。上例买家订单金额为 1200 分，另预留 100 分的补差上限。
- 合单包含 1 至 50 笔商品单。SDK 注入平台商户号。JSAPI、小程序、APP 和 H5 合单支持 `time_start`，若指定 `time_expire` 则须晚于起始时间。Native 合单不传起始时间。关闭合单时传回全部原商品单标识。
- JSAPI 和小程序都用 `pay.partner.transactions.ecommerce.jsapi` 下单，合单时用 `combineTransactions.ecommerce.jsapi`。按获取 OpenID 的应用调用 `frontend.payment`。传入 `sub_openid` 时须能确定唯一的 `sub_appid`。使用子应用调起 [APP](https://pay.weixin.qq.com/doc/v3/partner/4012090168.md) 时同时提供对应的 `sub_appid` 和 `sub_mchid`。[合单 APP](https://pay.weixin.qq.com/doc/v3/partner/4012090949.md) 需核实下单应用与商户号的绑定。H5 跳转到 `h5_url`，Native 把 `code_url` 生成二维码。
- 下单超时按原单号查证。普通支付用 `pay.partner.transactions.ecommerce({ sub_mchid, out_trade_no })` 或 `pay.partner.transactions.ecommerce({ sub_mchid, transaction_id })`。合单用 `combineTransactions.ecommerce({ combine_out_trade_no })`，逐项核对原商品单和付款币种。见[普通支付与合单示例](examples/ecommerce-payments.ts)。

### 补差、分账和两种回退

1. 发生补差时，支付结算完成后、分账前用普通服务商客户端调用 [`ecommerce.subsidies.create`](https://pay.weixin.qq.com/doc/v3/partner/4012477631.md)。核对运营账户余额，金额与下单一致，发生退款后可减少。若已发生退款且无需再补差，在分账前用 [`ecommerce.subsidies.cancel`](https://pay.weixin.qq.com/doc/v3/partner/4012477639.md)。HTTP 200 仍需检查 `result`。补差重入有效期为 180 天，系统异常时必须核实原单号和完整原参数，禁止改金额重发。
2. 用 `ecommerce.profitSharing.receivers.add`、`ecommerce.profitSharing.receivers.delete` 管理接收方，`ecommerce.profitSharing.orders.amounts` 查询剩余待分金额。按[分账常见问题](https://pay.weixin.qq.com/doc/v3/partner/4012525463.md)加密添加接收方的姓名。SDK 也会加密分账明细的 `receiver_name`。传入明文即可。个人接收方使用平台配置的 AppID。
3. [`ecommerce.profitSharing.orders.create`](https://pay.weixin.qq.com/doc/v3/partner/4012691594.md) 和 `ecommerce.profitSharing.finishOrder` 异步受理，分别保存唯一的 `out_order_no`，用 `ecommerce.profitSharing.orders.get` 查单。单笔支付最多分账 50 次，每次最多 50 名接收方。`finish: true` 仅允许分给平台自身，剩余资金解冻给二级商户。分账单 `FINISHED` 后逐笔核对接收方及 `result`。
4. 二级商户余额不足且需要收回分账款时，先用 [`ecommerce.profitSharing.returnOrders.create`](https://pay.weixin.qq.com/doc/v3/partner/4012477737.md)，再用 `ecommerce.profitSharing.returnOrders.get` 核对。只允许回退已完成分账中成功的商户号接收方。180 天内一张分账单最多 50 次回退，累计金额含在途回退不得超过该接收方的成功金额。见[分账与回退示例](examples/ecommerce-sharing.ts)。
5. 退款涉及已成功的补差时，另用 [`ecommerce.subsidies.return`](https://pay.weixin.qq.com/doc/v3/partner/4012477636.md)。一张微信退款单仅能回退一次，只有用户账户异常无法退款时可省略 `refund_id`。指定 `from` 时仅允许一个出资账户，其金额须等于本次回退额。先核对账户余额和原补差剩余额度。见[补差、取消与回退示例](examples/ecommerce-subsidies.ts)。

### 电商退款、垫付与回补

- 先从原支付记录确定收款方。二级商户收款时传入对应的 `sub_mchid`，个人收款时可省略该字段。显式传入 `sub_mchid: undefined` 会在发送前报错。
- [`ecommerce.refunds.apply`](https://pay.weixin.qq.com/doc/v3/partner/4012476892.md) 按原交易或原商品单申请。配置平台 `appId` 以注入 `sp_appid`。支付成功后 365 天内申请，每笔订单每分钟最多一次，部分退款最多 50 次。不同退款使用不同的 `out_refund_no`，同一次退款保留原编号。SDK 按字段表拒绝同时传入 `amount.from` 与 `funds_account`。指定多账户出资不能垫付。
- 受理后用 `ecommerce.refunds.get({ sub_mchid, out_refund_no })` 或 `ecommerce.refunds.get({ sub_mchid, refund_id })` 查结果。开通垫付后可指定 `refund_account: 'REFUND_SOURCE_PARTNER_ADVANCE'`。按查单返回的实际出资方、`amount.advance` 和成功状态核实垫付金额。
- 确认二级商户出款账户余额足够后，调用 [`ecommerce.refunds.returnAdvance.create`](https://pay.weixin.qq.com/doc/v3/partner/4012476927.md)，再用 `ecommerce.refunds.returnAdvance.get` 核对出款方、入账方及金额。微信支付对 `PROCESSING` 的回补会在 90 天内定期重试。`FAILED` 后该退款单不能再发起回补。
- 仅在确认异常状态后使用 [`ecommerce.refunds.applyAbnormalRefund`](https://pay.weixin.qq.com/doc/v3/partner/4015181616.md)。退至用户银行卡时由 SDK 加密卡号与姓名，核实授权并避免记录原文。见[退款申请、异常处理与回补示例](examples/ecommerce-refunds.ts)。

### 平台收付通通知

按[通知示例](examples/ecommerce-notifications.ts)在服务端配置固定入口，以原始请求体验签和解密。普通支付、合单和分账动账共用事件名 `TRANSACTION.SUCCESS`，须从可信路由确定场景。

| `scenario`                                                                                  | 入账前核对                                                                 |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`partner_ecommerce_payment`](https://pay.weixin.qq.com/doc/v3/partner/4012090195.md)       | 平台、二级商户、交易号、订单金额与币种                                     |
| [`partner_ecommerce_combine`](https://pay.weixin.qq.com/doc/v3/partner/4012237246.md)       | 合单身份与全部商品单。跨商户合单逐笔核对，避免绑定单个子商户               |
| [`partner_ecommerce_profitsharing`](https://pay.weixin.qq.com/doc/v3/partner/4012116672.md) | 商户号接收方使用自己的密钥。按签名摘要和原单区分分账、回退。发起方主动查单 |
| [`partner_ecommerce_refund`](https://pay.weixin.qq.com/doc/v3/partner/4012124635.md)        | 对应退款成功、关闭、异常事件。按原交易和退款单查证，不凭通知发起回补       |
| [`partner_ecommerce_withdrawal`](https://pay.weixin.qq.com/doc/v3/partner/4013049135.md)    | [预约提现](#余额和预约提现)按原单核对归属、金额和状态，成功后仍需处理退票  |

写操作均不自动重放。用持久化记录、唯一约束和事务保护提交权与在途金额。通知按通知 ID 和业务单号去重，提交事务后应答，缺失或冲突时主动补查。

## 平台收付通账户、账单与跨境付款

用已开通相应产品的凭据创建 `new PartnerClient({ ...config, partnerType: 'platform' })`。下文的 `platform` 指该客户端。各类账单的申请方式和权限要求见 [API 索引](API.md#平台收付通账户账单与跨境付款)。平台自身与二级商户分开记账，`sub_mchid` 从本地已授权的订单或账户读取。

### 余额和预约提现

```ts
const seller = { sub_mchid: '1900000109' }
const available = await platform.ecommerce.fund.balance.get({ ...seller, account_type: 'BASIC' })
const snapshot = await platform.ecommerce.fund.endDayBalance({ ...seller, date: '2026-12-23' })
const detail = await platform.ecommerce.fund.withdraw.get({
  ...seller,
  out_request_no: 'W2026122401',
})
```

[余额示例](examples/ecommerce-balances.ts)按北京时间核对最近 90 天的账务日，建议次日上午 10 点以后查询。金额以分为单位。可用余额看 `available_amount`，未返回 `pending_amount` 时无法推算总余额。每次查询都是独立快照。

| 主体                   | 实时和日终余额                                                                                                                                                                       | 提现申请与查单                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 平台自身               | `merchant.fund.balance.get` 和 [`merchant.fund.dayEndBalance`](https://pay.weixin.qq.com/doc/v3/partner/4012476702.md) 必填 `account_type`，日终日期可选                             | [`merchant.fund.withdraw.create`](https://pay.weixin.qq.com/doc/v3/partner/4012476670.md) 指定账户及金额，`merchant.fund.withdraw.get` 传 `out_request_no` 或 `withdraw_id`                                                                                                                                                       |
| 二级商户               | `ecommerce.fund.balance.get` 和 [`ecommerce.fund.endDayBalance`](https://pay.weixin.qq.com/doc/v3/partner/4012476693.md) 必填 `sub_mchid`，日终还需日期，账户限 `BASIC` 或 `DEPOSIT` | [`ecommerce.fund.withdraw.create`](https://pay.weixin.qq.com/doc/v3/partner/4012476652.md) 指定金额，`ecommerce.fund.withdraw.get` 传二级商户号和两种单号之一                                                                                                                                                                     |
| 二级商户按日终余额提现 | 从前一日基本户余额计算。`ONLY_DAY_END_BALANCE` 在当前余额不足时报错，`ALLOW_CURRENT_BALANCE` 取两者较小值，再扣 `reserve_amount`                                                     | [`platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create`](https://pay.weixin.qq.com/doc/v3/partner/4013328143.md) 建议 10 点后、23 点 55 分前发起，不传 `amount`。[`platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get`](https://pay.weixin.qq.com/doc/v3/partner/4013328163.md) 用 `sub_mchid` 和 `out_request_no` |

按[提现示例](examples/ecommerce-withdrawals.ts)先持久化完整请求，再发起预约。商户单号限 1 至 32 位字母或数字。单笔上限 8 亿元，微信侧防重 6 天，查单窗口 90 天。应用仍须长期防重。写请求不自动重发。

- 普通预约的 `CREATE_SUCCESS` 和日终预约的 `PROCESSING` 表示处理中。若超时或结果不明，先查原单。对 `SYSTEM_ERROR`、`INIT` 或 `CREATED`，确认可重试时沿用全部原参数与商户单号。
- `SUCCESS` 或 `FINISHED` 后仍可能发生退票。普通预约核对 `FAIL`、`CLOSE`、`REFUND` 的原因。日终预约遇到 `ABNORMAL` 时分开核对成功、失败和退票金额。退票会减少成功金额，避免重复扣减。
- [提现通知](https://pay.weixin.qq.com/doc/v3/partner/4013049135.md)使用 `partner_ecommerce_withdrawal` 场景，事件为 `MCHWITHDRAW.CHANGE`。`notify_url` 须为不带查询参数的公网 HTTPS 地址。平台自身明文没有商户号，须由可信接收入口选定平台密钥和原单。二级商户通知再绑定 `subMchId`。按[通知示例](examples/ecommerce-withdrawal-notification.ts)核对两种单号、账户和金额，持久化去重后入队补查，防止乱序通知回写旧状态。SDK 支持 RSA 签名对应的 AES-256-GCM 通知。

### 平台账单和异常文件

按照下表申请账单。将验签后的原始结果交给同一客户端的 `ecommerce.bill.download` 或 `ecommerce.bill.downloadToFile`。平台账单与普通账单的下载凭证分开，勿记录链接。分账链接 30 秒内有效，其他链接 5 分钟内有效。见[六类账单示例](examples/ecommerce-bills.ts)。

| 方法                                                                                                                                                                            | 资格与范围                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`bill.tradeBill.ecommerce`](https://pay.weixin.qq.com/doc/v3/partner/4012760667.md) 和 [`bill.fundFlowBill.ecommerce`](https://pay.weixin.qq.com/doc/v3/partner/4012760672.md) | 普通服务商、平台商户。交易账单可选 `sub_mchid`，资金账单仅含自身账户                                                                                                                           |
| [`profitSharing.bills.ecommerce`](https://pay.weixin.qq.com/doc/v3/partner/4012761131.md)                                                                                       | 官方支持商户栏仅列普通服务商，使用 `partnerType: 'service_provider'` 的对应凭据                                                                                                                |
| [`ecommerce.bill.fundFlowBill`](https://pay.weixin.qq.com/doc/v3/partner/4012760697.md)                                                                                         | 平台商户单独开通权限，申请近三个月全部二级商户的资金账单。必须传 `account_type: 'ALL'` 和 `algorithm`，不传 `sub_mchid`。单个子商户仍走 [`partner.bill.subMerchantFundFlowBill`](#api-v3-账单) |
| [`merchant.fund.withdraw.billType`](https://pay.weixin.qq.com/doc/v3/partner/4012476678.md)                                                                                     | 平台商户指定 `bill_type: 'NO_SUCC'`。按异常发生日查询近 90 天平台及二级商户的失败和退票记录。次日 9 点起可下载，注意跨日重复和补录                                                             |
| [`fundsToOversea.billDownloadUrl`](https://pay.weixin.qq.com/doc/v3/partner/4012476132.md)                                                                                      | 平台商户按出账日期申请购付汇账单，仅含已成功出境记录，金额单位为元。可用最长 20 位的 `sub_mchid` 筛选，不支持 `tar_type`                                                                       |

交易、分账和购付汇账单省略 `sub_mchid` 会扩大到全部，显式传 `undefined` 会被拒绝。加密账单建议选 `AEAD_AES_256_GCM`。`SM4_GCM` 需要运行环境提供相应算法。分片数为 0 时跳过下载。大文件用 `downloadToFile`，按序校验后再创建目标文件。详见[下载限制](#api-v3-账单)。

### 跨境付款与购付汇

1. 用 [`fundsToOversea.transactions.availableAbroadAmounts`](https://pay.weixin.qq.com/doc/v3/partner/4012476109.md) 查询原支付单剩余可出境金额，单位为人民币分。用本地事务核对在途金额，保存唯一的 `out_order_id` 和完整请求。额度查询的二级商户号和交易号最长 32 位，申请及查单最长 64 位。
2. [`fundsToOversea.orders.create`](https://pay.weixin.qq.com/doc/v3/partner/4012476113.md) 的 `goods_info` 必填栏和描述不一致，SDK 按描述要求 1 至 10 项。填写境外卖家、收款人、匹配的三位大写币种及物流信息。无物流且定金单独出境时可省略物流与关联尾款号。
3. [预售订单](https://pay.weixin.qq.com/doc/v3/partner/4015593257.md)须核对定金与尾款支付人一致、支付时间均在 1096 天内。定金低于 1000 元且不超过总价的 20%。尾款关联原定金交易号。累计金额与历史订单关系由业务端核实。
4. `ACCEPT` 表示受理。超时或未确认时，用 [`fundsToOversea.orders.get`](https://pay.weixin.qq.com/doc/v3/partner/4012476127.md) 按原商户出境单号、二级商户号和交易号补查。`FAIL` 核对 `fail_reason`，`SUCCESS` 核对实际外币金额、汇率和购汇时间。`foreign_amount` 用收款币种的最小单位，`rate` 为汇率乘以 10 的 8 次方。见[申请和结果核对示例](examples/ecommerce-overseas.ts)。

## 微信电子发票

普通服务商使用 `partner.newTaxControlFapiao`。先确认子商户授权和开票模式。微信支付侧开票会同时申请插入用户卡包，自行开票的商户走上传和插卡流程。详见[开票接口与通知](API.md#微信电子发票)。

### 商户接入与抬头

1. [生成邀请](https://pay.weixin.qq.com/doc/v3/partner/4015941495.md)前保存 `invite_code`。`newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl` 支持指定子商户号或税号，两者互斥，也可都不指定。数电发票须选能力，多个能力按同名查询参数分别编码。SDK 加密 `operate_user`。此 GET 会创建邀请，不自动重放。
2. 按状态和不超过七天的时间窗调用 `newTaxControlFapiao.fapiaoMerchant.listSpInviteMchInfo`。接受邀请后还要用 `newTaxControlFapiao.merchant.checkStatus` 核对接入状态、开票人和具体能力授权。开票前须[创建卡券模板](https://pay.weixin.qq.com/doc/v3/partner/4015792562.md)。`newTaxControlFapiao.cardTemplate.create` 会覆盖旧模板，保留普通和专用模板 ID。`newTaxControlFapiao.merchant.developmentConfig` 用 `sub_mch_code` 设置回调和开票入口，其余接口用 `sub_mchid`。见[接入示例](examples/invoice-merchants.ts)。
3. 非微信支付场景先调用 `newTaxControlFapiao.userTitle.titleUrl`，让用户填写抬头并授权。收到通知后用 `newTaxControlFapiao.userTitle.get` 查询。申请单号 `fapiao_apply_id` 沿用原值。微信支付账单开票使用微信支付交易单号，场景填 `WITH_WECHATPAY`。企业抬头须有税号。

### 开票、冲红与插卡

**HTTP 202 仅表示已受理。** 四种开票、冲红和插卡方法验签后返回 `void`。应用先保存子商户号、申请单号、发票单号和业务快照。超时、断连或通知迟到时，按原申请单查票。未查到时保留待核实状态，避免重复提交。

```ts
const result = await partner.newTaxControlFapiao.fapiaoApplications.get({
  sub_mchid,
  fapiao_apply_id,
})
for (const ticket of result.fapiao_information ?? []) {
  // 逐张核实本地发票单号、购买方和金额，分别保存发票状态与卡券状态。
  await reconcile(ticket.fapiao_id, ticket.status, ticket.card_information?.card_status)
}
```

| 业务                                                                   | `newTaxControlFapiao.fapiaoApplications` 方法 | 调用要点                                                                                           |
| ---------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [通用](https://pay.weixin.qq.com/doc/v3/partner/4015792574.md)         | `issueGeneral`                                | 同笔交易的支付单号与商户单号二选一，最多关联十笔交易                                               |
| [不动产租赁](https://pay.weixin.qq.com/doc/v3/partner/4015941740.md)   | `realEstateLeasing`                           | 核对租赁地址、租期和单位，车位按规定提供车牌                                                       |
| [成品油](https://pay.weixin.qq.com/doc/v3/partner/4016760559.md)       | `issueRefinedOil`                             | 普通行传真实数量和单位。经销企业须自行确认资质并填写油品信息                                       |
| [旅客运输](https://pay.weixin.qq.com/doc/v3/partner/4025863376.md)     | `issuePassengerTransport`                     | 核对运输编码、行程和旅客证件                                                                       |
| [冲红](https://pay.weixin.qq.com/doc/v3/partner/4015792575.md)         | `reverse`                                     | 仅微信支付侧开具的发票可冲红。先查原蓝票，确认冲红失败后方可用原发票单号改原因重试，间隔至少五分钟 |
| [自行开票插卡](https://pay.weixin.qq.com/doc/v3/partner/4015792579.md) | `insertCards`                                 | 一笔微信支付订单只插卡一次，一次最多五张。非数电票同时传发票代码、校验码和密码                     |

[四行业开票示例](examples/invoice-issue.ts)按分核对含税合计。数量单位为 10⁻⁸，税率单位为万分之一，折扣行紧随被折扣行。仅在确认蓝票开具失败或已冲红后才考虑更换 `fapiao_id`，同一申请单最多五个发票单号。用户手机号、邮箱、租赁产权证号和旅客证件号码传明文，SDK 按字段加密。查询响应中的手机号、邮箱验签后解密。不要记录请求、回包、证件或下载链接。

[自行开票示例](examples/invoice-cards.ts)用 `newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile` [上传 PDF](https://pay.weixin.qq.com/doc/v3/partner/4015792580.md)，文件不能超过 2 MiB。SDK 从文件快照计算 SM3，仅签名 multipart 的 `meta` 原文，保留协议字段 `digest_alogrithm`。三天内用返回的 `fapiao_media_id` 插卡。上传和下载需要 Node.js 的加密库支持 SM3。

### 发票下载与通知

- [下载示例](examples/invoice-download.ts)仅用于微信支付侧开票成功后一年内的发票。先查票取得插卡用户的 `card_openid` 和原票号码。调用 [`newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get`](https://pay.weixin.qq.com/doc/v3/partner/4015792576.md) 后，在 **30 秒内**将原对象交给同一客户端的 `newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download`。PDF 为默认格式，另可选 XML、OFD。[下载规则](https://pay.weixin.qq.com/doc/v3/partner/4015792569.md)只允许 `ISSUED`，查询返回的 `REVERSED` 链接不用于下载。SDK 按字段表传小写 `openid` 并注入商户号和子商户号。动态下载仅访问 `https://pay.wechatpay.cn` 指定路径，不发送支付认证头，不跟随重定向，核对 `SM3-Digest` 后返回 `Buffer`。默认上限 64 MiB，可设置 `maxDownloadBytes`。自定义传输须处理 `request.origin`。
- [通知示例](examples/invoice-notifications.ts)使用 `wechatpay-next/callbacks` 的 `Notifications.parseInvoice({ headers, rawBody })` 在共用地址验签后分流。单一子商户可用 `forSubMerchant(id)` 绑定。独立入口可向 `parse` 传入 `partner_invoice_title`、`partner_invoice_issue`、`partner_invoice_reverse`、`partner_invoice_insert` 或 `partner_invoice_discard`。按通知 ID 去重，核对归属并在同一事务中保存回查任务，成功后应答 204。开具与冲红通知可能带失败状态，必须核实全部明细，避免乱序覆盖。

在[开票邀请和抬头填写示例](examples/invoice-merchants.ts)中，`invoiceMiniapp` 与 `prepareInvoiceTitle` 从已核验结果选取对应的跳转参数，再交给微信客户端。

## 医保支付

按[直连](https://pay.weixin.qq.com/doc/v3/merchant/4016824681.md)、[服务商](https://pay.weixin.qq.com/doc/v3/partner/4017149893.md)或[间连](https://pay.weixin.qq.com/doc/v3/partner/4016824703.md)指引完成省医保局测试准入、微信医保权限申请、医院授权和应用绑定。直连用 `WeChatPay`，伙伴用 `PartnerClient`，`partnerType` 分别为 `service_provider`、`bank` 或 `payment_institution`。详见[方法与官方文档](API.md#医保支付)。

### 下单和调起

[混合下单](examples/medical-orders.ts)用 `medIns.orders.create`。客户端从配置注入 `appid`。直连传 `openid`。伙伴还须传医疗机构的 `sub_mchid` 和 `sub_appid`，在 `openid` 与 `sub_openid` 中选一个，分别对应签名方应用和医疗机构应用。下单、取用户标识和调起要使用对应的同一应用。

| 费用构成                         | `mix_pay_type`       | 下单准备                                                                                 |
| -------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| 纯医保，包括减免后微信实付为零   | `INSURANCE_ONLY`     | 沿用医院订单号，省略 `wechat_pay_cash_fee` 和 `prepay_id`                                |
| 医保和微信自费，含预结算后全自费 | `CASH_AND_INSURANCE` | 先取得医保预结算信息，再按实际自费金额基础下单，沿用同一个 `out_trade_no`                |
| 未向医保局下单的纯自费           | `CASH_ONLY`          | 通常直接使用基础支付。走混合接口时须有真实付款人和预支付标识，禁止传医保授权和预结算字段 |

1. 含医保时向医保侧完成授权、费用上传和预结算。`serial_no` 与 6201 的 `medOrgOrd` 一致。传同一笔 `pay_order_id`、`pay_auth_no`、经度在前的 `geo_location`、RFC 3339 下单时间及四项医保金额，零值也填。地方透传字段不要重复放这些标准参数。
2. 金额均为分。微信实付等于医保结算后的自费金额加补充费用再减减免。总费用等于统筹、个账、其他医保支付、微信实付与减免之和。医保和微信不能同时零元下单。含微信自费时使用 JSAPI 或小程序基础支付返回的 `prepay_id`，有效期两小时。
3. 用 `medicalIdDigest('ID_CARD', cardNumber)` 将旧版 15 位身份证转为 18 位、字母转大写并生成小写 MD5 摘要。传入 `payer.name` 和 `payer.id_digest`，亲情付另传 `pay_for_relatives: true` 及 `relative`。SDK 使用与 `Wechatpay-Serial` 对应的平台材料逐项加密姓名和摘要。不要记录证件、摘要、授权码、地理位置及通知明文。字段表列出多种证件，[常见问题](https://pay.weixin.qq.com/doc/v3/merchant/4017415831.md)说明现阶段仅支持居民身份证，其他证件先核实准入。
4. 用同一客户端的 `frontend.medicalPayment` 生成 `requestMedicalInsurancePay` 参数。纯医保小程序只传 `mixTradeNo`，JSAPI 还传小写 `appid`。含自费时 SDK 使用下单时的 `prepay_id` 生成签名，混合订单号不参与签名。用户退出、前端显示成功或仅收到自费通知时仍须查证整单。

```ts
import { OrderAPI as MedicalOrderAPI } from 'wechatpay-next/v3/api/medical'

const order = await new MedicalOrderAPI(client).create(params)
const launch = await client.frontend.medicalPayment(order, { channel: 'miniapp' })
```

调起只接受本客户端已验签的原始待支付下单结果，不能传入查单结果、复制品或修改后的对象。伙伴用 `PartnerOrderAPI`，SDK 按下单使用的 `openid` 或 `sub_openid` 选择应用。银行和支付机构在新入口也使用此方法。已有的[分步组装示例](examples/medical-frontend.ts)仍可用，独立函数 `medicalPaymentLaunch` 只检查字段和格式，应用需保证签名和订单匹配。

```ts
import type { PartnerClient } from 'wechatpay-next'

async function queryMedicalOrder(
  client: PartnerClient,
  sub_mchid: string,
  out_trade_no: string,
  mix_trade_no?: string,
) {
  const { get } = client.medIns.orders
  return mix_trade_no ? get({ sub_mchid, mix_trade_no }) : get({ sub_mchid, out_trade_no })
}
```

### 查单、通知和退款

- 优先用 `mix_trade_no` 查单。下单超时未取到混合单号时，按 `out_trade_no` 补查，直连省略 `sub_mchid`。写操作不自动重试。只有[确认订单不存在](https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md)并核实原业务状态后才考虑原参重试。
- 基础支付的 `notify_url` 与混合收款的 `callback_url` 分开处理。[混合收款通知](examples/medical-notifications.ts)使用 `medical_payment` 或 `partner_medical_payment`。按可信入口选择解密密钥，配置接收方 `appId`，伙伴另绑定医疗机构。5 秒内验签、解密、核实用户、金额和原单，按通知 ID 与订单状态幂等提交后应答 204。通知缺失、乱序或冲突要补查，超过 30 秒未收到结果主动查单。
- 按 `MIX_PAY_SUCCESS` 和原单分项状态确认整笔收款。基础支付交易号从基础通知或查单获取。`MIX_PAY_FAIL` 且 `SELF_PAY_SUCCESS` 时核实后主动申请自费退款，不能假定资金已退。
- [医保退款同步](examples/medical-refunds.ts)由商户在医保侧退款成功后调用 `medIns.refunds.notify`。SDK 将 `mix_trade_no` 放入查询串，其余字段放入 JSON 正文。三项退款金额与原单逐项相等，合计为医保退款总额。验签通过的 204 表示同步成功。自费部分独立申请境内退款，有自费退款时两边使用同一 `out_refund_no`，无需等待对方完成。

### 医保一码付

按[直连](https://pay.weixin.qq.com/doc/v3/merchant/4026276043.md)或[间连](https://pay.weixin.qq.com/doc/v3/partner/4027117105.md)指引完成省医保准入、医院立项及[用户签约](https://pay.weixin.qq.com/doc/v3/merchant/4026379305.md)。用扫码得到的 `ectoken` 向省中台查签约状态并预结算。有现金时先换取本笔付款凭据和支付渠道，再做医保结算与自费支付。省中台接口由接入方对接。

[直连自费示例](examples/medical-one-code.ts)核对渠道、订单和金额后，用换得的付款码调用 `PayV2Client.pay.microPay`。间连走对应收单机构。不要拿电子凭证或旧码扣款。`USERPAYING` 或结果未知时等待后按原单查证，双方成功后再入账。

**测试环境仍可能真实扣款。** `med_ins_test_env: true` 仅切换医保局侧，一码付测试的自费部分同样会真实扣款。按[环境切换](https://pay.weixin.qq.com/doc/v3/merchant/4021773498.md)和[一码付验收](https://pay.weixin.qq.com/doc/v3/merchant/4026303367.md)要求核对授权、密钥和回调配置后再切正式环境。

## 支付分与交通

直连用 `WeChatPay`，普通服务商用 `PartnerClient`。服务商在具体请求中传入特约商户号，签名方和特约商户须分别核实。平台商户可使用停车缴费接口。完整参数、支持身份及官方文档见 [API 索引](API.md#支付分与交通)。

| 业务         | 入口                                                                                                              | 示例                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 微信支付分   | 直连 `payScore.serviceOrder`、服务商 `payScore.partner.serviceOrder`，退款 `refund.domestic.refunds.payScore`     | [服务订单](examples/pay-score-orders.ts) · [确认页与详情页](examples/pay-score-frontend.ts)             |
| 高速手机免密 | `mobilePlus.contract`、`mobilePlus.orders`、`refund.domestic.refunds.mobilePlus`                                  | [签解约与通行费](examples/mobile-plus.ts)                                                               |
| 支付分停车   | `vehicle.parking.parkings`、`vehicle.parking.services`、`vehicle.transactions`、`refund.domestic.refunds.parking` | [查授权与扣费](examples/parking.ts) · [交通调起参数](examples/traffic-frontend.ts)                      |
| 停车缴费     | `partner.parking.reminders`                                                                                       | [进件、入离场与支付上报](examples/parking-reminders.ts) · [同步查费](examples/parking-fee.ts)           |
| 退款及通知   | 各产品退款入口下的 `create`、`get` 和 `Notifications.parse`                                                       | [退款与原单核对](examples/traffic-refunds.ts) · [通知去重与状态转换](examples/traffic-notifications.ts) |

### 支付分服务订单

下文用 `orders` 表示直连的 `client.payScore.serviceOrder` 或服务商的 `partner.payScore.partner.serviceOrder`。

1. 先开通服务，保存 32 位数字的 `service_id`、商户服务订单号 `out_order_no`、应用及服务条款。按行业规则准备后付费项目和风险金。服务时间按北京时间填写。调用 `orders.create` 前持久化原请求。
2. 将创单返回的 `package` 交给 `payScoreConfirmLaunch`。确认页使用 `wxpayScoreUse`，服务商凭证有效期为 1 小时。详情页用 `PayV2Client.frontend.scoreDetail`，以创单商户或服务商的 APIv2 密钥签名。两者都支持 `jsapi`、`app`（Android、iOS、鸿蒙）、`miniapp` 和 `miniapp_legacy`。
3. 收到确认通知或用户从前端返回后，调用 `orders.get`。查单只传 `out_order_no` 与 `query_id` 其中一个，用户侧滑退出时可能没有 `query_id`。按原单核对服务、用户和商户，确认处于 `DOING` 且已 `USER_CONFIRM` 后提供服务。
4. 服务结束后提交 `orders.complete`。明细金额完整时，总额应等于后付费项目合计减优惠。待支付订单修改金额用 `orders.modify`，取消用 `orders.cancel`。用户已在其他渠道付款时，按产品要求用 `orders.sync` 同步付款信息。写请求超时先查原单。

```ts
import {
  payScoreConfirmLaunch,
  type PartnerClient,
  type PartnerPayScoreOrderCreateParams,
} from 'wechatpay-next'

async function startScore(partner: PartnerClient, input: PartnerPayScoreOrderCreateParams) {
  const order = await partner.payScore.partner.serviceOrder.create(input)
  if (order.state !== 'CREATED' || !order.package) throw new Error('请核对原支付分订单和确认凭据')
  return payScoreConfirmLaunch({ channel: 'miniapp', package: order.package })
}
```

**支付分退款**　查到 `DONE` 后仍要核对 `collection.state` 和 `collection.details`。对已成功扣款的明细使用其中的 `transaction_id` 申请退款。零元结单、外部渠道付款及多笔扣款须分开处理，不能把服务订单号传成 `out_trade_no`。直连结果可缺省 `funds_account`。服务商请求可省略 `amount.currency`，核对时按 CNY 处理。高速与停车可按支付交易号或商户支付订单号退款。申请受理后保留原 `out_refund_no`，按该编号补查，核对原交易、退款单和金额后更新账本。

### 高速手机免密

- **签约**　按[直连指引](https://pay.weixin.qq.com/doc/v3/merchant/4070001490.md)或[服务商指引](https://pay.weixin.qq.com/doc/v3/partner/4070029516.md)用 `mobilePlus.contract.presign` 预签约。渠道为 `MINIPROGRAM`。在 2 小时内用 `mobilePlusSignLaunch({ pre_sign_token, from })` 生成小程序参数，`from` 使用已分配的来源标识。
- **查约和扣款**　用 `mobilePlus.contract.queryContractByContractNo` 按协议号查询，或用 `mobilePlus.contract.queryContractByOutContractNo` 按商户签约号查，预签约时的 `out_contract_code` 对应查询时的 `out_contract_no`。服务商查约请求不带子商户号，须核对返回的身份、用户、车牌和车型。协议为 `SIGNED` 才能用 `mobilePlus.orders.create` 按通行记录申请代扣，使用 `MOBILE_PLUS` 和签约用户的 OpenID。
- **查单和解约**　用 `mobilePlus.orders.get` 按 `out_trade_no` 查证实际交易。查到订单已受理、网络结果未明或单号已占用时保留原单，避免重复扣款。解约调用 `mobilePlus.contract.terminateContract`，可能仍在处理中，继续查约或接收通知。服务商解约按开发指引提交 `openid`、`sub_mchid` 和 `contract_no`。

### 支付分停车与垫资还款

用 `vehicle.parking.services.find` 查车牌服务。未开通时用 `parkingServiceLaunch` 组装小程序、H5 或 App 的开通参数，用户返回后再查。入场调用 `vehicle.parking.parkings.create`，保存本次微信入场 ID 和商户入场单号，核对入场状态变更。离场时用本次入场 ID、实际车牌和计费记录调用 `vehicle.transactions.parking`。只有明确收到 `ACCEPTED` 才可按受理放行，超时或状态未明先调用 `vehicle.transactions.get`。

受理和入账分开处理。核对 `SUCCESS`、实际交易号与金额后再入账。微信垫资时用 `isParkingRepaymentDue(order)` 判断是否需引导还款。仅在 `bank_type` 为 `BPA` 且 `user_repaid` 为 `N` 的成功订单上使用 `parkingRepaymentLaunch`。按[还款参数表](https://pay.weixin.qq.com/doc/v3/partner/4012086207.md)输出 `mchid` 和服务商场景的 `sub_mch_id`，小程序固定使用 `extraData.appid = 'wx5e73c65404eee268'`。展示代码与参数表有出入，联调时请核实。

### 停车缴费与同步查费

停车缴费由车主主动支付。停车场与服务商自行提供缴费页，微信负责邀约。接入前按[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4020339052.md)和[接入易错点](https://pay.weixin.qq.com/doc/v3/partner/4054257726.md)逐场验收。

1. 用 `parking.reminders.application.create` 进件。固定间隔、分段、按次分别使用 `fixed_interval_rule`、`duration_segment_rule`、`pre_entry_rule`。保存审核单号和商户停车场编号，按这两个编号调用 `parking.reminders.application.query` 查询或 `parking.reminders.application.withdraw` 撤回。用 `parking.reminders.applications.list` 查历史，`parkingLot` 确认已启用并保存微信停车场编号。
2. 用 `entry` 上报入场和实际车型，保存本笔 `out_serial_number`，后续沿用同一 `parking_id`。微信支付成功后可用 `payment` 单独同步，也可在 `exit` 离场时一并上报。同一笔付款只上报一次。使用特约商户收款时在 `payment` 中带上 `sub_mchid`。月卡等费用用 `extPayment`。
3. **主动查费**用 `parkingFee`，`out_parking_id` 对应进件的 `out_parking_lot_id`。**微信同步查费**用 `wechatpay-next/callbacks` 的 `ParkingFeeResponder`。构造时传入通知配置、商户私钥、商户证书序列号和进件时登记的 `parkingInfoScvUrl`。该 HTTPS 地址不能带查询参数，须来自服务端可信配置。
4. [同步查费应答](https://pay.weixin.qq.com/doc/v3/partner/4024070065.md)的建连上限为 2 秒、读写上限为 3 秒。`respond` 默认给验签、解密、本地查费与签名共 2,500 毫秒。按接收请求后实际剩余时间缩短预算，并向数据库传递取消信号。验签失败须拒绝请求。已验证但查无停车单时返回 `FAIL` 和可公开的原因。业务成功和失败均返回带商户 `Authorization` 的 HTTP 200，直接发送已签名的 JSON 原文，不能返回异步通知的 204。

重复查费按可信商户和停车单查最新值。多笔支付须累计各渠道已付金额，按实时计费返回应付金额，封顶或全免可按已结清处理。应答使用 `PARKING_STATUS_*`，主动查费结果使用 `PARKING_STATE_*`。车牌号、签约凭证和通知明文不写日志。

### 支付分与交通通知

普通商户使用下表场景，服务商在场景名前加 `partner_`。从可信入口选择场景并核实本地协议、用户、服务单、交易和子商户。高速扣款按开发指引在 3 秒内可靠入库并应答，其他异步通知在 5 秒内处理。按通知 ID 与业务单号去重，乱序或状态冲突时补查。同步查费的 `partner_parking_fee` 明文没有商户号，用专用应答器核对停车单。

| 场景                   | 处理要点                                                                   |
| ---------------------- | -------------------------------------------------------------------------- |
| `pay_score_order`      | 区分用户确认和支付成功，按服务单和收款明细核对                             |
| `mobile_plus_contract` | 签约和解约兼容接口正文的 `ENTRUST` 与指引的 `HIGHWAY_MOBILE_PLUS` 两套事件 |
| `mobile_plus_payment`  | 区分通行费支付成功与失败，核对签约用户和通行记录                           |
| `parking_entry`        | 绑定入场记录。直连示例也使用 `TRANSACTION.SUCCESS`，需依场景和明文识别     |
| `parking_payment`      | 区分支付成功、失败和垫资还款，避免重复入账                                 |
| `traffic_refund`       | 三种产品共用退款成功、关闭和异常事件。按退款单号查找本地产品和原交易       |

支付分 APP 详情用 `frontend.scoreDetail` 返回的 `extInfo` JSON 字符串指定正式版小程序。该项不参加详情签名。确认页与详情页各自按对应协议调起。

## 投放与商品券

用 `PartnerClient` 调用下表中的方法。普通服务商可用本节全部接口，渠道商仅可用点金计划。请用可信配置选择 `partnerType`，并在服务端核实品牌授权和特约商户关系。详见[接口参数与官方依据](API.md#投放与商品券)。

| 业务                     | 入口                                                                                                                   | 接入示例                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 点金计划、小票和广告     | `goldPlan.merchants`                                                                                                   | [授权操作与小程序返回键](examples/gold-plan.ts)                                                          |
| 投放计划和通知地址       | `marketing.partner.deliveryPlan.deliveryPlans`、`marketing.partner.deliveryPlan.notifyUrl`                             | [核实库存、查计划、更新](examples/delivery-plans.ts)                                                     |
| 商品券和事件地址         | `marketing.partner.productCoupon.productCoupons`、`marketing.partner.productCoupon.notifyConfigs`                      | [核实品牌权限、创建与失效](examples/product-coupons.ts)                                                  |
| 上传、拼图与抠图         | `marketing.partner.productCoupon.media`、`marketing.partner.productCoupon.imageGenerationTasks`                        | [图片上传、任务提交与查询](examples/product-images.ts)                                                   |
| 批次与批次组             | `marketing.partner.productCoupon.productCoupons.stocks`、`marketing.partner.productCoupon.productCoupons.stockBundles` | [单券、门店与预上传](examples/product-stocks.ts) · [多次优惠与组预算](examples/product-stock-bundles.ts) |
| 发券、核销、退券及失效   | `marketing.partner.productCoupon.users.coupons`、`marketing.partner.productCoupon.users.couponBundles`                 | [按原单查券](examples/product-users.ts) · [小程序组件](examples/product-frontend.ts)                     |
| 投放状态、领券、头图结果 | `Notifications.parse`                                                                                                  | [验签、入库与逐券确认](examples/product-notifications.ts)                                                |

### 点金和小程序返回键

`goldPlan.merchants.changeGoldPlanStatus` 按 `sub_mchid` 开通或关闭点金计划。省略 `operation_pay_scene` 时仅处理 JSAPI，小程序用 `MINIPROGRAM`，两个场景一起用 `JSAPI_AND_MINIPROGRAM`。商家小票用 `changeCustomPageStatus`。广告展示用 `openAdvertisingShow` 和 `closeAdvertisingShow`，传入同业过滤标签会覆盖原配置。`setAdvertisingIndustryFilter` 每次传 1 至 3 个不同标签，清空须到商户平台操作。

在小程序调用 `wx.requestPayment` 时追加 [`payCompletedPageOptions.showNavBackButton`](https://pay.weixin.qq.com/doc/v3/partner/4012072514.md)，默认显示。需要跳转时，在成功回调中注册 `res.payCompletedPage?.onUnload`。返回键配置不参与支付签名，页面退出后仍须由服务端查单或接收支付通知。

### 创建商品券与配置批次

下文用 `productCoupon` 表示 `partner.marketing.partner.productCoupon`，用 `stocks` 和 `stockBundles` 表示其 `productCoupons` 下的批次和批次组。

1. 用 `partner.brandBasic.partner.brands.productAuthorities.get` 确认商品券权限。先部署通知入口，再用 `productCoupon.notifyConfigs.set({ notify_url })` 设置地址。用 `productCoupon.notifyConfigs.get({})` 查证。**所有品牌共用服务商的地址**，切换前要确认新入口能处理全部存量业务。
2. 用 `productCoupon.media.uploadImage` 上传 JPG、PNG 或 BMP，最多 2 MiB，文件名最长 150 个字符。取 `image_url`。创建时须提供背景图，省略商品图由平台生成。另可按服务商唯一 `task_id` 提交拼图或抠图，受理后按原品牌、任务号和类型查询。拼图仅支持单券，抠图使用 `https://wxpaylogo.qpic.cn/` 下的素材。仅 `SUCCESS` 时读取对应类型的结果。
3. 创建时区分适用范围 `scope` 与使用次数 `usage_mode`。单券全场或品类的优惠配置在 `single_usage_info`。指定商品（`scope: 'SINGLE'`）须提供套餐，单券优惠写在批次的 `single_usage_rule`。只有指定商品可用兑换券。商品编码列表限指定商品或品类，最多 100 项。金额单位为分，`percent_off: 30` 表示减免 30%。
4. 按品牌保存唯一 `out_request_no` 和原请求。写入结果未明时先核对原单。修改仅影响新发的券，失效商品券不会撤销已发用户券。

| 使用模式             | 创建与追加                                                                         | 发放与维护                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `SINGLE`             | 创建时传 `stock`，追加用 `stocks.create`                                           | 按 `stock_id` 管理发放预算、门店和券码。                                                                                            |
| `PROGRESSIVE_BUNDLE` | 传 `stock_bundle` 和 `progressive_bundle_usage_info`，追加用 `stockBundles.create` | 3 至 15 轮，每轮一个批次，索引从 0 开始。间隔为 0 至 7 个自然日，次轮起优惠力度不能逐轮降低。按组变更预算和门店，日限额只约束首轮。 |

查询批次和关联门店（`stocks.associatedStores`）时沿用上一页的 `next_page_token`，总数只在首页返回。门店关联与预上传券码（`stocks.uploadCouponCodes`）每次最多 200 项，逐项处理失败结果。调整预算先查询当前额度，提交时在总预算和日预算中选一项。预上传模式还须检查剩余可用券码。

### 设置投放计划

[投放计划](https://pay.weixin.qq.com/doc/v3/partner/4071591111.md)应关联已生效商品券和发放中批次。投放库存至少 10,000，不能超过批次可用库存。投放期至少 5 天，早于批次到期，并预留等候与用券时间。当前不支持含 `OFFLINE` 核销方式的批次。单券可用 `reuse_coupon_config: true` 自动同步。多次优惠使用 `stock_bundle_id`，必须自定义投放配置。

```ts
import type { PartnerClient } from 'wechatpay-next'

async function checkDelivery(partner: PartnerClient, brand_id: string, plan_id: string) {
  // 请求路径末段为 /delivery-plans/{brand_id}/delivery-plans，品牌号在参数中传入。
  const plans = partner.marketing.partner.deliveryPlan.deliveryPlans
  const { plan_list = [] } = await plans.deliveryPlans({ brand_id, plan_id })
  return plan_list.find((plan) => plan.plan_id === plan_id)
}
```

自定义计划同时传名称、总量、单用户限额、每日限额和起止时间。复用券批次的计划仅能修改推荐语。更新用 `modify_content`，库存和限额只可增加，结束时间只能延长，改名需重新审核。查询审核状态用 `AUDIT_PASSED` 等带前缀的值，通知中相应值为 `PASSED`。投放状态另看 `plan_state`。终止不可恢复。

### 领券、核销与退券

以下 `users` 指 `partner.marketing.partner.productCoupon.users`。

- **发放**　单券用 `users.coupons.send`，多次优惠用 `users.couponBundles.send`，首轮发一张，核销后再发下一张。投放计划由平台发券，服务商收到通知后直接进入确认流程。发券所用 `appid` 必须与用户 OpenID 对应。
- **小程序**　组件发券先绑定会员优惠活动。调用 `users.preSendCoupon` 或 `users.preSendCouponBundle` 后用 `productCouponReceiveLaunch` 组装参数。每次预发生成新 token，有效期 5 分钟，勿记录或跨用户复用。核销组件用 `productCouponUseLaunch`，由服务端核对实际批次、券码与账号。两个组件都用 `wx.openBusinessView`，要求微信 8.0.30 及基础库 2.28.1 或更高版本。组件回调只用于引导用户和触发查询。
- **确认与核销**　每张领券通知按品牌、批次和券码去重。品牌账本发券后调用 `users.coupons.confirm`。查到 `EFFECTIVE` 才能核销，`users.coupons.use` 在支付和支付分订单中选一种，核实真实订单、商品和金额。会员卡积分兑券使用[会员积分流程](#入会确认与积分)，不发送普通领券通知。
- **退券**　`users.coupons.return` 核对原核销流水，支付退款另行处理。只有仍在有效期内的券才能重新使用，退回前一轮不会回退整个券组进度。失效单张用户券用 `users.coupons.deactivate`，整组用 `users.couponBundles.deactivate`，逐张核对历史状态。超时保留原单，用 `users.coupons.get` 或 `users.coupons.list` 查证。

### 投放与商品券通知

`marketing.partner.deliveryPlan.notifyUrl({ notify_url })` 自动把签名服务商号写入路径。接收端指定场景 `partner_delivery_plan`。商品券共用回调指定 `partner_product_coupon`，按验签后的 `PRODUCT_COUPON_SP.SEND` 和 `PRODUCT_COUPON_SP.IMAGE_GENERATION` 区分领券与图片结果。

这三种通知的明文都不含服务商号。用可信接收入口选择密钥，按本地计划、品牌授权、批次应用和图片任务核实归属。5 秒内完成验签解密、去重和持久化，再调用 `acknowledge()` 返回 204。异步确认发券或补查状态，避免在日志中记录券码、手机号、OpenID 和通知明文。

## 品牌与会员

普通服务商使用 `PartnerClient`（`partnerType: 'service_provider'`）。先核对品牌授权，再以该品牌获准的产品发起请求。SDK 会在发送前拒绝不支持的伙伴身份。品牌 ID、品牌主商户号、交易子商户号分别来自入驻结果、分账授权和原支付单，不能互换。见[方法、参数和官方依据](API.md#品牌与会员)。

| 业务                                   | 入口                                                                              | 实现示例                                               |
| -------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 品牌入驻、查进度和撤销                 | `brand.applyments`                                                                | [原业务编号补查](examples/brand-applications.ts)       |
| 查询产品授权、管理门店                 | `brandBasic.partner.brands.productAuthorities`、`brand.partner.store.brandStores` | [授权、分页与停复业](examples/brand-stores.ts)         |
| 商家名片、交易账号连接                 | `brand.card.cardConfigs`、`brand.card.cardLinks`                                  | [预览、发布与解绑](examples/brand-cards.ts)            |
| 名片会员模板、用户卡、动态、活动和积分 | `brand.partner.cardMember`                                                        | [开卡确认与兑券结转](examples/brand-members.ts)        |
| 连锁品牌分账、解冻与回退               | `brand.profitSharing`                                                             | [核实可分金额与原单](examples/brand-sharing.ts)        |
| 微信会员卡权益，普通商户也可用         | `marketing.memberCardOpen.cards.codes.rights`                                     | [按原积分账本更新权益](examples/member-card-rights.ts) |

### 入驻、门店与名片

1. [上传图片](examples/brand-assets.ts)时区分用途。入驻 Logo 和证明用 `partner.merchant.media.upload` 取得 `media_id`，名片会员素材用 `partner.marketing.favor.media.imageUpload` 取得 `media_url`。两者都先校验 JPG、PNG 或 BMP，文件上限分别为 5 MiB 和 2 MiB。
2. 将管理员姓名和身份证号以明文交给 SDK 加密。提交前保存 `business_code`。断线或收到[订阅通知](#经营管控和订阅通知)时，用原业务编号或申请单号 `applyment_id` 二选一查进度。仅在 `APPLYMENT_STATE_FINISH` 后绑定 `brand_id`。切勿记录授权二维码或明文证件。
3. `brandBasic.partner.brands.productAuthorities.get({ brand_id })` 返回托管方式和产品权限。核对 `authorization_product` 后管理门店，分别处理资料审核 `audit_state` 与营业状态 `store_state`。临时停业用 `close`，恢复用 `resume`。永久删除用 `delete({ brand_id, store_id })`，门店号在路径中，品牌 ID 在签名正文中，成功返回 204。
4. 名片在 `DRAFTING` 时可调用 `brand.card.cardConfigs.previewUrl` 获取预览链接，提交发布后查到 `PUBLISHED` 才生效。同一业务编号重新配置会覆盖整份申请。交易连接按支付场景提交账号，只有支付分使用 `service_id`。申请中用 `brand.card.cardLinks.cancelApplyment`，已生效用原交易账号调用 `brand.card.cardLinks.unbindCardLink`。

### 入会、确认与积分

`brand.partner.cardMember.cards` 管理模板，当前仅创建 `NORMAL` 模板。开放主动入会时配置权益、协议和 `notify_url`。`brand.partner.cardMember.userCards` 管理用户持有的卡。导入存量会员前查重并提供唯一卡号。作废用户卡不可撤销，须先取得用户同意。

```ts
import { brandMemberLaunch, brandMemberAttach, type PartnerClient } from 'wechatpay-next'

// 服务端从已验证的用户会话和本地授权记录取值。
async function prepareJoin(
  partner: PartnerClient,
  brand_id: string,
  card_id: string,
  openid: string,
) {
  const token = await partner.brand.partner.cardMember.preAuthTokens.create({
    brand_id,
    card_id,
    openid,
  })
  return brandMemberLaunch(token)
}

// 仅在已开通下单同步并取得用户授权后使用，返回值传给原下单请求的 attach。
const attach = brandMemberAttach({ attach: 'order=123', cell: '1_400', card_id: '111111111' })
```

- [调起入会](examples/brand-frontend.ts)时，只把短期参数发给当前用户。小程序用 `wx.openBusinessView`，公众号 H5 检查支持后用 `wx.invoke('openBusinessView', params, callback)`。用户退出组件也会触发回调，服务端应以通知和查卡结果为准。
- [下单同步动态](https://pay.weixin.qq.com/doc/v3/partner/4015534755.md)保留原附加数据，总长最多 128 个字符。非零模板可能自动开卡。商家分配卡号时补传 `user_card_code`。非微信支付的交易用 `brand.partner.cardMember.userFeeds.create`，直接传 `cell` 原值。
- 会员优惠活动通过 `brand.partner.cardMember.memberDiscountActivities.create` 创建。一个品牌下同一 `out_request_no` 保持参数一致，确认审核通过且活动为 `RUNNING` 后再展示。微信会员卡（`membercard-open`）单独用 `marketing.memberCardOpen.cards.codes.rights`，保存变更前后的积分和差额，成功返回 204。

模板的 `notify_url` 使用 [`partner_brand_member`](examples/brand-notifications.ts)。用服务商凭据验签解密，按本地授权表核对品牌、模板、应用和用户。5 秒内完成去重和可靠入库后用 `acknowledge()` 应答，再按会员串行处理。手机号、开卡表单和调起凭证均应避免写入日志。

| 事件         | 后续处理                                                                                                                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 开卡与删卡   | 组件与商家名片开卡使用 `brand.partner.cardMember.userCards.confirm`，商家分配模式先保存唯一卡号。API 导入和下单同步开卡无需再次确认。删卡时核对原开卡时间，避免旧通知使新卡失效。                                            |
| 积分兑券     | 按品牌和 `record_id` 锁定原记录。仅扣一次积分并用 `brand.partner.cardMember.userPoints.exchangeCoupon.confirm` 同步决定。结果未明时保留待查状态，收到明确失败再回滚。超出安全整数范围的 `deduct_points` 以十进制字符串返回。 |
| 积分余额同步 | 用最新账本与唯一请求单号调用 `brand.partner.cardMember.userPoints.sync`。同一用户多次打开页面可多次触发，通知失败不重发。                                                                                                    |

### 连锁品牌分账

使用 `partner.brand.profitSharing`。先核对品牌主 `brand_mchid`、原交易出资方 `sub_mchid` 和接收方授权。接收方姓名由 SDK 加密。商户接收方填商户全称，服务商 OpenID 使用配置的应用，子商户 OpenID 需带 `sub_appid`。

- `brand.profitSharing.orders.amounts` 返回剩余可分金额（分），`brand.profitSharing.brandConfigs` 返回上限（万分比）。按原支付单锁定累计已分和在途金额。每笔支付最多分账 50 次，单次最多 50 个接收方。用 `finish` 指明是否完结，单独解冻时用新的分账单号调用 `brand.profitSharing.finishOrder`。
- 超时或受理响应校验失败时，用原 `out_order_no` 查证，避免重新分账。`FINISHED` 必须覆盖全部接收方，仍需逐笔核对 `result`。仅向已开通回退且分账成功的商户接收方发起回退。`order_id` 和 `out_order_no` 二选一，按 `out_return_no` 核实回退结果。
- [动账通知](examples/brand-notifications.ts)使用接收方凭据、可信出资方 `forSubMerchant(subMchId)` 和场景 `partner_brand_profitsharing`。分账和回退都使用 `TRANSACTION.SUCCESS`，结合验签后的摘要与本地单据判断方向。
- [核账](examples/brand-assets.ts)复用 `partner.profitSharing.bills`。省略 `sub_mchid` 会申请整个服务商的分账账单。30 秒内把申请结果交给同一客户端的 `bill.downloadToFile`。

## 营销与运营

普通商户使用 `WeChatPay`，合作伙伴使用 `PartnerClient` 并按下表设置 `partnerType`。普通服务商可调用表中所有接口，平台商户无法调用这些接口。产品开通、商户授权及应用绑定关系由微信支付核验。见[逐条参数和官方依据](API.md#营销与运营)。

| 入口                                                                                               | 用途                                           | 支持的伙伴                                                               |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------ |
| [`marketing.favor`](examples/favor.ts)                                                             | 代金券批次、发券查券、通知地址、核销与退款明细 | `service_provider`、`channel`、`bank`、`payment_institution`、`clearing` |
| [`marketing.partnerships`](examples/marketing.ts)、[`marketing.busiFavor`](examples/busi-favor.ts) | 建立和查询合作关系、商家券建券与用户查券       | `service_provider`、`channel`                                            |
| [`marketing.favor.media`](examples/marketing.ts)                                                   | 营销图片上传                                   | `service_provider`                                                       |
| [`businessCircle`](examples/business-circle.ts)、[`smartGuide.guides`](examples/smart-guide.ts)    | 商圈会员、积分和停车，服务人员管理与分配       | `service_provider`，逐次传入实际 `sub_mchid`                             |

### 代金券与明细下载

用 [`marketing.favor.media.imageUpload({ filename, file })`](https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md) 上传不超过 2 MiB 的 JPG、PNG 或 BMP 图片，取 `media_url` 设置券面。进件和投诉的素材标识不能用于此处。

1. 用 [`marketing.favor.couponStocks`](https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md) 创建普通固定面额批次。归属商户由 SDK 注入。总预算等于张数乘单张面额，金额单位为分。先保存唯一的 `out_request_no`。用 `marketing.favor.stocks` 下的 `get`、`list`、`merchants`、`items` 核对批次与适用范围，再依状态调用 `start`、`pause` 或 `restart`。
2. [跨商户发券](https://pay.weixin.qq.com/doc/v3/partner/4012463807.md)时，发券方签名，`openid` 属于发券方配置的 `appId`，`stock_creator_mchid` 填原批次创建方。发券前持久化唯一单号，结果不明时按原凭证查券，见[幂等发券与补查](examples/favor.ts)。
3. 用 `marketing.favor.users.coupons.list` 查询时，`creator_mchid` 和 `available_mchid` 二选一。后者不能附加批次、状态或分页筛选。`USED` 还会返回可用券，逐条核对券状态。按券号调用 `marketing.favor.users.coupons.get` 查看详情。

```ts
const { favor } = client.marketing
const scope = { stock_id, stock_creator_mchid }
const stock = await favor.stocks.get(scope)
const page = await favor.users.coupons.list({
  openid,
  stock_id,
  creator_mchid: stock_creator_mchid,
})

// 仅批次创建方，活动结束次日 10 点后申请。退款明细用 stocks.refundFlow。
const flow = await favor.stocks.useFlow({ stock_id })
const size = await favor.stocks.downloadToFile(flow, destination, { timeout: 120_000 })
```

按[核销明细](https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md)和[退款明细](https://pay.weixin.qq.com/doc/v3/partner/4012463548.md)说明，申请返回的 HTTP 200 可无签名，出现任一签名头时仍须完整验签。**30 秒内**把原对象交给同一客户端的 `marketing.favor.stocks.download`（返回 Buffer）或 `downloadToFile`。SDK 只接受官方主域名的两条账单下载路径，用原始查询串签名，拒绝重定向并校验 SHA1。文件通过校验后才在可信目录创建，目标必须不存在。过期后重新申请，不记录或转发链接，入账前仍须核对原交易。

### 委托营销、商家券和前端领券

```ts
// 从已保存的授权记录读取合作方、批次和唯一请求标识。
const partner = { type: 'MERCHANT', merchant_id } as const
const authorized_data = { business_type: 'BUSIFAVOR_STOCK', stock_id } as const
const relation = await client.marketing.partnerships.build({
  partner,
  authorized_data,
  idempotency_key,
})
// 如果上一步超时，使用原条件单独补查。
const relations = await client.marketing.partnerships.list({ partner, authorized_data })
```

- [建立关系](https://pay.weixin.qq.com/doc/v3/partner/4012381469.md)时，`idempotency_key` 仅写入 `Idempotency-Key` 请求头。合作小程序使用 `{ type: 'APPID', appid }`，代金券用 `FAVOR_STOCK`。[查询](https://pay.weixin.qq.com/doc/v3/partner/4012381479.md)时 SDK 将两个对象分别转为 JSON 并编码一次，省略 `partner` 查询该批次全部关系。核对状态和终止时间，结果不明时保留原单。
- [商家券建券](https://pay.weixin.qq.com/doc/v3/merchant/4012534855.md)调用 `marketing.busiFavor.stocks.create`。直连注入归属商户，[伙伴](https://pay.weixin.qq.com/doc/v3/partner/4012692931.md)显式传 `belong_merchant`。满减、折扣、换购各选对应的一种规则。批次最长一年，等待天数最多 30 天且须搭配生效后有效天数。按秒有效期为 1 至 24 个整小时，与按天、周和自选时段互斥。用 [`marketing.busiFavor.users.coupons.list` 和 `marketing.busiFavor.users.coupons.appids.get`](examples/busi-favor.ts) 按调用方角色、用户、应用与券码核对原发券凭证。
- [前端领券](examples/marketing-launches.ts)使用服务端的 `PayV2Client.frontend` 和 APIv2 密钥，本地固定 HMAC-SHA256。`couponPlugin` 可传 1 至 10 张券，代金券填写 `create_coupon_merchant`。小程序外用 `couponUrl` 领取单张商家券。自定义领取时间在插件中参与签名，H5 在签名后追加。跳转不代表发券成功，需回查。密钥、完整领券地址和用户标识均应保密。

### 智慧商圈与支付即服务

- [商圈会员](examples/business-circle.ts)使用明确绑定的 `appid`。先用 `businessCircle.userAuthorizations` 确认授权，`businessCircle.users.points.commitStatus` 需要商圈会员 3.0 和快速积分插件 2.4.0 及以上。收到支付通知当天用 `businessCircle.points.notify` 回传结果，未积分时传 0 和原因。按交易去重并处理 30 天内的退款。会员待积分状态不能确认单笔交易是否已回传。停车状态用 `businessCircle.parkings` 同步。
- [服务人员](examples/smart-guide.ts)在门店下通过 `list` 分页，每页最多 10 条，按人查询时工号、企业微信员工 ID、手机号三选一。用 `create` 注册，`update` 只提交变更项，非空 PATCH 成功返回 HTTP 204。姓名和手机号传明文，SDK 在构建签名之前加密，每次重试重新加密手机号查询参数，验签后解密响应。勿记录个人信息、二维码或原始请求。下单后、付款前用 `assign` 分配服务人员。

### 营销通知

从可信路由固定场景，使用原始请求体验签、解密。先核对归属，按通知 ID 和业务单据幂等保存，再按[通知示例](examples/marketing-notifications.ts)应答。伙伴在下列场景名前加 `partner_`。

- 批次创建方通过 `marketing.favor.callbacks.set` 登记 HTTPS 通知地址，`switch` 只允许 `true`，`appid: ''` 清除已有应用配置，用 `get({})` 复核。`favor_use` 绑定创建方商户号，收款方可能为间连机构，不能绑定子商户。消费金多次使用时还须区分交易号。成功用 `acknowledge()` 返回 204。
- `business_circle_authorization`、`business_circle_payment`、`business_circle_refund` 对应商圈授权、支付、退款。伙伴通过 `forSubMerchant` 或 `subMchId` 绑定商圈商户号，核对明文 `mchid`。退款先关联原交易，迟到的授权事件需重新查证。成功用 `acknowledgeBusinessCircle()` 返回 HTTP 200 和 JSON 成功应答。

## 消费者投诉

使用客户端的 `merchantService` 处理投诉。普通商户使用 `WeChatPay`，合作伙伴使用 `PartnerClient`。支持的伙伴身份为普通服务商（默认 `service_provider`）、银行（`bank`）、支付机构（`payment_institution`）、渠道商（`channel`）和清算机构（`clearing`）。平台商户（`platform`）无法调用投诉接口。实际权限以微信支付开通情况为准。

### 查询和核对归属

```ts
// 从服务端受理关系取得子商户号。伙伴省略 complainted_mchid 时会查询名下所有子商户。
const page = await partner.merchantService.complaintsV2.list({
  begin_date: '2026-12-01',
  end_date: '2026-12-07',
  complainted_mchid: subMchId,
  offset: 0,
  limit: 50,
})
const first = page.data?.[0]
if (first) {
  const { complaint_id } = first
  const detail = await partner.merchantService.complaintsV2.get({ complaint_id })
  if (detail.complainted_mchid !== subMchId) throw new Error('投诉归属不匹配')
  // 方法名沿用微信支付路径 negotiation-historys 的拼写。
  const history = await partner.merchantService.complaintsV2.negotiationHistorys({
    complaint_id,
    offset: 0,
    limit: 100,
  })
  // 仅向有权处理该投诉的人员展示协商记录。
}
```

[列表日期](https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md)按日历日计算，起止日期之差不超过 30 天。列表每页 1–50 条，[协商历史](https://pay.weixin.qq.com/doc/v3/partner/4012691802.md)每页 1–300 条。`offset` 从 0 开始。列表和详情中的 `payer_phone` 按字段表接收密文，SDK 验签并核对响应后用商户私钥解密。禁止记录联系方式、投诉正文、凭证链接和原始响应。见[分页及商户隔离示例](examples/complaint-query.ts)。

### 回复、退款审批和完结

| 方法                                                    | 处理要点                                                                                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `merchantService.complaintsV2.response`                 | 传投诉单号、被诉商户号和回复正文。最多 4 张反馈图片，使用投诉图片上传返回的 `media_id`。HTTPS 跳转链接和文案成对提供。                                             |
| `merchantService.complaintsV2.responseImmediateService` | 仅处理 `need_immediate_service` 为真的投诉。按消息类型传文字、图片、链接、推荐问题、按钮或按钮组。先保存唯一 `idempotent_id`，成功后保存 `log_id` 与协商历史对应。 |
| `merchantService.complaintsV2.updateRefundProgress`     | 以投诉单号定位。`APPROVE` 给出预计发起退款的工作日数，0 表示当天。`REJECT` 给出拒绝原因，可附最多 4 张举证图片。                                                   |
| `merchantService.complaintsV2.complete`                 | 核实用户问题已解决后反馈完成。处理完成会触发满意度评价。                                                                                                           |

**同意退款后还要单独发起原路退款。** 按[退款审批说明](https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md)核对原订单、已退金额和本次退款额。退款到账后平台自动完成投诉。不要根据通知或审批接口的成功响应重复退款。

回复和完结的 `complainted_mchid` 使用直连商户本身或伙伴名下的被诉子商户。退款审批请求不含商户号。操作前应按可信本地记录核对详情中的商户、单号、投诉轮次和当前状态。所有写操作均不自动重试，结果不明时先按原单号查详情和协商历史。见[处理流程示例](examples/complaint-actions.ts)。

### 投诉图片

`merchantService.images.upload({ filename, file })` 接收 JPG、BMP 或 PNG，单张最大 2 MiB。传原始 `Buffer` 或 `Uint8Array`。SDK 计算文件 SHA-256 并使用 [meta 原文签名](https://pay.weixin.qq.com/doc/v3/merchant/4012365335.md)。与进件上传的路径、文件限制和使用场景不同，请使用投诉图片上传接口返回的标识。

从已核对归属的 `complaint_media_list` 中读取 `media_url`。`complaintImageId(url)` 仅从微信支付主备域名的投诉图片路径提取标识，非法地址返回 `undefined`。将原始标识传给 `merchantService.images.download({ media_id })`，SDK 会编码路径并签名，分块读取后返回 `Buffer`。见[图片凭证示例](examples/complaint-images.ts)。

按[文件和图片下载验签说明](https://pay.weixin.qq.com/doc/v3/merchant/4013053249.md)，图片下载成功时可能没有平台签名或摘要。SDK 仅对这两条下载路由的 HTTP 200 图片允许无签名，有签名头时仍核对原始字节。下载限制为 SDK 设置的 10 MiB，核对长度、文件头和媒体类型，拒绝重定向、部分响应及伪装成图片的 JSON。展示前仍需检查文件内容及访问权限。

### 投诉通知

用 `merchantService.complaintNotifications.create({ url })` 登记 HTTPS 地址，`get({})` 查询，`update({ url })` 使用 PUT，`delete({})` 发送无正文 DELETE。变更前核对旧地址，结果不明确时先查询。示例见[地址管理、验签入库和补查](examples/complaint-notifications.ts)。

可信入口分别指定 `complaint` 或 `partner_complaint`，两种身份均接收 `COMPLAINT.CREATE` 和 `COMPLAINT.STATE_CHANGE`。明文仅保证提供投诉单号与动作，不能使用 `forSubMerchant` 或 `subMchId` 绑定。5 秒内验签、解密、按账户和场景及通知 ID 幂等存入任务队列，提交后再应答。后台按投诉单串行补查详情，伙伴核对被诉子商户的受理关系后再分派。重复、迟到和未知动作都不能直接覆盖当前状态。

## 合单支付

普通商户和服务商均可调用 `combineTransactions.app`、`combineTransactions.h5`、`combineTransactions.native` 和 `combineTransactions.jsapi`（含小程序）下单。`combine_appid` 和 `combine_mchid` 来自配置。直连提供 2 至 10 笔商品单，每笔指定参与商户 `mchid`。服务商提供 1 至 50 笔，每笔传 `sub_mchid`，由 SDK 写入服务商 `mchid`。商品单号 `out_trade_no` 不能重复。

合单 APP 直接用配置中的合单应用与商户号调起。服务商用 `sub_openid` 下单时，JSAPI 或小程序调起使用对应商品单的 `sub_appid`。见[合单调起与入账示例](examples/combine.ts)。

- `combineTransactions({ combine_out_trade_no })` 按合单商户订单号查询。查单数据可能不全，须逐笔核对本地商品单。关闭整笔未支付合单时调用 `combineTransactions.close({ combine_out_trade_no, sub_orders })`，传入原商品单标识。单笔退款由有权操作该商品单的商户或服务商按子单交易号调用 `refund.domestic.refunds.create` 和 `refund.domestic.refunds.get`。
- 普通支付和合单支付的成功通知都是 `TRANSACTION.SUCCESS`。用不同可信路由指定 `combine` 或 `partner_combine`。按合单号锁定本地记录，核对合单应用、商户号、完整的商品单集合、每笔交易号、状态、金额与币种，按通知 ID 和交易号幂等处理。跨子商户合单应走共享入口，并逐笔核对归属。

## 分账与回退

开通分账权限，使用 `profitSharing.receivers.add` 建立接收关系。下单时传 `settle_info: { profit_sharing: true }`，合单按商品单设置。确认支付成功后，用微信支付订单号 `transaction_id` 操作该笔交易。服务商按已授权的出资子商户填写 `sub_mchid`。

```ts
// 服务商示例。出资方、接收方与分账单号均来自已保存的业务记录。
const { unsplit_amount } = await partner.profitSharing.transactions.amounts({ transaction_id })
const { max_ratio } = await partner.profitSharing.merchantConfigs({ sub_mchid })
// 核对剩余金额、最大比例、费用和已预占金额。在事务内保存申请并取得首次提交权。
const order = await partner.profitSharing.orders.create({
  transaction_id,
  sub_mchid,
  out_order_no,
  receivers: [{ type: 'MERCHANT_ID', account, name, amount: 25, description: '配送费' }],
  unfreeze_unsplit: false,
})
```

- **身份与额度**　`profitSharing.transactions.amounts` 两种角色都只传交易号。仅服务商支持 `profitSharing.merchantConfigs`，比例按万分比表示。分账金额为整数分，每笔交易最多发起 50 次，每次 1 至 50 个接收方。另见[额度预检、分账与超时补查](examples/profit-sharing.ts)。
- **接收方**　添加和删除时客户端须配置 `appId`。添加和分账时，商户号接收方的 `name` 必填，传商户全称，小微商户或个体户传开户人姓名。个人姓名可选。SDK 在签名前加密姓名，请勿记录明文。`PERSONAL_OPENID` 使用客户端应用，服务商的 `PERSONAL_SUB_OPENID` 需传 `sub_appid`。移除关系用 `profitSharing.receivers.delete`。见[接收方管理](examples/sharing-receivers.ts)。
- **查单与解冻**　写操作不会自动重试。超时或 `PROCESSING` 时保留预占，用 `profitSharing.orders.get` 传原 `transaction_id` 和 `out_order_no` 补查，服务商另传原 `sub_mchid`。`FINISHED` 仍需逐笔核对接收方、金额与 `result`，仅 `SUCCESS` 确认入账。最后一次分账可设 `unfreeze_unsplit: true`，或另用新商户分账单号调用 `profitSharing.orders.unfreeze`。解冻后不能再分账。
- **回退**　原分账已完成且商户接收方分账成功、已授权回退时，用 `profitSharing.returnOrders.create` 申请。原单标识在 `order_id` 和 `out_order_no` 中选一个，原商户单号含 `|` 时用 `order_id` 申请。用 `profitSharing.returnOrders.get` 按 `out_return_no` 和原 `out_order_no` 补查。见[回退额度、单号复用与状态核对](examples/sharing-returns.ts)。

### 分账动账通知

[直连](https://pay.weixin.qq.com/doc/v3/merchant/4012289679.md)和[服务商](https://pay.weixin.qq.com/doc/v3/partner/4012075216.md)的动账通知发送给商户号接收方。发起方需主动查单。接收方在对应的商户或服务商平台配置一个不带查询参数的 HTTPS 地址 `service_notify_url`，使用**接收方**的 `mchId` 和 APIv3 密钥创建 `Notifications`。按可信业务配置选择 `profitsharing` 或 `partner_profitsharing`，SDK 校验 `receiver.account`，服务商场景还可用 `forSubMerchant` 绑定出资子商户。

分账和回退共用 `TRANSACTION.SUCCESS` 和 `original_type=profitsharing`。按[直连 FAQ](https://pay.weixin.qq.com/doc/v3/merchant/4014547102.md)和[服务商 FAQ](https://pay.weixin.qq.com/doc/v3/partner/4014547107.md)，验签后用 `summary` 的“分账”或“分账回退”区分方向。核对发起方、出资方、交易号、对应方向的单号与金额。无法确认时先补查。见[重复与乱序通知处理](examples/sharing-notifications.ts)，生产环境请用数据库事务和唯一约束替换示例中的内存记录。

## 商家转账

仅普通商户 `WeChatPay` 支持。先开通对应转账场景，配置已绑定的 `appId`。商户转账单号只能包含大小写字母和数字，最多 32 位。商户侧授权单号请避开路径分隔符以及单独的 `.` 或 `..`，确保可按原单号查询。将本地业务、商户单号、收款人和金额一起保存，按商户单号取得唯一的提交权，再发起转账。

```ts
// 现金营销示例。使用已保存的商户单号和该 AppID 下的收款人 OpenID。
const created = await client.fundApp.mchTransfer.transferBills.create({
  out_bill_no,
  openid,
  transfer_scene_id: '1000',
  transfer_amount: 125,
  transfer_remark: '新会员注册奖励',
  notify_url: 'https://merchant.example/notify/transfer',
  transfer_scene_report_infos: [
    { info_type: '活动名称', info_content: '新会员有礼' },
    { info_type: '奖励说明', info_content: '注册会员奖励' },
  ],
})

// 保存受理结果，按原单号查状态。也可单独传 { transfer_bill_no } 查询。
const bill = await client.fundApp.mchTransfer.transferBills.get({ out_bill_no })
```

- **金额与实名**　金额单位是分。[发起转账](https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md)金额达到 200000 分时必须传明文 `user_name`，SDK 在签名前加密，查单时先验签再解密。开通红包样式的场景可传 `user_recv_style: { type: 'RED_PACKET' }`，单笔最多 20000 分。请核对[商户额度](https://pay.weixin.qq.com/doc/v3/merchant/4013747667.md)及[场景报备要求](https://pay.weixin.qq.com/doc/v3/merchant/4013774588.md)。
- **查单与撤销**　写操作不会自动重试。超时、未查到或状态未明时保留原单与额度，按原单号补查，避免换号重复付款。按[订单状态流转图](https://pay.weixin.qq.com/doc/v3/merchant/4012715211.md)，`ACCEPTED`、`PROCESSING`、`WAIT_USER_CONFIRM` 都可调用 `client.fundApp.mchTransfer.transferBills.cancel({ out_bill_no })`。`CANCELING` 只代表撤销受理，仍可能转入付款流程。终态有 `SUCCESS`、`FAIL` 和 `CANCELLED`，只有 `SUCCESS` 确认付款。查单支持最近 30 天，超过 30 天请核对资金账单。若平台提示余额不足请检查运营账户。确需按平台指引重试时，须保留原商户单号和原申请参数。
- **调起确认收款**　保存创建响应的 `package_info`。仅向已核实的收款人提供调起参数。核对商户、应用、两种单号、OpenID 和金额，查单仍为 `WAIT_USER_CONFIRM` 时才可调起。用户 24 小时未领取会进入关闭流程，最终结果仍需查单或核验通知。见[发起、补查与撤销示例](examples/transfers.ts)。

```ts
// package_info 取自该笔已验签的受理结果。以下调用仅组装参数，不访问网络。
const mini = client.frontend.transfer({ channel: 'miniapp', package_info })
const app = client.frontend.transfer({ channel: 'app', platform: 'ios', package_info })
```

在[小程序或微信内网页](https://pay.weixin.qq.com/doc/v3/merchant/4012716430.md)先检查客户端支持 `requestMerchantTransfer`。小程序调用 `wx.requestMerchantTransfer`，网页用 `channel: 'jsapi'` 后调用 `WeixinJSBridge.invoke`。APP 的 `platform` 可选 `android`、`ios` 或 `harmony`，将 `businessType` 与已编码的 `query` 交给微信开放 SDK，不再编码。各平台收款和授权文档见 [API 索引](API.md#商家转账)。

### 免确认收款授权

`fundApp.mchTransfer.userConfirmAuthorization.create` 单独申请授权，或用 `fundApp.mchTransfer.transferBills.preTransferWithAuthorization` 在转账时传入 `authorization_info` 一并申请。独立申请返回的 `package_info` 同样交给 `frontend.transfer`，用户需在 24 小时内确认。转账成功也可能未授权，需分别保存和查询两张单据。

- `fundApp.mchTransfer.userConfirmAuthorization.get({ out_authorization_no })` 查询授权。校验商户应用、用户和授权单，只向 `TAKING_EFFECT` 的账户转账。请求中传 `is_display_authorization: true` 可获取生效授权的信息页参数，10 分钟有效，不能用于申请授权。
- `fundApp.mchTransfer.transferBills.transfer` 只能传 `authorization_id` 或 `out_authorization_no` 中的一个。授权后转账查单可能没有 `openid`，请核对本地保存的授权和收款人。若 HTTP 200 的转账结果为非成功状态，按[官方说明](https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md)联系平台核实。
- 解除前先停止本地新付款，核实授权已生效且微信授权单号与本地记录相符，再调用 `fundApp.mchTransfer.userConfirmAuthorization.close({ out_authorization_no })`，核对 `CLOSED`。授权关闭不代表原转账已撤销。见[授权、转账和解除示例](examples/transfer-authorization.ts)。

### 转账与授权通知

用可信路由指定 `transfer` 或 `transfer_authorization`。两者的 `original_type` 都是 `mch_payment`。转账终态通知校验 `mch_id`。授权生效和关闭通知不含商户号，须在 `Notifications` 配置可信的 `appId`，绑定对应商户的 APIv3 密钥。验签解密后核对收款人、单号和金额，分别按业务单号与通知 ID 幂等落库。迟到的生效通知不能重新打开已关闭的授权。见[转账与授权通知示例](examples/transfer-notifications.ts)。

### 电子回单

[申请回单](https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md)仅适用于六个月内、发起时传过姓名且已成功的用户确认模式转账。`fundApp.mchTransfer.elecSign.apply` 和 `fundApp.mchTransfer.elecSign.get` 每次只传 `out_bill_no` 或 `transfer_bill_no`。`GENERATING` 时至少间隔两分钟再查，`FINISHED` 后用同一客户端将查询结果原对象交给 `download` 或 `downloadToFile`。SDK 核对文件摘要，下载链接 10 分钟过期后重新查回单，回单本身有效期 90 天。见[电子回单下载与保存示例](examples/transfer-receipts.ts)。

### 存量批次转账

仅适用于[仍有旧产品权限](https://pay.weixin.qq.com/doc/v3/merchant/4015273741.md)的普通商户。新接入使用上文的 `fundApp.mchTransfer`。旧单保留 `transfer.batches` 入口，分别按批次和明细查询，见[原单补查示例](examples/legacy-batches.ts)。

1. [发起批次](https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md)前先保存商家批次号、明细号、收款人及金额。一次 1 至 1,000 笔，明细号不能重复。金额以分计，每笔低于 30 分禁止填姓名，达到 200,000 分必须填，同一批次全部填写或全部省略。SDK 加密传输姓名，按[场景限额](https://pay.weixin.qq.com/doc/v3/merchant/4012064660.md)校验每笔 10 至 2,000,000 分的总范围。默认最低 30 分，实际额度以商户配置和转账场景为准。结果不明时先查原单，`SYSTEM_ERROR` 如需重试，使用原批次号和原参数，注意受理后 3 个自然日的重入期限。
2. 等待[批次通知](https://pay.weixin.qq.com/doc/v3/merchant/4012269028.md)，首次查单距受理以及后续查单间隔均须至少一分钟。`WAIT_PAY` 需付款验密人在 24 小时内确认。用 `transfer.batches.get({ out_batch_no, need_query_detail: false })` 看汇总，若传 `true` 必须指定 `detail_status`，每页 20 到 100 条。可兼容至多 3,000 笔的历史批次。[API 仅查最近 30 天](https://pay.weixin.qq.com/doc/v3/merchant/4012065168.md)，更早的订单从商户平台核实。
3. `transfer_batch` 场景的 `CLOSED` 返回关闭原因，`FINISHED` 仍可能有失败明细。完成通知可能不含 `mchid`，应根据可信入口选定商户配置，核对原批次、应用、金额与笔数后幂等落库。`transfer.batches.details.get` 使用商家单号对或微信单号对，逐笔核实收款人、金额和状态。
4. 近两年内符合实名条件的订单可[申请电子回单](https://pay.weixin.qq.com/doc/v3/merchant/4012065168.md)。批次必须已完成且至少一笔成功，明细也须已完成。批次回单使用 `transfer.billReceipt`，明细回单使用 `transferDetail.electronicReceipts`，分别用 `apply` 申请、`get` 查询。明细受理类型 `BATCH_TRANSFER` 还需 `out_batch_no`，企业付款到零钱或银行卡省略批次号。只在 `signature_status` 为 `FINISHED` 时将完整响应交给同一客户端的 `transfer.billReceipt.download` 或 `transfer.billReceipt.downloadToFile`。[回单下载](https://pay.weixin.qq.com/doc/v3/merchant/4012269010.md)有效期 10 分钟，过期重新查询。

## API v3 账单

```ts
const bill = await client.bill.tradeBill({
  bill_date: '2026-12-20',
  bill_type: 'ALL',
  tar_type: 'GZIP',
})
const bytes = await client.bill.download(bill, { timeout: 60_000 })
```

账单日期为 `YYYY-MM-DD`，请替换为已出账且在平台可查范围内的日期。两种角色均可用 `bill.tradeBill` 申请交易账单、`bill.fundFlowBill` 申请自身资金账单。服务商申请交易账单时，省略 `sub_mchid` 表示全部，显式传入空值会被拒绝。[小微商户的交易明细](https://pay.weixin.qq.com/doc/v3/partner/4013080595.md)只能通过全量账单获取。

用 `profitSharing.bills({ bill_date, tar_type: 'GZIP' })` 申请近三个月的分账账单。服务商可传 `sub_mchid` 限定出资商户，省略时申请全部，显式传入 `undefined` 会被拒绝。[分账账单](https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md)金额单位是元，不含未成功的分账单。见[指定子商户下载示例](examples/profit-sharing.ts)。

单个子商户资金账单须开通“下载二级商户资金账单”权限，调用 `partner.bill.subMerchantFundFlowBill`，提供 `sub_mchid`、`bill_date`、`account_type` 和 `algorithm`。推荐 `AEAD_AES_256_GCM`，`SM4_GCM` 需运行环境提供相应密码算法。`download_bill_count` 为 0 时跳过下载。

- 将同一客户端验签后的申请结果原对象交给下载方法。SDK 仅接受官方主域名的受支持下载路径，按原查询串签名，拒绝过期链接、篡改、重定向及校验失败的文件。**分账账单须在 30 秒内发起下载**，交易和资金账单为 5 分钟。过期后重新申请。不要记录下载链接。
- `download` 返回解密、解压并核验摘要后的 `Buffer`，传输和输出默认各限 64 MiB。大文件可用 `downloadToFile(bill, path, options)`，默认各限 64 GiB，成功返回字节数。可设置 `maxDownloadBytes`、`maxOutputBytes`、`timeout` 和 `signal`。目标目录须可写且支持硬链接，文件须不存在。
- 加密分片逐一验证后按 `bill_sequence` 顺序合并。`.withResponse()` 提供第一片的响应状态与可用的请求 ID。应用仍须核对账单归属、日期和流水。见[内存与文件下载示例](examples/bills.ts)。

## 验签测试与平台证书

普通商户和各类合作伙伴都可以调用 `security.echo({ echo_message, encrypted_echo_message, notify_url })` 测试签名与验签。后两个字段可省略。`encrypted_echo_message` 接收测试明文，SDK 在签名前加密，验签后解密、比对再返回。指定通知地址时，用 `security` 或 `partner_security` 解析回调，再用根入口的 `decryptSecurityEcho(event.plaintext, merchantPrivateKey)` 解密内层测试值。测试通知不含商户身份，需用固定路由和预先保存的测试值关联，不能绑定子商户或触发资金处理。

已有受信平台材料时，可显式调用 `certificates.list({})`，再将返回的原对象和 32 字节 APIv3 密钥交给根入口的 `decryptPlatformCertificates(response, apiV3Key)`。SDK 验证来源、密文、证书序列号和有效期，返回 `X509Certificate[]`。请自行审核并更新信任配置。见[回显与证书检查示例](examples/security.ts)。

## 接收通知

普通异步回调入口仅需商户号、受信平台材料和 32 字节 APIv3 密钥。HTTP 框架应预先限制正文大小、检查签名头重复情况并保留原始字节。不要将解析后的 JSON 再序列化用于验签。下例展示固定支付路由，退款路由传 `scenario: 'refund'`。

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

服务商接收[支付通知](https://pay.wechatpay.cn/doc/v3/partner/4012085146)和[退款通知](https://pay.wechatpay.cn/doc/v3/partner/4012085298)时，配置服务商号和服务商 APIv3 密钥。用服务端固定路由选择 `partner_payment` 或 `partner_refund`。SDK 会核对 `sp_mchid`。固定子商户的路由可在启动时调用 `forSubMerchant`。配置缺失或无效会立即报错，绑定后只接收归属该子商户的普通支付、退款、[分账动账](#分账动账通知)、所有商品单均属该子商户的合单通知和 `merchant_code` 与该子商户匹配的[订阅通知](#经营管控和订阅通知)。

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

`orders.commitOnce` 由应用实现。事务内按通知 ID 去重，核对商户、AppID、订单、交易号、金额和币种，以订单状态条件防止同一交易被多次入账。退款还要核对原交易、退款单和金额。支付与退款可靠持久化或确认重复后才返回 204，失败返回 500。[商圈通知](#营销通知)成功返回 200 和 JSON。[停车缴费同步查费](#停车缴费与同步查费)要求带商户签名的 200 应答。Fetch 框架可直接使用 `new Response(reply.body, reply)`。成功应答的 `body` 为 `null`，失败应答为 JSON 字符串。Node 示例见下方链接。在 5 秒内完成验证和可靠接收，耗时任务异步处理。应用需要通过查单补偿漏通知。

参见[下单、关单与退款示例](examples/merchant.ts)和[通知与幂等处理示例](examples/notifications.ts)。`receive` 可直接接收 `receiver.forSubMerchant(id)` 返回的实例，此时不能在单次调用中改绑。直连和服务商的支付通知明文都可传给 `isPaidTransaction`。示例中的内存仓储只用于演示，生产需替换为数据库事务、唯一约束和可靠任务队列。

支付、合单、平台收付通及其退款通知中存在对应应用标识时，会校验已配置的 `appId`。普通退款成功必须有 `success_time`，异常和关闭不应携带。停车扣费明文的 `create_time` 与信封时间分别校验。部分事件跨场景同名，请根据可信回调入口选择场景，并核对本地订单。常规应答为 204，商圈使用 `acknowledgeBusinessCircle()`，停车查费必须用 `ParkingFeeResponder.respond()` 同步签名应答。

## API v3 的超时、错误与安全

默认总时限 10 秒，覆盖请求、退避和正文读取。单次选项 `timeout`（毫秒）、`signal`、`maxRetries` 覆盖客户端默认值。默认不重试。仅显式开启的只读查询会在临时连接故障或无业务错误的 502、503、504 时重试并重新签名。默认传输使用 Node 原生 HTTP 客户端，每次尝试只发送一次，不跟随重定向，收到 421 也不会重放写请求。自定义传输抛出的未知异常默认不重试，必要时可用 `new ConnectionError(operation, true)` 标示临时故障。超时、断连、取消或验签失败后可能已执行，请用原业务单号核实结果。修改结算账户或发起身份核实未取得平台单号时，请保留本地记录并人工核实，避免重复提交。

| 错误类别                                                          | 处理                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `ConfigurationError`、`PermissionError`、`RequestValidationError` | 核对凭据、权限和字段路径。校验失败不发请求                         |
| `APIError`                                                        | 已验签的平台业务错误。可读取 `code`、`status` 和可选的 `requestId` |
| `HTTPError`                                                       | 跳转、异常状态或未签名的 HTTP 错误。SDK 不使用未验签的业务内容     |
| `SigningError`、`SignatureError`、`ResponseValidationError`       | 核对密钥、报文和时钟，不能把结果当作成功                           |
| `TimeoutError`、`AbortError`、`ConnectionError`                   | 区分总时限、主动取消与网络异常。应用决定何时查询                   |
| `CallbackError`                                                   | 通过 `code` 区分输入、验签、信封、解密和业务资源错误，对外统一失败 |

全部错误继承 `WeChatPayError`。签名时间允许与服务端相差 300 秒，JSON 响应及通知上限各为 2 MiB，投诉图片和账单文件另设上限。SDK 默认不记录日志。V2 和 V3 的 `onRequest` 每次 HTTP 尝试结束时只提供 `protocol`（`v2` 或 `v3`）、操作名、尝试次数、耗时和可用的 HTTP 状态。观测函数抛错或异步拒绝不会改变请求结果。

V3 每次尝试均设置 `User-Agent: wechatpay-next/<包版本>`。自定义传输应透传此头。传输的 `ConnectionError` 会保留 `retryable`，操作名与观测事件一致。仅向可信实现注入 `transport`，它能看到签名和完整请求。禁止记录密钥、支付凭据、完整 URL、原始报文或用户信息。

## AI 支付 x402

使用 `wechatpay-next/x402` 的 `Credentials` 创建开发者身份，传给 `new Client({ credentials })`。使用 `new OrderAPI(client)` 预下单，调用 `paymentRequired` 时传入同一客户端签发的原始结果。更换订单 API 实例不会恢复交付次数。见[业务类示例](examples/x402-entities.ts)。

`wechatpay-next/x402` 提供独立的 `X402Client`。按[接入准备](https://pay.weixin.qq.com/doc/v3/merchant/4035576711.md)完成 SkillHub 开发者入驻、企业认证、开通 SkillPay 并绑定商户号，在 Skill 中声明 AI 支付插件。商户须能登录并操作微信支付商户平台，支持直连商户和符合条件的子商户，无执照小微商户与部分银行子商户不适用。

[预下单](https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md)只接受 SKILLHUB 服务开发者身份。使用平台分配的开发者 ID、公钥 ID 和对应的 RSA 2048 位开发者私钥，单独保管，勿复用商户私钥、证书或 APIv3 密钥。SDK 只能校验本地配置，实际权限及密钥归属由平台确认。

```ts
import { readFileSync } from 'node:fs'
import X402Client from 'wechatpay-next/x402'

const developer = new X402Client({
  developerPlatform: 'SKILLHUB',
  developerId: process.env.SKILLHUB_DEVELOPER_ID!,
  pubKeyId: process.env.SKILLHUB_PUB_KEY_ID!,
  developerPrivateKey: readFileSync(process.env.SKILLHUB_PRIVATE_KEY_PATH!),
})

// 商户后台已锁定本次提交并核实原单、用户和商品。只传入验签后的原始预支付标识。
async function requestPayment(prepay_id: string, orderExpiresAt: number) {
  const expires = Math.min(Math.floor(Date.now() / 1000) + 900, orderExpiresAt - 1)
  const result = await developer.preorder({
    payment_required: {
      skill_info: { skill_id: 'demo-pay', skill_version: '1.0.0' },
      pay_type: 'GOODS_PAY',
      pay_mode: 'AUTH_AND_PAY',
      expires_at: String(expires),
      pay_items: [{ product_id: 'sku-1', pay_data: { type: 'prepay_id', value: prepay_id } }],
    },
  })
  return developer.paymentRequired(result)
}
```

1. **先查能力，再下普通订单。** 按[开发指引](https://pay.weixin.qq.com/doc/v3/merchant/4035576716.md)，本次会话实际可调用的工具名中任一包含 `weixinpay_` 即可，无法确认则停止。商户后台核对开发者与商户绑定、授权、金额及商品，按原单持久化去重。JSAPI、小程序、APP 使用 `prepay_id`，Native 使用 `code_url`，H5 使用 `h5_url`。只用后台原下单结果，不从对话或客户端接收凭据。
2. **预下单。** Skill 标识取定义的 name，至少传一项商品。`expires_at` 和上例的 `orderExpiresAt` 均以 Unix 秒计，前者为未来 15 分钟内的字符串。接口表将 `pay_data.value` 限为 64 个字符，[常见问题](https://pay.weixin.qq.com/doc/v3/merchant/4035576771.md)中的 H5 示例更长。SDK 按接口表拒绝超长原值，待平台确认，切勿截断或重编码。
3. **交付一次。** 将返回的 Web Response 原样交给当前用户的支付工具。默认 HTTP 402，头为 `WeixinPay-Required`。不支持 402 的网关可用 `{ status: 200 }`，只读正文的工具链可加 `includeBody: true` 投递同值 JSON。禁止缓存、记录、转述支付码或签名。结果的 `payment_code` 不可枚举，交付后或过期后不可再读。帮助方法只接受同一客户端的原始结果，防重范围为单个结果，实际消费状态由平台管理。
4. **原单确认。** 用户在支付卡片确认。Skill 不循环调用或轮询。后台按原商户订单号查单或接收[已验证的支付通知](#接收通知)，核对归属、金额、币种与成功状态后幂等履约，退款沿用普通流程。见 [Native 下单、交付与补查示例](examples/x402.ts)。

请求固定发往 `https://aipay.wxpapp.weixin.qq.com/aipay/preorder`，`SKILLHUB-SHA256-RSA2048` 对方法、路径、秒时间戳、随机串和实际 JSON 字节逐行签名。接口未规定 V3 平台响应验签，默认传输强制验证 TLS，禁止重定向。自定义 `transport` 须提供同等保护。仅 HTTP 200 加合法的 `payment_code` 表示预下单成功。

`preorder` 可传 `timeout` 和 `signal`，无自动重试。规范的业务错误用 `X402APIError` 携带状态及错误码，其他异常响应按 `HTTPError` 或 `ResponseValidationError` 处理。接口未声明幂等键。超时、断连或 5xx 后先核对提交记录和原单，确认安全后才按官方指引处理重试。取消时仍有效且未消费的凭据可由智能体再次拉起。已消费或过期需先确认原单状态和用户意愿，再按需重新下单获取新凭据。

## API v2

从 `wechatpay-next/v2` 导入对应的凭据、客户端和业务类。普通商户和服务商分别用自己的签名材料创建会话。

```ts
import { Credentials, Client, OrderAPI } from 'wechatpay-next/v2'

const credentials = new Credentials({ mchId, appId, apiV2Key })
const client = new Client({ credentials })
const order = await new OrderAPI(client).query({ out_trade_no: orderNo })
```

服务商用 `PartnerClient` 和 `PartnerOrderAPI`，查单时传入 `sub_mch_id`。仿真用独立的 `SandboxClient`，先调用 `await new SignKeyAPI(sandbox).initialize()` 一次，再用 `new SandboxOrderAPI(sandbox)` 付款、查询或撤销。双向 TLS 在客户端上配置，`certificate` 和 `certificateTransport` 互斥。见[各身份示例](examples/v2-entities.ts)和[业务类索引](API.md#v2-业务类)。

迁移查单、关单、退款和退款查询时，按订单所属产品选择业务类。普通支付的 `OrderAPI` 和 `RefundAPI` 要求 `out_trade_no` 为 6–32 个字符，不含 `@`。代扣查单和退款使用 `PapayOrderAPI` 和 `PapayRefundAPI`，订单号为 1–32 个字符，允许 `@`。服务商使用相应的 `Partner` 前缀类。原路径客户端保留已有的订单号校验规则。

### 继续使用路径客户端

V2 和 V3 使用独立的客户端。可从 `wechatpay-next/v2` 导入 `PayV2Client`，也可使用根入口的同名具名导出。V2 方法按请求路径组织，例如 `/pay/unifiedorder` 对应 `client.pay.unifiedOrder(params)`，`/secapi/pay/refund` 对应 `client.secapi.pay.refund(params)`。类型参数也用同一路径，例如 `V2Params<'pay.unifiedOrder'>`。

每个客户端绑定一个商户号、AppID 和 32 字节 APIv2 密钥。APIv2 密钥和 APIv3 密钥分别配置，只保留在服务端。[签名算法](https://pay.wechatpay.cn/doc/v2/merchant/4011985891)可选的接口中，H5 纯签约默认使用 HMAC-SHA256，其他接口默认使用 MD5。统一下单、调起和普通支付通知共用 `signType`。固定算法的接口由 SDK 自动选择。

### 下单和查单

```ts
import PayV2Client from 'wechatpay-next/v2'

const client = new PayV2Client({ mchId, appId, apiV2Key, signType: 'HMAC-SHA256' })
const { prepay_id } = await client.pay.unifiedOrder({
  trade_type: 'JSAPI',
  body: '示例商品',
  out_trade_no: orderNo,
  total_fee: 125,
  spbill_create_ip: clientIp,
  notify_url: 'https://merchant.example/v2/payment',
  openid,
})
const launch = await client.frontend.payment({ channel: 'miniapp', prepay_id })
// 交给小程序调起，后续按原订单号核实。
const order = await client.pay.orderQuery({ out_trade_no: orderNo })
```

- [统一下单](https://pay.wechatpay.cn/doc/v2/merchant/4011936530)支持 JSAPI（含小程序）、NATIVE、APP、MWEB。Native 传 `product_id`，H5 传 `scene_info`。付款码支付调用 `pay.microPay`。
- [服务商](https://pay.wechatpay.cn/doc/v2/partner/4011939925)使用自己的凭据，在支持的接口上传 `sub_mch_id`（V3 写作 `sub_mchid`）。用子商户应用下单时用 `sub_appid`、`sub_openid` 替换示例中的 `openid`，调起时传相同的 `sub_appid`。
- 请求金额使用整数分。响应和通知保留 XML 字段名和字符串值，例如 `order.total_fee === '125'`。入账前核对商户、应用、订单号、交易号、金额、币种和 `trade_state`。Native 和 H5 分别按 `trade_type` 推导出必填的 `code_url` 和 `mweb_url`。
- 已支付查单、付款码支付成功和支付通知均要求现金金额，支持零现金。返回券额时，现金与券额之和须等于订单总额。
- H5 的 `scene_info` 可以传 `V2H5Scene` 对象或对应的 JSON 文本。参数校验失败时通过 `RequestValidationError.field` 定位字段。可选的 `sub_mch_id` 和 `sub_appid` 不使用时直接省略，显式传入 `undefined` 会被拒绝。
- [服务商 APP 调起](https://pay.wechatpay.cn/doc/v2/partner/4011941437)必须传入下单时的 `sub_mch_id`，SDK 用它填写 `partnerid`，签名密钥仍由服务商提供。使用服务商应用时省略 `sub_appid`，使用子商户应用时传入原值。直连 APP 调起时两个字段都省略。

```ts
const appLaunch = await client.frontend.payment({
  channel: 'app',
  prepay_id: appPrepayId,
  sub_mch_id: subMchId,
  sub_appid: subAppId,
})
```

### 交易保障

批量调用 `payitil.report` 时传 `trades` 数组，元素类型为 `V2ReportTrade`。SDK 将明细放入 XML 的 CDATA 节点。

- [普通商户付款码批量上报](https://pay.wechatpay.cn/doc/v2/merchant/4011939966)的 `interface_url` 固定为 `https://api.mch.weixin.qq.com/pay/batchreport/micropay/total`。单独定义参数对象时可用 `as const` 保留地址的字面量类型。
- [服务商批量上报](https://pay.wechatpay.cn/doc/v2/partner/4011941680)需包含 `sub_mch_id`，并按所报接口填写完整 URL。
- [普通商户按次上报](https://pay.weixin.qq.com/doc/v2/merchant/4011935222.md)不传 `trades` 或子商户字段。下例去掉 `sub_mch_id` 并增加 `return_msg` 即为直连单笔上报，支持客户端 `signType`。
- [服务商按次上报](https://pay.wechatpay.cn/doc/v2/partner/4011941350)不传 `trades`，应保留 `execute_time_` 末尾的下划线。下例上报一次统一下单调用。

```ts
await client.payitil.report({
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

const client = new PayV2Client({
  mchId,
  appId,
  apiV2Key,
  certificate: { cert: readFileSync(certPath), key: readFileSync(keyPath) },
})
await client.secapi.pay.refund({
  out_trade_no: orderNo,
  out_refund_no: refundNo,
  total_fee: 125,
  refund_fee: 50,
  notify_url: 'https://merchant.example/v2/refund',
})
// 退款受理后按单号定位当前页的明细，避免取错第一行。
const page = await client.pay.refundQuery({ out_refund_no: refundNo })
const refund = findV2Refund(page, { out_refund_no: refundNo })
// 金额保留 XML 字符串。核对退款单号、原订单、金额和最终状态后再确认结果。
const status = refund?.refund_status
```

返回值保留所有原始下标字段。`findV2Refund` 也可以按 `{ refund_id }` 查找，当前页未命中返回 `undefined`，此时应继续查证。[查询退款](https://pay.wechatpay.cn/doc/v2/merchant/4011939577)通常只传一个标识。对超过一年半的订单，可传 `{ transaction_id }` 或 `{ transaction_id, refund_id }`。后者会同时核对微信订单号和当前页的微信退款单号。SDK 无法从请求参数判断订单年龄。

[普通红包](https://pay.wechatpay.cn/doc/v2/merchant/4011974053)小于 100 分或大于 20000 分时必须传 `scene_id`，取值为 `PRODUCT_1` 至 `PRODUCT_8`。发放成功必须包含 `send_listid`，遇到不完整的响应请按原 `mch_billno` 查证，避免重复发放。

退款申请、撤销、资金账单、红包和员工付款等接口需要商户双向 TLS 证书。可以传上例的 PEM 内容，也可传 `certificate: { pfx: readFileSync(pfxPath), passphrase }`。仅证书接口会使用这些凭据。自定义传输时，`transport` 只接管普通请求，证书请求使用 `certificate` 或单独配置的 `certificateTransport`，二选一。传输能看到完整请求，请勿记录报文、签名、付款码或密钥。

各接口的证书要求见 [API v2 索引](API.md#api-v2)。使用企业微信支付接口前，请确认产品权限并完成联调。发放企业红包和向员工付款还需配置 `workSecret`。

### 存量红包与银行卡付款

[小程序红包](https://pay.weixin.qq.com/doc/v2/merchant/4011937411.md)和[付款到银行卡](https://pay.weixin.qq.com/doc/v2/merchant/4011939805.md)仅供已开通相应产品的直连商户。新商户可评估[商家转账](https://pay.weixin.qq.com/doc/v3/merchant/4012711988.md)。以下代码沿用上节配置了商户证书的 `client`，每次请求只发送一次。先保存原单和参数，按商户和单号串行操作。请勿记录原始报文、卡号、姓名、摘要、签名或领取凭据。

#### 发放、领取与查询小程序红包

使用小程序的 AppID 和用户在该小程序的 OpenID。商户单号由商户号、发放日期 `YYYYMMDD` 和当天唯一的 10 位数字组成。金额单位为分，超出 100 至 20000 时必须提供获批的 `scene_id`（`PRODUCT_1` 至 `PRODUCT_8`）。[发放](https://pay.weixin.qq.com/doc/v2/merchant/4011937425.md)时 SDK 固定填入 `total_num=1` 和 `notify_way=MINI_PROGRAM_JSAPI`。

```ts
const packet = await client.mmpaymkttransfers.sendMiniProgramHb({
  mch_billno: billNo,
  send_name: '示例商户',
  re_openid: miniOpenId,
  total_amount: 200,
  wishing: '感谢参与',
  act_name: '门店活动',
  remark: '扫码领取',
})
// 保存 packet.send_listid。只把 launch 交给这位用户的小程序。
const launch = await client.frontend.redPacket(packet)

// 用户操作后，服务端按保存的原单号查询。
const record = await client.mmpaymkttransfers.getHbInfo({ mch_billno: billNo })
```

同一客户端只接受未经修改的发放响应原对象，在收到响应后 24 小时内生成[领取参数](https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md)。SDK 将原始 `package` 编码一次，按规则用小写 MD5 签名，`signType` 不参与签名。小程序直接调用 `wx.sendBizRedPacket(launch)`，仅支持微信扫码进入的真机场景 1011、1025、1047、1124。前端回调后仍须[查询近 30 天的红包](https://pay.weixin.qq.com/doc/v2/merchant/4011937431.md)，核对单号、金额和领取明细。`SENT` 表示待领，`RECEIVED` 表示已领。未领取的红包通常在 24 小时后退回，退款中状态拼作 `RFUND_ING`。

发放返回 `PROCESSING` 时等待 20 分钟再查。超时或回包异常时保留原单，查无记录时隔几分钟再查。若未取得 `package` 且确认仍为 `SENDING`，按[常见问题](https://pay.weixin.qq.com/doc/v2/merchant/4016183927.md)以原号原参处理，禁止换单重发。见[发放与补查示例](examples/v2-mini-red-packet.ts)。

#### 付款到银行卡与退票核对

仅支持新资金流账户向经用户授权的对私储蓄卡付款。核实收款人和[银行编号](https://pay.weixin.qq.com/doc/v2/merchant/4011941281.md)，银行开放范围以商户权限为准。付款单号为 8 至 32 位英文字母或数字，金额为正整数分，另计手续费。每笔和同商户同卡每日上限均为 2 万元，商户每日上限为 10 万元，应用需控制累计额度。

```ts
const public_key = await client.risk.getPublicKey()
const accepted = await client.mmpaysptrans.payBank({
  public_key,
  partner_trade_no: transferNo,
  bank_no: cardNumber,
  true_name: accountName,
  bank_code: '1002',
  amount: 10000,
})
// 保存 accepted.payment_no 和 accepted.cmms_amt。稍后按原单号查证。
const result = await client.mmpaysptrans.queryBank({ partner_trade_no: transferNo })
```

[获取公钥](https://pay.weixin.qq.com/doc/v2/merchant/4011941097.md)仅使用 `https://fraud.mch.weixin.qq.com`，其余四个请求使用 `https://api.mch.weixin.qq.com`。两域均须双向 TLS。取钥可选 MD5 或 HMAC-SHA256，其他四个请求固定 MD5。回包包含签名时会验签。[付款](https://pay.weixin.qq.com/doc/v2/merchant/4011939840.md)只接受同一客户端的取钥响应原对象。SDK 将卡号和姓名分别用 RSA-OAEP（SHA-1、MGF1）加密并转成 Base64，再签名发送。请在受信任的服务端处理明文。

受理成功后按原单号[查询付款结果](https://pay.weixin.qq.com/doc/v2/merchant/4011941066.md)，核对金额、收款人摘要、微信单号和手续费。到账通常需要 1 至 3 日。`PROCESSING` 和官方示例的“处理中”均需继续查。`SUCCESS` 后仍可能变为 `BANK_FAIL`，需核实本金和手续费退回。`FAILED` 经确认后另行审批。见[付款、异常补查和对账示例](examples/v2-bank-transfers.ts)。

通信异常、业务失败、未知状态或查无记录时，保留出款预留并隔几分钟再查，避免并发付款和查询。只有确认平台允许重试时才可在 2 个自然日内以原单号、原参数重试，同一订单间隔至少 1 秒。超期或结果不明时须先向平台核实，禁止直接换号付款。

### V2 分账与回退

普通商户开通分账并设置分账比例后，[下单](https://pay.weixin.qq.com/doc/v2/merchant/4011936530.md)时传 `profit_sharing: 'Y'`。先核对支付结果，再按微信订单号分账。V2 分账和回退接口固定使用 HMAC-SHA256，`secapi.pay` 下的分账、完结与回退请求需要上节的商户证书。客户端只发送一次。

```ts
import { parseV2SharingReceivers } from 'wechatpay-next/v2'

// 首次合作先添加接收方。须取得身份校验授权，避免记录姓名或完整报文。
const account = { type: 'MERCHANT_ID', account: receiverMchId } as const
await client.pay.profitSharingAddReceiver({
  receiver: { ...account, name: receiverFullName, relation_type: 'STORE' },
})

// 分账单号和请求快照须在提交前保存。金额单位为分。
const key = { transaction_id: transactionId, out_order_no: sharingNo }
const result = await client.secapi.pay.multiProfitSharing({
  ...key,
  receivers: [{ ...account, amount: 75, description: '门店分成' }],
})
const order = result.status === 'PROCESSING' ? await client.pay.profitSharingQuery(key) : result
const details = parseV2SharingReceivers(order)
// 仅在 FINISHED 后核对每项账号、金额与本地记录，逐笔确认 SUCCESS。
```

- **接收方**　`receiver` 传对象，`receivers` 传数组。添加商户接收方必填全称，小微商户或个体户填开户人姓名。个人使用 `PERSONAL_OPENID`，姓名可选。关系为 `CUSTOM` 时必填 `custom_relation`。删除时用 `client.pay.profitSharingRemoveReceiver({ receiver: account })`。分账申请明细仅个人可传 `name`。SDK 将接收方序列化为 JSON 后参与 V2 签名。
- **单次或多次**　[单次分账](https://pay.weixin.qq.com/doc/v2/merchant/4011941670.md)用 `secapi.pay.profitSharing`，成功后余额自动解冻，不能继续分账。[多次分账](https://pay.weixin.qq.com/doc/v2/merchant/4011983158.md)用 `secapi.pay.multiProfitSharing`，可指定本商户释放部分资金。每笔订单最多分 50 次，每次最多 50 个接收方。用 `pay.profitSharingOrderAmountQuery({ transaction_id })` 查询剩余待分金额 `unsplit_amount`。无需分账或多次分账结束时，用新单号调用 `secapi.pay.profitSharingFinish({ transaction_id, out_order_no, description })` 解冻余额。
- **查证**　每次新分账与完结都需要独立的商户分账单号。超时、断连、验签失败或处理中时，保留预占并用原单号 `pay.profitSharingQuery(key)` 补查。XML 的 `receivers` 保留 JSON 原文，解析函数将申请与查询的账号字段统一为 `account`。整单 `FINISHED` 仍可能有 `CLOSED` 明细。查询结果缺少金额时先对账再入账。
- **回退**　[申请回退](https://pay.weixin.qq.com/doc/v2/merchant/4011984166.md)只适用于已授权的商户接收方，时限 180 天，累计金额不得超过该接收方原分账成功金额。用 `secapi.pay.profitSharingReturn` 传 `order_id` 或 `out_order_no` 二选一，另传 `out_return_no`、`return_account_type: 'MERCHANT_ID'`、`return_account`、`return_amount` 和 `description`。`pay.profitSharingReturnQuery` 用原分账单标识和原回退单号查询。仅 `result === 'SUCCESS'` 表示资金已回退，给付款人退款仍须另调退款接口。见[超时补查和回退核对示例](examples/v2-profit-sharing.ts)。
- **回包与动账通知**　查分账和查余额只传商户身份，不带 `appid`。查余额及两条回退接口只有 `return_code`，错误码为 `error_code`。[V2 发起的分账动账通知](https://pay.weixin.qq.com/doc/v2/merchant/4011984273.md)由商户接收方通过 V3 的 `Notifications.parse` 验签解密，使用 `scenario: 'profitsharing'` 和接收方 APIv3 密钥。按通知 ID 与业务单号幂等落库后应答，见[分账动账通知](#分账动账通知)。

### Native 短链接

[转换短链接](https://pay.weixin.qq.com/doc/v2/merchant/4011937195.md)主要用于 Native 模式一。传入本商户原始 `weixin://wxpay/bizpayurl?...` 链接，最长 512 字符。SDK 保留原串参与签名，再对整个 `long_url` 编码一次写入 XML。请勿提前编码、重排参数或记录链接。支持客户端的 MD5 和 HMAC-SHA256 配置，无需商户证书。

```ts
const { short_url } = await client.tools.shortUrl({ long_url: originalNativeUrl })
// 将 short_url 原样交给二维码生成器。
```

[短链接示例](examples/v2-short-url.ts)只返回二维码内容。使用统一下单时也可直接用返回的 `code_url` 生成二维码。

### 委托代扣与预扣费通知

直连商户需先开通委托代扣并配置模板。签约、扣款和解约使用 `PayV2Client` 下的 `papay` 和 `pay`。需要独立发送预扣费通知时，使用同一商户和 AppID 的 V3 客户端 `v3.papay.contracts.notify`（`v3` 是 `WeChatPay` 实例）。各渠道权限和调用路径见 [API 索引](API.md#委托代扣)。

**签约入口**

| 场景       | 服务端调用                              | 客户端处理                                                                                |
| ---------- | --------------------------------------- | ----------------------------------------------------------------------------------------- |
| 公众号     | `client.frontend.papay.jsapi(params)`   | 用 `window.location.href` 打开生成的地址                                                  |
| 小程序     | `client.frontend.papay.miniapp(params)` | 把返回值交给 `wx.navigateToMiniProgram`                                                   |
| APP        | `client.papay.preEntrustWeb(params)`    | 将完整回包交给服务端 `frontend.papay.app`，客户端用返回参数立即调起 `WXLaunchMiniProgram` |
| H5         | `client.papay.h5EntrustWeb(params)`     | 用 `window.location.href` 跳转到 `redirect_url`，有效期 10 分钟                           |
| 支付中签约 | `client.pay.contractOrder(params)`      | 检查 `contract_result_code`，按 JSAPI、APP、NATIVE 或 MWEB 调起，分别核对支付与签约结果   |

- 先保存唯一的 `contract_code` 和 `request_serial`。序列号支持正的安全整数或 int64 范围内的十进制字符串，验签结果保留原文。公众号和支付中签约的 `plan_id` 用数字，其他签约渠道及查约、解约用数字字符串。回调地址传原始、不带查询参数的 HTTPS 地址。公众号、小程序和 H5 的回调地址先按原值签名，再由 SDK 编码一次。
- [APP 预签约凭据](https://pay.weixin.qq.com/doc/v2/merchant/4011986804.md)有效期两小时，[首次调起](https://pay.weixin.qq.com/doc/v2/merchant/4015996790.md)目前限两分钟内。仅已开通旧权限的 iOS、Android 存量模板使用 `legacyApp`。鸿蒙使用新版，见[各渠道签约示例](examples/v2-papay-frontend.ts)。
- [H5 纯签约](https://pay.weixin.qq.com/doc/v2/merchant/4011987295.md)需要单独申请并配置跳转页面。页面声明 `<meta name="referrer" content="no-referrer-when-downgrade">`，保留原始跳转地址。H5 响应可无签名，带签名时必须通过校验，SDK 只接受 `https://payapp.weixin.qq.com`。自定义 `V2Transport` 需支持 GET，`target` 含签名查询串，`body` 为空，禁止记录完整 URL 或跟随重定向。
- APP 预签约默认 MD5，H5 默认 HMAC-SHA256，均可用客户端 `signType` 指定。其余四个代扣请求固定 MD5。支付中签约的 `notify_url` 接收普通支付通知，按 MD5 验签，`contract_notify_url` 接收签约通知。支付中签约和解约的成功回包按官方字段表校验，前者要求 `nonce_str`、`contract_result_code`，后者要求 `plan_id`、`contract_code`。部分官方示例省略了这些字段。

**支付中签约的调起与通知**　即使普通下单配置为 `HMAC-SHA256`，签约支付也要用专用入口。先核对签约结果，把完整的下单响应交给 `contractPayment`，不要只提取 `prepay_id` 传给普通 `payment`。参见[调起示例](examples/v2-papay-frontend.ts)。

```ts
const order = await client.pay.contractOrder(params)
if (order.contract_result_code !== 'SUCCESS') throw new Error('签约受理失败，请核对签约结果')
const launch = await client.frontend.contractPayment({ channel: 'jsapi', order })
```

`notify_url` 和 `contract_notify_url` 要指向不同的服务端入口。前者调用 `client.notifications.parse({ scenario: 'contract_payment', rawBody })`，后者选择 `papay_contract`。普通统一下单回调继续使用 `payment`。根据预先配置的入口选择场景，验签失败时直接拒绝。

**按模板选择一种[扣费模式](https://pay.weixin.qq.com/doc/v2/merchant/4011986682.md)**

1. 自动通知模式直接调用 `client.pay.papPayApply`，通常由微信通知用户并在 24 小时后扣费。
2. 独立通知模式需额外开通权限。先从已核验的协议记录取得 `contract_id`，用 V3 下发[预扣费通知](https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md)。HTTP 204 验签成功后返回 `void`。通知当日及次日按北京时间等待，第 3 天起才可扣费。省略 `deduct_duration` 时默认 7 天，显式指定时限 1 至 3 天。通知和扣款均安排在北京时间 07:00 至 22:00，金额按整数分，实际扣款不得超过通知金额。见[周期示例](examples/papay-notify.ts)。

```ts
// 已在本地按商户、协议、周期锁定并保存发送记录。此调用只发送提醒。
await v3.papay.contracts.notify({
  contract_id: contractId,
  estimated_amount: { amount: 100, currency: 'CNY' },
  deduct_duration: { count: 1, unit: 'DAY' },
})
```

按[申请扣款规则](https://pay.weixin.qq.com/doc/v2/merchant/4011987377.md)，首次签约或解约后重新签约的 12 小时内，尚未发送独立通知时可以直接申请并立即扣费。已发送独立通知时仍需等待。SDK 不掌握商户权限、签约历史和周期状态，应用负责核实这些条件。示例按常规等待期处理。

**核对授权和扣款结果**

- 用 `client.papay.queryContract({ contract_id })` 或 `client.papay.queryContract({ plan_id, contract_code })` 查约。`contract_state` 为 `'0'` 才是已签约，`'1'` 为未签约，`'9'` 为签约中。解约用 `papay.deleteContract`，沿用一种定位方式并传 `contract_termination_remark`。收到解约通知后停止新扣款，继续核对已受理的原单。
- [扣款示例](examples/v2-papay.ts)在查约后复核用户、协议、序列号和本地授权，按周期预占订单，再调用 `pay.papPayApply`。SDK 自动设置 `trade_type=PAP`。申请成功只代表受理，`ACCEPT` 仍在等待扣款。遇到超时、断线、`ORDER_ACCEPTED` 或申请结果未知，用原商户订单号调用 `pay.orderQuery` 补查，避免换单重扣。
- 服务端按回调入口选择 `papay_contract`（签约、解约）或 `papay_payment`（扣款成功、失败），将原始 XML 字节传给 `client.notifications.parse`，两种场景均固定 MD5 验签。核对本地记录后幂等保存，再应答。若**扣款结果通知**返回 `SYSTEMERROR`，先查原单，核对交易类型和金额，订单生成满 5 分钟后按状态关单并再次查询。确认已关闭且仍获授权后再决定是否重新申请。见[通知与补查示例](examples/v2-papay-notifications.ts)。
- 示例使用进程内状态。生产环境需用持久化、唯一约束和事务处理重复请求、乱序通知及重启恢复。退款和对账复用 `secapi.pay.refund`、`pay.refundQuery` 与 `pay.downloadBill`。

### 交易账单和资金账单

服务商调用 `pay.downloadBill` 时，省略 `sub_mch_id` 会下载全量交易账单。只下载一家子商户的账单时，应从已授权的配置中取得子商户号并显式传入。传入空值会在发送前失败。

下载返回原始 `Buffer`，保留 GZIP 压缩格式。传输和解压上限各为 64 MiB。下载阶段检查文件开头、压缩格式和解压是否成功。[资金账单](https://pay.wechatpay.cn/doc/v2/merchant/4011935220)若带 `Digest`，SDK 会校验 `SHA=` 后的 40 位十六进制摘要。协议未明确 GZIP 摘要覆盖范围，SDK 接受与下载字节或解压原文匹配的值。格式错误或不匹配会抛出 `ResponseValidationError`。通过 `.withResponse()` 读取 `response.headers.get('digest')`，未提供摘要时返回 `null`，下载仍可成功。

处理现行格式的[交易账单](https://pay.wechatpay.cn/doc/v2/merchant/4011939627)和资金账单时，建议再用 `validateV2Bill` 核对关键表头、明细列数、笔数和金额汇总。

```ts
import { validateV2Bill } from 'wechatpay-next/v2'

const raw = await client.pay.downloadBill({ bill_date: '20261201', tar_type: 'GZIP' })
await validateV2Bill('trade', raw, { maxOutputBytes: 16 * 1024 * 1024 })
// 资金账单通过 client.pay.downloadFundFlow(params) 下载，再调用 validateV2Bill('fundFlow', rawFundFlow)
```

校验器自动识别 GZIP，文件不完整或汇总不符时抛出 `ResponseValidationError`。校验明细时分批让出事件循环，可传入 `{ signal }` 取消。校验器在解压前后和批次之间检查取消信号，取消时抛出 `AbortError`。大账单建议放在独立对账任务或 Worker 中运行，避免拖慢支付通知。历史格式的列名可能不同，可按相应版本处理原始字节。文件摘要和内部汇总都通过后，应用仍需核对商户、账单日期与本地流水。

### 支付和退款通知

```ts
import { Credentials, Notifications } from 'wechatpay-next/v2'

const credentials = new Credentials({ mchId, appId, apiV2Key, signType: 'HMAC-SHA256' })
const notifications = new Notifications({ credentials })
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

已有客户端可直接使用 `client.notifications`，使用扁平配置的 `V2Notifications` 也继续保留。HTTP 框架应限制 XML 正文在 2 MiB 以内并保留原始字节。服务商应从可信配置传入预期的 `subMchId`，可同时传 `subAppId`。SDK 校验[支付通知](https://pay.wechatpay.cn/doc/v2/merchant/4011937152)签名。应用实现 `verifyAndCommitOnce`，核对本地订单、金额和交易状态并幂等入账，可靠持久化后再应答。成功和失败均返回 HTTP 200 和 XML，可用 `new Response(reply.body, reply)` 发送。

[退款通知](https://pay.wechatpay.cn/doc/v2/merchant/4011940955)使用 `scenario: 'refund'`。SDK 解密 `req_info` 并返回退款字段。退款通知通常没有独立签名，应用应按本地退款单号主动查询，核对原交易、退款标识、金额与状态后再更新账务。

### 调用失败

V2 通知错误的 `operation` 为 `v2.notifications.parse`，V3 保留 `notifications.parse`。

V2 默认超时 10 秒，单次可传 `timeout` 和 `signal`，所有请求均不自动重试。通信或业务失败抛出 `V2APIError`，`stage` 分别为 `return_code` 或 `result_code`。仅在 `signed` 为真时将 `code` 作为已验签的错误码。签名不匹配抛出 `SignatureError`。遇到超时、断连、验签失败、付款码支付返回 `USERPAYING` 等情况，应保留原单号查单，避免重复扣款或退款。

### V2 调起、单品优惠与仿真

[调起示例](examples/v2-launch.ts)覆盖公众号、小程序、APP、Native 和 H5。Native 原始链接两小时内有效。H5 的 `mweb_url` 五分钟内有效，保留原查询参数、Referer 和授权域名，仅追加一次编码的固定 `redirect_url`。回跳后先核实原单。

- [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011937125.md)与单品优惠的 `detail` 上限为 6,000 字节，普通统一下单上限为 6,144 字节。支持门店 `scene_info.store_info`。按[单品优惠规则](https://pay.weixin.qq.com/doc/v2/partner/4011983208.md)在付款码或非 H5 统一下单传 `version: '1.0'` 和含 `goods_detail` 的 `detail`，查单也传该版本。调用 `parseV2Promotions(result)` 解析验签后的付款码、查单或支付通知，缺少 `promotion_detail` 返回空数组。单品优惠订单走普通 V2 退款时只支持整单退。
- [付款码仿真](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)先调用 `const sandbox = await V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey(config)` 取得仿真客户端。再从 `sandbox.xdc.apiV2Sandbox` 调用 `pay.microPay`、`pay.orderQuery` 或需要双向证书的 `secapi.pay.reverse`，无自动重试。见[仿真示例](examples/v2-sandbox.ts)。仅用测试订单，按 1、2、3 分用例或 `negativeTest` 异常用例验收。返回的 `{ sandbox: true, data }` 仅用于联调，不可据此入账或履约。

## 模块与类型

同一安装包的 ESM 和 CommonJS 入口共享运行时类和声明。V2 和 V3 的资源方法均可解构后调用，例如 V3 的 `const { jsapi } = client.pay.transactions`。单独加载 `wechatpay-next/v2` 或 `wechatpay-next/x402` 无需初始化 V3 的 Zod 规则。

封装库可从 `wechatpay-next/v3`、`wechatpay-next/v2` 或 `wechatpay-next/x402` 导入 `APIPromise`、`WithResponse` 和 `ResponseInfo`。V3 产品入口同时导出本产品的请求与响应类型。例如从 `wechatpay-next/v3/api/pay` 导入 `OrderAPI`、`type TransactionGetParams` 和 `type Transaction`，即可封装查单方法。

直接导出兼容客户端资源时，声明文件可引用 `PayTransactionsResource`、`RefundDomesticRefundsResource` 等公共类型。调起参数（`PaymentParams`、`PartnerPaymentParams`）、通知参数和 V2 客户端选项用联合类型表达互斥关系，扩展选项时可用 `type Options = V2ClientOptions & { label: string }`。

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

## 许可证

[MIT](LICENSE)
