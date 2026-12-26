# 微信支付 SDK 接口补充计划

[逐条清单与官方正文](api-supplement-inventory.md) · [当前公开 API](../API.md) · [复核依据](../tests/fixtures/README.md)

## 2026-12-26 全计划复查

**原清单 431 条中，429 条已实现，2 条已明确下线。** 本轮从第 7 节的配套资料补入 9 条存量转账路由，以及回调和动态回单下载。付款码仿真单列 4 条隔离请求。现有生产固定路由共 460 条。详细口径见[逐页记录](../tests/fixtures/README.md)和[补录清单](api-supplement-inventory.md#本轮补录)。

重新取得[普通商户 V3](https://pay.weixin.qq.com/doc/v3/merchant/llms.txt)、[普通商户 V2](https://pay.weixin.qq.com/doc/v2/merchant/llms.txt)及[合作伙伴 V3](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)全部 1,728 篇正文。先排查目录外链、指南中的固定路径、回调与客户端操作，再对 918 个 API 列表页及 4 个补录页分类。按编号保留同一路径在不同角色、产品和渠道下的差异，另追查有明确接口说明的关联页。

| 复查范围 | 处理结果 | 验证依据 |
| --- | --- | --- |
| S、A1–A4、C2 | 补 31 条早期伙伴操作的身份约束。普通服务商专用 24 条、服务商与平台共用 6 条、全身份回显 1 条。平台专用参数继续使用 `ecommerce`。补公众号 JS-SDK 与 Native 二维码变体 | [317 个操作与六种身份](../tests/contracts/partner-roles.test.ts) · [二维码](../tests/unit/native-urls.test.ts) · [JS-SDK](../tests/unit/choose-wx-pay.test.ts) |
| B2 及配套能力 | 新旧转账入口分离。存量批次提交 1 至 1,000 笔，历史批次兼容至 3,000 笔。校验金额、实名、双单号、回单来源和有效期。补[新版回单地址](https://pay.weixin.qq.com/doc/v3/merchant/4018940876.md) | [原单复核](../examples/legacy-batches.ts) · [批次](../tests/unit/legacy-batch.test.ts) · [回单](../tests/unit/batch-receipt-download.test.ts) |
| B5、B6、D1 及 V2 基线 | 补单品优惠、门店、索引券、H5 与 Native 校验、付款码仿真。XML 与 V3 共用页按实际协议分流 | [V2 清单](../tests/contracts/v2-inventory.test.ts) · [单品](../tests/unit/v2-item-discount.test.ts) · [仿真](../tests/unit/v2-sandbox.test.ts) |
| C7–C9 与各批调起 | 停车扣费补明文时间。小程序与 APP 区分签名来源。支付分 APP 详情补正式版 `extInfo`，发票示例补邀请及填写抬头跳转 | [198 个调起和下载来源](../tests/contracts/v3-launch-pages.test.ts) · [发票](../examples/invoice-merchants.ts) |
| 跨批次回调 | 核验应用归属、成功退款到账时间、批次完成与关闭的两套明文。常规通知、商圈和停车查费分别应答 | [通知逐页测试](../tests/contracts/callback-docs.test.ts) · [事件契约](../spec/callback_contracts.jsonl) |
| 全部 S、A、B、C、D | 对照 626 个 V3 出站页的 18,345 个请求与应答字段，记录条件必填、注入、密文、暂停开放及专页冲突。x402 与两条下线路由单列 | [字段检查](../tests/contracts/v3-outbound-pages.test.ts) · [渠道及字段表](../tests/fixtures/v3-outbound-pages.jsonl) |

**有冲突的说明如何处理**

- [商家转账额度](https://pay.weixin.qq.com/doc/v3/merchant/4012064660.md)按场景分别限制，不能用其他场景的 200 元上限覆盖全部商户。按[批次流程](https://pay.weixin.qq.com/doc/v3/merchant/4012065168.md)区分支付处理完成与逐笔成功，只有已完成且至少一笔成功的实名批次才可申请回单。
- [服务商解约表](https://pay.weixin.qq.com/doc/v3/partner/4070039492.md)列出 `sub_openid`，但没有配套的 `sub_appid`，按[专项指引](https://pay.weixin.qq.com/doc/v3/partner/4070029516.md)使用 `openid`、`contract_no` 和 `sub_mchid`。[入场同步](https://pay.weixin.qq.com/doc/v3/partner/4019557757.md)保留实际车型约束，依据[接入易错点](https://pay.weixin.qq.com/doc/v3/partner/4054257726.md)拒绝用全车型代替当前车辆。
- [调起字段](https://pay.weixin.qq.com/doc/v3/merchant/4012266109.md)的签名长度与 RSA-2048 的 Base64 长度冲突，保留完整签名。[发票查询](https://pay.weixin.qq.com/doc/v3/partner/4015792576.md)可返回冲红记录，按[下载专页](https://pay.weixin.qq.com/doc/v3/partner/4015792569.md)只下载已开具的发票。
- [V2 仿真](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)附件中的旧前缀、异常用例备用撤销地址与正文不一致。采用正文前缀和[撤销专页](https://pay.weixin.qq.com/doc/v2/merchant/4011937361.md)的相对路径。校验签名、重复 XML 字段及金额，不复现附件中的冲突值。

**权限与联调边界。** 原计划固定接口没有尚待归类的条目。刷脸目录指向独立平台，校园刷脸没有随这三份目录提供单独的请求契约。高速手机免密当前只开放小程序签约。旧违规通知地址创建和修改已下线，保留查询、删除及替代订阅。未对不明路径或未开放能力生成调用。真实产品权限、平台历史数据、到账、回调投递、微信客户端和真机跳转仍需在授权环境验证。

**本轮离线验收**　从 4,058 项增至 4,176 项，全部通过，无跳过。排除生成目录的源码行覆盖率 99.38%，分支 98.60%，函数 99.67%。生成一致性、代码规范、项目及类型用例编译、构建均通过。实际安装归档后在 Node.js 22.0.0、22.24.0、23.11.1、24.22.0、25.9.0、26.15.1 与 4 组 Zod 安装配置下验证 ESM 和 CommonJS，24 组通过。测试使用合成数据、内存传输和本机回环，未请求生产或仿真交易服务。

## 分批交付记录

**D4 AI 支付 x402 已实现并通过离线验收。** 2026-12-26 对照[原始清单](api-supplement-inventory.md#d4)复核五份官方文档。新增独立 `wechatpay-next/x402` 开发者入口、1 条固定路由和 1 个本地凭证交付方法。见[接入说明](../README.md#ai-支付-x402)、[方法索引](../API.md#ai-支付-x402)及[下单与原单查证示例](../examples/x402.ts)。实际权限与支付链路尚未在授权环境联调。

**D3 商户开户意愿确认已实现并通过离线验收。** 2026-12-26 复核[四份接口正文](api-supplement-inventory.md#d3)，新增提交、撤销、审核结果查询和商户号授权查询。仅限渠道商、银行及支付机构。另核对共用的材料上传，保持原身份限制。见[接入指南](../README.md#商户开户意愿确认)、[接口索引](../API.md#商户开户意愿确认)和[业务示例](../examples/opening-confirmations.ts)。尚未在授权环境联调。

**D2 已核对全部 26 条固定路由和 1 份入站通知。** 2026-12-26 对照[原始清单](api-supplement-inventory.md#d2)，新增 24 条存量路由（12 条 GET、11 条 POST、1 条 DELETE）和 3 种处置事件，离线验收通过。创建、修改旧通知地址已明确下线，保留文档记录，不生成这两个方法。实际商户权限和迁移效果待授权联调。见[接入说明](../README.md#存量接口与迁移)和[方法与下线记录](../API.md#存量接口与迁移)。

**D1 存量红包与银行卡付款已实现并通过离线验收。** 2026-12-26 复核[原清单](api-supplement-inventory.md#d1)的 4 条直连 V2 固定路由和 1 份小程序领取文档。另验共用的红包查询。见[接入指南](../README.md#存量红包与银行卡付款)和[方法索引](../API.md#存量红包与银行卡付款)。仅适用于已开通相应产品的商户，尚未真机领取或真实出款。

**C9 微信电子发票已实现并通过离线验收。** 2026-12-26 核对[清单](api-supplement-inventory.md#c9)的 14 条固定路由、1 份动态下载和 5 份通知正文，补齐第 7 节索引外的上传、插卡两条路由。见[接入指南](../README.md#微信电子发票)及[方法索引](../API.md#微信电子发票)。尚未在授权商户或税务环境联调。

**C8 医保支付已实现并通过离线验收。** 2026-12-26 核对[原清单](api-supplement-inventory.md#c8)的 21 份正文。新增 8 条固定路由、2 个混合收款通知场景、18 组调起参数和 5 份示例。见[接入指南](../README.md#医保支付)和[方法索引](../API.md#医保支付)。尚未在授权商户或省医保环境联调。

**C7 支付分与交通已实现并通过离线验收。** 2026-12-26 核对[原清单](api-supplement-inventory.md#c7)的 95 份正文及 12 份共用退款文档。新增 42 条固定路由、12 个退款入口及 13 个通知场景，包含停车同步查费。见[接入指南](../README.md#支付分与交通)和[方法索引](../API.md#支付分与交通)。尚未在授权商户环境联调。

**C6 投放与商品券已实现并通过离线验收。** 2026-12-26 核对[原清单](api-supplement-inventory.md#c6)的 73 份正文。新增 45 条固定路由、2 个通知场景、3 种事件及 4 组小程序调起参数。见[接入指南](../README.md#投放与商品券)和[方法索引](../API.md#投放与商品券)。尚未在授权商户环境联调。

**C5 品牌与会员已实现并通过离线验收。** 2026-12-26 核对[原清单](api-supplement-inventory.md#c5)的 43 条路由和第 7 节索引外的 6 条路由，增加 2 个通知场景、5 种事件及 4 组前端与下单样例。见[接入指南](../README.md#品牌与会员)和[方法索引](../API.md#品牌与会员)。尚未在授权商户环境联调。

**C4 营销与运营已实现并通过离线验收。** 2026-12-26 复核 [V3 普通商户](https://pay.weixin.qq.com/doc/v3/merchant/llms.txt)、[V2 普通商户](https://pay.weixin.qq.com/doc/v2/merchant/llms.txt)与 [V3 合作伙伴](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)三份目录。本批覆盖清单内 52 条及索引外商家券 6 条，另有 8 个通知场景及 4 组前端发券向量。见[接入指南](../README.md#营销与运营)与[方法索引](../API.md#营销与运营)。未在真实商户环境联调。

**C3 平台收付通账户、账单与跨境付款已实现并通过离线验收。** 2026-12-26 按[合作伙伴目录](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)核对 18 条新增固定路由、3 条共用账单路径、2 份动态下载说明与 1 份提现通知。已提供[接入指南](../README.md#平台收付通账户账单与跨境付款)和[方法索引](../API.md#平台收付通账户账单与跨境付款)。未在真实商户环境联调。

**C2 平台收付通交易、分账、补差与退款已实现并通过离线验收。** 2026-12-26 按[合作伙伴目录](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)核对 17 份新接口正文、15 份共用支付接口正文、10 份调起说明和 4 份通知正文。新增 17 条固定路由与 4 个通知场景。尚未使用真实商户凭据联调。

**C1 平台收付通商户管理已实现并通过离线验收。** 2026-12-26 核对[合作伙伴目录](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)的 14 份接口正文，覆盖二级商户进件与撤销 5 条、主体查询和新注销提现流程 5 条、修改主体 4 条。未使用真实商户凭据。仍需在授权环境确认双方产品权限、材料归属、条件字段及状态变化。

**B6 委托代扣与预扣费通知已实现并通过离线验收。** 2026-12-26 核对[委托代扣目录](https://pay.weixin.qq.com/doc/v2/merchant/llms.txt)的 23 份正文。新增 6 个 V2 接口、1 个直连 V3 接口、2 种 V2 通知场景及 3 种签约调起，复测 5 条共用路径。至此 B 阶段 86 条固定路由全部离线通过。未使用真实商户凭据，仍需在授权环境确认模板权限、回包差异、客户端调起与扣费周期。

**B5 V2 分账与 Native 短链接已实现并通过离线验收。** 2026-12-26 核对 10 条固定路由及 1 份 V3 动账通知正文。新增普通商户分账 9 条、Native 短链接 1 条。未使用真实商户凭据，仍需在授权环境核对产品权限、商户证书、条件字段及回包差异。

**B4 消费者投诉已实现并通过离线验收。** 2026-12-26 重新获取 28 份官方正文。普通商户与合作伙伴各 13 条固定路由，跨角色共 13 组方法与路径。两份入站正文对应新建及状态变化共 4 条通知契约。未在真实商户环境联调。

**B3 特约商户管理已实现并通过离线验收。** 2026-12-26 逐页核对本批 18 份官方正文。17 份出站正文对应 11 条固定路由，另 1 份为合作伙伴订阅通知。第 7 节的对私、对公和支行查询 3 条也已实现，单独计数。尚未在授权商户环境联调。

**B2 商家转账已实现并通过离线验收。** 2026-12-26 重新取得并核对清单的 26 份官方正文。直连 13 条固定路由，包含常规和授权后两种转账共用的查单路径。另有 8 份客户端调起文档、2 份通知文档及 1 份电子回单下载文档。未在真实商户或移动客户端联调。

**B1 分账已实现并通过离线验收。** 2026-12-26 逐项核对原清单的 19 条固定路由，普通商户 9 条、服务商 10 条，跨角色去重后共 10 个方法与路径组合。另覆盖直连与服务商的动账通知、动态账单下载各 2 页。新增能力未在真实商户环境联调。

**A 阶段已实现并通过离线验收。** 2026-12-26 按角色、HTTP 方法、路径及正文编号核对了全部 27 条新增固定路由，其中普通商户 13 条、服务商 14 条，跨角色去重后为 16 个方法与路径组合。V2 直连单笔交易保障同步完成。尚未在真实商户环境联调。

| 批次 | 路由 | 契约 | 示例 | 专项测试 |
| --- | ---: | --- | --- | --- |
| A1 APP 与 H5 | 4 | [B2](../spec/B2.jsonl) | [调起与回跳](../examples/channels.ts) | [渠道与订单](../tests/unit/app-h5.test.ts) |
| A2 验签、证书与异常退款 | 6 | [B6](../spec/B6.jsonl) | [安全测试与退款补查](../examples/security.ts) | [加解密与归属](../tests/unit/security.test.ts) |
| A3 账单 | 5 | [B5](../spec/B5.jsonl) | [内存与文件下载](../examples/bills.ts) | [下载与分片](../tests/unit/v3-bills.test.ts) |
| A4 合单支付 | 12 | [B4](../spec/B4.jsonl) | [合单调起与入账](../examples/combine.ts) | [合单与子单退款](../tests/unit/combine.test.ts) |
| B1 分账 | 19 | [B7](../spec/B7.jsonl) | [额度、查单与下载](../examples/profit-sharing.ts) · [接收方](../examples/sharing-receivers.ts) · [回退](../examples/sharing-returns.ts) · [动账](../examples/sharing-notifications.ts) | [分账](../tests/unit/profit-sharing.test.ts) · [接收方](../tests/unit/sharing-receivers.test.ts) · [回退](../tests/unit/sharing-returns.test.ts) · [通知](../tests/unit/sharing-notifications.test.ts) |
| B2 商家转账 | 13 | [B8](../spec/B8.jsonl) · [调起](../spec/transfer_launches.jsonl) | [收款与撤销](../examples/transfers.ts) · [免确认授权](../examples/transfer-authorization.ts) · [通知](../examples/transfer-notifications.ts) · [回单](../examples/transfer-receipts.ts) | [转账与调起](../tests/unit/transfers.test.ts) · [授权](../tests/unit/transfer-authorization.test.ts) · [通知](../tests/unit/transfer-notifications.test.ts) · [回单](../tests/unit/transfer-receipts.test.ts) |
| B3 特约商户管理 | 11 + 3 | [B9](../spec/B9.jsonl) · [通知](../spec/callback_contracts.jsonl) | [上传](../examples/partner-media.ts) · [进件](../examples/sub-applications.ts) · [银行](../examples/partner-banks.ts) · [结算](../examples/sub-settlement.ts) · [身份核实](../examples/inactive-verifications.ts) · [管控与订阅](../examples/merchant-subscription.ts) | [上传](../tests/unit/partner-media.test.ts) · [进件](../tests/unit/sub-applications.test.ts) · [银行](../tests/unit/partner-banks.test.ts) · [结算](../tests/unit/sub-settlement.test.ts) · [身份核实](../tests/unit/inactive-verifications.test.ts) · [订阅](../tests/unit/merchant-subscription.test.ts) |
| B4 消费者投诉 | 26 | [B10](../spec/B10.jsonl) · [通知](../spec/callback_contracts.jsonl) | [分页与历史](../examples/complaint-query.ts) · [地址及回调](../examples/complaint-notifications.ts) · [回复与审批](../examples/complaint-actions.ts) · [图片](../examples/complaint-images.ts) | [查询](../tests/unit/complaint-query.test.ts) · [地址与通知](../tests/unit/complaint-notifications.test.ts) · [处理](../tests/unit/complaint-actions.test.ts) · [图片](../tests/unit/complaint-images.test.ts) |
| B5 V2 分账与短链接 | 10 | [V2 契约](../spec/v2.jsonl) · [样例](../tests/fixtures/v2-sharing.jsonl) | [分账与回退](../examples/v2-profit-sharing.ts) · [短链接](../examples/v2-short-url.ts) | [请求](../tests/unit/v2-sharing-inputs.test.ts) · [回包](../tests/unit/v2-sharing-results.test.ts) · [补查](../tests/unit/v2-sharing-examples.test.ts) · [短链](../tests/unit/v2-short-url.test.ts) · [证书](../tests/transport/v2.test.ts) |
| B6 委托代扣 | 7 | [V2 契约](../spec/v2.jsonl) · [V3 预扣费](../spec/B11.jsonl) | [签约调起](../examples/v2-papay-frontend.ts) · [周期](../examples/papay-notify.ts) · [扣款](../examples/v2-papay.ts) · [通知](../examples/v2-papay-notifications.ts) | [服务端](../tests/unit/v2-papay.test.ts) · [前端](../tests/unit/v2-papay-frontend.test.ts) · [通知](../tests/unit/v2-papay-notifications.test.ts) · [周期](../tests/unit/papay-notify.test.ts) · [补查](../tests/unit/v2-papay-examples.test.ts) · [共用路由](../tests/unit/v2-papay-shared.test.ts) · [HTTPS](../tests/transport/v2.test.ts) |
| C1 平台收付通商户管理 | 14 | [B12](../spec/B12.jsonl) · [模型](../spec/models.json) | [进件](../examples/ecommerce-applications.ts) · [注销和列表](../examples/ecommerce-cancellations.ts) · [修改主体](../examples/ecommerce-subject-changes.ts) | [角色和隔离](../tests/unit/ecommerce.test.ts) · [进件](../tests/unit/ecommerce-applications.test.ts) · [注销和列表](../tests/unit/ecommerce-cancellations.test.ts) · [修改主体](../tests/unit/ecommerce-subject-changes.test.ts) |
| C2 平台收付通交易、分账、补差与退款 | 17 | [B13](../spec/B13.jsonl) · [共用路径](../spec/ecommerce-payments.jsonl) · [通知](../spec/callback_contracts.jsonl) | [支付](../examples/ecommerce-payments.ts) · [分账](../examples/ecommerce-sharing.ts) · [补差](../examples/ecommerce-subsidies.ts) · [退款](../examples/ecommerce-refunds.ts) · [通知](../examples/ecommerce-notifications.ts) | [支付与身份](../tests/unit/ecommerce-payments.test.ts) · [分账](../tests/unit/ecommerce-sharing.test.ts) · [补差](../tests/unit/ecommerce-subsidies.test.ts) · [退款](../tests/unit/ecommerce-refunds.test.ts) · [通知](../tests/unit/ecommerce-notifications.test.ts) |
| C3 平台收付通账户、账单与跨境付款 | 18 | [B14](../spec/B14.jsonl) · [共用路径](../spec/ecommerce-bills.jsonl) · [通知](../spec/callback_contracts.jsonl) | [余额](../examples/ecommerce-balances.ts) · [提现](../examples/ecommerce-withdrawals.ts) · [通知](../examples/ecommerce-withdrawal-notification.ts) · [账单](../examples/ecommerce-bills.ts) · [资金出境](../examples/ecommerce-overseas.ts) | [余额](../tests/unit/ecommerce-balances.test.ts) · [提现](../tests/unit/ecommerce-withdrawals.test.ts) · [通知](../tests/unit/ecommerce-withdrawal-notification.test.ts) · [权限与账单](../tests/unit/ecommerce-bills.test.ts) · [加密分片](../tests/unit/v3-bills.test.ts) · [资金出境](../tests/unit/ecommerce-overseas.test.ts) |
| C4 营销与运营 | 52 + 索引外 6 | [B15](../spec/B15.jsonl) · [通知](../spec/callback_contracts.jsonl) · [调起](../tests/fixtures/marketing-launches.jsonl) | [代金券](../examples/favor.ts) · [图片、委托与明细](../examples/marketing.ts) · [商家券](../examples/busi-favor.ts) · [发券](../examples/marketing-launches.ts) · [商圈](../examples/business-circle.ts) · [服务人员](../examples/smart-guide.ts) · [通知](../examples/marketing-notifications.ts) | [角色](../tests/unit/marketing-roles.test.ts) · [代金券](../tests/unit/favor.test.ts) · [委托](../tests/unit/marketing.test.ts) · [明细](../tests/unit/marketing-flows.test.ts) · [商家券](../tests/unit/busi-favor.test.ts) · [调起](../tests/unit/marketing-launches.test.ts) · [商圈](../tests/unit/business-circle.test.ts) · [服务人员](../tests/unit/smart-guide.test.ts) · [通知](../tests/unit/marketing-notifications.test.ts) |
| C5 品牌与会员 | 43 + 索引外 6 | [B16](../spec/B16.jsonl) · [通知](../spec/callback_contracts.jsonl) · [调起与下单](../tests/fixtures/brand-frontend.jsonl) | [入驻](../examples/brand-applications.ts) · [名片](../examples/brand-cards.ts) · [门店](../examples/brand-stores.ts) · [会员](../examples/brand-members.ts) · [入会](../examples/brand-frontend.ts) · [权益](../examples/member-card-rights.ts) · [连锁分账](../examples/brand-sharing.ts) · [通知](../examples/brand-notifications.ts) · [图片与账单](../examples/brand-assets.ts) | [管理](../tests/unit/brand-management.test.ts) · [会员](../tests/unit/brand-members.test.ts) · [前端](../tests/unit/brand-frontend.test.ts) · [权益](../tests/unit/member-card-rights.test.ts) · [分账](../tests/unit/brand-sharing.test.ts) · [通知](../tests/unit/brand-notifications.test.ts) · [共享路径](../tests/unit/brand-assets.test.ts) · [身份](../tests/unit/brand-roles.test.ts) |
| C6 投放与商品券 | 45 | [B17](../spec/B17.jsonl) · [通知](../spec/callback_contracts.jsonl) · [小程序](../tests/fixtures/product-frontend.jsonl) | [点金](../examples/gold-plan.ts) · [投放](../examples/delivery-plans.ts) · [商品券](../examples/product-coupons.ts) · [头图](../examples/product-images.ts) · [批次](../examples/product-stocks.ts) · [批次组](../examples/product-stock-bundles.ts) · [用户券](../examples/product-users.ts) · [小程序](../examples/product-frontend.ts) · [通知](../examples/product-notifications.ts) | [点金与投放](../tests/unit/delivery-plan.test.ts) · [商品券与头图](../tests/unit/product-coupon.test.ts) · [批次](../tests/unit/product-stock.test.ts) · [用户券](../tests/unit/product-user.test.ts) · [小程序](../tests/unit/product-frontend.test.ts) · [通知](../tests/unit/product-notifications.test.ts) · [身份](../tests/unit/product-roles.test.ts) |
| C7 支付分与交通 | 42 | [B18](../spec/B18.jsonl) · [共用退款](../spec/traffic-refunds.jsonl) · [通知](../spec/callback_contracts.jsonl) · [支付分调起](../tests/fixtures/pay-score-frontend.jsonl) · [交通调起](../tests/fixtures/traffic-frontend.jsonl) | [服务订单](../examples/pay-score-orders.ts) · [确认与详情](../examples/pay-score-frontend.ts) · [高速免密](../examples/mobile-plus.ts) · [支付分停车](../examples/parking.ts) · [交通调起](../examples/traffic-frontend.ts) · [退款](../examples/traffic-refunds.ts) · [缴费](../examples/parking-reminders.ts) · [查费应答](../examples/parking-fee.ts) · [异步通知](../examples/traffic-notifications.ts) | [服务单](../tests/unit/pay-score-orders.test.ts) · [支付分调起](../tests/unit/pay-score-frontend.test.ts) · [高速与停车](../tests/unit/traffic.test.ts) · [交通调起](../tests/unit/traffic-frontend.test.ts) · [退款](../tests/unit/traffic-refunds.test.ts) · [缴费](../tests/unit/parking-reminders.test.ts) · [查费](../tests/unit/parking-fee.test.ts) · [异步通知](../tests/unit/traffic-notifications.test.ts) · [权限](../tests/unit/traffic-roles.test.ts) |
| C8 医保支付 | 8 | [B19](../spec/B19.jsonl) · [收款通知](../spec/callback_contracts.jsonl) · [调起](../tests/fixtures/medical-frontend.jsonl) | [混合下单](../examples/medical-orders.ts) · [调起](../examples/medical-frontend.ts) · [医保退款](../examples/medical-refunds.ts) · [通知](../examples/medical-notifications.ts) · [一码付](../examples/medical-one-code.ts) | [订单与退款](../tests/unit/medical-orders.test.ts) · [调起](../tests/unit/medical-frontend.test.ts) · [通知](../tests/unit/medical-notifications.test.ts) · [一码付](../tests/unit/medical-one-code.test.ts) |
| C9 微信电子发票 | 14 + 索引外 2 | [B20](../spec/B20.jsonl) · [通知](../spec/callback_contracts.jsonl) · [下载向量](../tests/fixtures/invoice-download.json) | [接入](../examples/invoice-merchants.ts) · [开票](../examples/invoice-issue.ts) · [插卡和冲红](../examples/invoice-cards.ts) · [下载](../examples/invoice-download.ts) · [通知](../examples/invoice-notifications.ts) |
| D1 存量红包与银行卡付款 | 4 | [V2](../spec/v2.jsonl) · [领取](../tests/fixtures/v2-mini-red-packet-launches.jsonl) | [小程序红包](../examples/v2-mini-red-packet.ts) · [银行卡付款](../examples/v2-bank-transfers.ts) | [红包](../tests/unit/v2-mini-red-packet.test.ts) · [付款](../tests/unit/v2-bank-transfers.test.ts) · [双向 TLS](../tests/transport/v2.test.ts) |
| D2 存量营销、处置通知与注销 | 24 + 下线 2 | [B21](../spec/B21.jsonl) · [处置事件](../spec/callback_contracts.jsonl) · [下线记录](../spec/retired-v3.jsonl) | [支付有礼](../examples/pay-gift.ts) · [旧地址](../examples/legacy-violation-address.ts) · [处置通知](../examples/legacy-violation.ts) · [旧版注销与提现](../examples/legacy-cancellation.ts) | [营销](../tests/unit/pay-gift.test.ts) · [旧地址](../tests/unit/legacy-violation-address.test.ts) · [处置通知](../tests/unit/legacy-violation.test.ts) · [注销提现](../tests/unit/legacy-cancellation.test.ts) |
| D3 商户开户意愿确认 | 4 | [B22](../spec/B22.jsonl) · [共用上传](../spec/B9.jsonl) | [申请、补查与撤销](../examples/opening-confirmations.ts) | [申请资料](../tests/unit/opening-application.test.ts) · [身份与编号](../tests/unit/opening-confirmations.test.ts) · [授权流程](../tests/unit/opening-confirmation-flow.test.ts) · [HTTP 回环](../tests/transport/http.test.ts) |
| D4 AI 支付 x402 | 1 | [开发者协议](../spec/x402.json) · [独立向量](../tests/fixtures/x402.json) | [原单、预下单和补查](../examples/x402.ts) | [签名](../tests/unit/x402-auth.test.ts) · [传输](../tests/transport/x402.test.ts) · [契约与交付](../tests/unit/x402.test.ts) · [流程](../tests/unit/x402-flow.test.ts) |
| 关联页 · 存量批次转账 | 9 | [B23](../spec/B23.jsonl) | [原单核对](../examples/legacy-batches.ts) | [批次校验](../tests/unit/legacy-batch.test.ts) |
| 关联页 · V2 仿真 | 4，单列 | [四条仿真路径](../spec/v2-sandbox.json) | [联调](../examples/v2-sandbox.ts) | [密钥与请求隔离](../tests/unit/v2-sandbox.test.ts) |

当前 SDK 共有 418 条 V3 固定路由（直连 123 条、合作伙伴 295 条，含索引外银行查询 3 条、商家券 6 条、会员相关 6 条、发票 2 条和存量批次转账 9 条）、41 条 V2 路由和 1 条 x402 开发者路由。另有 13 条支付和 3 条账单路径提供平台收付通入口，支付分与交通另有 12 个共用退款入口，共计 446 条 V3 操作记录。V3 有 54 个通知场景、89 条事件契约、6 组支付调起契约、8 组转账与授权调起契约及 805 组出站样例。另验 3 组 JS-SDK 调起签名。V2 存量红包与银行卡付款有 5 组请求样例（含共用查询）和 1 组领取签名向量。V2 委托代扣有 7 组调起样例和 4 组签解约、扣款成败通知样例，前端发券有 4 组签名向量。名片会员有 2 组调起和 2 组下单动态向量。商品券有 4 组小程序领券与核销参数。支付分有 24 组确认和详情调起参数，交通有 12 组签约、开通与还款调起参数。医保支付有 18 组小程序与 JSAPI 调起参数。动态下载包括普通、加密、分账账单、转账电子回单、代金券明细及发票文件。平台提现异常文件和购付汇账单复用普通文件下载，二级商户汇总资金账单复用加密分片下载。

三份目录与盘点快照一致。原 401 条缺口中，A 至 D4 已补 **399 条**，另有 **2 条** 已确认下线（[旧处置地址创建与修改](../spec/retired-v3.jsonl)），待评估固定路由 **0 条**。原 431 条含基线 30 条，已实现 429 条。预扣费通知按来源归 V2 目录，按实现归 V3。x402 按来源归 V3 普通商户目录，按实现单列开发者身份。两者各计一次。SDK 共 460 条生产固定路由，除匹配清单的 429 条外，另有索引外补录的 26 条 V3 路由及基线已保留的 4 条企业微信和 1 条刷脸凭证请求。目录核对不代表所有商户已获授权。

**D4 核对说明**

- **开放范围**　[产品介绍](https://pay.weixin.qq.com/doc/v3/merchant/4035576700.md)及[接入准备](https://pay.weixin.qq.com/doc/v3/merchant/4035576711.md)更新于 2026-08-27。[开发指引](https://pay.weixin.qq.com/doc/v3/merchant/4035576716.md)及[接口](https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md)更新于 2026-09-01，当前仍列成功、失败响应及接入说明，未标下线。只接受 SKILLHUB 服务开发者。企业认证、开通 SkillPay、绑定可登录并操作商户平台的直连或符合条件的子商户，在 Skill 中声明插件。无营业执照的小微、部分银行子商户不适用。
- **请求认证**　固定 `POST https://aipay.wxpapp.weixin.qq.com/aipay/preorder`，`Accept` 和 `Content-Type` 均为 `application/json`。由 SkillHub 分配的开发者私钥签名，`SKILLHUB-SHA256-RSA2048` 认证头按专页示例只带 `developer_platform`、`developer_id`、`pub_key_id`、`nonce_str`、`timestamp`、`signature`。不附加伪代码中提到的单独 `signature_type`，不用商户号、证书或 APIv3 密钥。用独立 OpenSSL 样例核对 5 行 UTF-8 原文、末尾换行及 PKCS#1 v1.5 签名。未规定响应签名，依赖固定域名、受信 TLS 与结构校验，未接入商户验签链。
- **请求与响应**　会话实际工具名任一包含 `weixinpay_` 才继续。先按原渠道下单，后登记至少一项商品，当前固定 `GOODS_PAY` 和 `AUTH_AND_PAY`。JSAPI、小程序、APP 使用 `prepay_id`，Native 使用 `code_url`，H5 使用 `h5_url`。原值不改写。有效期按请求中的未来 Unix 秒字符串 `expires_at`，上限 900 秒，另受原单期限约束。仅 HTTP 200 和有效 `payment_code` 表示预下单成功，不推断支付终态或商户归属。
- **交付与恢复**　按 2026-08-27 的[常见问题](https://pay.weixin.qq.com/doc/v3/merchant/4035576771.md)，默认 402，兼容 200，投递 `WeixinPay-Required`，可显式启用同值 JSON。仅允许同一实例交付原始结果一次。取消后由智能体在有效期内使用尚未消费的凭据。已用或过期先核实原单再按需获取新码。4xx 检查参数、身份、签名，5xx `SYSTEM_ERROR` 按专页可稍后同参调用。未声明幂等键或专属查单，SDK 不重放。应用保留提交记录，超时、断连或失败时按原单补查。用户确认后只按核验后的普通支付通知或查单幂等履约，沿用普通退款。无新增通知、动态下载或客户端签名调起。
- **待联调**　接口表将 `pay_data.value` 标为 string(64)，FAQ 的 H5 示例超过 64 字符，暂按专页拒绝超长值，待平台确认。还需在获授权环境确认开发者密钥与商户绑定、各渠道原单有效性、网关透传头、AI 专属卡确认、取消及消费行为。未向生产环境发送请求。

**D4 离线验收**　从 4,035 项增至 4,058 项，全部通过，无跳过。新增签名 5 项、HTTPS 传输 2 项、客户端 11 项、业务流程 5 项。排除生成目录的源码行覆盖率 99.38%，分支覆盖率 98.60%，`src/x402` 下 6 个文件的行、分支及函数覆盖率均为 100%。核对生成结果、代码规范、README 示例、正反类型、构建与验包。6 个 Node.js 版本 × 4 组 Zod 安装配置，检查 ESM、CommonJS、声明生成、导出类型及编辑器提示。另用构建产物在这 6 个版本下分别经 ESM 和 CommonJS 跑通本地 TLS 回环、签名与交付。原 6 个生成文件未变，API 索引只增加 x402 小节。

**D3 核对说明**

- **可用性与权限**　四份专页仍列成功响应及 403 `NO_AUTH`，均未标为下线。以“支持商户”栏为准，仅允许 `channel`、`bank`、`payment_institution`。默认普通服务商、平台商户和清算机构调用前拒绝，直连无此入口。按[签名说明](https://pay.weixin.qq.com/doc/v3/partner/4012365870.md)使用真实签名方的商户号、证书序列号和对应私钥，走 `api.mch.weixin.qq.com`，响应须通过平台验签。无需 AppID。银行和支付机构仅在提交时必填所属 `channel_id`，渠道商省略。业务侧另核对受理关系，商户授权、接口权限及申请主体的金融机构资质分别核实。
- **提交申请**　[提交页](https://pay.weixin.qq.com/doc/v3/partner/4012722388.md)更新于 2026-12-25。按正文和 [curl](https://pay.weixin.qq.com/doc/v3/partner/4012722388-curl.md)保留路径尾斜杠，旧指引部分示例省略。HTTP 200 返回申请单号，单签名商户号 5 QPS。保存唯一 `business_code` 作为幂等依据，断连补查原申请。核对 68 个请求字段、6 种主体、各字段共 53 个枚举选项、[12 类特殊行业的资质要求](https://kf.qq.com/faq/220228quYbQJ220228qiiYZF.html)和 20 个待确认商户号的上限。证件有效期按专页保留 JSON 字符串。
- **敏感资料**　按[敏感字段加密指引](https://pay.weixin.qq.com/doc/v3/partner/4013059044.md)和示例核对联系人、证件持有人、受益人共 9 条加密路径。正文漏标的联系人证件号按 [Java](https://pay.weixin.qq.com/doc/v3/partner/4012722388-java.md) 和 curl 的密文示例加密。以当前专页为准，不采纳 Java 示例残留的单对象 `ubo_info`。即将下线的 `owner` 和 `ubo_info_list` 无需传入，兼容存量资料时仍检查结构、数量和加密。上传权限见下方待联调项。
- **撤销申请**　[撤销页](https://pay.weixin.qq.com/doc/v3/partner/4012697627.md)更新于 2024-12-04。空正文 POST，成功返回 204。单传 `business_code` 或 `applyment_id` 时占同一路径段。双号按 [curl](https://pay.weixin.qq.com/doc/v3/partner/4012697627-curl.md)、[Java](https://pay.weixin.qq.com/doc/v3/partner/4012697627-java.md) 和 [Go](https://pay.weixin.qq.com/doc/v3/partner/4012697627-go.md) 将业务编号放在路径、申请单号放在签名查询串。共计 1 条路由、3 个变体。先核实同一原单与撤销授权，结果未明时只补查。提交和撤销不自动重放。
- **审核结果**　[查询页](https://pay.weixin.qq.com/doc/v3/partner/4012697715.md)更新于 2024-11-04。GET 查询路径无尾斜杠，按 Query 表及[示例](https://pay.weixin.qq.com/doc/v3/partner/4012697715-curl.md)传任一编号或双号，返回 200。单商户号 20 QPS，[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4012064832.md)建议间隔 5 分钟。按其 Q6 使用 uint64，超出安全整数范围以原始十进制字符串处理。保留 8 个状态的官方拼写。扫码、冻结与驳回分别处理，核实联系人后才展示码。[常见问题](https://pay.weixin.qq.com/doc/v3/partner/4016644196.md)说明码有效期为 30 天，示例从首次提交保守计时，确认过期后按原单核实撤销条件。
- **确认结果**　[商户号授权状态](https://pay.weixin.qq.com/doc/v3/partner/4012467549.md)更新于 2024-10-24。GET 路径使用 `sub_mchid`，成功返回 200。已有门店先查授权，防止重复提交。新申请按[开发接入准备第 3.8 节](https://pay.weixin.qq.com/doc/v3/partner/4012064824.md)同时核实申请单审核通过与目标商户号已授权，不能用扫码或受理代替完成。无新增回调、动态下载或前端调起契约。
- **待联调**　[图片上传](https://pay.weixin.qq.com/doc/v3/partner/4012760509.md)与[补充材料上传](https://pay.weixin.qq.com/doc/v3/partner/4012760490.md)共用 B9 的 `POST /v3/merchant/media/upload`，两页均仅列普通服务商。SDK 未向 D3 三类身份放开上传，未增加路由。须由获授权签名方核实名下材料来源和 MediaID 归属、产品权限、渠道及门店绑定、双号处理、实际扫码与撤销窗口。没有使用真实证件发起申请或改变授权。

**D3 离线验收**　测试从 3,955 项增至 4,035 项，全部通过，无跳过。16 组独立请求样例带来 58 项路由契约测试，另有 22 项资料、身份与业务流程测试。HTTP 回环按样例区分签名身份，覆盖全部 16 组，写操作另验 421、307 和断连均只发送一次。排除生成目录的源码行覆盖率 99.34%，分支覆盖率 98.59%。两个开户意愿模块的分支与函数覆盖率均为 100%。README 示例通过严格类型检查。生成及差分、类型正反例、代码规范和构建均通过。以合成凭据和本地回环安装验证 6 个 Node.js 版本 × 4 组 Zod 配置，每组 ESM 与 CommonJS 各发出 488 次 V3 固定请求，另验类型声明与编辑器补全。

**D2 核对说明**

24 条路由均使用 `api.mch.weixin.qq.com`、V3 商户签名和平台验签。按角色区分 23 个方法，提现查询按两种单号选择路径。各方法均标为 `@deprecated`。

- **支付有礼**　[商户公告](https://pay.weixin.qq.com/doc/v3/merchant/4012064295.md)与[服务商公告](https://pay.weixin.qq.com/doc/v3/partner/4012072117.md)于 2025-11-11 说明，原页面入口和联合计划自 2025-12-01 起逐步停止新增，存量在投活动保留至生效期结束。普通商户与普通服务商各 8 份专页分别更新于 2024-09-02、2024-11-18，仍有成功响应，不能据此推断当前开通资格。只按各页“支持商户”栏验权，不按简介扩展到渠道商。新投放优先评估[投放计划](https://pay.weixin.qq.com/doc/v3/partner/4055251397.md)。
- 支付有礼两种身份各有 4 条 GET 和 4 条 POST。按[创建说明](https://pay.weixin.qq.com/doc/v3/merchant/4012487898.md)，商家券只支持手动输入商户号，故名单按条件必填，未开放的支付模式和支付方式不接受为创建参数。单张券与 3 至 5 张礼包分开校验。终止发送空正文，增删分别保留变更单号。HTTP 200 仍须看失败名单和实际分页结果，商品要核验创建与更新时间。遇到 `NO_AUTH` 先核实权限，结果不明按原创建方、请求号和活动 ID 补查。
- **处置通知地址**　[查询](https://pay.weixin.qq.com/doc/v3/partner/4012471327.md)和[删除](https://pay.weixin.qq.com/doc/v3/partner/4012471334.md)更新于 2025-08-28。按专页支持普通服务商、渠道商、银行和支付机构。GET 成功可能缺地址，验签通过的 404 `NOT_FOUND` 表示未配置。DELETE 成功返回 204。2026-11-30 的[创建](https://pay.weixin.qq.com/doc/v3/partner/4012471333.md)和[修改](https://pay.weixin.qq.com/doc/v3/partner/4012471330.md)均明确下线，列明 400 `INVALID_REQUEST`，优先于旧接入指引。删除不能通过旧 API 恢复，须先确认迁移覆盖和停用授权。
- **处置回调与订阅**　[旧通知](https://pay.weixin.qq.com/doc/v3/partner/4012079216.md)更新于 2025-02-19。用独立场景 `partner_legacy_violation` 校验处罚、拦截及申诉。原始类型兼容示例的 `violation` 和表格的 `complaint`，校验事件与子商户。验签、解密、幂等落库后 5 秒内应答，去重覆盖最长 48 小时重试。[订阅主题 20000](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md)可触发[管控流水补查](https://pay.weixin.qq.com/doc/v3/partner/4012165270.md)。用 `business_code` 关联[管控单号](https://pay.weixin.qq.com/doc/v3/partner/4012803072.md) `limitation_case_id`，旧 `record_id` 独立保存。未证实订阅覆盖所有拦截与申诉进度，[申诉成功仍需查证是否解除](https://pay.weixin.qq.com/doc/v3/partner/4016550707.md)。
- **平台收付通**　2026-06-11 的[注销说明](https://pay.weixin.qq.com/doc/v3/partner/4018153750.md)预告旧流程将逐步下线，未列统一关停日。新业务优先使用 [C1 一体化流程](../README.md#注销与提现)。旧流程分别用 `ecommerce.account.cancelApplications` 注销、`mchOperate.risk.withdrawlApply` 提现，按专页分别限制角色。[提交注销](https://pay.weixin.qq.com/doc/v3/partner/4012476217.md)和[注销后提现](https://pay.weixin.qq.com/doc/v3/partner/4012488950.md)分别更新于 2026-12-24、2026-12-23，仅限平台。其余 4 页更新于 2024-11-05。注销进度仅普通服务商查，提现两种单号仅平台查。专用申请书上传支持两种身份，签名覆盖 `file_name`、`file_digest` 组成的 meta，提现材料走通用上传。
- 按[常见问题](https://pay.weixin.qq.com/doc/v3/partner/4015943239.md)先处理普通余额。仅在符合受限提现条件且确认注销后另行提交旧提现，校验四类收款主体、材料和敏感字段加密。保留路径 `withdrawl-apply` 与应答 `withdrawl_apply` 的官方拼写。原单补查须识别执行中、出款成功和后续退票。所有写入禁止自动重放、换号或切换新旧流程。
- **待联调**　确认商户存量权限与活动资格、旧地址状态、两种通知的实际到达范围、平台提交和服务商查单的授权关系、注销材料及银行回单。未发送生产请求，未创建活动、删除回调、办理注销或出款。

**D2 离线验收**　全量测试由 3,800 项增至 3,955 项，全部通过，无跳过。新增 32 项专项测试、34 组出站样例、3 组通知样例和 4 份接入示例。排除生成目录的源码行覆盖率为 99.35%，分支覆盖率为 98.56%。逐条核对了样例的状态码与业务错误码、处置回调的 8 个必填明文字段及 34 种风险。动态下载与前端调起契约未变。生成及差分、类型正反例、README 中 3 段代码、代码规范和构建均通过。旧 API 表格行、原有契约和 V2 生成结果保留。安装包在 6 个 Node.js 版本和 4 组 Zod 配置下通过验证。每个组合的 ESM 与 CommonJS 各验 472 次 V3 请求、1 次发票下载、21 次 V2 请求及 83 种 V3、4 种 V2 通知，另验类型声明和编辑器补全。验证仅使用合成凭据和本地传输。

**D1 核对说明**

- [小程序红包简介](https://pay.weixin.qq.com/doc/v2/merchant/4011937411.md)更新于 2026-06-18，优先采用存量限制，早期[配置指引](https://pay.weixin.qq.com/doc/v2/merchant/4011937419.md)仅用于核对权限、场景和证书。发放、领取及查询三页均为 2025-06-20。[银行卡付款简介](https://pay.weixin.qq.com/doc/v2/merchant/4011939805.md)更新于 2025-09-01，要求新资金流账户、对私储蓄卡。取钥、付款、查单与编号表为 2024-11-13。均限已开通的直连商户。
- [四条新增固定路由](api-supplement-inventory.md#d1)与[共用查询](https://pay.weixin.qq.com/doc/v2/merchant/4011937431.md)均使用 POST XML、商户双向 TLS 和 APIv2 密钥。仅 `/risk/getpublickey` 使用 `fraud.mch.weixin.qq.com`，其他请求使用 `api.mch.weixin.qq.com`。不跟随重定向，不降级。HTTP 200 仍须核对 `return_code`、`result_code`、商户与原单。专页未要求响应签名，有签名则先验签。两种产品均按原单查询，无新增 HTTP 通知。
- [发放](https://pay.weixin.qq.com/doc/v2/merchant/4011937425.md)固定单人和小程序通知方式，单号按商户号、有效日期与十位流水构造。只用同一客户端收到的原响应生成[领取参数](https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md)。按正文步骤将 `package` 编码一次后签名，排除 `signType`，用小写 MD5，字段表的示例长度与算法不符。领取需真机扫码，发放后未领取通常 24 小时退款。客户端从收到响应起限制调起签名 24 小时，实际以查单为准。
- 发放返回 `PROCESSING` 时 20 分钟后查。共用 `mmpaymkttransfers.getHbInfo` 按原 `mch_billno` 查近 30 天订单，发送 `appid` 和 `bill_type=MCHT`。核对六种状态、金额、领取人明细与退款额。缺失领取参数且确认为 `SENDING` 时仅按[常见问题](https://pay.weixin.qq.com/doc/v2/merchant/4016183927.md)以原单原参处理。查无记录隔几分钟再查，禁止直接换号。
- [取钥](https://pay.weixin.qq.com/doc/v2/merchant/4011941097.md)按字段表传 `sign_type`，可选 MD5 或 HMAC-SHA256，不传示例中的付款单号。返回信息须有字段，内容可空。取钥和查款按字段说明传 31 位随机串。其余四个请求固定 MD5。[付款](https://pay.weixin.qq.com/doc/v2/merchant/4011939840.md)只接受同一客户端取回的原始公钥响应。分别加密卡号、姓名，再对外发字段签名。产品简介称 17 家银行，[编号表](https://pay.weixin.qq.com/doc/v2/merchant/4011941281.md)列 46 家。按表校验编号，以商户权限核实可用范围。手续费以回包为准，样例允许 0。
- 受理后按原 `partner_trade_no` [查款](https://pay.weixin.qq.com/doc/v2/merchant/4011941066.md)。校验金额、卡号和姓名摘要、已知的付款流水与手续费。保留签名原值，中文样例“处理中”与 `PROCESSING` 均只进入待查，未知值拒收。`SUCCESS` 后仍可能 `BANK_FAIL`，核实本金和手续费退回。`FAILED` 须确认后另行审批。超时、未知错误、`SYSTEMERROR` 或 `ORDERNOTEXIST` 均保留原单，付款、查单串行。允许重试时限定 2 个自然日内原单原参、间隔至少 1 秒，SDK 不自动重放。
- **待联调**　核对存量商户权限、两域证书、风控公钥格式和实际银行名单。查红包文档沿用公众号 AppID 说明，示例取发放小程序的配置值并改用字段 `appid`，待真机复核。另验扫码领取、超时退款及银行退票对账。

**D1 离线验收**　全量测试由 3,774 项增至 3,800 项，全部通过，无跳过。新增 17 项专项测试、8 项路由与必填字段测试和 1 项本地双向 TLS 测试。排除生成目录的源码行覆盖率为 99.35%，新增红包与银行卡付款模块的行、分支和函数覆盖率均为 100%。两份示例、README 的两段代码、生成与差分、类型正反例、代码规范、构建和安装包验证通过。6 个 Node.js 版本 × 4 组 Zod 配置均通过。每组的 ESM 与 CommonJS 各验证 438 次固定 V3 请求、1 次动态发票下载、21 次 V2 请求及本批领取签名，另验类型声明和编辑器补全。仅使用合成凭据及本地回环服务。

**C9 核对说明**

- 限普通服务商。按 16 份接口正文核对方法、请求位置、返回码和必填性。含嵌套与重复路径共 298 个请求字段、125 个响应字段。邀请页更新于 2026-12-24，卡券模板为 2026-12-07，四行业开票为 2026-12-02，查票、上传及插卡为 2026-12-25，其余固定接口为 2025-12-03。固定请求均使用微信支付 V3 主域名、商户签名和平台验签。10 条返回 200，四种开票、冲红和插卡返回 202 空正文。
- [邀请](https://pay.weixin.qq.com/doc/v3/partner/4015941495.md)示例同时给出两个目标，按正文限制商户号和税号互斥。数电模式必选能力，操作员先加密再编码。分页查询限制七天。开票前须核实能力、开票人、模板与用户授权，创建模板覆盖旧模板。开发配置使用 `sub_mch_code`。抬头填写链接按来源要求返回 AppID、路径，网页还要求小程序原始 ID。
- [行业开票](../src/resources/invoice-issue.ts)按字段表和[业务示例](https://pay.weixin.qq.com/doc/v3/partner/4016078358.md)核对税率、折扣行、交易标识及金额。cURL 中并列的两种交易单号、金额不平、非车位传车牌等不作为合法样例。开票受理或断连后按原单补查，确认蓝票失败或已冲红后才换发票单号。每个申请单最多五张。冲红明确失败后仍用原单号，相隔至少五分钟。
- [上传](https://pay.weixin.qq.com/doc/v3/partner/4015792580.md)按字段表和 cURL 把子商户写入 `meta`，签名示意省略该字段。PDF 不超过 2 MiB，使用 SM3 十六进制，字段名为 `digest_alogrithm`。自开发票三天内插卡，每个微信支付订单只提交一次。购买方手机和邮箱、租赁产权证与乘客证件按路径加密。抬头和逐张查票的联系方式验签后解密。
- [链接查询](https://pay.weixin.qq.com/doc/v3/partner/4015792576.md)描述开票一年内的蓝票与红票，[下载专页](https://pay.weixin.qq.com/doc/v3/partner/4015792569.md)明确仅限 `ISSUED`。SDK 保留冲红查询结果，只下载已开具的蓝票。按字段表使用 `openid` 并带子商户号。仅允许同一客户端的已验签原对象，30 秒内免签下载，保留原始 token，拒绝重定向并核验 `SM3-Digest`。
- 开具和冲红通知更新于 2026-12-15，另三份通知与动态下载为 2025-12-03。五个通知场景分别验证，也支持共用回调按验签后的事件类型分发。发票专属信封兼容官方示例与表格中两种资源类型、两种创建时间格式和省略摘要。服务商号必须匹配，子商户绑定时逐次核对。开具与冲红通知的明细可能含失败状态。先幂等保存通知和回查任务，再应答，避免把任意一张发票状态用于整单。
- **待联调**　用已授权子商户验证邀请多选时的重复查询键、行业资格与真实交易、上传签名、回调兼容格式和动态下载字段。红票下载待官方澄清，未开放。D4 接入条件见本页的 D4 核对说明。

**C9 离线验收**　测试从 3,675 项增至 3,774 项，完整回归和覆盖率检查均通过，无跳过。源码行覆盖率 99.37%（排除生成目录）。新增 16 组出站样例、5 组回调与 1 份独立下载向量。36 项专项测试覆盖身份拒绝、序列化、加解密、发票及折扣金额、错单、过期、摘要、断连补查、通知去重和乱序。回环服务按契约区分 HTTP 202 与 204。生成与目录差分、代码规范、类型正反例、README 查票片段、构建和安装包检查通过。6 个 Node.js 版本与 4 组 Zod 配置下，ESM 与 CommonJS 各执行 438 次固定 V3 请求、1 次动态发票下载、16 次 V2 请求、80 次 V3 与 4 次 V2 通知解析。发票共用回调另测，5 份新示例随包编译。全部使用合成凭据，未触发实际商户操作。

**C8 核对说明**

- 三份目录与初始快照一致。清单 21 份正文含 12 份出站接口、6 份调起及 3 份收款成功通知。另核对医保一码付、权限、接入和环境切换等指引。直连与伙伴各 4 条固定路由，跨身份为 4 种方法与路径组合。普通服务商、银行、支付机构共用伙伴路径。服务商与间连 7 对文档的字段、必填性及错误码表一致，分别准备独立样例。
- 12 份出站正文与 cURL 样例逐页核对，展开 162 行请求字段及 378 行响应字段，含嵌套和重复身份。直连 API 更新于 2025-12-04，服务商为 2025-12-05（按订单号查询为 2026-04-17），间连为 2026-03-02。沿用微信支付 V3 主域名和平台验签。混合下单与两种查单均返回 200，主动通知医保退款为 204。伙伴查单 `sub_mchid` 进查询串，退款同步的 `mix_trade_no` 进查询串，`sub_mchid` 及其余退款字段进正文。
- [支付类型与金额](https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md)按字段表和 `RULE_LIMIT` 共同约束。含医保时，统筹、个账、其他、医保结算后自费四项必须齐全，预结算全自费仍可属混合支付。纯医保的枚举说明允许四项之和为零，错误码表和[问题指引](https://pay.weixin.qq.com/doc/v3/partner/4020401288.md)禁止两侧同时为零，按后者执行。纯自费优先基础支付，选择混合接口时按 `CASH_ONLY` 校验。
- 身份证摘要先转为 18 位、大写字母，再计算小写 MD5。实际请求仅加密付款人和亲属的姓名与该摘要。三份[接入易错点](https://pay.weixin.qq.com/doc/v3/merchant/4054257698.md)推荐 OAEP SHA-256，接口链接的[公钥](https://pay.weixin.qq.com/doc/v3/merchant/4013053257.md)及[平台证书](https://pay.weixin.qq.com/doc/v3/merchant/4013053264.md)示例均使用 OAEP SHA-1。SDK 沿用接口示例及现有平台加密实现，需以授权环境核实。[常见问题](https://pay.weixin.qq.com/doc/v3/merchant/4017415831.md)说明暂仅支持居民身份证，模型保留文档列明的 9 种证件供按权限使用，排除未知枚举。
- [下单与补查](../examples/medical-orders.ts)按 `serial_no`、医疗机构、订单、用户、医保支付单与分项金额核对。拒绝示例中同时带两种 OpenID 或成功时带医保失败原因的组合。用户退出或 30 秒未收到通知按原单补查，超时和 `ALREADY_EXISTS` 不能换号重放。医保失败但微信自费已付须核实并另行发起退款。[主动同步](../examples/medical-refunds.ts)仅在医保局冲正成功后执行。三套退款 cURL 均将总额与三项分别写成 45000，按错误码表验证原单各分项及合计。
- [小程序及 JSAPI](../examples/medical-frontend.ts)根据 OpenID 归属选择应用。纯医保 JSAPI 按字段表仍传小写 `appid`，小程序只传 `mixTradeNo`。含自费时复用基础支付签名，保留 RSA-2048 的完整 344 字符 Base64。字段表中签名长度 256 与编码长度有出入，实机联调时复核。
- 3 份混合收款通知共 123 行解密字段，两种场景使用同一事件名。按正文约束用户、医疗机构和支付状态，拒绝把非零自费标成纯医保的示例。通知缺少接收方商户号，要求配置 `appId`。限定医保场景兼容省略摘要、原始类型和 14 位创建时间。通知的 `serial_no` 最长 20、加减收为对象，出站订单则为 40 和列表。按原文分开校验，超出安全整数范围的通知金额保留为十进制串。
- [一码付直连](https://pay.weixin.qq.com/doc/v3/merchant/4026276043.md)与[伙伴](https://pay.weixin.qq.com/doc/v3/partner/4027117105.md)需先申请省医保权限、医院立项和用户签约。签约状态查询与换取付款凭据由省中台提供。直连按换得的自费码及金额复用 V2 付款码，间连按返回渠道由对应收单机构处理。省中台对接和真实扣款不在离线验收范围。医保测试环境的微信自费仍可能实际扣款。

**C8 离线验收**　测试从 3,493 项增至 3,675 项，全量测试与覆盖率检查全部通过，无跳过，源码行覆盖率 99.34%（排除生成目录）。新增 40 组出站样例、2 组回调向量及 18 组调起参数。每条伙伴路由按三种允许及三种拒绝身份校验，测试请求签名、字段加密、敏感信息保护、超时与断连补查、双号互斥及通知去重。生成与差分、代码规范、类型正反例、README 查单示例编译、构建和安装包检查通过。6 个 Node.js 版本与 4 组 Zod 安装配置下，ESM 与 CommonJS 各执行 422 次 V3 请求、16 次 V2 请求、75 次 V3 通知与 4 次 V2 通知，并验证 18 组医保调起参数、证件摘要及既有调起和查费应答。5 份新增示例随包编译。

**C7 核对说明**

- 清单 95 份正文包括 42 份请求、19 份入站和 34 份调起说明。另核对 12 份共用退款正文。按角色共新增 42 条固定路由，跨角色去重为 32 个方法与路径组合。27 条 POST、15 条 GET。服务商支付分取消、完结、修改与同步成功返回 204，其他 38 条返回 200。对照 54 份 cURL 样例及正文逐页展开 608 行请求字段和 1,282 行响应字段，含嵌套及重复角色。
- 支付分订单直连及服务商各 6 条。查单按字段说明在服务订单号和确认页查询 ID 中二选一。明细完整时校验后付费减优惠合计，特殊行业允许省略金额。确认页凭证采用创单正文的 300 字符上限，部分调起字段表写 128。两种身份分别验证 JSAPI、Android、iOS、鸿蒙、小程序组件与旧版跳转，详情页沿用 V2 密钥签名。
- 12 个[退款入口](../spec/traffic-refunds.jsonl)复用境内退款申请及查询路径。支付分只接受扣款明细中的微信交易号。直连支付分允许响应缺省出资账户，服务商支付分请求可缺省币种。分别验证错商户、金额、原单标识、成功时间和按原单号补查。高速与停车按支付订单号或交易号退款，普通退款契约保持不变。
- 高速手机免密按[直连](https://pay.weixin.qq.com/doc/v3/merchant/4070001490.md)与[服务商](https://pay.weixin.qq.com/doc/v3/partner/4070029516.md)指引验证小程序签约、两小时预签约凭证、协议归属和通行记录。服务商[解约表](https://pay.weixin.qq.com/doc/v3/partner/4070039492.md)同时列出必填 `openid` 和与之互斥的 `sub_openid`，未提供配套 `sub_appid`。按指引第 4.3 节使用 `openid`、`contract_no`、`sub_mchid`，暂不接受单用 `sub_openid` 解约。在途单未结清时按原协议查证。
- 支付分停车验证开通状态、入场、扣费、支付与垫资还款。扣费受理按 `ACCEPTED` 处理，入账需查询或通知确认。仅微信垫资且未还款时调起还款。还款字段表和展示代码不一致，采用 `mchid`、`sub_mch_id` 和小程序固定 `extraData.appid`。停车查单允许沿用创单时的订单号字符集。
- 停车缴费的正式适用身份为普通服务商和平台商户。进件计费按固定间隔、按时长分段和按次区分。入场、离场、支付、非临停扩展支付都是主动请求。按[接入易错点](https://pay.weixin.qq.com/doc/v3/partner/4054257726.md)限制入场实际车型，同一笔付款只在支付同步或离场时上报一次。字段表明确成功时省略错误码，拒绝示例中混入 `PARAM_ERROR` 的 200 应答。
- [查费回调](https://pay.weixin.qq.com/doc/v3/partner/4024070065.md)单独使用 `ParkingFeeResponder`。验签解密后按接收入口及商户停车单核实归属，按 POST、进件路径、时间戳、随机串、原始正文签名。建连 2 秒、读写 3 秒，SDK 默认预算 2,500 毫秒。核对 200 JSON、商户序列号、签名、读超时、重复查费、部分支付、全免和失败应答。主动查费的停车状态不能直接用于回调应答。
- 另外 18 份异步通知正文对应 12 个场景和 31 条事件契约。高速签解约分开兼容 `ENTRUST` 与 `HIGHWAY_MOBILE_PLUS`，校验事件、原始类型与车牌颜色。直连停车入场兼容示例中的 `TRANSACTION.SUCCESS`，付款事件同名时严格按可信场景和明文区分。服务商按本地子商户与原交易核实归属。仍需授权环境确认签约身份、跨端调起、实际回调字段、进件地址、闸机放行和真实时限。

**C7 离线验收**　测试从 2,759 项增至 3,493 项，全部通过，无跳过。源码行覆盖率 99.35%（排除生成目录）。新增 145 组出站样例、32 组回调向量及 36 组调起参数。42 条新增路由和 12 个退款入口分别验证 22 个直连操作及 32 个伙伴操作。六种伙伴身份共 192 组，允许 42 组，拒绝 150 组。生成与差分、代码规范、类型正反例、构建和安装包检查均通过。6 个 Node.js 版本与 4 组 Zod 安装配置下，ESM 与 CommonJS 各执行 382 次 V3 请求、16 次 V2 请求、73 次 V3 通知、4 次 V2 通知、7 次签约调起、4 次发券调起、4 组品牌及 4 组商品券参数校验、24 组支付分与 12 组交通调起和 1 次查费商户签名应答。9 份新示例随包编译，另检查 README 中的支付分确认示例。

**C6 核对说明**

- [合作伙伴目录](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)中 63 份请求正文对应 45 条路由。单券和多次优惠有 18 对共用路径，分别验证两种模式。共 31 条 POST、9 条 GET 和 5 条 PATCH，41 条成功返回 200，4 条返回 204。另核对 5 份通知和 5 份前端说明。
- 普通服务商可用本批全部 45 条，渠道商仅 5 条点金。按 6 种身份逐项测试，允许 50 组，拒绝 220 组。另验证 1,890 次身份字段误用均未发出请求。小程序返回键在支付调起时配置，不参与签名。
- [投放计划](https://pay.weixin.qq.com/doc/v3/partner/4016184554.md)示例同时列出单券与批次组，起止时间相同。按[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4071591111.md)区分两种模式，多次优惠须自定义。自定义时按总说明要求名称、库存、用户限额、每日限额与起止时间，两个限额在分项中标为非必填，待联调复核。审核状态区分查询的 `AUDIT_PASSED` 与通知的 `PASSED`。
- 35 条商品券接口包括券、通知地址与图片 9 条，批次与批次组 15 条，用户券与券组 11 条。按字段表区分互斥优惠和任务结果，分页只要求首页总数。检查单券的适用范围及多次优惠的 3 至 15 轮规则。支付与支付分核销分开验证，退券与退款分别处理。
- [领券通知](https://pay.weixin.qq.com/doc/v3/partner/4015780862.md)按单张券确认。券码在通知中标为 32 字符，按发券及预上传上限兼容到 40。[图片通知](https://pay.weixin.qq.com/doc/v3/partner/4017327744.md)按字段表要求 `PRODUCT_COUPON_SP.IMAGE_GENERATION`，拒绝示例中误用的领券事件。仅在商品券场景兼容示例的 `coupon` 原始类型和 17 字符的 `product_coupon_sp` 附加数据。三种事件均须从可信入口选择密钥，按本地授权、计划、批次或任务核实归属。
- 授权联调仍须确认品牌和门店权限、投放限额、真实回包与通知、券组轮次流转及小程序组件行为。离线测试使用合成凭据和本地回环服务。

**C6 离线验收**　测试从 2,293 项增至 2,759 项，全部通过，无跳过。源码行覆盖率 99.28%（排除生成目录）。新增 110 组出站样例和 4 组小程序组件参数。生成与差分、代码规范、类型正反例、构建和安装包检查均通过。6 个 Node.js 版本和 4 组 Zod 安装配置下，ESM 与 CommonJS 各执行 328 次 V3 请求、16 次 V2 请求、41 次 V3 通知、4 次 V2 通知、7 次签约调起、4 次发券调起、4 组品牌和 4 组商品券参数校验。9 份新示例随包编译，并单独检查了 README 的查计划示例。

**C5 核对说明**

- 重新获取三份目录，核对清单中 43 条请求、2 份入会调起、1 份下单动态、2 份通知和 1 份账单下载正文。第 7 节另有 6 条请求和 2 份通知。合计 49 份请求正文逐一核对 cURL、角色、参数和响应，按字段表计请求 432 行、响应 716 行，含重复字段。17 个 GET、26 个 POST、5 个 PATCH、1 个 DELETE。46 个成功响应为 200，3 个为 204。
- 普通服务商可调用 48 条，直连仅新增微信会员卡权益 1 条。[身份矩阵](../tests/unit/brand-roles.test.ts)验证 289 种组合，其中 240 种不支持的身份未发出请求。另验证冒用身份、错业务号、错误回包、敏感字段加解密与超时不重放。86 组出站样例覆盖管理 34、会员 29、连锁分账 19、微信会员卡权益 4。
- [入驻](https://pay.weixin.qq.com/doc/v3/partner/4016249989.md)的管理员姓名和证件号由 SDK 加密。订阅通知沿用现有入口，未假设[平台未列明的主题值](https://pay.weixin.qq.com/doc/v3/partner/4016022264.md)，进度按原业务编号补查。入驻与名片申请按字段表选择业务编号或申请单号，不能照搬示例同时传入。名片服务列表可为空或 2 至 15 项，支付分专用服务 ID 不与小程序账号混用。门店营业时段按不超过 24 小时校验。[删除门店](https://pay.weixin.qq.com/doc/v3/partner/4015783113.md)的品牌 ID 在 JSON 正文中。
- [创建模板](https://pay.weixin.qq.com/doc/v3/partner/4015336970.md)目前仅支持 `NORMAL`。请求按期限类型选择字段，响应兼容示例中多余的日期。固定天数按字段及错误说明采用 10958 天上限。开卡资料通过嵌套路径加解密。入会结果靠查卡或通知确认。非微信支付动态走专用 POST，微信支付动态扩展原订单 `attach`。活动按类型选择一套规则，保留审核状态与运行状态。微信会员卡权益走独立的 `membercard-open` 路径。
- 4 份通知正文对应 5 种事件。开卡与删卡共用明文类型。积分兑券按 `record_id` 幂等，`deduct_points` 按 uint64 检查，超出安全整数时保留十进制字符串。同步余额通知失败不重发。接收方动账按可信入口区分普通、平台和连锁分账，校验收款商户与出资方，结合本地原单判定分账或回退方向。
- 连锁品牌分账与普通分账分开校验。接收方全称依据[官方答疑](https://pay.weixin.qq.com/doc/v3/partner/4015981574.md)加密，[添加接收方示例](https://pay.weixin.qq.com/doc/v3/partner/4012467100.md)中的明文不直接上送。用 `finish` 控制完结，回退原单号二选一，逐笔核对接收方状态和金额。复测 B3 资料图片、C4 营销图片和 B1 分账账单共用路径及动态下载，未重复计数。
- 授权环境仍须确认品牌与产品授权、门店审核和名片发布、入会组件及自动开卡、积分兑换与回调时序、分账额度和实际回包。冲突项优先按字段表、条件和错误说明处理，未以展示示例代替业务验证。

**C5 离线验收**　测试从 1923 项增至 2293 项，全部通过，无跳过。源码行覆盖率 99.26%（排除生成目录）。API 生成与差分、代码规范、类型正反例、构建和安装包检查均通过。6 个 Node.js 版本和 4 组 Zod 安装配置下，ESM 与 CommonJS 各执行 283 次 V3 请求、16 次 V2 请求、38 次 V3 通知、4 次 V2 通知、7 次签约调起、4 次发券调起及 4 组品牌参数校验。9 份示例随包编译，另验证 README 代码片段、编辑器补全、下游声明导出和原契约保留情况。

**C4 核对说明**

- 本批核对 73 份正文。原清单 52 条固定路由对应 55 份出站正文，图片上传另有 3 份同路径说明。另核对 8 份通知、4 份发券调起和第 7 节索引外商家券 6 份正文。包含重复字段在内，服务端出站共核对请求字段 495 行、响应字段 723 行，回调信封 88 行、明文 118 行。58 条接口共 30 个 GET、26 个 POST 和 2 个 PATCH。
- 直连与伙伴各 29 条。[身份矩阵](../tests/unit/marketing-roles.test.ts)覆盖 203 个组合，普通服务商可调用 29 条，渠道商 20 条，银行、支付机构、清算机构各 15 条，平台商户 0 条。代金券创建、通知配置和明细按批次创建方核对。跨商户发券使用发放方签名和应用，保留原创建商户号。
- 代金券按固定面额满减建批，营销图片上传返回 `media_url`。核销及退款明细链接申请的 200 响应可无签名，任何签名头出现时照常验签。凭证绑定客户端与原对象，30 秒内使用，校验主机、路径、摘要及下载大小。委托营销使用独立的 `Idempotency-Key` 请求头，查询对象分别序列化和编码。
- 商家券按满减、折扣、换购细分规则。等待天数须搭配有效天数，按秒时长与日、周、自选时段互斥。暂未开放的预算、转赠、分享、补差和自助核销未作为建券入参。四份发券正文列在 V3 目录，前端调起在 V2 入口本地签名，插件领取时间参与签名，H5 后加，不增加 HTTP 路由。
- 商圈积分与停车按实际商户及会员身份核对。伙伴服务人员接口虽然部分字段表把子商户号列为可选，但缺少时有商户不存在错误，因此 SDK 要求显式传入。服务人员更新使用非空 PATCH，成功 204。姓名、手机号及手机号查询参数在签名前加密，响应先验签再解密。
- 核销通知按字段表识别 `COUPON.USE`，明文中间连收款方不代表子商户。商圈明文以实际商圈 `mchid` 核对，成功以 200 JSON 应答。商圈时间按 RFC 3339 及带时区示例解析，字段表的 16 字符长度不足以容纳示例。退款的 `original_type` 兼容字段表 `discount_card` 与示例 `mall_refund`，后者仅接受退款事件。上线前需用授权账户复核实返字段、事件投递和产品资格。
- 新增 82 组请求预期，覆盖代金券 32、图片 2、明细 4、委托营销 8、商家券 10、商圈及服务人员 26。按角色核对方法、路径、状态码、业务错误、参数位置与保密要求。全程使用合成凭据与离线传输。

**C4 离线验收**　测试从 1577 项增至 1923 项，全部通过，无跳过。排除生成代码的源码行覆盖率为 99.21%。已通过生成差分、代码规范、类型正反例、构建和安装包检查。6 个 Node.js 版本、4 组 Zod 安装配置下，ESM 与 CommonJS 各执行 234 次 V3 请求、16 次 V2 请求、33 次 V3 通知、4 次 V2 通知、7 次签约调起和 4 次发券调起。7 份新增示例随包编译，另验证 README 代码片段、编辑器提示和下游二次导出声明。

**C3 核对说明**

- 18 条固定路由共 14 个 GET 和 4 个 POST，全部限平台商户。6 种合作伙伴资格逐条测试，禁止将平台自身商户号当作二级商户。日终余额日期按[平台](https://pay.weixin.qq.com/doc/v3/partner/4012476702.md)可选、[二级商户](https://pay.weixin.qq.com/doc/v3/partner/4012476693.md)必填处理。SDK 验证日历日期，90 天窗口由微信支付判定。
- 普通提现支持双号择一，[日终余额提现](https://pay.weixin.qq.com/doc/v3/partner/4013328143.md)按二级商户号和商户单号查询。普通查单示例与失败原因描述有冲突，按字段表校验必填的 `reason` 及平台的 `solution`，非失败、退票或关单时为空。写操作不自动重发。六天防重期内若需重试仍沿用完整原单。
- [提现变更通知](https://pay.weixin.qq.com/doc/v3/partner/4013049135.md)新增 `partner_ecommerce_withdrawal`，同一事件使用三类查单明文。平台自身明文未返回商户号，需按可信入口选密钥并关联原单。合成样本覆盖验签解密、重复、乱序、退票与金额冲突。仅接入 SDK 已有 RSA 与 AES 通知链路。
- [交易](https://pay.weixin.qq.com/doc/v3/partner/4012760667.md)和[资金](https://pay.weixin.qq.com/doc/v3/partner/4012760672.md)账单允许平台与普通服务商，[分账账单](https://pay.weixin.qq.com/doc/v3/partner/4012761131.md)的支持商户栏仅列普通服务商，链接 30 秒有效。其他链接 5 分钟有效。按[普通文件](https://pay.weixin.qq.com/doc/v3/partner/4012124894.md)与[加密文件](https://pay.weixin.qq.com/doc/v3/partner/4014314390.md)验证下载身份、原始查询串、过期、解密、解压、分片合并和摘要。SHA1 摘要校验 40 位十六进制。汇总账单不接受单个二级商户号。
- [出境申请](https://pay.weixin.qq.com/doc/v3/partner/4012476113.md)的商品明细必填栏与说明相反，按说明要求 1 至 10 项。混列状态字段的响应样例按各字段条件分别校验。额度查询的二级商户号和交易号支持 32 位，申请与结果查询支持 64 位。参照[业务示例](https://pay.weixin.qq.com/doc/v3/partner/4015593257.md)核对预售关联、定金限制和支付人。同一收款人币种、授权关系、实际出境金额及条件字段仍待授权环境复核。
- 原清单 C3 的 18 种方法与路径均有独立契约。31 组新增请求覆盖余额 7、提现 8、账单 9、出境 7。按正文复核路径、参数位置、权限、错误码、响应模型和签名。C3 示例使用合成凭据，未发起真实提现、账单申请或跨境付款。

**C3 离线验收**　全量测试由 1443 项增至 1577 项，全部通过，无跳过。排除生成目录后，源码行覆盖率 99.22%。生成差分、代码规范、类型正反例、构建与安装包检查通过。6 个 Node.js 版本、4 组 Zod 安装配置下，ESM 与 CommonJS 分别执行 176 次 V3 请求、16 次 V2 请求、25 次 V3 通知、4 次 V2 通知和 7 次签约调起。5 份新增示例已随包验证，同时通过编辑器补全、悬停提示和下游二次导出声明检查。

**C2 核对说明**

- [清单与官方正文](api-supplement-inventory.md#c2)中的 8 条电商分账、6 条退款与回补仅平台商户可调用，3 条补差按“支持商户”栏限定普通服务商。另有普通支付下单 4 条限平台商户，普通支付查询与关闭 3 条及合单 6 条共用两种身份。普通和合单的小程序分别复用 JSAPI 下单。验收按 6 种合作伙伴身份核对 30 条路由的调用资格及拦截。
- 新接口核对请求 89 行、响应 202 行，共用接口核对请求 325 行、响应 130 行，通知核对外层 44 行、明文 106 行，包含不同路径的重复字段。新增 44 组出站样例，逐一核对路径、参数位置、成功码及平台错误。补差金额以分计，须开启分账，每笔最高 500000 分。平台合单查询返回金额时要求付款币种，先查原单再关单。
- [分账接收方](https://pay.weixin.qq.com/doc/v3/partner/4012477758.md)字段表未注明姓名加密，按[分账常见问题](https://pay.weixin.qq.com/doc/v3/partner/4012525463.md)加密。按[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4012087888.md)由商户号接收方处理动账。分账、解冻和退款受理后均查单，逐个核对成功明细。补差回退按原退款单去重，核对累计金额与账户余额。
- [退款正文](https://pay.weixin.qq.com/doc/v3/partner/4012476892.md)与[业务示例](https://pay.weixin.qq.com/doc/v3/partner/4015217874.md)对出资参数存在差异。依字段表拒绝 `amount.from` 与 `funds_account` 共传。平台垫付以实际出资结果为准，核实商户、已垫付金额和可用余额后再发起回补，处理中按原单查证，失败终态禁止重发。
- 普通支付、合单、分账动账、退款使用独立的 `partner_ecommerce_*` 场景及 6 组签名通知。普通支付与合单各验证 JSAPI、小程序、APP、Native、H5 调起。仍需在授权环境复核补差角色、接收方姓名加密、应用绑定与客户端调起、实际资金流转和异步通知。

**C2 离线验收**　测试从 1221 项增至 1443 项，全部通过。源码行覆盖率 99.20%（排除生成目录）。API 生成和差分、代码规范、类型正反例、构建及安装包检查均通过。6 个 Node.js 版本、4 组 Zod 安装配置下，ESM 与 CommonJS 各完成 155 次 V3 请求、16 次 V2 请求、24 次 V3 通知、4 次 V2 通知和 7 次签约调起。5 份示例均已验包，另核对编辑器补全与下游二次导出声明。

**C1 核对说明**

- [接口表与官方正文](api-supplement-inventory.md#c1)按“支持商户”栏验权。9 条仅平台商户，4 条修改主体接口同时支持普通服务商与平台商户。[注销资格](https://pay.weixin.qq.com/doc/v3/partner/4016420099.md)仅列普通服务商，与场景介绍中的平台身份存在差异，需联调复核。B3 上传与银行查询仍限普通服务商，结算管理支持两种身份。旧版注销 6 条已在 D2 单独适配。
- 逐项核对请求字段 159 行、响应字段 122 行（含不同路径的重复字段），新增 21 组出站样例。按正文标注加密 23 个字段路径，含主体分页查询的证件号。先验签、核对申请，再解密汇款验证的付款户名与账号。提交与撤销不自动重试。
- [进件](https://pay.weixin.qq.com/doc/v3/partner/4012713017.md)的联系人姓名按详细规则取 2 至 100 个字符，身份证按 17 位数字加校验位。进件单号为 int64，注销单号为字符串。[修改主体](https://pay.weixin.qq.com/doc/v3/partner/4014090649.md)创建时返回的单号可能缺失或超过查询上限，此时改用商户号与原业务单号查询。
- 状态示例与条件字段冲突时按字段说明处理。进件仅在待汇款验证时读取验证账户，修改主体仅在驳回时读取驳回详情。注销示例遇阻塞原因即停止，仅在待商户确认时展示链接。商户注销后另查提现结果，撤销主体修改也需检查业务结果并补查。

**C1 离线验收**　测试从 1113 项增至 1221 项，全部通过。源码行覆盖率 99.18%（排除生成目录）。生成与差分、代码规范、类型正反例、构建均通过。6 个 Node.js 版本和 4 组 Zod 安装配置验包通过。ESM 和 CommonJS 各执行 125 次 V3 请求、16 次 V2 请求、18 次 V3 通知、4 次 V2 通知及 7 次签约调起。已核对 3 份新增示例、编辑器补全和下游二次导出声明。

**B6 核对说明**

- [清单中的 7 条固定路由及 5 个调起和入站页面](api-supplement-inventory.md#b6)均有实现。另核对 5 份共用接口说明与 6 份产品、权限和规则文档。七条路由的正文更新日期依次为 APP 预签约 2026-06-09、H5 2026-03-18、支付中签约和申请扣款 2026-10-24、预扣费通知 2024-12-31、解约 2024-11-14、查约 2025-08-15。
- V2 六条均为直连，无商户证书。APP 预签约默认 MD5，H5 默认 HMAC-SHA256，均可显式切换。其余四条用 MD5。H5 按该页 GET 约定发送，HTTP 200 后解 XML，响应有签名则验签。SDK 限制跳转至 `https://payapp.weixin.qq.com`。回调地址要求 HTTPS。小程序示例与字段表的编码不一致，按字段表和[签名 FAQ](https://pay.weixin.qq.com/doc/v2/merchant/4011987907.md)用原值签名、回调地址编码一次。公众号前端打开签名 URL，不占出站路由。APP 支持 WXLaunchMiniProgram，旧接口仅限已获权限的存量模板。
- 支付中签约的成功示例缺 `nonce_str` 与 `contract_result_code`，解约成功示例缺 `plan_id` 与 `contract_code`。均按字段表必填并测试拒收残缺回包。查约按 `contract_id` 或 `plan_id` 加 `contract_code` 互斥定位，只有状态 `0` 可扣款。签解约及扣款通知使用独立场景，固定 MD5 验签，序列号保留 int64 原文。
- [周期扣费](https://pay.weixin.qq.com/doc/v2/merchant/4011986682.md)按模板选择自动通知后 24 小时扣费或[独立预扣费通知](https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md)。独立通知需权限，V3 POST 成功验签 HTTP 204。示例按北京时间校验 07:00 至 22:00、通知当日及次日等待、从第三日开始默认 7 天或指定 1 至 3 天、金额上限及单周期只成功一次。首次签约含重签的 12 小时例外见[接入说明](../README.md#委托代扣与预扣费通知)，已发通知则仍须等待。
- 申请扣款只表示受理。超时、断线或 `ORDER_ACCEPTED` 均保留原单，复核协议、用户、金额和 `PAP` 交易类型。扣款失败通知为 `SYSTEMERROR` 时先查询，生成满 5 分钟后按状态关单再查。复用查单、关单、申请退款、查询退款和交易账单，路径见 [API 索引](../API.md#委托代扣)。示例在进程内演示，生产需原子持久化授权、订单和通知处理状态。

**B6 离线验收**　测试从 1057 项增至 1113 项，全部通过。源码行覆盖率 99.20%（排除生成目录）。生成与差分、代码规范、类型正反例、构建均通过。回环 HTTPS 证实 H5 请求无证书、无请求体、签名正确且拒绝重定向。6 个 Node.js 版本和 4 组 Zod 安装配置验包通过。ESM 和 CommonJS 各执行 111 次 V3 请求、16 次 V2 请求、18 次 V3 通知、4 次 V2 通知及 7 次签约调起。已核对 4 份新增示例、编辑器补全和下游二次导出声明。

**B5 核对说明**

- 2026-12-26 重读[清单中 11 份正文](api-supplement-inventory.md#b5)。单次分账更新于 2026-02-10，多次分账与动账通知更新于 2026-12-04，查分账更新于 2025-07-04，添加接收方与短链更新于 2024-11-14，其余 5 份更新于 2024-11-13。10 个出站接口均为普通商户 `POST https://api.mch.weixin.qq.com`，成功 HTTP 200 后按 XML 契约验签并核对身份。
- [添加接收方](https://pay.weixin.qq.com/doc/v2/merchant/4011983255.md)姓名栏标可选，详细说明要求商户全称必传，个人可选。创单时仅个人可选姓名。单次分账不能分给自己。[多次分账](https://pay.weixin.qq.com/doc/v2/merchant/4011983158.md)的用途和请求字段允许给自己，返回表却写作不允许，按请求说明允许。限制每次 1 至 50 个接收方，SDK 拒绝同类型同账号重复。接收方对象和数组按序列化后 UTF-8 分别限 2048、10240 字节。
- 创建示例中的 JSON 不完整，存在不一致的商户号、数字明细号和 32 位签名。按字段表使用字符串明细号、同一接收账号和 HMAC-SHA256。申请回包要求 `receiver_account`，商户另核对 `receiver_mchid`。查单用 `account`，金额与描述按说明允许一起省略。原始 XML JSON 字符串保留，解析明细另用 `parseV2SharingReceivers`。整单完成仍逐笔核对结果。待分账明细与处理中的回退允许省略完成时间，终态必须有。
- `pay.profitSharingQuery` 和 `pay.profitSharingOrderAmountQuery` 不注入 `appid`。查余额、回退与回退查询只需 `return_code`，平台失败读 `error_code`。回退资金结果另看 `result`，商户接收方须授权，期限 180 天。超时、断连、`SYSTEMERROR` 和处理中的申请只用原单标识补查。所有写请求均不自动重放。
- [Native 短链](https://pay.weixin.qq.com/doc/v2/merchant/4011937195.md)选 MD5 或 HMAC-SHA256，先签原始链接，传输时编码一次。SDK 限微信支付二维码链接，校验其中的应用和商户身份。[动账通知](https://pay.weixin.qq.com/doc/v2/merchant/4011984273.md)复用 V3 直连 `profitsharing` 场景，接收方持有通知密钥。按原单号、账号和金额验证分账与回退，覆盖错场景、篡改、乱序、重复与入账后应答。

**B5 离线验收**　新增 10 组独立请求及响应样例、2 份接入示例，测试从 981 项增至 1057 项，全部通过。源码行覆盖率 99.23%（排除生成目录）。生成、差分、代码规范、类型正反例和构建通过。回环 HTTPS 验证 4 条路由使用商户证书，其余 6 条不发送证书。6 个 Node.js 版本与 4 组 Zod 安装配置全部通过，ESM、CommonJS 各调用本批 10 条路由，另有原 110 次 V3 请求和 18 次通知，已核对归档示例、编辑器提示及下游声明。

**B4 核对说明**

- 查询、地址管理、处理和图片按两个角色分别测 3、4、4、2 条。合作伙伴含普通服务商、渠道商、银行、支付机构和清算机构。平台商户拒绝发送。按[伙伴列表](https://pay.weixin.qq.com/doc/v3/partner/4012691285.md)省略 `complainted_mchid` 代表全量，指定时逐条核对。列表和详情的示例中有明文联系方式，按字段表只接受密文，验签、核对响应后解密。
- [协商历史](https://pay.weixin.qq.com/doc/v3/partner/4012691802.md)用 `negotiation-historys` 原路径，凭证按对象处理，列表和详情中的凭证为数组。字段表将普通消息、点击内容分属不同操作，按操作类型校验。详情和历史不接受子商户筛选参数，需先绑定本地商户与投诉单再展示记录。
- [通知](https://pay.weixin.qq.com/doc/v3/partner/4012076174.md)简化示例省略 `summary` 和 `original_type`，按必填表校验。通知地址属于签名商户，更新用 PUT、删除用无正文 DELETE。通知没有可靠的子商户身份，禁止绑定固定子商户。重复投递按通知 ID 去重，先可靠入库再应答，后台按商户与投诉单补查现状。
- [退款审批](https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md)和[即时回复](https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md)的示例同时出现不同分支字段。按动作选择同意时间或拒绝原因，按消息类型选择一种内容。批准后需另行发起退款。即时回复持久化幂等 ID 和操作流水号，结果不明时补查协商历史。
- 上传沿用 [meta 签名](https://pay.weixin.qq.com/doc/v3/merchant/4012365335.md)，投诉反馈只传 JPG、BMP、PNG，最大 2 MiB。[下载](https://pay.weixin.qq.com/doc/v3/partner/4012467223.md)用 `Accept: */*` 和原始媒体标识，支持[示例中的编码等号](https://pay.weixin.qq.com/doc/v3/partner/4012467223-curl.md)。按[文件和图片下载验签说明](https://pay.weixin.qq.com/doc/v3/merchant/4013053249.md)接受成功图片无签名，有签名头仍验签。10 MiB 下载上限为 SDK 的内存保护设置。
- **待联调**　核实产品权限、回调实际字段、投诉人联系方式加密、即时服务及链接开通情况和用户凭证的图片格式。未注册真实回调地址，未读取真实投诉或发起回复、退款。

**B4 离线验收**　981 项测试全部通过，其中投诉专项 33 项。新增 32 组出站样例、4 组通知向量及 4 份示例。源码行覆盖率 99.16%（排除生成目录）。生成一致性、代码规范、类型正反例和构建通过。以 6 个 Node.js 版本和 4 种 Zod 安装配置验证归档的声明、编辑器提示和 ESM、CommonJS 两种入口。每种入口各执行 110 次本地请求和 18 次通知验证。

**B3 核对说明**

- 4 份文件上传正文共用 `POST /v3/merchant/media/upload`。2026-05-09 的[进件文件表](https://pay.weixin.qq.com/doc/v3/partner/4012760490.md)列出图片 5 MiB、PDF 7.5 MiB，但文件名行仍仅列图片，部分错误示例仍写 2M。按文件表实现，其他用途按相应产品限制。视频另走 `video_upload`。SDK 签名 `meta` 原文，测试端拆解 multipart 并重算文件摘要。
- [提交进件](https://pay.weixin.qq.com/doc/v3/partner/4012719997.md)保留末尾斜杠，按[卡号表](https://pay.weixin.qq.com/doc/v3/partner/4012082813.md)核对账号长度，已停用的 `activities_rate` 拆分为借记和贷记费率。按业务编号或申请单号补查，超出安全整数的申请号按原始十进制文本保存。两份查询示例同时含已完成状态与驳回信息，按字段表仅在驳回时接受 `audit_detail`。
- 结算 6 份正文共 3 条路由。普通服务商与平台商户分别测试修改、当前账户与修改申请。区分审核与验证状态，核对账号掩码。开户行查询按普通服务商资格限制，支行翻页沿用城市编码。
- [身份核实](https://pay.weixin.qq.com/doc/v3/partner/4012471357.md)说明提到服务商，支持商户仅列平台商户。要求显式 `partnerType: 'platform'`。[查询样例](https://pay.weixin.qq.com/doc/v3/partner/4012471359.md)在成功状态仍含失败原因，按字段表仅在已知失败状态接收该字段。审核和核实未取得单号时保留本地提交记录，不自动重发。
- [管控查询](https://pay.weixin.qq.com/doc/v3/partner/4012803072.md)的 `mchid` 指子商户。[合作伙伴订阅](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md)按可信入口选择身份和主题，绑定子商户后要求 `merchant_code` 一致。区分地址调试和生产通知，按通知 ID 去重，乱序消息按业务编号补查。
- **待联调**　使用已开通权限的商户核实文件类型与大小、签约阶段字段、审核掩码、身份核实状态和实际订阅主题。未提交真实资料或调用资金接口。

**B3 离线验收**　全量 830 项、其中 31 项管理专项测试通过。新增 22 组出站样例和 1 组订阅通知向量。生成验证、静态检查、类型正反例、构建通过。实际安装归档，用 6 个 Node.js 版本（22.0.0 至 26.15.1）和 4 种 Zod 安装配置验证 ESM、CommonJS、声明文件、编辑器提示和示例。每个运行时组合分别从两个入口执行 84 次请求和 14 次通知验证。常规测试禁用外部网络，仅使用合成凭据、注入传输和本地回环。

**B2 核对说明**

- 15 份固定接口正文映射到 13 条操作。新增 28 组出站样例，覆盖两种单号、两类查单结果、现金营销报备、红包、单独或随转账申请授权、授权两种标识、撤销与解约空正文、查询显式布尔值与回单状态。另测 3 组通知向量和 8 组调起参数，见 [API 索引](../API.md#商家转账)。
- [状态流转图](https://pay.weixin.qq.com/doc/v3/merchant/4012715211.md)允许在受理、锁定资金和等待用户确认时撤销。撤销仍可能与用户收款并发，按原转账单号查终态。单独授权只有生效后才能主动解除。授权关闭通知先到时，迟到的生效通知不能恢复付款权限。
- [授权查询](https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md)示例将生效和关闭信息并列，SDK 按字段正文仅在关闭时接受 `close_info`。转账通知按 `mch_id` 核对，授权通知无商户号，要求在商户密钥之外绑定 `appId`。
- [查询回单](https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md)列出 SHA256、SM3，[下载示例](https://pay.weixin.qq.com/doc/v3/merchant/4013866774.md)另用 SHA1。按验签通过的算法校验原始文件。仅接受同一客户端查询得到的已完成回单，链接 600 秒有效，过期重新查询。真实平台对具体商户的算法、转账额度及场景权限须联调验证。

**B2 离线验收**　全部 725 项测试通过，含商家转账专项 42 项。生成一致性、代码规范、类型检查、构建及安装包验证通过。使用 6 个 Node.js 版本（22.0.0 至 26.15.1）和 4 组 Zod 安装配置，逐组验证 ESM、CommonJS、声明文件、编辑器提示和归档示例。常规测试仅使用合成凭据、注入传输与本地回环，未发起真实转账或授权。

**B1 核对说明**

- 按原目录映射 25 份正文。普通服务商、[品牌](https://pay.weixin.qq.com/doc/v3/partner/4012715572.md)、[平台](https://pay.weixin.qq.com/doc/v3/partner/4012761131.md)的分账账单使用同一申请协议，测试包括全量、指定子商户、压缩和 30 秒有效期。各产品的实际权限须另行联调。
- [直连通知](https://pay.weixin.qq.com/doc/v3/merchant/4012289679.md)和[服务商通知](https://pay.weixin.qq.com/doc/v3/partner/4012075216.md)的字段表列有个人账户，投递说明仅支持商户号接收方。按投递说明校验 `MERCHANT_ID` 与接收方商户号。分账与回退使用同一事件名，示例按[官方 FAQ](https://pay.weixin.qq.com/doc/v3/partner/4014547107.md)核对验签后的 `summary` 与本地单据。
- 本次补充 29 组出站样例和 2 组动账向量。全量测试 581 项通过，生成一致性、静态检查、类型正反例和构建均通过。安装实际归档后，使用 Node.js 22.0.0、22.24.0、23.11.1、24.22.0、25.9.0 和 26.15.1 分别验证 ESM 和 CommonJS。
- `spec/B7.jsonl` 是仓库内的第七批契约文件，对应补充计划的 B1。V2 分账由 B5 补齐，平台电商分账与品牌连锁分账分别归 C2 和 C5。

### 盘点基线

以下基线数据及[逐条清单](api-supplement-inventory.md)保留 2026-12-26 盘点时 `wechatpay-next@1.0.0`（`29dc7e1`）的原始口径，便于核对实施前后的变化。

| 建议顺序 | 按目录计 | 跨目录去重 | 交付范围 |
| --- | ---: | ---: | --- |
| [A 收款和对账](api-supplement-inventory.md#a1) | 27 | 16 | 双角色 APP、H5、验签与证书、异常退款、账单、合单 |
| [B 常用扩展](api-supplement-inventory.md#b1) | 86 | 64 | 分账、转账、特约商户管理、投诉、V2 短链与代扣 |
| [C 专项接入](api-supplement-inventory.md#c1) | 253 | 213 | 平台收付通、营销、品牌、支付分、交通、医保、发票 |
| [D 条件评估](api-supplement-inventory.md#d1) | 35 | 27 | 存量与下线中产品、特殊身份、x402 |
| **未匹配合计** | **401** | **320** | 动态下载、回调、调起单独列入相应批次 |

## 1. 初始核对结果

| 官方目录 | 索引更新时间 | 全部链接 | API 列表页 | 补录页 | 固定请求页 | 去重路由 | 已有同路由 | 待补或评估 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [V3 普通商户](https://pay.weixin.qq.com/doc/v3/merchant/llms.txt) | 2026-12-25 | 592 | 283 | 0 | 191 | 110 | 7 | **103** |
| [V2 普通商户](https://pay.weixin.qq.com/doc/v2/merchant/llms.txt) | 2026-12-14 | 187 | 102 | 0 | 81 | 37 | 16 | **21** |
| [V3 合作伙伴](https://pay.weixin.qq.com/doc/v3/partner/llms.txt) | 2026-12-25 | 949 | 533 | 4 | 411 | 284 | 7 | **277** |
| **合计** | | **1,728** | **918** | **4** | **683** | **431** | **30** | **401** |

**如何理解缺口。** 目录内按主机、HTTP 方法、路径模板去重，保留尾斜杠。跨目录分别计算，便于分别核对直连和服务商的参数、身份及测试。合并目录后共 **348 个固定请求，已匹配 28 个，剩余 320 个**。两种算法描述同一批工作。方法重载、场景变体、准入限制都会影响实际开发量。

- 扫描三份索引及其链接正文，按标题层级收集各级“API列表”。收付通旧流程的三个请求写在与“API列表”平级的分组下，已补录[提交注销](https://pay.weixin.qq.com/doc/v3/partner/4012476217.md)、[查询注销](https://pay.weixin.qq.com/doc/v3/partner/4012476223.md)、[注销图片上传](https://pay.weixin.qq.com/doc/v3/partner/4012691710.md)三项，以及开发指引中的[合作伙伴订阅通知](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md)。前三条归入旧流程评估。若只统计“API列表”下的页面，共有 428 条固定路由，其中 398 条未匹配。
- 922 个页面中，683 页给出固定出站请求，另有 **29 页动态下载、113 页入站回调、97 页调起或参数说明**。后三类按页面统计，含重复场景，逐项随业务批次验收。[公众号纯签约](https://pay.weixin.qq.com/doc/v2/merchant/4011986768.md)由前端打开签名 URL，按调起处理。[H5 纯签约](https://pay.weixin.qq.com/doc/v2/merchant/4011987295.md)需请求获取 `redirect_url`，按出站 GET 处理。
- V3 普通商户目录有 109 条常规 V3 路由和 1 条独立 x402。V2 目录的 21 条缺口含 20 条 V2 和 1 条 V3 预扣费请求。合作伙伴目录的 284 条中，233 条标注支持普通服务商（其中 35 条也支持平台商户），47 条仅限平台商户，4 条限渠道商或从业机构。普通服务商范围内尚缺 **226** 条。角色来自同路径各页“支持商户”的并集，实际可用权限按产品核实。
- 现有 [B1](../spec/B1.jsonl) 和 [B3](../spec/B3.jsonl) 各 7 条，均有 Native、JSAPI／小程序下单，两种查单、关单、退款及查退款。两种查单在直连共用 `pay.transactions(params)`，在服务商共用 `pay.partner.transactions(params)`。两角色的退款路径相同。另有 [4 个通知场景、8 条事件契约](../spec/callback_contracts.jsonl)和[4 组本地调起](../spec/frontend.jsonl)。[V2](../spec/v2.jsonl) 共 21 条，4 条企业微信和 1 条刷脸凭证在本次三个目录的固定请求范围外，继续保留。
- 旧盘点的 143 条固定路由和 2 个动态下载取自 Python 参考库。本次按官方目录重新排期。旧 B2 拆入 A1–A3，旧 B3 的服务商基础交易已完成、合单进入 A4。旧 B4–B7 分产品重排，V2 只补差额。下文批次为排期编号，与 `spec/B*.jsonl` 的文件编号独立。

## 2. 基线路由的场景差异

[这 30 条路由](api-supplement-inventory.md#s)已在仓库找到对应的方法和路径。以下差异已核到字段或代码分支，其他场景仍需逐字段验收。

| 交付时点 | 已知差异 | 修改和验收 |
| --- | --- | --- |
| 随 A1 完成 | [V2 直连单笔交易保障](https://pay.weixin.qq.com/doc/v2/merchant/4011935222.md)与[付款码批量上报](https://pay.weixin.qq.com/doc/v2/merchant/4011939966.md)共用 `/payitil/report`。[现有单笔分支](../src/v2/params.ts)要求 `sub_mch_id` | `payitil.report` 增加无子商户号的单笔参数，保留 `execute_time_` 字段名。单笔和 `trades` 互斥，分别测直连、服务商、付款码批量和错误组合 |
| 随 C2 完成 | [平台 JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012714678.md)和[平台 Native](https://pay.weixin.qq.com/doc/v3/partner/4012714902.md)可带 `settle_info.subsidy_amount`。普通服务商原入口保留 `SettleInfo` | [独立平台模型](../spec/models.json)校验分账开关与单笔补差上限，复测普通查单、关单和[平台合单](https://pay.weixin.qq.com/doc/v3/partner/4012760615.md)的子单补差、起始时间和响应币种 |
| 随 C7 完成 | [直连支付分退款](https://pay.weixin.qq.com/doc/v3/merchant/4012587971.md)的响应允许缺 `funds_account`，[服务商支付分退款](https://pay.weixin.qq.com/doc/v3/partner/4013138987.md)的请求允许缺 `amount.currency`。普通退款原模型保持必填 | [支付分退款](../tests/unit/traffic-refunds.test.ts)只接受扣款 `transaction_id`，拒绝把 `out_order_no` 当作普通交易单号。已验证字段缺省、错商户与查询一致性。[退款通知](../tests/unit/traffic-notifications.test.ts)使用 `traffic_refund` 和 `partner_traffic_refund` 场景 |
| 随 C4、C7 完成 | [支付分详情](https://pay.weixin.qq.com/doc/v3/merchant/4012587983.md)、[小程序发券](https://pay.weixin.qq.com/doc/v3/merchant/4012285674.md)、[H5 发券](https://pay.weixin.qq.com/doc/v3/merchant/4012285783.md)已有 [V2 本地辅助方法](../src/v2/frontend.ts) | C4 已按直连和伙伴复核 `couponPlugin`、`couponUrl` 的签名向量。C7 已复核 `scoreDetail`、补齐支付分确认页，按身份和客户端验证 24 组调起向量。Native 二维码、H5 跳转和客户端组件提供参数或示例 |

## 3. A 阶段 · 先完成收款到对账

优先级依据现有 SDK 的收款、退款定位与共用能力的依赖关系。未引入商户使用量或工期假设。本阶段方法见[公开 API](../API.md)，以下按原计划标记完成情况。

### [A1　APP 与 H5 收款](api-supplement-inventory.md#a1) · 4 条

- [x] 在直连 `pay.transactions` 和服务商 `pay.partner.transactions` 上补 `app`、`h5`。直连使用 `/v3/pay/transactions/`，服务商使用 `/v3/pay/partner/transactions/`，各接 `app` 或 `h5`。补齐应用、商户与子商户身份注入和响应模型。
- [x] APP 返回 `prepay_id`，本地按原预支付标识计算 `sign`。覆盖 [iOS 与 Android／鸿蒙的字段差异](https://pay.weixin.qq.com/doc/v3/merchant/4013070351.md)，[服务商调起](https://pay.weixin.qq.com/doc/v3/partner/4013080233.md)分别核对服务商和子商户的 AppID、商户号配对。保留 JSAPI／小程序原返回类型。
- [x] [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md)和[服务商 H5](https://pay.weixin.qq.com/doc/v3/partner/4012738604.md)校验 `scene_info.payer_client_ip` 及 `h5_info.type`，原样交付 `h5_url`。以示例演示回跳，查单或可信回调确认支付结果。
- [x] 每种角色分别跑两条下单、复用查单／关单、支付成功与退款通知。缺少必填项、跨角色输入零发送，下单超时只发一次。A1 后 V3 角色路由由 14 增至 18。

### [A2　验签测试、证书、异常退款](api-supplement-inventory.md#a2) · 6 条

- [x] 双角色先补 [`security.echo`](https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md) 与[测试回调](https://pay.weixin.qq.com/doc/v3/merchant/4015164042.md)，验证敏感字段加解密、出站材料标识与错误密钥处理。再支持[显式下载平台证书](https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md)，验证来源和有效期，交给调用方管理信任。
- [x] 补 `refund.domestic.refunds.applyAbnormalRefund`，按 [直连](https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md)和[服务商](https://pay.weixin.qq.com/doc/v3/partner/4013335389.md)分别核对路径 `refund_id`、正文 `out_refund_no`、服务商 `sub_mchid`。用户卡、商户卡两分支独立测试，卡号和姓名按要求加密。验证状态异常、超时补查、日志脱敏。

### [A3　账单申请和下载](api-supplement-inventory.md#a3) · 5 条及动态下载

- [x] 双角色提供交易和资金账单申请。服务商[交易账单](https://pay.weixin.qq.com/doc/v3/partner/4013080595.md)支持全部或指定子商户，[自身资金账单](https://pay.weixin.qq.com/doc/v3/partner/4013080596.md)与[子商户资金账单](https://pay.weixin.qq.com/doc/v3/partner/4012760249.md)分开处理。后者单独检查权限与加密配置。
- [x] 下载只接受受信响应返回的 URL，保留原始查询串，限制域名、时间、响应大小和解压上限，拒绝重定向。[普通账单](https://pay.weixin.qq.com/doc/v3/merchant/4013071238.md)对请求签名，按申请结果校验文件摘要。[子商户及二级商户账单](https://pay.weixin.qq.com/doc/v3/partner/4014314390.md)逐片校验和解密，按 `bill_sequence` 合并。覆盖链接过期、乱序、缺片、重复、截断、篡改。

### [A4　合单支付](api-supplement-inventory.md#a4) · 12 条

- [x] 直连和服务商均通过 `combineTransactions` 提供 APP、H5、Native、JSAPI／小程序四条下单接口，复用 A1 调起能力。用 `combineTransactions({ combine_out_trade_no })` 查询，调用 `combineTransactions.close` 关闭。分别测试子单退款与原有查退款。
- [x] [直连合单通知](https://pay.weixin.qq.com/doc/v3/merchant/4013421231.md)和[服务商合单通知](https://pay.weixin.qq.com/doc/v3/partner/4013462175.md)与普通支付同为 `TRANSACTION.SUCCESS`、`transaction`。用可信入口指定场景，核对 `combine_mchid`、各子单身份、交易号、状态、金额、币种及去重。加入误投普通支付入口、混入其他子商户的反例。
**阶段验收**　固定路由、动态下载、通知与调起均已离线验证。服务商合单的[查单](https://pay.weixin.qq.com/doc/v3/partner/4013462164.md)和[通知](https://pay.weixin.qq.com/doc/v3/partner/4013462175.md)示例中的商户号与字段定义有出入。SDK 依据字段定义核对 `sub_orders[].mchid` 与 `combine_mchid` 一致，并单独核对 `sub_mchid`。[服务商回显通知](https://pay.weixin.qq.com/doc/v3/partner/4019605946.md)按正文说明，仅在发送加密测试值时预期内层密文。上线前需用授权商户的实际回包核对这些差异、产品权限、应用绑定及有效证书。

## 4. B 阶段 · 常用扩展，86 条

B1 至 B6 共 86 条固定路由已离线通过。表内数量沿用分目录口径，点击批次可查路径和官方正文。

| 批次 | 条数 | 依赖与实施顺序 | 重点验收 |
| --- | ---: | --- | --- |
| [B1 分账](api-supplement-inventory.md#b1) | 19 | 已离线通过。直连 9、服务商 10，含剩余金额、接收方、分账、解冻、回退和账单 | 服务商多一条[最大分账比例](https://pay.weixin.qq.com/doc/v3/partner/4012466864.md)。核对接收方、剩余金额、回退幂等与分账通知。分账账单下载地址按[申请返回的时效](https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md)处理 |
| [B2 商家转账](api-supplement-inventory.md#b2) | 13 | 已离线通过。直连，依赖 A2、A3。双单号查询 → 发起与撤销 → 免确认授权和转账 → 电子回单 | 两种查询标识互斥。覆盖授权撤销、用户确认、异步结果、超时查询、回单未就绪及文件摘要。另补转账与授权通知、客户端调起说明 |
| [B3 特约商户管理](api-supplement-inventory.md#b3) | 11 | 已离线通过。文件和视频上传、进件及双号查询、结算账户、管控查询与不活跃身份核实 | [进件](https://pay.weixin.qq.com/doc/v3/partner/4012719997.md)保留路径尾斜杠。区分媒体标识和 URL，验证敏感字段、申请状态、子商户隔离。另接合作伙伴订阅 |
| [B4 消费者投诉](api-supplement-inventory.md#b4) | 26 | 已离线通过。双角色各 13，含列表、详情、历史、通知地址管理、回复、完结、退款审批、即时服务及图片 | 与 B3 共用上传基础设施。覆盖分页、PUT、无正文 DELETE、图片流、重复通知和他商户投诉单 |
| [B5 V2 分账、短链](api-supplement-inventory.md#b5) | 10 | 已离线通过。分账 9 项覆盖单次、多次、接收方、查询、完结和回退。另补 [Native 短链](https://pay.weixin.qq.com/doc/v2/merchant/4011937195.md) | 分账固定 HMAC-SHA256，4 条 `/secapi/` 请求使用双向证书。短链原串签名再编码传输。[动账通知](https://pay.weixin.qq.com/doc/v2/merchant/4011984273.md)走 V3，复用 B1 的 `original_type=profitsharing` 处理 |
| [B6 委托代扣](api-supplement-inventory.md#b6) | 7 | 已离线通过。V2 增加 APP 预签约、H5 GET、支付中签约、查约、扣款、解约。第七项[预扣费通知](https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md)由商户主动向 V3 发 POST | 公众号签名跳转、小程序和 APP 调起分开验证。增加签解约与扣款通知，覆盖未授权、重复扣款、解约竞态及失败补查。复测共用的查单、关单、退款、账单 |

## 5. C 阶段 · 分产品接入，253 条

C1 至 C9 共完成清单内 253 条，均通过离线验收。共享路由只在首次出现的批次计数，后续产品仍须有独立样例。

| 批次 | 条数 | 拆分及依赖 | 验收要点 |
| --- | ---: | --- | --- |
| [C1 平台商户管理](api-supplement-inventory.md#c1) | 14 | 已离线通过。复用 B3 的上传与结算能力，按接口区分身份。二级商户进件及撤销 5、主体查询与新注销流程 5、修改主体 4 | 区分 `/v3/ecommerce/applyments/` 与特约商户进件，测试注销资格、双号查询、不可逆状态和撤销条件 |
| [C2 平台交易](api-supplement-inventory.md#c2) | 17 | 已离线通过。复用 A1、A4 的普通与合单路径，新增电商分账 8、补差 3、退款及回补 6 | [电商退款](https://pay.weixin.qq.com/doc/v3/partner/4012476892.md)有独立路径。验证补差、回退、垫付、回补余额和交易、退款、分账通知 |
| [C3 平台资金](api-supplement-inventory.md#c3) | 18 | 已离线通过。余额 4、提现及异常文件 9、二级商户资金账单 1、跨境付款 4 | 已验证账户隔离、双号查单、日终提现、退票通知、加密分片、出境补查及购付汇账单。待授权环境核验权限和状态流转 |
| [C4 营销与运营](api-supplement-inventory.md#c4) | 52 | 已离线通过。每角色代金券及图片 16、委托营销 2、智慧商圈 4、支付即服务 4。索引外商家券 6 条另计 | 已覆盖[幂等请求头](https://pay.weixin.qq.com/doc/v3/partner/4012381469.md)、核销和商圈通知、营销专用上传、明细文件校验、人员 PATCH。待授权环境核对产品资格与回调 |
| [C5 品牌与会员](api-supplement-inventory.md#c5) | 43 | 已离线通过。入驻 4、品牌门店与授权 8、连锁分账 9、名片 10、会员 12。索引外会员接口 6 条另计 | 已验证权限、入会、[下单动态](https://pay.weixin.qq.com/doc/v3/partner/4015534755.md)、会员与动账通知、分账和回退。复测两种图片上传和分账账单。待授权环境核对业务状态与回包 |
| [C6 投放与商品券](api-supplement-inventory.md#c6) | 45 | 已离线通过。点金 5、投放计划 5、商品券 35。依赖 C5 的品牌、门店与授权 | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781289.md)与[多次优惠](https://pay.weixin.qq.com/doc/v3/partner/4016434630.md)已分别验证使用模式、批次和批次组、核销、退券、头图和事件。[小程序返回键](https://pay.weixin.qq.com/doc/v3/partner/4012072514.md)已列入示例。待授权环境确认投放限制和回调 |
| [C7 支付分与交通](api-supplement-inventory.md#c7) | 42 | 已离线通过。双角色支付分 12、支付分停车 8、高速手机免密 12，另有服务商及平台商户停车缴费 10 | 已验证授权、入场、扣费、垫资还款、退款和解约。车辆入离场同步为主动请求。[查费回调](https://pay.weixin.qq.com/doc/v3/partner/4024070065.md)需 HTTP 200、JSON 与商户签名，单独测试时限和签名 |
| [C8 医保](api-supplement-inventory.md#c8) | 8 | 已离线通过。直连、伙伴各 4。伙伴分别覆盖服务商、银行和支付机构 | 混合收款、双号查询、[主动通知医保退款](https://pay.weixin.qq.com/doc/v3/partner/4012166534.md)、调起与收款回调。[医保一码付](https://pay.weixin.qq.com/doc/v3/merchant/4026276043.md)已核签约、换码和准入，直连自费复用 V2 付款码，间连走相应收单机构 |
| [C9 微信电子发票](api-supplement-inventory.md#c9) | 14 | 已离线通过。接入、抬头、四行业开票、查票、冲红和取文件，另含索引外 2 条 | 5 类通知及共用回调已验收。[下载发票](https://pay.weixin.qq.com/doc/v3/partner/4015792569.md)使用 30 秒动态链接，按专属规则免签、核 `SM3-Digest`，禁止沿用普通账单的请求头 |

## 6. D 阶段 · 35 条先判断是否接入

D1 已实现 4 条，D2 已实现 24 条、确认下线 2 条，D3 已实现 4 条，D4 已按开发者身份独立实现 1 条。共实现 33 条、下线 2 条。

- [D1 · 4 条](api-supplement-inventory.md#d1)已完成存量适配。[小程序红包](https://pay.weixin.qq.com/doc/v2/merchant/4011937411.md)和[付款到银行卡](https://pay.weixin.qq.com/doc/v2/merchant/4011939805.md)已限制新开通。已覆盖小程序发放、银行卡付款／查询／取公钥，另验红包领取与共用查询。公钥接口限定 `fraud.mch.weixin.qq.com` 和相应证书。
- [D2 · 26 条](api-supplement-inventory.md#d2)已核对。支付有礼双角色 16 条、旧处置地址查询与删除 2 条、平台注销旧流程 6 条通过离线验收。旧处置地址创建、修改已下线。另验 1 份通知的 3 种事件。迁移路径见[存量接口与迁移](../README.md#存量接口与迁移)。
- [D3 · 4 条](api-supplement-inventory.md#d3)已实现并通过离线测试。[开户意愿确认](../README.md#商户开户意愿确认)按渠道商、银行或支付机构身份签名。申请审核通过后逐户核对授权。材料上传的实际资格待联调。
- [D4 · 1 条](api-supplement-inventory.md#d4)。[x402 预下单](https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md)使用开发者身份、专属域名、`/aipay/preorder` 和独立认证。已提供[独立入口](../src/x402/index.ts)，按请求期限及原始结果控制交付。

## 7. 正文引用的配套接口

下表单列本次追踪到的索引外依赖，避免漏掉完成业务流程所需的步骤。它们未计入 401 条。来源限于关联正文，未将全部外链文档递归纳入范围。

| 归属 | 补核项与官方正文 |
| --- | --- |
| B3、C1 | 两批均已实现并离线通过。结算账户选择需要[对私银行](https://pay.weixin.qq.com/doc/v3/partner/4012697583.md)、[对公银行](https://pay.weixin.qq.com/doc/v3/partner/4012697626.md)、[支行](https://pay.weixin.qq.com/doc/v3/partner/4012697673.md)查询。仅限普通服务商，使用原始筛选条件翻页 |
| C4 | [商家券](../examples/busi-favor.ts) 6 条均已实现，与代金券分开。普通商户[建券](https://pay.weixin.qq.com/doc/v3/merchant/4012534855.md)、[用户券列表](https://pay.weixin.qq.com/doc/v3/merchant/4012534963.md)、[详情](https://pay.weixin.qq.com/doc/v3/merchant/4012535011.md)，服务商[建券](https://pay.weixin.qq.com/doc/v3/partner/4012692931.md)、[列表](https://pay.weixin.qq.com/doc/v3/partner/4012693087.md)、[详情](https://pay.weixin.qq.com/doc/v3/partner/4012693103.md) |
| C5、C6 | C5 已完成 6 条固定路由和 2 份通知。C6 的[预发券示例](../examples/product-frontend.ts)需先配置会员优惠活动，积分兑券仍走 C5 流程。[创建会员动态](https://pay.weixin.qq.com/doc/v3/partner/4015336987.md)、[创建会员优惠活动](https://pay.weixin.qq.com/doc/v3/partner/4046372594.md)、[积分兑券回调](https://pay.weixin.qq.com/doc/v3/partner/4015878622.md)与[同步结果](https://pay.weixin.qq.com/doc/v3/partner/4015897268.md)、[积分同步回调](https://pay.weixin.qq.com/doc/v3/partner/4016096820.md)与[同步余额](https://pay.weixin.qq.com/doc/v3/partner/4015897280.md)。[直连](https://pay.weixin.qq.com/doc/v3/merchant/4012551213.md)和[服务商](https://pay.weixin.qq.com/doc/v3/partner/4012729622.md)设置权益均归微信会员卡，独立于名片会员 |
| C9 | 已完成并离线通过。商户自行开票时，先[上传发票文件](https://pay.weixin.qq.com/doc/v3/partner/4015792580.md)，再[插入用户卡包](https://pay.weixin.qq.com/doc/v3/partner/4015792579.md)，与插卡成功通知联合验收 |
| 兼容与工具 | [旧批次转账](https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md)按[升级指引](https://pay.weixin.qq.com/doc/v3/merchant/4015273741.md)隔离在 `transfer.batches`、`transfer.billReceipt` 和 `transferDetail.electronicReceipts`，9 条固定接口、2 种回调及回单下载已补齐。[刷脸](https://pay.weixin.qq.com/doc/v3/merchant/4012647399.md)跳转外部平台，校园刷脸需另核官方契约。[V2 仿真验收](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)由 [V2SandboxClient](../examples/v2-sandbox.ts) 取密钥并隔离三条仿真交易路径 |

## 8. 工程落地与每批验收

### 工程改造清单（按盘点时的代码记录）

| 时点 | 现状与实施动作 |
| --- | --- |
| A1 | [生成器](../scripts/generate.mjs)按 `B<数字>.jsonl` 自动发现操作，当前只接受 `pay.wechatpay.cn` 文档链接，调起样例固定检查 `paySign`。支持这次的 `pay.weixin.qq.com` 官方来源或经核实的同编号映射。按渠道断言 APP 的 `sign`。新增契约可从 `spec/B2.jsonl` 开始，配套更新 [模型](../spec/models.json)、[调起契约](../spec/frontend.jsonl)、[调起实现](../src/frontend/index.ts)与类型导出 |
| A2、A4 | [资源校验](../src/resources/response.ts)按普通交易身份检查字段，[回调解包](../src/callbacks/envelope.ts)要求单层状态值。为测试回调、合单子单及后续分账建立按场景的身份／状态规则，维持现有支付和退款的严格验证。新顶层资源同时接入[客户端](../src/clients/index.ts)和[导出入口](../src/index.ts) |
| A3、B3、B4 | [执行器](../src/core/execute.ts)只接受字符串 GET 参数，其他方法默认 JSON 正文。[解码器](../src/transport/decode.ts)默认平台验签并解析 JSON，[正文](../src/transport/body.ts)默认上限 2 MiB。按操作声明数字与对象查询编码、空正文、文件流、上传签名范围、必需请求头和校验策略。普通 JSON 继续强制验签，动态 URL 与文件单独建模 |
| B5、B6 | [V2 传输](../src/v2/transport.ts)已支持 H5 签约 GET 和 XML 回包，其他接口保持 POST。取公钥时再加受限域名。已配套修改 [V2 参数](../src/v2/params.ts)、[客户端](../src/v2/client.ts)、[生成检查](../scripts/v2-contracts.mjs)与请求样例。V3 预扣费使用 V3 凭据 |
| C1 | [执行器](../src/core/execute.ts)按本次平台证书或公钥加密查询参数，再编码和签名。生成器支持成对查询参数和按可选字段区分提现资料。同步核对进件大整数单号与各资源的角色权限 |
| C2 | [生成器](../scripts/generate.mjs)以固定路由为依据，按产品声明共享路径的参数、身份和回包。合单查单独立核对付款币种，直连与普通服务商的原模型保留。补差按分账开关约束类型和运行时输入 |
| C3 | [账单下载器](../src/resources/bill-download.ts)按申请入口与客户端绑定凭证。平台提现回调复用对应的三类查单响应，公开类型按状态收窄。出境申请和查询使用单独的 64 位商户号校验 |
| C4 | [下载器](../src/resources/bill-download.ts)增加营销明细凭证，上传共用 multipart 编码，委托营销支持幂等头与 JSON 查询对象。[服务人员](../src/resources/smart-guide.ts)支持非空部分更新，商圈增加专用通知应答 |
| C5 | [传输层](../src/transport/requests.ts)在 DELETE 带正文时显式写入字节长度，保留空正文删除行为。[敏感字段](../src/resources/security.ts)按路径加密数组中的开卡资料。[通知](../src/callbacks/envelope.ts)单独处理积分大整数与接收方身份。[入会与动态](../src/resources/brand-frontend.ts)只在本地组装参数 |
| C6 | [请求执行](../src/core/execute.ts)仅从签名身份注入投放通知路径的 `sp_mchid`。[商品券上传](../tests/unit/product-coupon.test.ts)与通用营销图片分开校验，使用文件摘要和元数据签名。[通知](../src/resources/product-notification.ts)核对事件与明文类型。[小程序组件](../src/resources/product-frontend.ts)只组装参数 |
| C7 | [生成器](../scripts/generate.mjs)在境内退款路径下按产品和身份区分 12 个入口。[支付分订单](../src/resources/pay-score.ts)核对服务、商户、收款明细和原单，服务商取消、完结、修改和同步返回 204。[同步查费](../src/callbacks/parking-fee.ts)复用验签解密，独立生成 HTTP 200 商户签名应答，保留异步通知原回复方式 |
| C8 | [执行器](../src/core/execute.ts)按契约将 POST 业务字段放入签名查询串。[医保订单](../src/resources/medical.ts)校验三类费用、支付人、应用和原单。[敏感字段](../src/resources/security.ts)按付款人及亲属路径分别加密。[通知](../src/resources/medical-notification.ts)单独解析金额与时间 |
| C9 | [固定接口](../spec/B20.jsonl)支持 202 空响应和嵌套加密。[上传](../src/resources/partner-media.ts)使用 PDF 快照和 SM3。[动态下载](../src/resources/invoice-download.ts)隔离主机和请求头。[共用回调](../src/callbacks/index.ts)先验签再按事件分流 |
| D1 | [存量红包](../src/v2/mini-red-packet.ts)与[银行卡付款](../src/v2/bank-transfers.ts)分客户端保留已校验的响应原对象。[传输](../src/v2/transport.ts)限定证书域名，[契约校验](../scripts/v2-contracts.mjs)核对来源、身份与独立向量 |
| D2 | [生成器](../scripts/generate.mjs)排除已下线的旧地址写入。[营销](../src/resources/pay-gift.ts)校验活动与名单。[回调](../src/resources/legacy-violation.ts)核对伙伴和子商户。[旧注销与提现](../src/resources/legacy-cancellation.ts)按原单匹配，申请书使用独立上传格式 |
| D3 | [申请校验](../src/resources/opening-application.ts)区分渠道与机构、六类主体与九条加密路径。[编号与响应核验](../src/resources/opening-confirmation.ts)分别处理单号与双号，核对回显商户及原单。[解码](../src/transport/decode.ts)按场景保留 uint64 编号 |
| D4 | [契约检查](../scripts/x402-contract.mjs)单独核对密钥提供方、域名及签名向量。[客户端](../src/x402/client.ts)使用[开发者签名](../src/x402/auth.ts)和[独立 HTTPS 传输](../src/x402/transport.ts)，[请求](../src/x402/preorder.ts)按原渠道及授权期限校验，[响应](../src/x402/response.ts)限定一次交付。新增[入口类型测试](../tests/types/x402.ts)和[示例类型测试](../tests/types/x402-flow.ts) |
| C、D | 现有路由键是 `role + method + path`。先区分同一路径的产品变体和调用资格，再决定是否扩展角色、资源或独立入口。同步查费应答已扩展[通知回复类型](../src/callbacks/index.ts)。加新身份时验证旧用户无需提供新增凭据 |

### 每个可合并改动的完成条件

1. **证据**　从清单选取同一产品的一组操作。核对原文更新日期、调用方、权限、参数位置、主机、成功状态、失败码、幂等条件及通知。为共享路径列出已测变体，遇到文档冲突标注待核原因。
2. **契约**　先在 [tests/fixtures](../tests/fixtures/) 准备独立请求、响应、回调和调起样例，再改 `spec/` 与校验逻辑。至少一组成功、一组平台错误、一组请求校验失败。新增分支各有独立的类型正反例和运行时断言。
3. **资金与身份**　以合成凭据、注入传输和本地回环测试。验证错误身份不发送、响应归属不符拒收、敏感数据不出现在日志中。写操作超时禁止自动重放，示例用原单号查询恢复。通知验签、解密、幂等落库后应答，重复、乱序、错场景均有反例。
4. **交付**　运行以下检查，核对 `src/generated/` 和 `API.md` 仅新增已验收能力。同步更新 README、示例、中文 TSDoc 和 CHANGELOG，确认 ESM、CJS、声明文件及现有入口兼容。

```sh
pnpm api:generate
pnpm api:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:types
pnpm build
pnpm test:pack
```

5. **进度**　独立记录“已实现并离线通过”“已在授权环境联调”“待复核”“暂缓及原因”。每批重跑目录差分，分别更新固定路由、动态下载、回调和调起。保留历史快照，避免用新增页面数推算完成率。

**基线核验**　V2 路由 21、V3 角色路由 14、V3 通知事件契约 8、出站样例 18 组。清单链接与 918 个列表页、4 个补录页一一对应。

**A 阶段核验**　生成检查得到 21 条 V2 路由、41 条 V3 角色路由、12 条通知事件契约、52 组出站样例。430 项自动化测试通过。测试使用合成密钥、注入传输和本地回环服务。类型检查、代码规范、构建与安装包消费测试通过，未发起真实支付、退款或账单申请。
