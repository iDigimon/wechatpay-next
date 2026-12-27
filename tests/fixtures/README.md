# 离线预期

样例于 2026-12-25 至 2026-12-26 对照微信支付普通商户与服务商接口编写，URL 见 spec 和公开 API 索引。所有标识、金额和密钥均为合成数据，测试密钥公开且不具备商户权限。请勿在生产环境使用。打包时排除整个测试目录。

## 业务类与旧路径的对应关系

- [V3 业务类](v3-entities.json)按 446 个操作 ID 记录产品、角色类名和实例方法。生成器用它核对按路径分组的映射，报文测试用它独立选择业务类。两种入口分别运行同一批样例和伙伴权限组合。[动态下载](v3-downloads.json)按客户端角色和申请资源记录文件来源，下载不增加出站操作 ID。
- [V2 业务类](v2-entities.json)记录 44 个普通商户操作、32 个服务商操作和 4 个仿真操作的映射。[正式操作报文](v2-entity-cases.jsonl)区分角色、代扣与普通支付，仿真单独验证。修改映射时应分别复核这些预期和 `spec`，避免从生成产物反推测试数据。

## 2026-12-26 三份目录的复核依据

[普通商户 V3](https://pay.weixin.qq.com/doc/v3/merchant/llms.txt)、[普通商户 V2](https://pay.weixin.qq.com/doc/v2/merchant/llms.txt)和[合作伙伴 V3](https://pay.weixin.qq.com/doc/v3/partner/llms.txt)合计 1,728 篇。先检查全目录，再从 918 份 API 列表正文及 4 份合作伙伴补录正文取出下表编号。[目录快照](official-catalog.json)保留三个索引文件的 SHA-256、页数和 922 个编号。每个编号只计入一个主类别。替换索引时先单独检查新增、删除和移动的链接，再逐页修订预期。测试离线读取，不依赖本地计划文件或实时网络。

| 目录 | 全部正文 | 固定请求 | 入站 | 调起与参数 | 动态下载 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 普通商户 V3 | 592 | 191 | 40 | 39 | 13 |
| 普通商户 V2 | 187 | 81 | 14 | 7 | 0 |
| 合作伙伴 V3 | 949 | 411 | 59 | 51 | 16 |
| 合计 | 1,728 | 683 | 113 | 97 | 29 |

**出站。** [V3 参数表](v3-outbound-pages.jsonl)由官方 Markdown 的请求与应答表整理，同一操作且字段表完全一致的页面共用一行。按目录取 `docs` 编号拼接正文 URL，`v3.papay.notify` 取 V2 普通商户目录。600 个原计划页加 26 个关联页，共 626 页、447 组、446 个操作。另有 [x402](x402.json) 独立验证，[两项下线操作](../../spec/retired-v3.jsonl)不得生成。用 [V3 逐页检查](../contracts/v3-outbound-pages.test.ts)核对请求方式、路径、状态、角色和字段。使用 [伙伴权限测试](../contracts/partner-roles.test.ts)验证每条伙伴操作的六种身份。

- `path`、`query`、`body`、`form`、`response` 区分位置，键名中的点表示嵌套，末尾问号表示该表列为选填。值保留原文类型及长度。请求头、回调和纯文件内容分别验证。按来源页累计 5,686 个请求字段和 12,659 个应答字段。
- 除普通配置注入外，128 次请求字段出现有专门处理。合单和分账身份 22 次，SDK 生成的文件元数据 50 次，服务商商圈专用字段 3 次，旧费率 1 次，营销暂未开放或由平台产生的字段 44 次，非普通会员卡字段 7 次，高速解约 1 次。最后一项按[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4070029516.md)要求传 `openid`、`contract_no` 和 `sub_mchid`。[停车入场](https://pay.weixin.qq.com/doc/v3/partner/4054257726.md)要求传实际车型。
- [字段差异表](v3-field-differences.jsonl)按父模型和字段记载静态必填性或长度不同的 168 项。覆盖 243 次必填差异与 94 次长度差异，两个统计可重叠。`sdkRequired` 仅代表基础模型，二选一、状态条件、查询分支及业务约束还由类型和运行时校验。长度需区分明密文、固定格式及专页正文，例如 [支付分返回包](https://pay.weixin.qq.com/doc/v3/partner/4013138534.md)按正文限制为 300。平台证书两个时间按 RFC3339 示例处理。新增差异必须先复查对应原文和正反例，不能将生成代码反向复制为文档预期。

**通知。** [V3 逐页映射](callback-docs.jsonl)按身份、事件、信封、明文及应答方式分为 61 组。原分类的 99 页加两份高速指引和三篇索引外通知共 104 页。54 个场景、89 组事件契约，事件名称可跨场景重复。常规 204 共 97 页，商圈 200 JSON 共 6 页，停车查费 200 签名响应 1 页。停车扣费分别校验信封及明文的 `create_time`。新增两种[批次终态](https://pay.weixin.qq.com/doc/v3/merchant/4012269028.md)，完成和关闭分开校验，测试使用合成 RSA 签名与 AES-GCM 密文。

**调起和动态下载。** [V3 调起与下载表](v3-launch-pages.jsonl)覆盖 90 份调起与 29 份动态下载原文，另有 79 份签名指引、关联申请、跳转和存量回单资料。`supplement` 标记补充页，`entry` 对应公开方法或示例，`via` 指明签发文件凭据的操作。关联文档可能同时出现在出站表，不能再加到原计划页数中。[JS-SDK 独立向量](choose-wx-pay.jsonl)用合成私钥离线签名，对比直连、服务商应用和子应用的 `timestamp` 与签名原文。

**V2。** [V2 目录](v2-inventory.jsonl)保留 102 个编号。80 页映射 36 条 V2 出站路由，13 页映射 4 种 XML 通知，7 页为调起，另外两页由 V3 预扣费通知与分账动账接收处理。[单品优惠](v2-item-discount.json)核对版本、商品行、门店、付款金额及优惠项。[仿真向量](v2-sandbox.json)独立核对四个隔离路径、签名、测试密钥和异常头。根据[仿真正文](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)及[撤销专页](https://pay.weixin.qq.com/doc/v2/merchant/4011937361.md)使用 `/xdc/apiv2sandbox` 前缀和撤销路径，不沿用附件中旧前缀、误指付款码的备用撤销地址、重复 XML 字段或冲突金额。

## 请求、通知与签名向量

- `contracts.jsonl` 独立列出路径、身份、认证、应答与重试。`routes.jsonl` 的 default 是基准场景，另覆盖小程序和按交易号退款。成功与失败正文在测试端签名，错误消息为合成文本。
- `vectors.json` 和 `frontend.jsonl` 使用 Python cryptography 50.0.0 独立生成。RSA 2048 位测试密钥，PKCS#1 v1.5 与 SHA-256。按[请求签名](https://pay.wechatpay.cn/doc/v3/merchant/4012365337)、[JSAPI](https://pay.wechatpay.cn/doc/v3/merchant/4012791857)和[小程序](https://pay.wechatpay.cn/doc/v3/merchant/4012791898)分别构造带末尾 LF 的 UTF-8 串。固定时间、随机数、签名原文和 Base64 签名均可独立核对。
- [APP 调起](https://pay.weixin.qq.com/doc/v3/merchant/4013070351.md)的签名串按 AppID、时间戳、随机串、原始预支付标识逐行拼接。iOS 样例使用普通商户身份，Android 样例使用子商户应用和商户号，两组均使用合成商户私钥签名。
- `callback_samples.jsonl` 中的 raw 是 Python 序列化的原始通知。按[支付通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791861)与[退款通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791865)，用 AESGCM.encrypt 生成含 16 字节认证标签的密文，对时间戳、随机串、原文三行签名。invalidRaw 只多一个空格。该差异必须使验签失败。无关联数据的场景按空字节处理。
- 两种查单的 [微信支付订单号](https://pay.wechatpay.cn/doc/v3/merchant/4012791858) 与 [商户订单号](https://pay.wechatpay.cn/doc/v3/merchant/4012791859) 规则不同。前者返回 scene_info 时要求 device_id，后者可缺失。未支付响应允许缺少付款信息。退款与查单均要求恰好一个原订单标识。对照 SDK 不替代接口依据。

- 服务商请求以服务商身份签名，两种查单的查询串都含 `sp_mchid`、`sub_mchid`。退款申请在正文传 `sub_mchid`，退款查询在查询串传。调起向量使用子商户 AppID 和服务商测试私钥。[支付](https://pay.wechatpay.cn/doc/v3/partner/4012085146)和[退款](https://pay.wechatpay.cn/doc/v3/partner/4012085298)回调使用独立 nonce，同名事件分别验证场景和商户身份。

- `v3-resources.jsonl` 独立列出 V3 响应与通知的模型、分类和关键字段的必填性。
- [直连合单](https://pay.weixin.qq.com/doc/v3/merchant/4013421231.md)和[服务商合单](https://pay.weixin.qq.com/doc/v3/partner/4013462175.md)通知使用与普通支付相同的事件名和关联数据，分别以独立 nonce 生成。直连样例包含两家参与商户，服务商样例包含两家子商户。首笔商品单与对应角色的退款样例共用交易号和金额，用于验证按商品单退款和查退款。
- 2026-12-26 新增的[平台证书](https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md)与[回显通知](https://pay.weixin.qq.com/doc/v3/partner/4019605946.md)样例用 Python cryptography 50.0.0 生成。证书使用 AES-256-GCM 和关联数据 `certificate`。服务商通知内层使用 RSAES-OAEP（SHA-1、MGF1）加密测试明文，直连样例省略内层可选密文。
- 分账样例覆盖直连 9 条、服务商 10 条。请求正文按加密前的业务值记录。测试端独立解密并核对姓名、签名和密钥标识，响应样例覆盖部分关闭、回退与解冻。分账账单以解压后的合成文件计算 SHA-1，校验签名时间起算的 30 秒期限。
- [直连](https://pay.weixin.qq.com/doc/v3/merchant/4012289679.md)和[服务商](https://pay.weixin.qq.com/doc/v3/partner/4012075216.md)分账动账向量由 Python cryptography 生成。接收方商户号与发起方分离，关联数据为 `profitsharing`。用不同摘要和本地单号验证分账与回退两种方向。
- 商家转账共 13 条路由、28 组出站样例。覆盖常规和授权后转账复用查单路径、撤销和解约空正文、显式布尔查询、两种单号申请及查询回单。下载测试独立计算原始文件的 SHA256、SM3 或 SHA1，校验 600 秒过期边界。
- `transfer-launches.jsonl` 对收款和授权分别记录微信内网页与小程序、Android、iOS、鸿蒙参数。原生查询串由 Python urllib.parse 独立编码，含加号、斜线、等号、百分号及分隔符。调起无需商户支付签名。
- [转账终态](https://pay.weixin.qq.com/doc/v3/merchant/4012712115.md)和[授权生效及关闭](https://pay.weixin.qq.com/doc/v3/merchant/4014512908.md)使用 Python cryptography 制作独立签名与密文，原始类型为 `mch_payment`。分别按 `mch_id` 和 `appid` 验证归属。
- [商户开户意愿确认](../../spec/B22.jsonl)的 16 组请求分别覆盖 7 组资料提交、3 组撤销、3 组审核查询和 3 组授权查询。提交核对六类主体、三类签名身份和九个加密路径。单号和双号按专页及[撤销示例](https://pay.weixin.qq.com/doc/v3/partner/4012697627-curl.md)区分路径与查询串。另验 uint64 上界、204 空响应、八种审核状态与两种授权状态。未放宽 B9 上传权限。
- [存量接口](../../spec/B21.jsonl)共 24 条，支付有礼 22 组请求、旧处置通知地址 2 组、旧版注销与提现 10 组。核对双角色、空正文、专用上传摘要和四类收款人。旧处置回调 3 组独立向量覆盖两种原始类型、时间格式及重复和乱序处理。另有 [2 条明确下线的接口](../../spec/retired-v3.jsonl)，只记录依据，生成器拒绝把对应请求加入可调用路由。
- [微信电子发票](../../spec/B20.jsonl)覆盖 16 条普通服务商路由。邀请使用重复查询键并解密操作员，四行业开票和插卡还原嵌套密文，上传对照独立 SM3 摘要、PDF 字节与 meta 原文。六种 202 响应必须验签且正文为空。[下载向量](invoice-download.json)独立核对动态地址及二进制摘要。五类通知用合成凭据生成，分别验证独立入口与共用回调。
- [医保支付](../../spec/B19.jsonl)的 40 组出站样例分别覆盖普通商户、服务商、银行及支付机构。每种身份按纯自费、纯医保亲情付、混合三种类型验证创单和双号查询，另验一组退款通知。还原付款人和亲属姓名、证件摘要，检查 `mix_trade_no` 随查询串签名。退款按正文中的分项合计校验，官方 cURL 中的总额与分项冲突。
- [医保调起](medical-frontend.jsonl)按三种模式、两种渠道、三种支付类型独立生成 18 组参数。自费签名以固定测试凭据和 Python cryptography 50.0.0 验证。两组[混合收款成功通知](../unit/medical-notifications.test.ts)独立检查应用、原单、分项状态及大整数金额。
- [支付分与交通](../../spec/B18.jsonl)共 42 条新增接口及 [12 个退款入口](../../spec/traffic-refunds.jsonl)。145 组样例包括支付分订单 30 组、高速及停车 61 组、停车缴费 35 组、退款 19 组。[身份矩阵](../unit/traffic-roles.test.ts)核对 22 个直连和 32 个伙伴操作，包含共用退款路径。每种伙伴身份均逐条测试，不允许调用方覆盖签名身份。
- [支付分调起](pay-score-frontend.jsonl)按两种身份分别验证确认、详情各六种客户端入口，详情页用固定时间、随机串及测试 APIv2 密钥核对 HMAC-SHA256。[交通调起](traffic-frontend.jsonl)覆盖签约、开通和还款共 12 组。另有 31 组[异步通知](../unit/traffic-notifications.test.ts)和 1 组[同步查费](../unit/parking-fee.test.ts)独立加密签名向量。查费应答由测试端重新构造五行签名串，验证 POST、原始路径、毫秒预算和多次缴费。
- [投放与商品券](../../spec/B17.jsonl)共 45 条接口，110 组请求预期。点金和投放 22 组、商品券与头图 33 组、批次和批次组 33 组、用户券和券组 22 组。[身份矩阵](../unit/product-roles.test.ts)逐项核对 270 种角色组合，另测服务商路径注入、空正文终止、专用上传签名、批次与阶梯规则、续页和重复核销。
- [通知专项](../unit/product-notifications.test.ts)验证三个由 Python cryptography 独立签名加密的向量，区分审核与投放状态、逐张领券与图片结果。[`product-frontend.jsonl`](product-frontend.jsonl)包含两种模式下的领券与核销组件参数。[点金测试](../unit/delivery-plan.test.ts)覆盖小程序返回键的显示、隐藏及页面卸载。
- [品牌与会员](../../spec/B16.jsonl)共 49 条路由、86 组出站样例。入驻、名片、门店与授权 34 组，名片会员 29 组，连锁分账 19 组，微信会员卡权益 4 组。[身份矩阵](../unit/brand-roles.test.ts)覆盖 289 种组合。另测[图片及分账账单](../unit/brand-assets.test.ts)的共享路径。
- [品牌通知](../unit/brand-notifications.test.ts)用 Python cryptography 独立生成 5 组签名和密文，覆盖开卡、删卡、积分兑券、同步余额和接收方动账。[`brand-frontend.jsonl`](brand-frontend.jsonl)分别固定小程序、公众号 H5 和两种下单附加数据的预期结果。
- [营销与运营](../../spec/B15.jsonl)共 58 个接口、82 组样例。代金券 32 组、营销图片 2 组、明细申请 4 组、委托营销 8 组、商家券 10 组、商圈及支付即服务 26 组。[权限矩阵](../unit/marketing-roles.test.ts)独立检查 203 个组合。上传只签 meta，幂等值按 `idempotencyKey` 比对请求头，服务人员的 `encryptedQuery` 和 `encryptedFields` 解密后逐项核对。
- [核销和商圈通知](../unit/marketing-notifications.test.ts)使用 8 组独立签名和加密的合成向量，覆盖 204 与 200 JSON 两种应答。`marketing-launches.jsonl` 按直连、伙伴的插件和 H5 四份文档生成独立 HMAC-SHA256 预期值。[发券测试](../unit/marketing-launches.test.ts)固定时钟，对照签名、零起始字段及 H5 领取时间。
- 平台收付通资金接口共 31 组出站样例，包括余额 7 组、提现 8 组、账单 9 组、资金出境 7 组。[新增契约](../../spec/B14.jsonl)和[账单共用路径](../../spec/ecommerce-bills.jsonl)分别覆盖 18 条与 3 条操作。按[身份矩阵](../unit/ecommerce-bills.test.ts)检查六种合作伙伴资格。下载时另用[动态密文](../unit/v3-bills.test.ts)验证汇总资金账单分片乱序、损坏清理和拼接。
- [提现通知](https://pay.weixin.qq.com/doc/v3/partner/4013049135.md)的 `MCHWITHDRAW.CHANGE` 采用与对应查单相同的明文结构。[专项用例](../unit/ecommerce-withdrawal-notification.test.ts)核对平台与二级商户归属、普通和日终预约的金额与状态、重复通知和成功后的退票。
- 平台收付通交易共 44 组出站样例。`spec/ecommerce-payments.jsonl` 引用 13 条既有路径并指定场景资格、平台参数和合单查单模型，普通支付与合单各增加一组小程序样例。另有电商分账 14 组、补差 5 组、退款及回补 10 组，覆盖回退出资、双号查询、异常退款和平台垫付。签名覆盖实际密文，测试逐一解密核对接收方姓名和银行卡等信息。
- 电商普通支付、合单、分账动账及退款通知使用独立的 `partner_ecommerce_*` 场景。6 个事件样例使用 Python cryptography 按合成密钥加密及签名。普通支付、合单和分账动账有相同的事件名，分别核对平台、子单或收款商户。退款成功、关闭与异常按事件校验状态。见[通知专项](../unit/ecommerce-notifications.test.ts)。
- 平台收付通商户管理 14 条固定路由、21 组出站样例。进件 5 条、注销与主体查询 5 条、修改主体 4 条。按 `partnerTypes` 逐一验证合作伙伴身份。进件和修改主体的撤销均使用无正文 POST。测试中的 `encryptedFields` 按数字下标定位数组，`encryptedQuery` 以明文预期值核对查询串中已加密的证件号。测试端核对包含密文的请求签名，并用合成私钥解密比对。SDK 运行时不读取本组样例。
- 进件汇款验证的姓名和卡号由 `tests/unit/ecommerce-applications.test.ts` 另用测试商户公钥加密。覆盖大整数申请单号、不同主体类型、驳回补签、撤销终态。注销与主体修改专项覆盖商户授权、材料、银行账户、受益人、条件字段、重复申请、状态冲突和失败补查。
- 特约商户管理 11 条固定路由和 3 条配套银行查询，合计 22 组出站样例。`partnerTypes` 列出允许的身份，样例的 `partnerType` 省略时为普通服务商。结算的三条路由各测普通服务商和平台商户。`encryptedFields` 记录敏感字段路径，测试使用平台模拟私钥逐项解密，与合成明文比对。
- 上传样例 `multipart` 记录文件媒体类型，`params.file` 用 Base64 保存测试字节，`body` 保存独立计算的签名元数据。测试在 HTTP 端拆解表单，核对文件字节、文件名、摘要与 meta 签名。另有[合作伙伴订阅](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md)的签名和密文向量，覆盖子商户绑定与管控业务单号。
- 消费者投诉共 26 条路由、32 组出站样例和 4 组通知向量。查询测试另用商户模拟公钥加密联系方式，验证平台签名和整页归属通过后才能解密。即时服务覆盖六种消息块，审批分别测同意与拒绝。通知使用 Python cryptography 生成独立签名及密文，区分新建与状态变化。
- 投诉图片样例的 `binary` 为媒体类型，`success.base64` 保存原始图片字节。按[图片验签说明](https://pay.weixin.qq.com/doc/v3/merchant/4013053249.md)验证下载无签名、二进制签名和部分签名头。回环测试按 HTTP 方法区分 POST、PUT 和空正文 DELETE，检查断连及 307、421 不重发写请求。
- `v2-contracts.jsonl` 单独维护 41 个操作的路径、字段注入、证书、签名和必填响应字段，禁止从生成路由反向生成。生成检查与 `tests/v2-helpers.ts` 的路由样例共用预期路径和证书要求。`tests/contracts/v2.test.ts` 对每个成功样例逐项删除必填字段，并在需要时重新签名。
- [小程序红包](v2-mini-red-packet.jsonl)覆盖发放与复用查单，包含签名前字段、业务失败、无效输入和回包。[领取向量](v2-mini-red-packet-launches.jsonl)固定时间与随机串，按[签名规则](https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md)核对单次编码和小写 MD5。
- [银行卡付款](v2-bank-transfers.jsonl)覆盖取钥、付款及查单。测试以 `vectors.json` 的合成 RSA 密钥核实两项随机密文和签名，独立核对收款人摘要、退票、原单补查和证书分流。查询保留官方示例中的中文“处理中”，其余未知状态拒绝交付。
- `v2-sharing.jsonl` 为 9 个 V2 分账接口和 1 个 Native 短链接口分别提供请求及成功回包。接收方请求用结构化值，XML 响应保留 JSON 字符串。生成器核对身份字段和单层状态码，测试端另行签名并验证平台错误、超时不重放及短链编码时机。动账通知沿用 V3 合成凭据，在 `tests/unit/sharing-notifications.test.ts` 按分账与回退原单构造并验签解密。
- `v2-papay.jsonl` 独立记录 6 条 V2 委托代扣请求、成功回包、无效参数与业务失败。H5 以 GET 发送，按解码后的原值核对签名，使用本地 HTTPS 复核无重定向、无客户端证书和空请求体。其余 5 条使用 XML POST。
- `v2-papay-launches.jsonl` 的 7 组向量覆盖公众号跳转、小程序、APP 新版与旧版 iOS、Android 调起。`v2-papay-notifications.jsonl` 的 4 组原始 XML 与预期字段覆盖 ADD、DELETE、扣款 SUCCESS 和 FAIL。合成 V2 凭据见 `tests/v2-helpers.ts`。
- 预扣费通知虽列在 V2 目录，仍以 `v3.papay.notify` 进入 `contracts.jsonl` 与 `routes.jsonl`。两组样例覆盖省略持续时间、指定天数、签名 HTTP 204 空响应与协议不存在、重复通知错误。
- V2 [签名向量](https://pay.wechatpay.cn/doc/v2/merchant/4011985891)在 `tests/unit/v2.test.ts`。测试端独立构造签名和退款密文，通知用例在 `tests/unit/v2-notifications.test.ts`。`tests/transport/v2.test.ts` 在本地 HTTPS 回环服务上检查客户端证书隔离。

- [x402 预下单](x402.json)的密钥专用于离线测试，与商户和微信支付平台测试密钥独立。按[开发者签名指引](https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md)用 Python 序列化三种支付标识，用 OpenSSL 生成合成 RSA 2048 位密钥，再以 SHA-256 和 PKCS#1 v1.5 对含末尾 LF 的五行原文签名。[签名测试](../unit/x402-auth.test.ts)逐字节核对正文、签名串和完整的 `SKILLHUB-SHA256-RSA2048` 认证头。成功和系统错误样例均为合成 JSON，未使用商户协议的响应签名。

这些文件只作为测试预期。构建、测试和验包无需 Python 或外部商户服务。
