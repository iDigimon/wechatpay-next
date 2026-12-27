# 变更记录

## 2.0.1（未发布）

### 从 1.2.0 升级

- V3 从 `wechatpay-next/v3` 导入 `V3Credentials`、`Client` 和 `PartnerClient`。按产品从 `wechatpay-next/v3/api/…` 选择业务类。同一客户端可绑定多个 API，复用身份、传输和文件授权。原有的根入口客户端可以直接传给相应角色的 API。
- 新增 23 个 V3 产品入口、116 个业务类、426 个固定出站方法和 15 个动态下载方法。保留 446 个操作 ID、双标识重载和 `APIPromise.withResponse()`。[逐项迁移表](API.md#出站请求)列出新旧入口和操作 ID。
- `wechatpay-next/v2` 增加普通商户、服务商和仿真会话及[业务类](API.md#v2-业务类)。新增三个代扣场景入口，服务商按操作校验子商户和子应用。`wechatpay-next/x402` 增加开发者凭据、客户端和订单类。
- 已使用 1.2.0 路径的应用可逐项迁移。`WeChatPay`、`PartnerClient`、`PayV2Client`、`V2SandboxClient` 和 `X402Client` 的现有构造方式保留。原有通知和调起入口可继续使用。见[升级指南](README.md#升级指南)。
- V3 新增 [`frontend.medicalPayment`](README.md#下单和调起)，只接受同一客户端创建的原始待支付医保订单。V2 新增独立的 `Notifications({ credentials })`，可与客户端共用凭据。
- 加强身份和响应核对。拒绝将签名商户号用作子商户号、重复 JSON 字段、异常长度与不匹配的响应 URL。下载响应携带微信支付签名头时，对文件原始字节验签。自定义传输应保留原始响应字节和响应头。

## 1.2.0

### 从 1.1.0 升级

**破坏性变更**　V3 客户端按请求 URL 组织方法。请同时更新直接调用、解构、封装库导出的资源类型和测试替身。V2、前端调起与通知解析方法保持不变。各角色的完整映射见 [API 索引](API.md#出站请求)。

| 操作           | 1.1.0                                          | 1.2.0                                                       |
| -------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| 直连下单       | `client.transaction.jsapi(params)`             | `client.pay.transactions.jsapi(params)`                     |
| 直连查单       | `client.transactions(params)`                  | `client.pay.transactions(params)`                           |
| 直连关单       | `client.transactions.close(params)`            | `client.pay.transactions.close(params)`                     |
| 服务商查单     | `partner.transactions(params)`                 | `partner.pay.partner.transactions(params)`                  |
| 平台收付通下单 | `platform.ecommerce.transaction.jsapi(params)` | `platform.pay.partner.transactions.ecommerce.jsapi(params)` |
| 合单下单       | `client.combineTransaction.app(params)`        | `client.combineTransactions.app(params)`                    |
| 申请退款       | `client.refunds.create(params)`                | `client.refund.domestic.refunds.create(params)`             |
| 支付分退款     | `client.payScore.refunds.create(params)`       | `client.refund.domestic.refunds.payScore.create(params)`    |
| 交易账单       | `client.bills.tradeBill(params)`               | `client.bill.tradeBill(params)`                             |
| 分账           | `client.profitSharing.create(params)`          | `client.profitSharing.orders.create(params)`                |

`client` 是 `WeChatPay` 实例，`partner` 和 `platform` 是按身份配置的 `PartnerClient` 实例。`TransactionResource` 和 `TransactionsResource` 合并为 `PayTransactionsResource`。请求路径、参数和响应模型不变，`onRequest` 的路由标识仍沿用已有值。

## 1.1.0

### 从 1.0.0 升级

**兼容性提醒**　SDK 1.1.0 调整了公开方法名，部分 1.0.0 调用需要迁移。微信支付 API v2 和 v3 仍可并用。安装与本地验证见 [README](README.md#安装)。

- 直连和服务商的 V3 查单从 `transactions.get(params)` 改为 `transactions(params)`。下单从 `transactions.jsapi.prepay(params)`、`transactions.native.prepay(params)` 改为 `transaction.jsapi(params)`、`transaction.native(params)`。关单方法仍为 `transactions.close`。
- 同步更新 `onRequest`、异常日志和监控规则。V3 下单操作名从 `v3.transactions.jsapi.prepay` 改为 `v3.transaction.jsapi`，Native 和带 `partner.` 的服务商操作同理。查单操作标识保持不变。
- 下表列出 1.0.0 中改名的 V2 方法。`V2Params`、`V2Result` 的字符串参数使用新名称，操作标识为 `v2.` 加方法名。`tools.authCodeToOpenId` 保持不变。

| V2 旧入口               | V2 新入口                                           |
| ----------------------- | --------------------------------------------------- |
| `transactions.prepay`   | `pay.unifiedOrder`                                  |
| `transactions.get`      | `pay.orderQuery`                                    |
| `transactions.close`    | `pay.closeOrder`                                    |
| `transactions.micropay` | `pay.microPay`                                      |
| `transactions.reverse`  | `secapi.pay.reverse`                                |
| `refunds.create`        | `secapi.pay.refund`                                 |
| `refunds.get`           | `pay.refundQuery`                                   |
| `bills.trade`           | `pay.downloadBill`                                  |
| `bills.fundFlow`        | `pay.downloadFundFlow`                              |
| `reports.submit`        | `payitil.report`                                    |
| `redPackets.send`       | `mmpaymkttransfers.sendRedPack`                     |
| `redPackets.get`        | `mmpaymkttransfers.getHbInfo`                       |
| `work.redPackets.send`  | `mmpaymkttransfers.sendWorkWxRedPack`               |
| `work.redPackets.get`   | `mmpaymkttransfers.queryWorkWxRedPack`              |
| `work.payments.create`  | `mmpaymkttransfers.promotion.payWwSpTrans2Pocket`   |
| `work.payments.get`     | `mmpaymkttransfers.promotion.queryWwSpTrans2Pocket` |
| `customs.declare`       | `cgiBin.mch.customs.customDeclareOrder`             |
| `customs.get`           | `cgiBin.mch.customs.customDeclareQuery`             |
| `customs.redeclare`     | `cgiBin.mch.newCustoms.customDeclareRedeclare`      |
| `face.getAuthInfo`      | `face.getWxPayFaceAuthInfo`                         |

### 校验和可靠性

- 品牌分账核对终态接收方，平台退款核对二级商户，普通退款核对状态和时间。补充 V2 单笔退款明细、V3 优惠出资、会员卡号、发票申请单号和异常成功响应校验。
- V2 支付中签约使用 `frontend.contractPayment` 和 `contract_payment` 通知场景。仿真操作错误保留沙箱标识。
- 读取连续分块时检查超时，账单解压超限后取消上游读取，取消请求后释放迟到的响应。

### 新增功能与开发版迁移

- V3 普通支付下单直接调用 `pay.transaction.jsapi(params)`、`pay.transaction.h5(params)` 等渠道方法，移除末尾的 `.prepay`。V3 下单的操作名同步调整，例如 H5 下单时 `onRequest` 收到的 `operation` 从 `v3.transactions.h5.prepay` 改为 `v3.transaction.h5`。查单直接调用 `pay.transactions(params)`，合单对应 `pay.combineTransaction` 和 `pay.combineTransactions(params)`。查单移除 `.get`，关单仍用 `.close`。服务商、平台收付通同步支持。
- V3 部分方法按 URL 路径重命名，例如查询剩余待分金额用 `profitSharing.amounts`，申请交易账单用 `bills.tradeBill`，平台收付通退款用 `ecommerce.refunds.apply`。这些方法仅保留新名称，详见 [API 索引](API.md)。
- V2 使用独立的 `PayV2Client`，按请求路径调用，例如 `client.pay.unifiedOrder(params)` 和 `client.secapi.pay.refund(params)`。`V2Params` 和 `V2Result` 使用相同的方法路径。仿真接口见[付款码仿真示例](examples/v2-sandbox.ts)。
- 对照三份微信支付目录补齐[存量批次转账](README.md#存量批次转账)的 9 条路由、两种终态通知及回单下载。V3 共 418 条固定路由、89 类通知。补充新版回单下载地址、停车扣费时间和支付退款通知归属校验。
- 31 条伙伴操作补齐身份限制，身份不符改为发送前拒绝。增加[公众号 JS-SDK 调起](README.md#微信内网页与-native-二维码)、Native 二维码变体、支付分 APP 详情参数和发票跳转示例。
- 补充 [V2 单品优惠、门店、调起与付款码仿真](README.md#v2-调起单品优惠与仿真)。付款码 detail 以 6,000 字节为上限，仿真与生产客户端隔离。

- 新增独立入口 [`wechatpay-next/x402`](README.md#ai-支付-x402)。SKILLHUB 服务开发者可用 `X402Client.preorder` 登记普通订单的支付信息，再用 `paymentRequired` 一次性交付 HTTP 402 或 200 响应。独立域名和开发者签名，禁止自动重放。见[下单与查证示例](examples/x402.ts)。现有 V3、V2 商户接口及支付通知保持不变。

- 渠道商、银行和支付机构新增[商户开户意愿确认](README.md#商户开户意愿确认)的申请、撤销、审核查询与商户授权查询，共 4 条路由。按身份检查渠道号，支持敏感资料加密、双号查询和撤销，以及超出安全整数范围的申请单号。V3 固定路由增至 409 条。
- 新增[开户意愿确认示例](examples/opening-confirmations.ts)，区分审核进度与商户授权，支持原单补查。配套材料上传维持普通服务商权限。

- 新增[存量接口与迁移](README.md#存量接口与迁移)支持。支付有礼双角色 16 条、旧处置通知查询与删除 2 条、旧版注销与提现 6 条。V3 固定路由增至 405 条。处置通知地址创建和修改已下线，不生成调用方法。
- 新增 `partner_legacy_violation` 场景，解析处罚、拦截、申诉 3 种事件。新增 4 份示例，覆盖活动归属核对、旧地址停用、并行接收订阅通知及旧版注销提现补查。

- 已开通产品的直连商户新增[小程序红包和银行卡付款](README.md#存量红包与银行卡付款) 4 条接口，V2 共 41 条。小程序红包支持发放、生成领取参数和复用红包查询。银行卡付款支持双向 TLS 取钥、敏感字段加密和按原单查询。
- 新增[红包发放与查单](examples/v2-mini-red-packet.ts)和[付款与退票核对](examples/v2-bank-transfers.ts)示例。自定义证书传输需允许取钥专用域名 `fraud.mch.weixin.qq.com`。

- 普通服务商新增[微信电子发票](README.md#微信电子发票) 16 条 V3 固定路由，支持邀请接入、抬头、卡券模板、四行业开票、查询、冲红、PDF 上传和插卡。累计 381 条固定路由，另有 28 个共用路径入口。
- 新增电子发票专用下载和 SM3 完整性校验、5 种通知与共用回调解析方法 `parseInvoice`。提供 5 份示例，演示 HTTP 202 受理后的原单回查、文件下载与通知去重。

- 新增[医保支付](README.md#医保支付) 8 条 V3 路由，直连、服务商和间连支持混合下单、按两种单号查询及主动同步医保退款。累计 365 条固定路由，另有 28 个共用路径入口。
- 新增证件摘要与敏感字段加密、小程序与 JSAPI 医保调起、2 个混合收款成功通知场景。提供 5 份示例，含医保一码付复用 V2 付款码的流程。

- 新增[支付分与交通](README.md#支付分与交通) 42 条 V3 路由，覆盖支付分订单、停车服务、高速手机免密和停车缴费。另提供 12 个按产品区分的退款入口。V3 共 357 条固定路由及 28 个共用路径入口。
- 新增 13 个通知场景和 32 条事件契约，含停车缴费同步查费与商户签名应答。提供支付分确认与详情、签约、停车开通及垫资还款示例，共 9 份新示例。直连支付分退款允许缺省出资账户，服务商支付分退款请求允许省略人民币币种。

- 新增[投放与商品券](README.md#投放与商品券) 45 条 V3 路由，含点金计划 5 条、投放计划 5 条、单券与多次优惠 35 条。普通服务商可使用全部入口，渠道商可使用点金。V3 共 315 条固定路由及 16 个共用路径入口。
- 新增投放状态、领券和图片任务三种通知。支持按券确认、批次组预算和门店、核销与退券。新增小程序领券与核销辅助函数、点金返回键及 9 份示例。投放通知地址的路径由签名服务商号构造。

- 新增[品牌与会员](README.md#品牌与会员) 49 条 V3 路由。普通服务商可用品牌入驻与授权、门店、名片及交易连接、名片会员和连锁品牌分账。微信会员卡权益支持普通商户和普通服务商。V3 共 270 条固定路由，另有 16 个共用路径入口。
- 新增会员与连锁品牌动账 2 个场景、5 种通知，提供 `brandMemberLaunch` 和 `brandMemberAttach` 两个辅助函数及 9 份示例。管理员、用户开卡资料和分账接收方的敏感字段由 SDK 加密。门店删除请求按签名正文发送 JSON 和对应的字节长度。

- 新增[营销与运营](README.md#营销与运营) 58 条 V3 路由，普通商户和伙伴各 29 条。覆盖代金券、营销图片、委托营销、商家券、智慧商圈与支付即服务。V3 共 221 条固定路由，另有 16 个共用路径入口。
- 新增两种身份的核销及商圈通知共 8 个场景、商圈专用成功应答和明细文件校验下载。服务人员姓名和手机号由 SDK 加解密。补充 7 份示例。
- 小程序插件和 H5 发券继续使用 APIv2 密钥。新增商户号长度及单次同批次发券凭证重复检查，H5 请求单号限定 1 至 128 位字母数字。

- 新增[平台收付通账户、账单与跨境付款](README.md#平台收付通账户账单与跨境付款)。`PartnerClient.ecommerce` 支持余额查询 4 条、预约提现 8 条、提现异常和二级商户汇总资金账单 2 条、资金出境与购付汇账单 4 条。V3 固定路由共 163 条，另有 16 个共用路径入口。
- 新增 `partner_ecommerce_withdrawal` 提现状态通知，区分平台自身、二级商户和按日终余额提现。平台账单与普通账单分别绑定下载凭证。新增余额、提现、通知、账单与出境 5 份示例。

- 新增[平台收付通交易、分账与退款](README.md#平台收付通交易分账与退款)。`PartnerClient.ecommerce` 增加分账 8 条、补差 3 条、退款和垫付回补 6 条。V3 固定路由共 145 条，另有 13 条支付共用路径按平台文档单独校验。
- 普通支付和合单支持按订单设置补差金额。补齐五种渠道的示例与测试、新增 4 个电商通知场景和 6 条事件契约。分账接收方姓名、异常退款卡号和姓名由 SDK 加密。

- 新增 [平台收付通商户管理](README.md#平台收付通商户管理) `PartnerClient.ecommerce`。14 条路由覆盖二级商户进件、双号查询及撤销，按主体查商户，注销资格校验、注销提现和修改主体。V3 按调用角色计共 128 条。
- 支持敏感字段加密、进件汇款验证信息解密及申请单号精度保护。新增进件、主体变更和注销提现示例，演示撤销条件、原单补查和注销后核对打款结果。
- 直连商户新增[委托代扣与预扣费通知](README.md#委托代扣与预扣费通知)。`PayV2Client` 通过 `papay` 和 `pay` 支持 APP 预签约、H5 纯签约、支付中签约、查约、申请扣款和解约。`WeChatPay.papay.notify` 使用 V3 发送预扣费通知。V2 接口共 37 条。
- 新增 `frontend.papay` 生成公众号、小程序和 APP 调起参数。V2 通知支持 `papay_contract` 与 `papay_payment`，新增扣费周期、授权核对、去重和原单补查示例。自定义 `V2Transport` 需支持 H5 的无请求体 GET 并保护签名查询串。
- `PayV2Client` 在 `pay` 和 `secapi.pay` 下新增 9 条[分账与回退](README.md#v2-分账与回退)接口。固定 HMAC-SHA256 签名，按路由隔离商户证书，支持接收方管理、单次与多次分账、余额、完结、回退及查询。新增 `parseV2SharingReceivers` 和超时补查示例。动账通知复用 V3 接收方验签解密流程。
- 新增 [Native 短链接](README.md#native-短链接) `PayV2Client.tools.shortUrl`，按原串签名后编码传输。
- 普通商户与合作伙伴各新增 13 条 `complaints` 路由，支持列表、详情、协商历史、通知地址管理、回复、完结、退款审批、即时服务和图片上传下载。`PartnerClient` 新增清算机构身份 `clearing`。
- 新增 `complaint`、`partner_complaint` 两种通知场景和 `complaintImageId` 图片标识提取函数。补充被诉商户核对、联系方式解密、通知去重、审批分支和超时补查示例。图片下载成功时允许无验签头，处理规则见 [README](README.md#投诉图片)。
- `PartnerClient` 新增 14 条管理路由。`media` 支持文件与视频上传，`subMerchants` 支持进件与双号查询、结算账户、经营管控和不活跃商户身份核实。`banks` 支持对私、对公和支行列表。新增可选的 `partnerType`，默认普通服务商。
- 新增 `partner_merchant_notify` 订阅通知，支持按子商户核对消息。补充上传签名、敏感字段加密、进件单号精度保护、申请补查和通知去重示例。
- 普通商户新增 13 条商家转账路由，支持发起、撤销、两种单号查单、免确认收款授权、授权后转账、电子回单申请与查询。支持 10 分钟内下载并验证回单摘要。
- 新增 `frontend.transfer` 生成收款及授权调起参数，支持小程序、JSAPI、Android、iOS 和鸿蒙。新增 `transfer` 与 `transfer_authorization` 两个通知场景。接收授权通知时须配置 `appId`。

- 新增 19 条 API v3 分账路由，直连 9 条、服务商 10 条。支持接收方管理、剩余金额、分账、查询、解冻、回退和账单，服务商可查最大分账比例。姓名在签名前加密，分账账单下载链接有效期 30 秒。
- 新增 `profitsharing` 和 `partner_profitsharing` 动账通知，按接收方商户号验证归属。补充分账超时查单、回退额度与通知幂等示例。
- 新增 27 条 V3 角色路由。普通商户与服务商均支持 APP、H5、合单下单、查单与关单。APP 调起按 iOS、Android 与鸿蒙返回签名参数。
- 新增异常退款申请、验签测试、平台证书显式下载与解密。新增 `security`、`partner_security`、`combine` 和 `partner_combine` 通知场景。普通支付与合单共用事件名，按可信场景选择明文类型。
- 新增交易和资金账单申请、内存与文件下载。服务商可按子商户申请加密资金账单，支持分片校验、解密、解压与顺序合并。
- `PayV2Client.payitil.report` 支持直连单笔交易保障，保留 `execute_time_` 字段和现有批量、服务商单笔用法。

## 1.0.0

- 新增独立的 `PayV2Client` 和 `wechatpay-next/v2` 入口，支持统一下单、查单、关单、付款码、退款、账单、红包、企业微信、报关和刷脸等首批 21 个接口。按接口选择签名算法和商户双向 TLS 证书。
- 新增 V2 调起签名、支付分详情和发券参数签名。`V2Notifications` 支持支付通知验签、退款通知解密和 XML 应答。
- 新增服务商客户端 `PartnerClient`，支持代子商户进行 Native、JSAPI 和小程序下单、查单、关单、境内退款申请与查询。调起支付可选择服务商或子商户应用。
- 新增 `partner_payment` 和 `partner_refund` 通知场景。支持校验服务商号和指定子商户号。普通商户继续使用 `WeChatPay` 和原通知场景。

- 增加 `Notifications.forSubMerchant`。通知入口拒绝未知字段和显式传入的无效子商户号。V2 服务商 APP 调起需传 `sub_mch_id`，可指定原 `sub_appid`。
- V3 查单的成功状态要求交易号，新增 `isPaidTransaction` 协助检查金额信息。加强退款结算金额和优惠金额校验。V2 核对报关子单、退款及券明细、普通红包单号，新增 `findV2Refund` 和 `validateV2Bill`。
- 按渠道校验 V2 下单、交易保障、支付分和发券参数，修正联合类型与预支付结果推导。V2 和 V3 资源方法均可解构调用，两种模块格式共享类声明。
- V2 支持脱敏的 `onRequest`，两个版本的事件均包含 `protocol`。V2 通知错误操作名为 `v2.notifications.parse`。单独导入 V2 时不再加载 Zod 和 V3 规则。
- V3 每次出站尝试携带包名和版本。请求拒绝四字节字符和孤立代理项，调起参数拒绝访问器。连接错误和观测事件使用同一操作名。
- V3 校验应结退款、优惠明细及出资账户分配。新增 `matchesRefundAmount`，服务商预付订单支持 `PREPAID`。支付守卫支持两类支付通知。示例支持固定子商户入口，关单结果未明时补查。
- V2 拒绝显式缺值的子商户身份，防止误取全量账单。已支付查单须带现金金额，支付结果核对现金与券额。普通红包按金额要求场景。普通商户批量上报校验固定地址，批量明细使用 CDATA。支持服务商按次上报和超过一年半订单的双单号退款查询。
- V2 资金账单核验并保留返回的 `Digest`。`validateV2Bill` 分批处理明细，支持 `AbortSignal`。
- **类型变更**　`PaymentParams` 和 `PartnerPaymentParams` 改为按渠道区分的联合类型，原 JSAPI 和小程序调起返回类型不变。`NotificationRequest`、`V2NotificationRequest` 和 `V2ClientOptions` 改为联合类型，扩展时可用交叉类型。`/v2` 导出 `APIPromise`、`WithResponse` 和 `ResponseInfo`。资源对象支持封装库二次导出和下游类型检查。
- 生成器在写入前核对独立路径和文档字段，替换失败时恢复已有文件，无法恢复时保留备份并报告路径。主分支推送触发 CI，发布按 npm 渠道排队，验证渠道版本和已发布入口。

## 0.1.1

- 默认传输改用 Node 原生 HTTP 客户端，避免 421 隐式重发写请求。只读请求仅在显式启用重试且遇到可识别的临时故障时重试。
- 支付通知允许省略优惠券名称。查单、退款和通知会核对人民币币种、金额关系、整数精度和标识类型。下单与调起共用 `prepay_id` 规则。
- 退款示例按原申请核对补查结果，限频时延后查询，冲突或补查失败时保留待核实状态。
- **接入变更**　通知成功应答的 `body` 从空字符串改为 `null`。客户端与通知配置拒绝未知选项，构造时的选项错误统一抛出 `ConfigurationError`。可通过 `field` 和 `code` 识别配置与参数问题。
- 修复 `APIPromise` 静态方法的未处理拒绝及 ESM 和 CommonJS 混用时的错误类型判断。统一不同 Zod 版本的下单时间校验，新增已知交易和退款状态类型守卫。
- 改进模型检查与类型注释，安装包包含可编译示例。PR 和发布流程共用跨版本验证，发布使用已验证的归档。

## 0.1.0

- 新增普通商户 V3 Native、JSAPI 和小程序收款、双路径查单、关单、退款申请和查询。
- 支持 JSAPI 和小程序调起签名、平台公钥和证书并存、响应验签、支付及退款通知解密和应答。
- 提供 ESM、CommonJS、双入口声明、中文接口索引、离线契约测试和安装包验证。
- 首版不包含服务商、合单、文件下载、证书自动更新、V2 或 x402。真实商户环境仍待验证。
