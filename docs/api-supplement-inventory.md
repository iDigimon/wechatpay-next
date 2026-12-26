# 微信支付接口补充清单

[返回补充计划](api-supplement-plan.md) · [查看已生成 API](../API.md) · 2026-12-26 · `29dc7e1`

[查看本轮补录](#本轮补录) · [核对 922 个原计划编号](../tests/fixtures/official-catalog.json) · [查看字段差异说明](../tests/fixtures/README.md)

本页保留初始盘点。A1 至 A4 的 27 条、B1 的 19 条、B2 的 13 条、B3 的 11 条、B4 的 26 条、B5 的 10 条、B6 的 7 条、C1 的 14 条、C2 的 17 条、C3 的 18 条、C4 的 52 条、C5 的 43 条、C6 的 45 条、C7 的 42 条、C8 的 8 条、C9 的 14 条、D1 的 4 条、D2 的 24 条、D3 的 4 条和 D4 的 1 条共 399 条固定路由已于 2026-12-26 实现并通过离线验收。D2 另有 2 条已明确下线。原清单 431 条中已实现 429 条（含基线 30 条），无待评估固定路由，详见[计划中的进度与验收记录](api-supplement-plan.md)。

按计划批次列出 **431 条固定路由记录** 和 **239 个其他页面**。固定路由按目录、HTTP 方法和原始路径模板去重。每行的链接指向同一操作的全部来源，包含不同产品、渠道和角色变体。实施时逐个核对变体。

- **S** 列出命中仓库的 30 条路由，供回归。**A、B、C、D** 分别表示优先补齐、常用扩展、专项接入、条件评估。只有固定路由表参与缺口计数。
- **身份**按正文标注。直连、V2 分属普通商户的两个目录。服务商指普通服务商，平台指平台商户，从业机构含银行、支付机构。多页合并时取并集，具体资格以所选页面为准。其他页面的“伙伴”仅标示来源。
- **官方正文**列中，单篇显示文档编号，多篇按渠道或场景链接。“合”表示合单，“平台”表示平台收付通。V2→V3 标出在 V2 目录下采用 V3 协议的能力。
- **动态下载、入站、调起与参数**按场景聚合。下载 URL 来自上一步的响应。包含说明页或已有能力的表格只要求补齐未覆盖的部分。

| 批次 | 范围 | V3 普通 | V2 普通 | V3 伙伴 | 固定合计 | 其他页 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [S](#s) | 现有路由与需要补测的变体 | 7 | 16 | 7 | 30 | 52 |
| [A1](#a1) | APP 与 H5 收款 | 2 | 0 | 2 | 4 | 4 |
| [A2](#a2) | 签名验签测试、平台证书与异常退款 | 3 | 0 | 3 | 6 | 2 |
| [A3](#a3) | 交易账单与资金账单 | 2 | 0 | 3 | 5 | 22 |
| [A4](#a4) | 合单支付 | 6 | 0 | 6 | 12 | 20 |
| [B1](#b1) | 普通商户与服务商分账 | 9 | 0 | 10 | 19 | 4 |
| [B2](#b2) | 商家转账、授权与电子回单 | 13 | 0 | 0 | 13 | 11 |
| [B3](#b3) | 特约商户进件、结算与经营状态 | 0 | 0 | 11 | 11 | 1 |
| [B4](#b4) | 消费者投诉与凭证 | 13 | 0 | 13 | 26 | 2 |
| [B5](#b5) | V2 分账与 Native 短链接 | 0 | 10 | 0 | 10 | 1 |
| [B6](#b6) | 委托代扣与预扣费通知 | 0 | 7 | 0 | 7 | 5 |
| [C1](#c1) | 平台收付通进件、主体与注销新流程 | 0 | 0 | 14 | 14 | 0 |
| [C2](#c2) | 平台收付通交易、分账、补差与退款 | 0 | 0 | 17 | 17 | 14 |
| [C3](#c3) | 平台收付通账户、账单与跨境付款 | 0 | 0 | 18 | 18 | 3 |
| [C4](#c4) | 代金券、委托营销、智慧商圈与支付即服务 | 26 | 0 | 26 | 52 | 12 |
| [C5](#c5) | 品牌、门店、连锁分账、商家名片与会员 | 0 | 0 | 43 | 43 | 6 |
| [C6](#c6) | 点金、投放计划与商品券 | 0 | 0 | 45 | 45 | 10 |
| [C7](#c7) | 微信支付分、停车与高速免密 | 16 | 0 | 26 | 42 | 53 |
| [C8](#c8) | 医保支付 | 4 | 0 | 4 | 8 | 9 |
| [C9](#c9) | 微信电子发票 | 0 | 0 | 14 | 14 | 6 |
| [D1](#d1) | V2 存量红包与银行卡付款 | 0 | 4 | 0 | 4 | 1 |
| [D2](#d2) | 支付有礼、处置通知与平台注销旧流程 | 8 | 0 | 18 | 26 | 1 |
| [D3](#d3) | 渠道商及从业机构开户意愿确认 | 0 | 0 | 4 | 4 | 0 |
| [D4](#d4) | AI 支付 x402 | 1 | 0 | 0 | 1 | 0 |
| **合计** | **含 S** | **110** | **37** | **284** | **431** | **239** |

## S

**现有路由与需要补测的变体** · 30 条固定路由

| 身份 | 操作 | 方法与路径 | 现有方法 | 官方正文 |
| --- | --- | --- | --- | --- |
| 直连 | JSAPI／小程序下单 | `POST /v3/pay/transactions/jsapi` | `pay.transactions.jsapi` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791856.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791897.md) |
| 直连 | 微信支付订单号查询订单 | `GET /v3/pay/transactions/id/{transaction_id}` | `pay.transactions({ transaction_id })` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791858.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070354.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791837.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791879.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791899.md) |
| 直连 | 商户订单号查询订单 | `GET /v3/pay/transactions/out-trade-no/{out_trade_no}` | `pay.transactions({ out_trade_no })` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791859.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070356.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791838.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791880.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791900.md) |
| 直连 | 关闭订单 | `POST /v3/pay/transactions/out-trade-no/{out_trade_no}/close` | `pay.transactions.close` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791860.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070360.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791839.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791881.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791901.md) |
| 直连 | 退款申请 | `POST /v3/refund/domestic/refunds` | `refund.domestic.refunds.create` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791862.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070371.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810597.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791883.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791903.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421249.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012556524.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421148.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421340.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421410.md) [退款](https://pay.weixin.qq.com/doc/v3/merchant/4013071036.md) [高速](https://pay.weixin.qq.com/doc/v3/merchant/4071039135.md) [支付分](https://pay.weixin.qq.com/doc/v3/merchant/4012587971.md) [停车](https://pay.weixin.qq.com/doc/v3/merchant/4012557131.md) |
| 直连 | 查询单笔退款（通过商户退款单号） | `GET /v3/refund/domestic/refunds/{out_refund_no}` | `refund.domestic.refunds.get` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791863.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070374.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810601.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791884.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791904.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421261.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012556587.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421156.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421346.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421421.md) [退款](https://pay.weixin.qq.com/doc/v3/merchant/4013071041.md) [高速](https://pay.weixin.qq.com/doc/v3/merchant/4071039243.md) [支付分](https://pay.weixin.qq.com/doc/v3/merchant/4012587973.md) [停车](https://pay.weixin.qq.com/doc/v3/merchant/4012557161.md) |
| 直连 | Native下单 | `POST /v3/pay/transactions/native` | `pay.transactions.native` | [4012791877](https://pay.weixin.qq.com/doc/v3/merchant/4012791877.md) |
| V2 | 付款码支付 | `POST /pay/micropay` | `pay.microPay` | [4011937125](https://pay.weixin.qq.com/doc/v2/merchant/4011937125.md) |
| V2 | 查询订单 | `POST /pay/orderquery` | `pay.orderQuery` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011937320.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935215.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936582.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011937343.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937309.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941128.md) [委托代扣](https://pay.weixin.qq.com/doc/v2/merchant/4011987538.md) |
| V2 | 撤销订单 | `POST /secapi/pay/reverse` | `secapi.pay.reverse` | [4011937361](https://pay.weixin.qq.com/doc/v2/merchant/4011937361.md) |
| V2 | 申请退款 | `POST /secapi/pay/refund` | `secapi.pay.refund` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011937624.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935217.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936911.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939427.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937424.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941262.md) [委托代扣](https://pay.weixin.qq.com/doc/v2/merchant/4011987741.md) |
| V2 | 查询退款 | `POST /pay/refundquery` | `pay.refundQuery` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011939577.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935218.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936961.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939583.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937471.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941316.md) [委托代扣](https://pay.weixin.qq.com/doc/v2/merchant/4011987766.md) |
| V2 | 下载交易账单 | `POST /pay/downloadbill` | `pay.downloadBill` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011939627.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935219.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936993.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939651.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937545.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941399.md) [委托代扣](https://pay.weixin.qq.com/doc/v2/merchant/4011987833.md) |
| V2 | 下载资金账单 | `POST /pay/downloadfundflow` | `pay.downloadFundFlow` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011939779.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935220.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011937075.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939788.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937603.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941526.md) |
| V2 | 交易保障 · 补直连单笔 | `POST /payitil/report` | `payitil.report` | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011939966.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935222.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011937189.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939933.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011939423.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941654.md) |
| V2 | 付款码查询openid | `POST /tools/authcodetoopenid` | `tools.authCodeToOpenId` | [4011940944](https://pay.weixin.qq.com/doc/v2/merchant/4011940944.md) |
| V2 | 统一下单 | `POST /pay/unifiedorder` | `pay.unifiedOrder` | [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935214.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936530.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011936987.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937163.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011940985.md) |
| V2 | 关闭订单 | `POST /pay/closeorder` | `pay.closeOrder` | [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935216.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011936618.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011937627.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011937390.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941206.md) [委托代扣](https://pay.weixin.qq.com/doc/v2/merchant/4011987803.md) |
| V2 | 普通红包发放 | `POST /mmpaymkttransfers/sendredpack` | `mmpaymkttransfers.sendRedPack` | [4011974053](https://pay.weixin.qq.com/doc/v2/merchant/4011974053.md) |
| V2 | 查询红包记录 | `POST /mmpaymkttransfers/gethbinfo` | `mmpaymkttransfers.getHbInfo` | [现金红包](https://pay.weixin.qq.com/doc/v2/merchant/4011981612.md) [小程序红包](https://pay.weixin.qq.com/doc/v2/merchant/4011937431.md) |
| V2 | 订单附加信息提交接口 | `POST /cgi-bin/mch/customs/customdeclareorder` | `cgiBin.mch.customs.customDeclareOrder` | [4011985151](https://pay.weixin.qq.com/doc/v2/merchant/4011985151.md) |
| V2 | 订单附加信息查询接口 | `POST /cgi-bin/mch/customs/customdeclarequery` | `cgiBin.mch.customs.customDeclareQuery` | [4011985273](https://pay.weixin.qq.com/doc/v2/merchant/4011985273.md) |
| V2 | 订单附加信息重推接口 | `POST /cgi-bin/mch/newcustoms/customdeclareredeclare` | `cgiBin.mch.newCustoms.customDeclareRedeclare` | [4011985318](https://pay.weixin.qq.com/doc/v2/merchant/4011985318.md) |
| 服务商、平台 | JSAPI／小程序下单 | `POST /v3/pay/partner/transactions/jsapi` | `pay.partner.transactions.jsapi` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012738519.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012759974.md) [平台·JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012714678.md) [平台·小程序](https://pay.weixin.qq.com/doc/v3/partner/4012714911.md) |
| 服务商、平台 | 微信支付订单号查询订单 | `GET /v3/pay/partner/transactions/id/{transaction_id}` | `pay.partner.transactions({ sub_mchid, transaction_id })` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012738964.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080234.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012738969.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012738971.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012738973.md) [平台·普通](https://pay.weixin.qq.com/doc/v3/partner/4012760565.md) |
| 服务商、平台 | 关闭订单 | `POST /v3/pay/partner/transactions/out-trade-no/{out_trade_no}/close` | `pay.partner.transactions.close` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739019.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080236.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759669.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759725.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760108.md) [平台·普通](https://pay.weixin.qq.com/doc/v3/partner/4012760574.md) |
| 服务商、平台 | 商户订单号查询订单 | `GET /v3/pay/partner/transactions/out-trade-no/{out_trade_no}` | `pay.partner.transactions({ sub_mchid, out_trade_no })` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739008.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080235.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759661.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759714.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760115.md) [平台·普通](https://pay.weixin.qq.com/doc/v3/partner/4012760568.md) |
| 服务商 | 申请退款 | `POST /v3/refund/domestic/refunds` | `refund.domestic.refunds.create` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739034.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080238.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759673.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759727.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760121.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462183.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012760207.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462113.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462256.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462579.md) [退款](https://pay.weixin.qq.com/doc/v3/partner/4013080625.md) [高速](https://pay.weixin.qq.com/doc/v3/partner/4071039590.md) [支付分](https://pay.weixin.qq.com/doc/v3/partner/4013138987.md) [停车](https://pay.weixin.qq.com/doc/v3/partner/4012760545.md) |
| 服务商 | 查询单笔退款（按商户退款单号） | `GET /v3/refund/domestic/refunds/{out_refund_no}` | `refund.domestic.refunds.get` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739043.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080239.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759680.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759733.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760128.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462188.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012760226.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462116.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462260.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462581.md) [退款](https://pay.weixin.qq.com/doc/v3/partner/4013080626.md) [高速](https://pay.weixin.qq.com/doc/v3/partner/4071039633.md) [支付分](https://pay.weixin.qq.com/doc/v3/partner/4013139077.md) [停车](https://pay.weixin.qq.com/doc/v3/partner/4012760554.md) |
| 服务商、平台 | Native下单 | `POST /v3/pay/partner/transactions/native` | `pay.partner.transactions.native` | [Native](https://pay.weixin.qq.com/doc/v3/partner/4012738659.md) [平台·Native](https://pay.weixin.qq.com/doc/v3/partner/4012714902.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 调起与参数 | 普通支付 · 调起与展示 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791857.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791878.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791898.md) |
| 直连 | 入站 | 基础支付成功 · 核对渠道 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791861.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070368.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791836.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791882.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791902.md) |
| 直连 | 入站 | 基础与合单退款 · 复用退款通知 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791865.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070388.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810605.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791886.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791906.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421273.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012085921.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421172.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421356.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421448.md) [退款](https://pay.weixin.qq.com/doc/v3/merchant/4013071196.md) |
| 伙伴 | 调起与参数 | 普通支付 · 调起与展示 | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012069855.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012085878.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012085827.md) |
| 伙伴 | 入站 | 基础支付成功 · 核对渠道 | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012085146.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080237.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012085680.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012085875.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012085801.md) |
| 伙伴 | 入站 | 基础与合单退款 · 复用退款通知 | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012085298.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080241.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012085681.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012085876.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012085802.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462195.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012231901.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462126.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462327.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462586.md) [退款](https://pay.weixin.qq.com/doc/v3/partner/4013080628.md) |
| V2 | 入站 | 退款结果通知 | [付款码](https://pay.weixin.qq.com/doc/v2/merchant/4011940955.md) [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935223.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011937201.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011939959.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011939475.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941681.md) |
| V2 | 调起与参数 | 普通支付 · 调起与展示 | [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935213.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011937148.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011939566.md) |
| V2 | 入站 | 基础支付成功 · 核对渠道 | [JSAPI](https://pay.weixin.qq.com/doc/v2/merchant/4011935221.md) [Native](https://pay.weixin.qq.com/doc/v2/merchant/4011937152.md) [App](https://pay.weixin.qq.com/doc/v2/merchant/4011937248.md) [H5](https://pay.weixin.qq.com/doc/v2/merchant/4011938508.md) [小程序](https://pay.weixin.qq.com/doc/v2/merchant/4011941607.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## A1

**APP 与 H5 收款** · 4 条固定路由

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | APP下单 | `POST /v3/pay/transactions/app` | [4013070347](https://pay.weixin.qq.com/doc/v3/merchant/4013070347.md) |
| 直连 | H5下单 | `POST /v3/pay/transactions/h5` | [4012791834](https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md) |
| 服务商、平台 | APP下单 | `POST /v3/pay/partner/transactions/app` | [App](https://pay.weixin.qq.com/doc/v3/partner/4013080231.md) [平台·App](https://pay.weixin.qq.com/doc/v3/partner/4012714669.md) |
| 服务商、平台 | H5下单 | `POST /v3/pay/partner/transactions/h5` | [H5](https://pay.weixin.qq.com/doc/v3/partner/4012738604.md) [平台·H5](https://pay.weixin.qq.com/doc/v3/partner/4012714759.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 调起与参数 | 普通支付 · 调起与展示 | [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070351.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012791835.md) |
| 伙伴 | 调起与参数 | 普通支付 · 调起与展示 | [App](https://pay.weixin.qq.com/doc/v3/partner/4013080233.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012085683.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## A2

**签名验签测试、平台证书与异常退款** · 6 条固定路由

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 发起异常退款 | `POST /v3/refund/domestic/refunds/{refund_id}/apply-abnormal-refund` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070379.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810603.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791885.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791905.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421269.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4013420988.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421164.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421352.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421429.md) [退款](https://pay.weixin.qq.com/doc/v3/merchant/4013071193.md) |
| 直连 | 商户签名验签／加解密测试 | `POST /v3/security/echo` | [4014551946](https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md) |
| 直连 | 下载平台证书 | `GET /v3/certificates` | [4012551764](https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md) |
| 服务商 | 发起异常退款 | `POST /v3/refund/domestic/refunds/{refund_id}/apply-abnormal-refund` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013335389.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080240.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4013351901.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4013352066.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4013352278.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462191.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4013461907.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462123.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462286.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462582.md) [退款](https://pay.weixin.qq.com/doc/v3/partner/4013080627.md) |
| 服务商、平台、渠道商、从业机构、清算机构 | 商户签名验签／加解密测试 | `POST /v3/security/echo` | [4015139289](https://pay.weixin.qq.com/doc/v3/partner/4015139289.md) |
| 服务商 | 下载平台证书 | `GET /v3/certificates` | [4012715700](https://pay.weixin.qq.com/doc/v3/partner/4012715700.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 入站 | 微信支付公钥 · 签名验签测试回调 | [4015164042](https://pay.weixin.qq.com/doc/v3/merchant/4015164042.md) |
| 伙伴 | 入站 | 微信支付公钥 · 签名验签测试回调 | [4019605946](https://pay.weixin.qq.com/doc/v3/partner/4019605946.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## A3

**交易账单与资金账单** · 5 条固定路由

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 申请交易账单 | `GET /v3/bill/tradebill` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791866.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070395.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810606.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791887.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791907.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421277.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012556692.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421176.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421361.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421450.md) [账单](https://pay.weixin.qq.com/doc/v3/merchant/4013071227.md) |
| 直连 | 申请资金账单 | `GET /v3/bill/fundflowbill` | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791867.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070400.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810609.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791888.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791908.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421284.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012556748.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421185.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421365.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421456.md) [账单](https://pay.weixin.qq.com/doc/v3/merchant/4013071235.md) |
| 服务商、平台 | 申请所有/单个子商户交易账单 | `GET /v3/bill/tradebill` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739068.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080242.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759683.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759737.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760132.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462197.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012760228.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462129.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462343.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462604.md) [账单](https://pay.weixin.qq.com/doc/v3/partner/4013080595.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012760667.md) |
| 服务商、平台 | 申请服务商资金账单 | `GET /v3/bill/fundflowbill` | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012739125.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080243.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012759690.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012759741.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760136.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462202.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012760229.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462134.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462358.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462607.md) [账单](https://pay.weixin.qq.com/doc/v3/partner/4013080596.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012760672.md) |
| 服务商、平台 | 申请单个子商户资金账单 | `GET /v3/bill/sub-merchant-fundflowbill` | [4012760249](https://pay.weixin.qq.com/doc/v3/partner/4012760249.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 动态下载 | 交易与资金账单 · 签名请求，校验文件 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012791868.md) [App](https://pay.weixin.qq.com/doc/v3/merchant/4013070401.md) [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012810615.md) [Native](https://pay.weixin.qq.com/doc/v3/merchant/4012791889.md) [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012791909.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421294.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012085923.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421189.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421368.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421461.md) [账单](https://pay.weixin.qq.com/doc/v3/merchant/4013071238.md) |
| 伙伴 | 动态下载 | 交易与资金账单 · 签名请求，校验文件 | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012085421.md) [App](https://pay.weixin.qq.com/doc/v3/partner/4013080230.md) [H5](https://pay.weixin.qq.com/doc/v3/partner/4012085682.md) [Native](https://pay.weixin.qq.com/doc/v3/partner/4012085877.md) [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012085803.md) [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462207.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012231933.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462137.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462389.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462614.md) [账单](https://pay.weixin.qq.com/doc/v3/partner/4013080597.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## A4

**合单支付** · 12 条固定路由

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | JSAPI／小程序合单下单 | `POST /v3/combine-transactions/jsapi` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012556926.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012556931.md) |
| 直连 | 查询合单订单 | `GET /v3/combine-transactions/out-trade-no/{combine_out_trade_no}` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421222.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012557006.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421126.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421316.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421401.md) |
| 直连 | 关闭合单订单 | `POST /v3/combine-transactions/out-trade-no/{combine_out_trade_no}/close` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421225.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012577452.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421130.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421330.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421404.md) |
| 直连 | App合单下单 | `POST /v3/combine-transactions/app` | [4012556944](https://pay.weixin.qq.com/doc/v3/merchant/4012556944.md) |
| 直连 | H5合单下单 | `POST /v3/combine-transactions/h5` | [4012556961](https://pay.weixin.qq.com/doc/v3/merchant/4012556961.md) |
| 直连 | Native合单下单 | `POST /v3/combine-transactions/native` | [4012556982](https://pay.weixin.qq.com/doc/v3/merchant/4012556982.md) |
| 服务商、平台 | JSAPI／小程序合单下单 | `POST /v3/combine-transactions/jsapi` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012757938.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4012758246.md) [平台·合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012760615.md) [平台·合小程序](https://pay.weixin.qq.com/doc/v3/partner/4012760633.md) |
| 服务商、平台 | 查询合单订单 | `GET /v3/combine-transactions/out-trade-no/{combine_out_trade_no}` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462164.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012761057.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462099.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462240.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462520.md) [平台·合单](https://pay.weixin.qq.com/doc/v3/partner/4012761049.md) |
| 服务商、平台 | 关闭合单订单 | `POST /v3/combine-transactions/out-trade-no/{combine_out_trade_no}/close` | [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462171.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012761079.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462102.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462247.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462566.md) [平台·合单](https://pay.weixin.qq.com/doc/v3/partner/4012761093.md) |
| 服务商、平台 | APP合单下单 | `POST /v3/combine-transactions/app` | [合App](https://pay.weixin.qq.com/doc/v3/partner/4012758021.md) [平台·合App](https://pay.weixin.qq.com/doc/v3/partner/4012760622.md) |
| 服务商、平台 | H5合单下单 | `POST /v3/combine-transactions/h5` | [合H5](https://pay.weixin.qq.com/doc/v3/partner/4012758208.md) [平台·合H5](https://pay.weixin.qq.com/doc/v3/partner/4012760626.md) |
| 服务商、平台 | Native合单下单 | `POST /v3/combine-transactions/native` | [合Native](https://pay.weixin.qq.com/doc/v3/partner/4012758240.md) [平台·合Native](https://pay.weixin.qq.com/doc/v3/partner/4012760629.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 调起与参数 | 合单支付 · 调起与展示 | [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012266069.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012266043.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4012266131.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4012266088.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012266109.md) |
| 直连 | 入站 | 合单支付成功 · 独立场景 | [合JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4013421231.md) [合App](https://pay.weixin.qq.com/doc/v3/merchant/4012158598.md) [合H5](https://pay.weixin.qq.com/doc/v3/merchant/4013421143.md) [合Native](https://pay.weixin.qq.com/doc/v3/merchant/4013421336.md) [合小程序](https://pay.weixin.qq.com/doc/v3/merchant/4013421407.md) |
| 伙伴 | 调起与参数 | 合单支付 · 调起与展示 | [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012166844.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012166845.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4012166846.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4012166843.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4012166847.md) |
| 伙伴 | 入站 | 合单支付成功 · 独立场景 | [合JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4013462175.md) [合App](https://pay.weixin.qq.com/doc/v3/partner/4012231898.md) [合H5](https://pay.weixin.qq.com/doc/v3/partner/4013462105.md) [合Native](https://pay.weixin.qq.com/doc/v3/partner/4013462250.md) [合小程序](https://pay.weixin.qq.com/doc/v3/partner/4013462574.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B1

**普通商户与服务商分账** · 19 条固定路由 · 已离线通过，见[分账与回退](../README.md#分账与回退)和[接口契约](../spec/B7.jsonl)

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 请求分账 | `POST /v3/profitsharing/orders` | [4012524936](https://pay.weixin.qq.com/doc/v3/merchant/4012524936.md) |
| 直连 | 查询分账结果 | `GET /v3/profitsharing/orders/{out_order_no}` | [4012525210](https://pay.weixin.qq.com/doc/v3/merchant/4012525210.md) |
| 直连 | 请求分账回退 | `POST /v3/profitsharing/return-orders` | [4012525287](https://pay.weixin.qq.com/doc/v3/merchant/4012525287.md) |
| 直连 | 查询分账回退结果 | `GET /v3/profitsharing/return-orders/{out_return_no}` | [4012526279](https://pay.weixin.qq.com/doc/v3/merchant/4012526279.md) |
| 直连 | 解冻剩余资金 | `POST /v3/profitsharing/orders/unfreeze` | [4012526374](https://pay.weixin.qq.com/doc/v3/merchant/4012526374.md) |
| 直连 | 查询剩余待分金额 | `GET /v3/profitsharing/transactions/{transaction_id}/amounts` | [4012457939](https://pay.weixin.qq.com/doc/v3/merchant/4012457939.md) |
| 直连 | 添加分账接收方 | `POST /v3/profitsharing/receivers/add` | [4012528995](https://pay.weixin.qq.com/doc/v3/merchant/4012528995.md) |
| 直连 | 删除分账接收方 | `POST /v3/profitsharing/receivers/delete` | [4012529590](https://pay.weixin.qq.com/doc/v3/merchant/4012529590.md) |
| 直连 | 申请分账账单 | `GET /v3/profitsharing/bills` | [4012529628](https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md) |
| 服务商 | 请求分账 | `POST /v3/profitsharing/orders` | [4012690683](https://pay.weixin.qq.com/doc/v3/partner/4012690683.md) |
| 服务商 | 查询分账结果 | `GET /v3/profitsharing/orders/{out_order_no}` | [4012466850](https://pay.weixin.qq.com/doc/v3/partner/4012466850.md) |
| 服务商 | 请求分账回退 | `POST /v3/profitsharing/return-orders` | [4012466854](https://pay.weixin.qq.com/doc/v3/partner/4012466854.md) |
| 服务商 | 查询分账回退结果 | `GET /v3/profitsharing/return-orders/{out_return_no}` | [4012466858](https://pay.weixin.qq.com/doc/v3/partner/4012466858.md) |
| 服务商 | 解冻剩余资金 | `POST /v3/profitsharing/orders/unfreeze` | [4012466860](https://pay.weixin.qq.com/doc/v3/partner/4012466860.md) |
| 服务商 | 查询剩余待分金额 | `GET /v3/profitsharing/transactions/{transaction_id}/amounts` | [4012457927](https://pay.weixin.qq.com/doc/v3/partner/4012457927.md) |
| 服务商 | 查询最大分账比例 | `GET /v3/profitsharing/merchant-configs/{sub_mchid}` | [4012466864](https://pay.weixin.qq.com/doc/v3/partner/4012466864.md) |
| 服务商 | 添加分账接收方 | `POST /v3/profitsharing/receivers/add` | [4012690944](https://pay.weixin.qq.com/doc/v3/partner/4012690944.md) |
| 服务商 | 删除分账接收方 | `POST /v3/profitsharing/receivers/delete` | [4012466868](https://pay.weixin.qq.com/doc/v3/partner/4012466868.md) |
| 服务商 | 分账账单（含品牌、平台） | `GET /v3/profitsharing/bills` | [分账](https://pay.weixin.qq.com/doc/v3/partner/4012761140.md) [品牌](https://pay.weixin.qq.com/doc/v3/partner/4012715572.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012761131.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 入站 | 分账动账 · 按 profitsharing 识别 | [4012289679](https://pay.weixin.qq.com/doc/v3/merchant/4012289679.md) |
| 直连 | 动态下载 | 分账 · 下载账单 | [4012289690](https://pay.weixin.qq.com/doc/v3/merchant/4012289690.md) |
| 伙伴 | 入站 | 分账动账 · 按 profitsharing 识别 | [4012075216](https://pay.weixin.qq.com/doc/v3/partner/4012075216.md) |
| 伙伴 | 动态下载 | 分账 · 下载账单 | [4012075366](https://pay.weixin.qq.com/doc/v3/partner/4012075366.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B2

**商家转账、授权与电子回单** · 13 条固定路由 · 已离线通过，见[商家转账使用指南](../README.md#商家转账)和[接口契约](../spec/B8.jsonl)

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 发起转账 | `POST /v3/fund-app/mch-transfer/transfer-bills` | [4012716434](https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md) |
| 直连 | 撤销转账 | `POST /v3/fund-app/mch-transfer/transfer-bills/out-bill-no/{out_bill_no}/cancel` | [4012716458](https://pay.weixin.qq.com/doc/v3/merchant/4012716458.md) |
| 直连 | 商户单号查询转账单 | `GET /v3/fund-app/mch-transfer/transfer-bills/out-bill-no/{out_bill_no}` | [常规](https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md) [授权后](https://pay.weixin.qq.com/doc/v3/merchant/4024814206.md) |
| 直连 | 微信单号查询转账单 | `GET /v3/fund-app/mch-transfer/transfer-bills/transfer-bill-no/{transfer_bill_no}` | [常规](https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md) [授权后](https://pay.weixin.qq.com/doc/v3/merchant/4024819515.md) |
| 直连 | 商户单号申请电子回单 | `POST /v3/fund-app/mch-transfer/elecsign/out-bill-no` | [4012716452](https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md) |
| 直连 | 商户单号查询电子回单 | `GET /v3/fund-app/mch-transfer/elecsign/out-bill-no/{out_bill_no}` | [4012716436](https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md) |
| 直连 | 微信单号申请电子回单 | `POST /v3/fund-app/mch-transfer/elecsign/transfer-bill-no` | [4012716456](https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md) |
| 直连 | 微信单号查询电子回单 | `GET /v3/fund-app/mch-transfer/elecsign/transfer-bill-no/{transfer_bill_no}` | [4012716455](https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md) |
| 直连 | 发起转账并完成免确认收款授权 | `POST /v3/fund-app/mch-transfer/transfer-bills/pre-transfer-with-authorization` | [4014399293](https://pay.weixin.qq.com/doc/v3/merchant/4014399293.md) |
| 直连 | 发起免确认收款授权 | `POST /v3/fund-app/mch-transfer/user-confirm-authorization` | [4015901167](https://pay.weixin.qq.com/doc/v3/merchant/4015901167.md) |
| 直连 | 商户单号查询授权结果 | `GET /v3/fund-app/mch-transfer/user-confirm-authorization/out-authorization-no/{out_authorization_no}` | [4014399423](https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md) |
| 直连 | 用户授权后转账 | `POST /v3/fund-app/mch-transfer/transfer-bills/transfer` | [4014399371](https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md) |
| 直连 | 解除免确认收款授权 | `POST /v3/fund-app/mch-transfer/user-confirm-authorization/out-authorization-no/{out_authorization_no}/close` | [4015653811](https://pay.weixin.qq.com/doc/v3/merchant/4015653811.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 调起与参数 | 商家转账 · 确认收款 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012716430.md) [Android](https://pay.weixin.qq.com/doc/v3/merchant/4012719576.md) [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4012719578.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4019670774.md) |
| 直连 | 入站 | 商家转账回调通知 | [4012712115](https://pay.weixin.qq.com/doc/v3/merchant/4012712115.md) |
| 直连 | 动态下载 | 商家转账 · 电子回单，核摘要 | [4013866774](https://pay.weixin.qq.com/doc/v3/merchant/4013866774.md) |
| 直连 | 调起与参数 | 商家转账 · 免确认授权 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4015930512.md) [Android](https://pay.weixin.qq.com/doc/v3/merchant/4020320167.md) [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4020320150.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4020320137.md) |
| 直连 | 入站 | 商家转账 · 免确认收款授权结果通知 | [4014512908](https://pay.weixin.qq.com/doc/v3/merchant/4014512908.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B3

**特约商户进件、结算与经营状态** · 11 条固定路由

已离线通过。对应 [B9 契约](../spec/B9.jsonl)和[订阅通知](../spec/callback_contracts.jsonl)。另含第 7 节的 3 条[银行与支行查询](../examples/partner-banks.ts)，不计入本表。见[接入说明](../README.md#特约商户管理)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 服务商 | 图片／文件上传 | `POST /v3/merchant/media/upload` | [入驻](https://pay.weixin.qq.com/doc/v3/partner/4016276333.md) [进件](https://pay.weixin.qq.com/doc/v3/partner/4012760490.md) [意愿](https://pay.weixin.qq.com/doc/v3/partner/4012760509.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012760432.md) |
| 服务商 | 提交申请单 | `POST /v3/applyment4sub/applyment/` | [4012719997](https://pay.weixin.qq.com/doc/v3/partner/4012719997.md) |
| 服务商 | 申请单号查询申请状态 | `GET /v3/applyment4sub/applyment/applyment_id/{applyment_id}` | [4012697052](https://pay.weixin.qq.com/doc/v3/partner/4012697052.md) |
| 服务商 | 业务申请编号查询申请状态 | `GET /v3/applyment4sub/applyment/business_code/{business_code}` | [4012697168](https://pay.weixin.qq.com/doc/v3/partner/4012697168.md) |
| 服务商、平台 | 修改结算账户 | `POST /v3/apply4sub/sub_merchants/{sub_mchid}/modify-settlement` | [进件](https://pay.weixin.qq.com/doc/v3/partner/4012761102.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012761138.md) |
| 服务商、平台 | 查询结算账户 | `GET /v3/apply4sub/sub_merchants/{sub_mchid}/settlement` | [进件](https://pay.weixin.qq.com/doc/v3/partner/4012761113.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012761142.md) |
| 服务商、平台 | 查询结算账户修改申请状态 | `GET /v3/apply4sub/sub_merchants/{sub_mchid}/application/{application_no}` | [进件](https://pay.weixin.qq.com/doc/v3/partner/4012761120.md) [平台](https://pay.weixin.qq.com/doc/v3/partner/4012761169.md) |
| 服务商 | 视频上传 | `POST /v3/merchant/media/video_upload` | [4012761084](https://pay.weixin.qq.com/doc/v3/partner/4012761084.md) |
| 服务商、渠道商、从业机构 | 查询子商户管控情况 | `GET /v3/mch-operation-manage/merchant-limitations/sub-mchid/{sub_mchid}` | [4012803072](https://pay.weixin.qq.com/doc/v3/partner/4012803072.md) |
| 平台 | 发起不活跃商户身份核实 | `POST /v3/compliance/inactive-merchant-identity-verification/merchants` | [4012471357](https://pay.weixin.qq.com/doc/v3/partner/4012471357.md) |
| 平台 | 查询不活跃商户身份核实结果 | `GET /v3/compliance/inactive-merchant-identity-verification/merchants/{sub_mchid}/verifications/{verification_id}` | [4012471359](https://pay.weixin.qq.com/doc/v3/partner/4012471359.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 入站 | 合作伙伴订阅 · MERCHANT_NOTIFY.NOTIFY（指引补录） | [4016022266](https://pay.weixin.qq.com/doc/v3/partner/4016022266.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B4

**消费者投诉与凭证** · 26 条固定路由

已离线通过。对应 [B10 契约](../spec/B10.jsonl)及[投诉通知](../spec/callback_contracts.jsonl)，直连和合作伙伴各 13 条路由、2 条事件契约。见[接入说明](../README.md#消费者投诉)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 查询投诉单列表 | `GET /v3/merchant-service/complaints-v2` | [4012533431](https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md) |
| 直连 | 查询投诉单详情 | `GET /v3/merchant-service/complaints-v2/{complaint_id}` | [4012533436](https://pay.weixin.qq.com/doc/v3/merchant/4012533436.md) |
| 直连 | 查询投诉单协商历史 | `GET /v3/merchant-service/complaints-v2/{complaint_id}/negotiation-historys` | [4012533439](https://pay.weixin.qq.com/doc/v3/merchant/4012533439.md) |
| 直连 | 创建投诉通知回调地址 | `POST /v3/merchant-service/complaint-notifications` | [4012458679](https://pay.weixin.qq.com/doc/v3/merchant/4012458679.md) |
| 直连 | 查询投诉通知回调地址 | `GET /v3/merchant-service/complaint-notifications` | [4012459014](https://pay.weixin.qq.com/doc/v3/merchant/4012459014.md) |
| 直连 | 更新投诉通知回调地址 | `PUT /v3/merchant-service/complaint-notifications` | [4012459282](https://pay.weixin.qq.com/doc/v3/merchant/4012459282.md) |
| 直连 | 删除投诉通知回调地址 | `DELETE /v3/merchant-service/complaint-notifications` | [4012460452](https://pay.weixin.qq.com/doc/v3/merchant/4012460452.md) |
| 直连 | 回复用户 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/response` | [4012467254](https://pay.weixin.qq.com/doc/v3/merchant/4012467254.md) |
| 直连 | 反馈处理完成 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/complete` | [4012467255](https://pay.weixin.qq.com/doc/v3/merchant/4012467255.md) |
| 直连 | 更新退款审批结果 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/update-refund-progress` | [4012467256](https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md) |
| 直连 | 回复需要即时服务的投诉单 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/response-immediate-service` | [4017151596](https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md) |
| 直连 | 图片上传接口 | `POST /v3/merchant-service/images/upload` | [4012467250](https://pay.weixin.qq.com/doc/v3/merchant/4012467250.md) |
| 直连 | 图片请求接口 | `GET /v3/merchant-service/images/{media_id}` | [4012467251](https://pay.weixin.qq.com/doc/v3/merchant/4012467251.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询投诉单列表 | `GET /v3/merchant-service/complaints-v2` | [4012691285](https://pay.weixin.qq.com/doc/v3/partner/4012691285.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询投诉单详情 | `GET /v3/merchant-service/complaints-v2/{complaint_id}` | [4012691648](https://pay.weixin.qq.com/doc/v3/partner/4012691648.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询投诉单协商历史 | `GET /v3/merchant-service/complaints-v2/{complaint_id}/negotiation-historys` | [4012691802](https://pay.weixin.qq.com/doc/v3/partner/4012691802.md) |
| 服务商、渠道商、从业机构、清算机构 | 创建投诉通知回调地址 | `POST /v3/merchant-service/complaint-notifications` | [4012458106](https://pay.weixin.qq.com/doc/v3/partner/4012458106.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询投诉通知回调地址 | `GET /v3/merchant-service/complaint-notifications` | [4012459065](https://pay.weixin.qq.com/doc/v3/partner/4012459065.md) |
| 服务商、渠道商、从业机构、清算机构 | 更新投诉通知回调地址 | `PUT /v3/merchant-service/complaint-notifications` | [4012459287](https://pay.weixin.qq.com/doc/v3/partner/4012459287.md) |
| 服务商、渠道商、从业机构、清算机构 | 删除投诉通知回调地址 | `DELETE /v3/merchant-service/complaint-notifications` | [4012460474](https://pay.weixin.qq.com/doc/v3/partner/4012460474.md) |
| 服务商、渠道商、从业机构、清算机构 | 回复用户 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/response` | [4012467213](https://pay.weixin.qq.com/doc/v3/partner/4012467213.md) |
| 服务商、渠道商、从业机构、清算机构 | 反馈处理完成 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/complete` | [4012467217](https://pay.weixin.qq.com/doc/v3/partner/4012467217.md) |
| 服务商、渠道商、从业机构、清算机构 | 更新退款审批结果 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/update-refund-progress` | [4012467218](https://pay.weixin.qq.com/doc/v3/partner/4012467218.md) |
| 服务商、渠道商、从业机构、清算机构 | 回复需要即时服务的投诉单 | `POST /v3/merchant-service/complaints-v2/{complaint_id}/response-immediate-service` | [4017151726](https://pay.weixin.qq.com/doc/v3/partner/4017151726.md) |
| 服务商、渠道商、从业机构、清算机构 | 图片上传接口 | `POST /v3/merchant-service/images/upload` | [4012467222](https://pay.weixin.qq.com/doc/v3/partner/4012467222.md) |
| 服务商、渠道商、从业机构、清算机构 | 图片请求接口 | `GET /v3/merchant-service/images/{media_id}` | [4012467223](https://pay.weixin.qq.com/doc/v3/partner/4012467223.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 入站 | 消费者投诉2.0 · 投诉通知回调 | [4012289719](https://pay.weixin.qq.com/doc/v3/merchant/4012289719.md) |
| 伙伴 | 入站 | 消费者投诉2.0 · 投诉通知回调 | [4012076174](https://pay.weixin.qq.com/doc/v3/partner/4012076174.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B5

**V2 分账与 Native 短链接** · 10 条固定路由

已离线通过。见 [V2 契约](../spec/v2.jsonl)、[分账与回退](../README.md#v2-分账与回退)、[短链接](../README.md#native-短链接)和[独立报文样例](../tests/fixtures/v2-sharing.jsonl)。动账通知复用 B1 直连场景，不增加 V2 XML 通知。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| V2 | 转换短链接 | `POST /tools/shorturl` | [4011937195](https://pay.weixin.qq.com/doc/v2/merchant/4011937195.md) |
| V2 | 请求单次分账 | `POST /secapi/pay/profitsharing` | [4011941670](https://pay.weixin.qq.com/doc/v2/merchant/4011941670.md) |
| V2 | 请求多次分账 | `POST /secapi/pay/multiprofitsharing` | [4011983158](https://pay.weixin.qq.com/doc/v2/merchant/4011983158.md) |
| V2 | 查询分账结果 | `POST /pay/profitsharingquery` | [4011983179](https://pay.weixin.qq.com/doc/v2/merchant/4011983179.md) |
| V2 | 添加分账接收方 | `POST /pay/profitsharingaddreceiver` | [4011983255](https://pay.weixin.qq.com/doc/v2/merchant/4011983255.md) |
| V2 | 删除分账接收方 | `POST /pay/profitsharingremovereceiver` | [4011983295](https://pay.weixin.qq.com/doc/v2/merchant/4011983295.md) |
| V2 | 完结分账 | `POST /secapi/pay/profitsharingfinish` | [4011984076](https://pay.weixin.qq.com/doc/v2/merchant/4011984076.md) |
| V2 | 查询订单待分账金额 | `POST /pay/profitsharingorderamountquery` | [4011984132](https://pay.weixin.qq.com/doc/v2/merchant/4011984132.md) |
| V2 | 分账回退 | `POST /secapi/pay/profitsharingreturn` | [4011984166](https://pay.weixin.qq.com/doc/v2/merchant/4011984166.md) |
| V2 | 回退结果查询 | `POST /pay/profitsharingreturnquery` | [4011984233](https://pay.weixin.qq.com/doc/v2/merchant/4011984233.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| V2→V3 | 入站 | 分账动账 · 按 profitsharing 识别 | [4011984273](https://pay.weixin.qq.com/doc/v2/merchant/4011984273.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## B6

**委托代扣与预扣费通知** · 7 条固定路由

已离线通过。见 [6 条 V2 契约](../spec/v2.jsonl)、[1 条 V3 契约](../spec/B11.jsonl)、[接入说明](../README.md#委托代扣与预扣费通知)、[请求样例](../tests/fixtures/v2-papay.jsonl)、[调起向量](../tests/fixtures/v2-papay-launches.jsonl)和[通知向量](../tests/fixtures/v2-papay-notifications.jsonl)。另复测查单、关单、申请退款、查询退款和交易账单，沿用 S 的路由，不重复计数。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| V2 | APP纯签约 | `POST /papay/preentrustweb` | [4011986804](https://pay.weixin.qq.com/doc/v2/merchant/4011986804.md) |
| V2 | H5 纯签约，获取 redirect_url | `GET /papay/h5entrustweb` | [4011987295](https://pay.weixin.qq.com/doc/v2/merchant/4011987295.md) |
| V2 | 支付中签约 | `POST /pay/contractorder` | [4011987320](https://pay.weixin.qq.com/doc/v2/merchant/4011987320.md) |
| V2 | 申请扣款 | `POST /pay/pappayapply` | [4011987377](https://pay.weixin.qq.com/doc/v2/merchant/4011987377.md) |
| V2→V3 | 预扣费通知（V3 请求） | `POST /v3/papay/contracts/{contract_id}/notify` | [4011987402](https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md) |
| V2 | 申请解约 | `POST /papay/deletecontract` | [4011987432](https://pay.weixin.qq.com/doc/v2/merchant/4011987432.md) |
| V2 | 查询签约关系 | `POST /papay/querycontract` | [4011987640](https://pay.weixin.qq.com/doc/v2/merchant/4011987640.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| V2 | 调起与参数 | 委托代扣 · 公众号签约跳转 GET /papay/entrustweb | [4011986768](https://pay.weixin.qq.com/doc/v2/merchant/4011986768.md) |
| V2 | 调起与参数 | 委托代扣 · 小程序纯签约 | [4011987274](https://pay.weixin.qq.com/doc/v2/merchant/4011987274.md) |
| V2 | 调起与参数 | 委托代扣 · APP调起签约 | [4015996790](https://pay.weixin.qq.com/doc/v2/merchant/4015996790.md) |
| V2 | 入站 | 委托代扣 · 扣款结果通知 | [4011987465](https://pay.weixin.qq.com/doc/v2/merchant/4011987465.md) |
| V2 | 入站 | 委托代扣 · 签约、解约结果通知 | [4011987586](https://pay.weixin.qq.com/doc/v2/merchant/4011987586.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C1

**平台收付通进件、主体与注销新流程** · 14 条固定路由

已实现并通过离线验收，待授权环境联调。见[接入指南](../README.md#平台收付通商户管理)、[公开方法](../API.md#平台收付通商户管理)、[契约](../spec/B12.jsonl)与[角色测试](../tests/unit/ecommerce.test.ts)。示例覆盖[进件和撤销](../examples/ecommerce-applications.ts)、[主体列表与注销提现](../examples/ecommerce-cancellations.ts)、[修改主体](../examples/ecommerce-subject-changes.ts)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 平台 | 提交申请单 | `POST /v3/ecommerce/applyments/` | [4012713017](https://pay.weixin.qq.com/doc/v3/partner/4012713017.md) |
| 平台 | 通过业务申请编号查询申请状态 | `GET /v3/ecommerce/applyments/out-request-no/{out_request_no}` | [4012691376](https://pay.weixin.qq.com/doc/v3/partner/4012691376.md) |
| 平台 | 通过申请单ID查询申请状态 | `GET /v3/ecommerce/applyments/{applyment_id}` | [4012691469](https://pay.weixin.qq.com/doc/v3/partner/4012691469.md) |
| 平台 | 撤销申请单-使用业务申请编号 | `POST /v3/ecommerce/applyments/out-request-no/{out_request_no}/revoke` | [4015616721](https://pay.weixin.qq.com/doc/v3/partner/4015616721.md) |
| 平台 | 撤销申请单-使用申请单号 | `POST /v3/ecommerce/applyments/{applyment_id}/revoke` | [4015616720](https://pay.weixin.qq.com/doc/v3/partner/4015616720.md) |
| 服务商 | 商户注销资格校验 | `GET /v3/ecommerce/account/apply-cancel-withdraw/validate-cancel/{sub_mchid}` | [4016420099](https://pay.weixin.qq.com/doc/v3/partner/4016420099.md) |
| 平台 | 提交注销提现申请 | `POST /v3/ecommerce/account/apply-cancel-withdraw` | [4013892756](https://pay.weixin.qq.com/doc/v3/partner/4013892756.md) |
| 平台 | 商户申请单号查询申请单状态 | `GET /v3/ecommerce/account/apply-cancel-withdraw/out-request-no/{out_request_no}` | [4013892759](https://pay.weixin.qq.com/doc/v3/partner/4013892759.md) |
| 平台 | 微信支付申请单号查询申请单状态 | `GET /v3/ecommerce/account/apply-cancel-withdraw/applyment-id/{applyment_id}` | [4013892765](https://pay.weixin.qq.com/doc/v3/partner/4013892765.md) |
| 平台 | 查询指定主体子商户列表 | `GET /v3/ecommerce/subject-sub-merchants` | [4033742105](https://pay.weixin.qq.com/doc/v3/partner/4033742105.md) |
| 服务商、平台 | 提交申请单 | `POST /v3/mchalterapply/mchsubjectalterapplyment` | [4014090649](https://pay.weixin.qq.com/doc/v3/partner/4014090649.md) |
| 服务商、平台 | 撤销申请单 | `POST /v3/mchalterapply/mchsubjectalterapplyment/{apply_id}/revoke` | [4014090672](https://pay.weixin.qq.com/doc/v3/partner/4014090672.md) |
| 服务商、平台 | 查询申请单状态-使用业务单号 | `GET /v3/mchalterapply/mchsubjectalterapplyment/merchant/{merchant_code}/out-request-no/{out_request_no}` | [4014090667](https://pay.weixin.qq.com/doc/v3/partner/4014090667.md) |
| 服务商、平台 | 查询申请单状态-使用申请单号 | `GET /v3/mchalterapply/mchsubjectalterapplyment/{apply_id}` | [4014090655](https://pay.weixin.qq.com/doc/v3/partner/4014090655.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C2

**平台收付通交易、分账、补差与退款** · 17 条固定路由

已实现并通过离线验收，待授权环境联调。参见[接入指南](../README.md#平台收付通交易分账与退款)、[方法与角色](../API.md#平台收付通交易分账与退款)、[新增契约](../spec/B13.jsonl)和[通知示例](../examples/ecommerce-notifications.ts)。另有[普通支付与合单 13 条共用路径](../spec/ecommerce-payments.jsonl)，在原批次计数。按[支付测试](../tests/unit/ecommerce-payments.test.ts)核对 5 种渠道，并按[通知测试](../tests/unit/ecommerce-notifications.test.ts)验证普通支付、合单、分账与退款。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 平台 | 请求分账 | `POST /v3/ecommerce/profitsharing/orders` | [4012691594](https://pay.weixin.qq.com/doc/v3/partner/4012691594.md) |
| 平台 | 查询分账结果 | `GET /v3/ecommerce/profitsharing/orders` | [4012477734](https://pay.weixin.qq.com/doc/v3/partner/4012477734.md) |
| 平台 | 请求分账回退 | `POST /v3/ecommerce/profitsharing/returnorders` | [4012477737](https://pay.weixin.qq.com/doc/v3/partner/4012477737.md) |
| 平台 | 查询分账回退结果 | `GET /v3/ecommerce/profitsharing/returnorders` | [4012477740](https://pay.weixin.qq.com/doc/v3/partner/4012477740.md) |
| 平台 | 解冻剩余资金 | `POST /v3/ecommerce/profitsharing/finish-order` | [4012477745](https://pay.weixin.qq.com/doc/v3/partner/4012477745.md) |
| 平台 | 查询订单剩余待分金额 | `GET /v3/ecommerce/profitsharing/orders/{transaction_id}/amounts` | [4012477751](https://pay.weixin.qq.com/doc/v3/partner/4012477751.md) |
| 平台 | 添加分账接收方 | `POST /v3/ecommerce/profitsharing/receivers/add` | [4012477758](https://pay.weixin.qq.com/doc/v3/partner/4012477758.md) |
| 平台 | 删除分账接收方 | `POST /v3/ecommerce/profitsharing/receivers/delete` | [4012477759](https://pay.weixin.qq.com/doc/v3/partner/4012477759.md) |
| 服务商 | 请求补差 | `POST /v3/ecommerce/subsidies/create` | [4012477631](https://pay.weixin.qq.com/doc/v3/partner/4012477631.md) |
| 服务商 | 请求补差回退 | `POST /v3/ecommerce/subsidies/return` | [4012477636](https://pay.weixin.qq.com/doc/v3/partner/4012477636.md) |
| 服务商 | 取消补差 | `POST /v3/ecommerce/subsidies/cancel` | [4012477639](https://pay.weixin.qq.com/doc/v3/partner/4012477639.md) |
| 平台 | 申请退款 | `POST /v3/ecommerce/refunds/apply` | [4012476892](https://pay.weixin.qq.com/doc/v3/partner/4012476892.md) |
| 平台 | 查询单笔退款（按微信支付退款单号） | `GET /v3/ecommerce/refunds/id/{refund_id}` | [4012476908](https://pay.weixin.qq.com/doc/v3/partner/4012476908.md) |
| 平台 | 查询单笔退款（按商户退款单号） | `GET /v3/ecommerce/refunds/out-refund-no/{out_refund_no}` | [4012476911](https://pay.weixin.qq.com/doc/v3/partner/4012476911.md) |
| 平台 | 查询垫付回补结果 | `GET /v3/ecommerce/refunds/{refund_id}/return-advance` | [4012476916](https://pay.weixin.qq.com/doc/v3/partner/4012476916.md) |
| 平台 | 垫付退款回补 | `POST /v3/ecommerce/refunds/{refund_id}/return-advance` | [4012476927](https://pay.weixin.qq.com/doc/v3/partner/4012476927.md) |
| 平台 | 发起异常退款 | `POST /v3/ecommerce/refunds/{refund_id}/apply-abnormal-refund` | [4015181616](https://pay.weixin.qq.com/doc/v3/partner/4015181616.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 调起与参数 | 收付通·普通支付 · APP调起支付 | [4012090168](https://pay.weixin.qq.com/doc/v3/partner/4012090168.md) |
| 伙伴 | 调起与参数 | 收付通·普通支付 · JSAPI调起支付 | [4012090156](https://pay.weixin.qq.com/doc/v3/partner/4012090156.md) |
| 伙伴 | 调起与参数 | 收付通·普通支付 · Native调起支付 | [4012090180](https://pay.weixin.qq.com/doc/v3/partner/4012090180.md) |
| 伙伴 | 调起与参数 | 收付通·普通支付 · 小程序调起支付 | [4012090181](https://pay.weixin.qq.com/doc/v3/partner/4012090181.md) |
| 伙伴 | 调起与参数 | 收付通·普通支付 · H5调起支付 | [4012090177](https://pay.weixin.qq.com/doc/v3/partner/4012090177.md) |
| 伙伴 | 入站 | 收付通·普通支付 · 支付结果通知 | [4012090195](https://pay.weixin.qq.com/doc/v3/partner/4012090195.md) |
| 伙伴 | 调起与参数 | 收付通·合单支付 · JSAPI调起支付 | [4012090843](https://pay.weixin.qq.com/doc/v3/partner/4012090843.md) |
| 伙伴 | 调起与参数 | 收付通·合单支付 · APP调起支付 | [4012090949](https://pay.weixin.qq.com/doc/v3/partner/4012090949.md) |
| 伙伴 | 调起与参数 | 收付通·合单支付 · H5调起支付 | [4012091014](https://pay.weixin.qq.com/doc/v3/partner/4012091014.md) |
| 伙伴 | 调起与参数 | 收付通·合单支付 · Native调起支付 | [4012091224](https://pay.weixin.qq.com/doc/v3/partner/4012091224.md) |
| 伙伴 | 调起与参数 | 收付通·合单支付 · 小程序调起支付 | [4012091236](https://pay.weixin.qq.com/doc/v3/partner/4012091236.md) |
| 伙伴 | 入站 | 收付通·合单支付 · 支付通知 | [4012237246](https://pay.weixin.qq.com/doc/v3/partner/4012237246.md) |
| 伙伴 | 入站 | 收付通·补差与分账 · 分账动账通知 | [4012116672](https://pay.weixin.qq.com/doc/v3/partner/4012116672.md) |
| 伙伴 | 入站 | 收付通·交易退款 · 退款结果通知 | [4012124635](https://pay.weixin.qq.com/doc/v3/partner/4012124635.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C3

**平台收付通账户、账单与跨境付款** · 18 条固定路由

已实现并通过离线验收，待授权环境联调。见[接入指南](../README.md#平台收付通账户账单与跨境付款)、[方法与角色](../API.md#平台收付通账户账单与跨境付款)、[新增契约](../spec/B14.jsonl)和[提现通知](../examples/ecommerce-withdrawal-notification.ts)。另有[共用账单路径 3 条](../spec/ecommerce-bills.jsonl)，原批次已计数。[账单示例](../examples/ecommerce-bills.ts)覆盖普通和加密下载，[资金出境示例](../examples/ecommerce-overseas.ts)演示额度核对、预售关联及补查。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 平台 | 查询二级商户账户实时余额 | `GET /v3/ecommerce/fund/balance/{sub_mchid}` | [4012476690](https://pay.weixin.qq.com/doc/v3/partner/4012476690.md) |
| 平台 | 查询二级商户账户日终余额 | `GET /v3/ecommerce/fund/enddaybalance/{sub_mchid}` | [4012476693](https://pay.weixin.qq.com/doc/v3/partner/4012476693.md) |
| 平台 | 查询平台账户实时余额 | `GET /v3/merchant/fund/balance/{account_type}` | [4012476700](https://pay.weixin.qq.com/doc/v3/partner/4012476700.md) |
| 平台 | 查询平台账户日终余额 | `GET /v3/merchant/fund/dayendbalance/{account_type}` | [4012476702](https://pay.weixin.qq.com/doc/v3/partner/4012476702.md) |
| 平台 | 二级商户预约提现 | `POST /v3/ecommerce/fund/withdraw` | [4012476652](https://pay.weixin.qq.com/doc/v3/partner/4012476652.md) |
| 平台 | 二级商户查询预约提现状态（根据商户预约提现单号查询） | `GET /v3/ecommerce/fund/withdraw/out-request-no/{out_request_no}` | [4012476656](https://pay.weixin.qq.com/doc/v3/partner/4012476656.md) |
| 平台 | 二级商户查询预约提现状态（根据微信支付预约提现单号查询） | `GET /v3/ecommerce/fund/withdraw/{withdraw_id}` | [4012476665](https://pay.weixin.qq.com/doc/v3/partner/4012476665.md) |
| 平台 | 平台预约提现 | `POST /v3/merchant/fund/withdraw` | [4012476670](https://pay.weixin.qq.com/doc/v3/partner/4012476670.md) |
| 平台 | 平台查询预约提现状态（根据商户预约提现单号查询） | `GET /v3/merchant/fund/withdraw/out-request-no/{out_request_no}` | [4012476672](https://pay.weixin.qq.com/doc/v3/partner/4012476672.md) |
| 平台 | 平台查询预约提现状态（根据微信支付预约提现单号查询） | `GET /v3/merchant/fund/withdraw/withdraw-id/{withdraw_id}` | [4012476674](https://pay.weixin.qq.com/doc/v3/partner/4012476674.md) |
| 平台 | 二级商户按日终余额预约提现 | `POST /v3/platsolution/ecommerce/withdraw/day-end-balance-withdraw` | [4013328143](https://pay.weixin.qq.com/doc/v3/partner/4013328143.md) |
| 平台 | 查询二级商户按日终余额预约提现状态 | `GET /v3/platsolution/ecommerce/withdraw/day-end-balance-withdraw/out-request-no/{out_request_no}` | [4013328163](https://pay.weixin.qq.com/doc/v3/partner/4013328163.md) |
| 平台 | 按日下载提现异常文件 | `GET /v3/merchant/fund/withdraw/bill-type/{bill_type}` | [4012476678](https://pay.weixin.qq.com/doc/v3/partner/4012476678.md) |
| 平台 | 申请二级商户资金账单 | `GET /v3/ecommerce/bill/fundflowbill` | [4012760697](https://pay.weixin.qq.com/doc/v3/partner/4012760697.md) |
| 平台 | 查询订单剩余可出境余额 | `GET /v3/funds-to-oversea/transactions/{transaction_id}/available_abroad_amounts` | [4012476109](https://pay.weixin.qq.com/doc/v3/partner/4012476109.md) |
| 平台 | 申请资金出境 | `POST /v3/funds-to-oversea/orders` | [4012476113](https://pay.weixin.qq.com/doc/v3/partner/4012476113.md) |
| 平台 | 查询出境结果 | `GET /v3/funds-to-oversea/orders/{out_order_id}` | [4012476127](https://pay.weixin.qq.com/doc/v3/partner/4012476127.md) |
| 平台 | 获取购付汇账单文件下载链接 | `GET /v3/funds-to-oversea/bill-download-url` | [4012476132](https://pay.weixin.qq.com/doc/v3/partner/4012476132.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 入站 | 收付通·账户资金管理 · 商户提现状态变更通知 | [4013049135](https://pay.weixin.qq.com/doc/v3/partner/4013049135.md) |
| 伙伴 | 动态下载 | 收付通·账单下载 · 下载账单 | [4012124894](https://pay.weixin.qq.com/doc/v3/partner/4012124894.md) |
| 伙伴 | 动态下载 | 收付通·账单下载 · 下载单个子商户/二级商户资金账单 | [4014314390](https://pay.weixin.qq.com/doc/v3/partner/4014314390.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C4

**代金券、委托营销、智慧商圈与支付即服务** · 52 条固定路由

清单内的操作、8 个通知场景和 4 个发券调起页面均已覆盖。另实现普通商户、伙伴各 3 条商家券接口，按[计划第 7 节](api-supplement-plan.md#7-正文引用的配套接口)单列，不计入本表。见 [B15 契约](../spec/B15.jsonl)、[接口指南](../README.md#营销与运营)与[测试预期](../tests/fixtures/README.md)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 图片上传（营销专用） | `POST /v3/marketing/favor/media/image-upload` | [券](https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md) [支付有礼](https://pay.weixin.qq.com/doc/v3/merchant/4012557248.md) |
| 直连 | 创建代金券批次 | `POST /v3/marketing/favor/coupon-stocks` | [4012534633](https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md) |
| 直连 | 激活代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/start` | [4012460137](https://pay.weixin.qq.com/doc/v3/merchant/4012460137.md) |
| 直连 | 暂停代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/pause` | [4012460305](https://pay.weixin.qq.com/doc/v3/merchant/4012460305.md) |
| 直连 | 重启代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/restart` | [4012460411](https://pay.weixin.qq.com/doc/v3/merchant/4012460411.md) |
| 直连 | 条件查询批次列表 | `GET /v3/marketing/favor/stocks` | [4012460489](https://pay.weixin.qq.com/doc/v3/merchant/4012460489.md) |
| 直连 | 查询批次详情 | `GET /v3/marketing/favor/stocks/{stock_id}` | [4012460564](https://pay.weixin.qq.com/doc/v3/merchant/4012460564.md) |
| 直连 | 查询代金券可用商户 | `GET /v3/marketing/favor/stocks/{stock_id}/merchants` | [4012463358](https://pay.weixin.qq.com/doc/v3/merchant/4012463358.md) |
| 直连 | 查询代金券可用单品 | `GET /v3/marketing/favor/stocks/{stock_id}/items` | [4012463442](https://pay.weixin.qq.com/doc/v3/merchant/4012463442.md) |
| 直连 | 下载批次退款明细 | `GET /v3/marketing/favor/stocks/{stock_id}/refund-flow` | [4012463523](https://pay.weixin.qq.com/doc/v3/merchant/4012463523.md) |
| 直连 | 下载批次核销明细 | `GET /v3/marketing/favor/stocks/{stock_id}/use-flow` | [4012463585](https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md) |
| 直连 | 根据商户号查用户的券 | `GET /v3/marketing/favor/users/{openid}/coupons` | [4012534690](https://pay.weixin.qq.com/doc/v3/merchant/4012534690.md) |
| 直连 | 发放指定批次的代金券 | `POST /v3/marketing/favor/users/{openid}/coupons` | [4012463767](https://pay.weixin.qq.com/doc/v3/merchant/4012463767.md) |
| 直连 | 查询代金券详情 | `GET /v3/marketing/favor/users/{openid}/coupons/{coupon_id}` | [4012486942](https://pay.weixin.qq.com/doc/v3/merchant/4012486942.md) |
| 直连 | 查询代金券消息通知地址 | `GET /v3/marketing/favor/callbacks` | [4012464070](https://pay.weixin.qq.com/doc/v3/merchant/4012464070.md) |
| 直连 | 设置代金券消息通知地址 | `POST /v3/marketing/favor/callbacks` | [4012464198](https://pay.weixin.qq.com/doc/v3/merchant/4012464198.md) |
| 直连 | 建立合作关系 | `POST /v3/marketing/partnerships/build` | [4012380498](https://pay.weixin.qq.com/doc/v3/merchant/4012380498.md) |
| 直连 | 查询合作关系列表 | `GET /v3/marketing/partnerships` | [4012380536](https://pay.weixin.qq.com/doc/v3/merchant/4012380536.md) |
| 直连 | 商圈会员积分同步 | `POST /v3/businesscircle/points/notify` | [4012534698](https://pay.weixin.qq.com/doc/v3/merchant/4012534698.md) |
| 直连 | 商圈会员积分服务授权查询 | `GET /v3/businesscircle/user-authorizations/{openid}` | [4012534848](https://pay.weixin.qq.com/doc/v3/merchant/4012534848.md) |
| 直连 | 商圈会员待积分状态查询 | `GET /v3/businesscircle/users/{openid}/points/commit_status` | [4012534994](https://pay.weixin.qq.com/doc/v3/merchant/4012534994.md) |
| 直连 | 商圈会员停车状态同步 | `POST /v3/businesscircle/parkings` | [4012535502](https://pay.weixin.qq.com/doc/v3/merchant/4012535502.md) |
| 直连 | 服务人员查询 | `GET /v3/smartguide/guides` | [4012535123](https://pay.weixin.qq.com/doc/v3/merchant/4012535123.md) |
| 直连 | 服务人员注册 | `POST /v3/smartguide/guides` | [4012535138](https://pay.weixin.qq.com/doc/v3/merchant/4012535138.md) |
| 直连 | 服务人员更新 | `PATCH /v3/smartguide/guides/{guide_id}` | [4012535160](https://pay.weixin.qq.com/doc/v3/merchant/4012535160.md) |
| 直连 | 服务人员分配 | `POST /v3/smartguide/guides/{guide_id}/assign` | [4012535161](https://pay.weixin.qq.com/doc/v3/merchant/4012535161.md) |
| 服务商 | 图片上传（营销专用） | `POST /v3/marketing/favor/media/image-upload` | [券](https://pay.weixin.qq.com/doc/v3/partner/4012759802.md) [支付有礼](https://pay.weixin.qq.com/doc/v3/partner/4012760270.md) [会员](https://pay.weixin.qq.com/doc/v3/partner/4015900513.md) |
| 服务商、渠道商、从业机构、清算机构 | 创建代金券批次 | `POST /v3/marketing/favor/coupon-stocks` | [4012534537](https://pay.weixin.qq.com/doc/v3/partner/4012534537.md) |
| 服务商、渠道商、从业机构、清算机构 | 激活代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/start` | [4012460237](https://pay.weixin.qq.com/doc/v3/partner/4012460237.md) |
| 服务商、渠道商、从业机构、清算机构 | 暂停代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/pause` | [4012460340](https://pay.weixin.qq.com/doc/v3/partner/4012460340.md) |
| 服务商、渠道商、从业机构、清算机构 | 重启代金券批次 | `POST /v3/marketing/favor/stocks/{stock_id}/restart` | [4012460448](https://pay.weixin.qq.com/doc/v3/partner/4012460448.md) |
| 服务商、渠道商、从业机构、清算机构 | 条件查询批次列表 | `GET /v3/marketing/favor/stocks` | [4012460518](https://pay.weixin.qq.com/doc/v3/partner/4012460518.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询批次详情 | `GET /v3/marketing/favor/stocks/{stock_id}` | [4012460606](https://pay.weixin.qq.com/doc/v3/partner/4012460606.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询代金券可用商户 | `GET /v3/marketing/favor/stocks/{stock_id}/merchants` | [4012463409](https://pay.weixin.qq.com/doc/v3/partner/4012463409.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询代金券可用单品 | `GET /v3/marketing/favor/stocks/{stock_id}/items` | [4012463475](https://pay.weixin.qq.com/doc/v3/partner/4012463475.md) |
| 服务商、渠道商、从业机构、清算机构 | 下载批次退款明细 | `GET /v3/marketing/favor/stocks/{stock_id}/refund-flow` | [4012463548](https://pay.weixin.qq.com/doc/v3/partner/4012463548.md) |
| 服务商、渠道商、从业机构、清算机构 | 下载批次核销明细 | `GET /v3/marketing/favor/stocks/{stock_id}/use-flow` | [4012463698](https://pay.weixin.qq.com/doc/v3/partner/4012463698.md) |
| 服务商、渠道商、从业机构、清算机构 | 根据商户号查用户的券 | `GET /v3/marketing/favor/users/{openid}/coupons` | [4012494237](https://pay.weixin.qq.com/doc/v3/partner/4012494237.md) |
| 服务商、渠道商、从业机构、清算机构 | 发放指定批次的代金券 | `POST /v3/marketing/favor/users/{openid}/coupons` | [4012463807](https://pay.weixin.qq.com/doc/v3/partner/4012463807.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询代金券详情 | `GET /v3/marketing/favor/users/{openid}/coupons/{coupon_id}` | [4012492796](https://pay.weixin.qq.com/doc/v3/partner/4012492796.md) |
| 服务商、渠道商、从业机构、清算机构 | 查询代金券消息通知地址 | `GET /v3/marketing/favor/callbacks` | [4012464155](https://pay.weixin.qq.com/doc/v3/partner/4012464155.md) |
| 服务商、渠道商、从业机构、清算机构 | 设置代金券消息通知地址 | `POST /v3/marketing/favor/callbacks` | [4012464176](https://pay.weixin.qq.com/doc/v3/partner/4012464176.md) |
| 服务商、渠道商 | 建立合作关系 | `POST /v3/marketing/partnerships/build` | [4012381469](https://pay.weixin.qq.com/doc/v3/partner/4012381469.md) |
| 服务商、渠道商 | 查询合作关系列表 | `GET /v3/marketing/partnerships` | [4012381479](https://pay.weixin.qq.com/doc/v3/partner/4012381479.md) |
| 服务商 | 商圈会员积分同步 | `POST /v3/businesscircle/points/notify` | [4012474133](https://pay.weixin.qq.com/doc/v3/partner/4012474133.md) |
| 服务商 | 商圈会员积分服务授权查询 | `GET /v3/businesscircle/user-authorizations/{openid}` | [4012474135](https://pay.weixin.qq.com/doc/v3/partner/4012474135.md) |
| 服务商 | 商圈会员待积分状态查询 | `GET /v3/businesscircle/users/{openid}/points/commit_status` | [4012474129](https://pay.weixin.qq.com/doc/v3/partner/4012474129.md) |
| 服务商 | 商圈会员停车状态同步 | `POST /v3/businesscircle/parkings` | [4012474127](https://pay.weixin.qq.com/doc/v3/partner/4012474127.md) |
| 服务商 | 服务人员查询 | `GET /v3/smartguide/guides` | [4012688558](https://pay.weixin.qq.com/doc/v3/partner/4012688558.md) |
| 服务商 | 服务人员注册 | `POST /v3/smartguide/guides` | [4012688564](https://pay.weixin.qq.com/doc/v3/partner/4012688564.md) |
| 服务商 | 服务人员更新 | `PATCH /v3/smartguide/guides/{guide_id}` | [4012688570](https://pay.weixin.qq.com/doc/v3/partner/4012688570.md) |
| 服务商 | 服务人员分配 | `POST /v3/smartguide/guides/{guide_id}/assign` | [4012474145](https://pay.weixin.qq.com/doc/v3/partner/4012474145.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 入站 | 代金券核销 | [4012285250](https://pay.weixin.qq.com/doc/v3/merchant/4012285250.md) |
| 直连 | 调起与参数 | 小程序发券插件 · 复核 V2 签名 | [4012285674](https://pay.weixin.qq.com/doc/v3/merchant/4012285674.md) |
| 直连 | 调起与参数 | H5发券 · 复核 V2 签名 | [4012285783](https://pay.weixin.qq.com/doc/v3/merchant/4012285783.md) |
| 直连 | 入站 | 智慧商圈 · 商圈会员积分服务授权结果通知 | [4012285836](https://pay.weixin.qq.com/doc/v3/merchant/4012285836.md) |
| 直连 | 入站 | 智慧商圈 · 商圈会员场内支付结果通知 | [4012285856](https://pay.weixin.qq.com/doc/v3/merchant/4012285856.md) |
| 直连 | 入站 | 智慧商圈 · 商圈会员场内退款结果通知 | [4012285869](https://pay.weixin.qq.com/doc/v3/merchant/4012285869.md) |
| 伙伴 | 入站 | 代金券核销 | [4012285807](https://pay.weixin.qq.com/doc/v3/partner/4012285807.md) |
| 伙伴 | 调起与参数 | 小程序发券插件 · 复核 V2 签名 | [4012285878](https://pay.weixin.qq.com/doc/v3/partner/4012285878.md) |
| 伙伴 | 调起与参数 | H5发券 · 复核 V2 签名 | [4012285900](https://pay.weixin.qq.com/doc/v3/partner/4012285900.md) |
| 伙伴 | 入站 | 智慧商圈 · 商圈会员积分服务授权结果通知 | [4012076406](https://pay.weixin.qq.com/doc/v3/partner/4012076406.md) |
| 伙伴 | 入站 | 智慧商圈 · 商圈会员场内支付结果通知 | [4012076414](https://pay.weixin.qq.com/doc/v3/partner/4012076414.md) |
| 伙伴 | 入站 | 智慧商圈 · 商圈会员场内退款结果通知 | [4012076419](https://pay.weixin.qq.com/doc/v3/partner/4012076419.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C5

**品牌、门店、连锁分账、商家名片与会员** · 43 条固定路由

2026-12-26 已实现全部 43 条。另补 6 条索引外请求与 2 份积分通知，保留原盘点计数。见[调用顺序与授权](../README.md#品牌与会员)、[接口与示例](../API.md#品牌与会员)、[契约](../spec/B16.jsonl)及[身份测试](../tests/unit/brand-roles.test.ts)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 服务商 | 提交入驻申请 | `POST /v3/brand/applyments` | [4016249989](https://pay.weixin.qq.com/doc/v3/partner/4016249989.md) |
| 服务商 | 根据业务申请编号查询申请状态 | `GET /v3/brand/applyments/business-code/{business_code}` | [4016257694](https://pay.weixin.qq.com/doc/v3/partner/4016257694.md) |
| 服务商 | 根据申请单ID查询申请状态 | `GET /v3/brand/applyments/applyment-id/{applyment_id}` | [4016257685](https://pay.weixin.qq.com/doc/v3/partner/4016257685.md) |
| 服务商 | 撤销申请 | `POST /v3/brand/applyments/cancel-applyment` | [4016257700](https://pay.weixin.qq.com/doc/v3/partner/4016257700.md) |
| 服务商 | 提交商家名片配置申请 | `POST /v3/brand/card/card-configs` | [4016468440](https://pay.weixin.qq.com/doc/v3/partner/4016468440.md) |
| 服务商 | 发布商家名片配置 | `POST /v3/brand/card/card-configs/publish` | [4016475176](https://pay.weixin.qq.com/doc/v3/partner/4016475176.md) |
| 服务商 | 撤销商家名片配置申请 | `POST /v3/brand/card/card-configs/cancel-applyment` | [4016475172](https://pay.weixin.qq.com/doc/v3/partner/4016475172.md) |
| 服务商 | 查询商家名片配置申请状态 | `GET /v3/brand/card/card-configs` | [4016475174](https://pay.weixin.qq.com/doc/v3/partner/4016475174.md) |
| 服务商 | 获取商家名片预览二维码 | `GET /v3/brand/card/card-configs/preview-url` | [4016641998](https://pay.weixin.qq.com/doc/v3/partner/4016641998.md) |
| 服务商 | 添加交易连接名片规则申请 | `POST /v3/brand/card/card-links` | [4016333302](https://pay.weixin.qq.com/doc/v3/partner/4016333302.md) |
| 服务商 | 解除已生效交易连接名片场景 | `POST /v3/brand/card/card-links/unbind-card-link` | [4016366804](https://pay.weixin.qq.com/doc/v3/partner/4016366804.md) |
| 服务商 | 撤销交易连接名片配置申请 | `POST /v3/brand/card/card-links/cancel-applyment` | [4016366797](https://pay.weixin.qq.com/doc/v3/partner/4016366797.md) |
| 服务商 | 查询已生效交易连接名片规则 | `GET /v3/brand/card/card-links` | [4016366785](https://pay.weixin.qq.com/doc/v3/partner/4016366785.md) |
| 服务商 | 根据业务申请编号查询添加申请状态 | `GET /v3/brand/card/card-links/business-code/{business_code}` | [4016366816](https://pay.weixin.qq.com/doc/v3/partner/4016366816.md) |
| 服务商 | 创建会员卡模板 | `POST /v3/brand/partner/card-member/cards` | [4015336970](https://pay.weixin.qq.com/doc/v3/partner/4015336970.md) |
| 服务商 | 查询会员卡模板列表 | `GET /v3/brand/partner/card-member/cards` | [4015336976](https://pay.weixin.qq.com/doc/v3/partner/4015336976.md) |
| 服务商 | 查询会员卡模板信息 | `GET /v3/brand/partner/card-member/cards/{card_id}` | [4015336974](https://pay.weixin.qq.com/doc/v3/partner/4015336974.md) |
| 服务商 | 修改会员卡模板信息 | `PATCH /v3/brand/partner/card-member/cards/{card_id}` | [4015336977](https://pay.weixin.qq.com/doc/v3/partner/4015336977.md) |
| 服务商 | 作废会员卡模板 | `POST /v3/brand/partner/card-member/cards/{card_id}/invalidate` | [4015336972](https://pay.weixin.qq.com/doc/v3/partner/4015336972.md) |
| 服务商 | 查询用户会员卡信息 | `GET /v3/brand/partner/card-member/user-cards/{user_card_code}` | [4015336980](https://pay.weixin.qq.com/doc/v3/partner/4015336980.md) |
| 服务商 | 查询用户在品牌下所有会员卡 | `GET /v3/brand/partner/card-member/user-cards` | [4015336984](https://pay.weixin.qq.com/doc/v3/partner/4015336984.md) |
| 服务商 | 修改用户会员卡信息 | `PATCH /v3/brand/partner/card-member/user-cards/{user_card_code}` | [4015336985](https://pay.weixin.qq.com/doc/v3/partner/4015336985.md) |
| 服务商 | 作废用户会员卡 | `POST /v3/brand/partner/card-member/user-cards/{user_card_code}/invalidate` | [4015336983](https://pay.weixin.qq.com/doc/v3/partner/4015336983.md) |
| 服务商 | 品牌会员入会组件预授权 | `POST /v3/brand/partner/card-member/pre-auth-tokens` | [4015336986](https://pay.weixin.qq.com/doc/v3/partner/4015336986.md) |
| 服务商 | 根据OPENID导入用户会员卡 | `POST /v3/brand/partner/card-member/user-cards/import-by-openid` | [4015336981](https://pay.weixin.qq.com/doc/v3/partner/4015336981.md) |
| 服务商 | 同步会员开通结果 | `POST /v3/brand/partner/card-member/user-cards/{user_card_code}/confirm` | [4015336979](https://pay.weixin.qq.com/doc/v3/partner/4015336979.md) |
| 服务商 | 创建品牌门店 | `POST /v3/brand/partner/store/brandstores` | [4015783183](https://pay.weixin.qq.com/doc/v3/partner/4015783183.md) |
| 服务商 | 查询品牌门店 | `GET /v3/brand/partner/store/brandstores/{store_id}` | [4015783153](https://pay.weixin.qq.com/doc/v3/partner/4015783153.md) |
| 服务商 | 查询品牌门店列表 | `GET /v3/brand/partner/store/brandstores` | [4016756674](https://pay.weixin.qq.com/doc/v3/partner/4016756674.md) |
| 服务商 | 更新品牌门店 | `PATCH /v3/brand/partner/store/brandstores/{store_id}` | [4015783158](https://pay.weixin.qq.com/doc/v3/partner/4015783158.md) |
| 服务商 | 删除品牌门店 | `DELETE /v3/brand/partner/store/brandstores/{store_id}` | [4015783113](https://pay.weixin.qq.com/doc/v3/partner/4015783113.md) |
| 服务商 | 暂停门店营业 | `POST /v3/brand/partner/store/brandstores/{store_id}/close` | [4016756671](https://pay.weixin.qq.com/doc/v3/partner/4016756671.md) |
| 服务商 | 恢复门店营业 | `POST /v3/brand/partner/store/brandstores/{store_id}/resume` | [4016756672](https://pay.weixin.qq.com/doc/v3/partner/4016756672.md) |
| 服务商 | 获得品牌已授权且在生效中的产品权限信息 | `GET /v3/brand-basic/partner/brands/{brand_id}/product-authorities` | [4017410365](https://pay.weixin.qq.com/doc/v3/partner/4017410365.md) |
| 服务商 | 请求分账 | `POST /v3/brand/profitsharing/orders` | [4012692975](https://pay.weixin.qq.com/doc/v3/partner/4012692975.md) |
| 服务商 | 查询分账结果 | `GET /v3/brand/profitsharing/orders` | [4012467002](https://pay.weixin.qq.com/doc/v3/partner/4012467002.md) |
| 服务商 | 请求分账回退 | `POST /v3/brand/profitsharing/returnorders` | [4012467097](https://pay.weixin.qq.com/doc/v3/partner/4012467097.md) |
| 服务商 | 查询分账回退结果 | `GET /v3/brand/profitsharing/returnorders` | [4012467011](https://pay.weixin.qq.com/doc/v3/partner/4012467011.md) |
| 服务商 | 解冻剩余资金 | `POST /v3/brand/profitsharing/finish-order` | [4012467016](https://pay.weixin.qq.com/doc/v3/partner/4012467016.md) |
| 服务商 | 查询订单剩余待分金额 | `GET /v3/brand/profitsharing/orders/{transaction_id}/amounts` | [4012467021](https://pay.weixin.qq.com/doc/v3/partner/4012467021.md) |
| 服务商 | 查询最大分账比例 | `GET /v3/brand/profitsharing/brand-configs/{brand_mchid}` | [4012467022](https://pay.weixin.qq.com/doc/v3/partner/4012467022.md) |
| 服务商 | 添加分账接收方 | `POST /v3/brand/profitsharing/receivers/add` | [4012467100](https://pay.weixin.qq.com/doc/v3/partner/4012467100.md) |
| 服务商 | 删除分账接收方 | `POST /v3/brand/profitsharing/receivers/delete` | [4012467103](https://pay.weixin.qq.com/doc/v3/partner/4012467103.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 调起与参数 | 商家名片会员 · 小程序拉起品牌会员入会组件 | [4015273633](https://pay.weixin.qq.com/doc/v3/partner/4015273633.md) |
| 伙伴 | 调起与参数 | 商家名片会员 · H5拉起品牌会员入会组件 | [4015331476](https://pay.weixin.qq.com/doc/v3/partner/4015331476.md) |
| 伙伴 | 入站 | 商家名片会员 · 会员卡事件通知 | [4015283692](https://pay.weixin.qq.com/doc/v3/partner/4015283692.md) |
| 伙伴 | 调起与参数 | 商家名片会员 · 下单 attach 内同步动态 | [4015534755](https://pay.weixin.qq.com/doc/v3/partner/4015534755.md) |
| 伙伴 | 入站 | 连锁品牌分账 · 分账动账通知 | [4012075400](https://pay.weixin.qq.com/doc/v3/partner/4012075400.md) |
| 伙伴 | 动态下载 | 连锁品牌分账 · 下载账单 | [4012076073](https://pay.weixin.qq.com/doc/v3/partner/4012076073.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C6

**点金、投放计划与商品券** · 45 条固定路由

2026-12-26 已实现全部 45 条并通过离线验收。18 对共用路径分别覆盖单券与多次优惠。另有 5 份通知正文和 5 份前端说明。见[接入指南](../README.md#投放与商品券)、[方法与示例](../API.md#投放与商品券)、[契约](../spec/B17.jsonl)及[身份测试](../tests/unit/product-roles.test.ts)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 服务商、渠道商 | 点金计划管理 | `POST /v3/goldplan/merchants/changegoldplanstatus` | [4012473796](https://pay.weixin.qq.com/doc/v3/partner/4012473796.md) |
| 服务商、渠道商 | 商家小票管理 | `POST /v3/goldplan/merchants/changecustompagestatus` | [4012473788](https://pay.weixin.qq.com/doc/v3/partner/4012473788.md) |
| 服务商、渠道商 | 同业过滤标签管理 | `POST /v3/goldplan/merchants/set-advertising-industry-filter` | [4012473784](https://pay.weixin.qq.com/doc/v3/partner/4012473784.md) |
| 服务商、渠道商 | 开通广告展示 | `PATCH /v3/goldplan/merchants/open-advertising-show` | [4012473794](https://pay.weixin.qq.com/doc/v3/partner/4012473794.md) |
| 服务商、渠道商 | 关闭广告展示 | `POST /v3/goldplan/merchants/close-advertising-show` | [4012473781](https://pay.weixin.qq.com/doc/v3/partner/4012473781.md) |
| 服务商 | 创建投放计划 | `POST /v3/marketing/partner/delivery-plan/delivery-plans` | [4016184554](https://pay.weixin.qq.com/doc/v3/partner/4016184554.md) |
| 服务商 | 分页查询投放计划列表 | `GET /v3/marketing/partner/delivery-plan/delivery-plans/{brand_id}/delivery-plans` | [4016184563](https://pay.weixin.qq.com/doc/v3/partner/4016184563.md) |
| 服务商 | 更新投放计划 | `PATCH /v3/marketing/partner/delivery-plan/delivery-plans/{plan_id}` | [4016184594](https://pay.weixin.qq.com/doc/v3/partner/4016184594.md) |
| 服务商 | 终止投放计划 | `POST /v3/marketing/partner/delivery-plan/delivery-plans/{plan_id}/terminate` | [4016184572](https://pay.weixin.qq.com/doc/v3/partner/4016184572.md) |
| 服务商 | 设置投放计划回调地址 | `POST /v3/marketing/partner/delivery-plan/{sp_mchid}/notify-url` | [4016184598](https://pay.weixin.qq.com/doc/v3/partner/4016184598.md) |
| 服务商 | 图片上传 | `POST /v3/marketing/partner/product-coupon/media/upload-image` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781275.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435731.md) |
| 服务商 | 创建商品券 | `POST /v3/marketing/partner/product-coupon/product-coupons` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781289.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434630.md) |
| 服务商 | 修改商品券 | `PATCH /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781296.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434633.md) |
| 服务商 | 查询商品券 | `GET /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781292.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434632.md) |
| 服务商 | 失效商品券 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/deactivate` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781290.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434631.md) |
| 服务商 | 添加商品券批次 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks` | [4015781304](https://pay.weixin.qq.com/doc/v3/partner/4015781304.md) |
| 服务商 | 查询商品券批次列表 | `GET /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781553.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434641.md) |
| 服务商 | 查询商品券指定批次 | `GET /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781542.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434649.md) |
| 服务商 | 修改商品券批次 | `PATCH /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}` | [4015781556](https://pay.weixin.qq.com/doc/v3/partner/4015781556.md) |
| 服务商 | 修改商品券批次发放预算 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/update-budget` | [4015781561](https://pay.weixin.qq.com/doc/v3/partner/4015781561.md) |
| 服务商 | 失效商品券批次 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/deactivate` | [4015781532](https://pay.weixin.qq.com/doc/v3/partner/4015781532.md) |
| 服务商 | 批次关联门店 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/associate-stores` | [4015781302](https://pay.weixin.qq.com/doc/v3/partner/4015781302.md) |
| 服务商 | 查询批次关联门店列表 | `GET /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/associated-stores` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781546.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434665.md) |
| 服务商 | 批次取消关联门店 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/disassociate-stores` | [4015781537](https://pay.weixin.qq.com/doc/v3/partner/4015781537.md) |
| 服务商 | 预上传券Code | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/upload-coupon-codes` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781572.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016434668.md) |
| 服务商 | 向用户发放商品券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupons` | [4015781605](https://pay.weixin.qq.com/doc/v3/partner/4015781605.md) |
| 服务商 | 确认发放用户商品券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/confirm` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781575.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435562.md) |
| 服务商 | 向用户预发放商品券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/pre-send-coupon` | [4016434365](https://pay.weixin.qq.com/doc/v3/partner/4016434365.md) |
| 服务商 | 核销用户商品券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/use` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781608.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435636.md) |
| 服务商 | 查询用户商品券详情 | `GET /v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781582.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435702.md) |
| 服务商 | 指定券状态查询用户商品券列表 | `GET /v3/marketing/partner/product-coupon/users/{openid}/coupons` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781590.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435703.md) |
| 服务商 | 失效用户商品券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/deactivate` | [4015781578](https://pay.weixin.qq.com/doc/v3/partner/4015781578.md) |
| 服务商 | 退券 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/return` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781599.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435674.md) |
| 服务商 | 获取商品券事件通知地址 | `GET /v3/marketing/partner/product-coupon/notify-configs` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781284.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435718.md) |
| 服务商 | 设置商品券事件通知地址 | `POST /v3/marketing/partner/product-coupon/notify-configs` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015781286.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435719.md) |
| 服务商 | 提交图片生成任务 | `POST /v3/marketing/partner/product-coupon/image-generation-tasks` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4017327735.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4017327752.md) |
| 服务商 | 查询图片生成任务执行结果 | `GET /v3/marketing/partner/product-coupon/image-generation-tasks/{task_id}` | [单券](https://pay.weixin.qq.com/doc/v3/partner/4017327739.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4017327753.md) |
| 服务商 | 添加商品券批次组 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles` | [4016280622](https://pay.weixin.qq.com/doc/v3/partner/4016280622.md) |
| 服务商 | 修改商品券批次组 | `PATCH /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}` | [4016280633](https://pay.weixin.qq.com/doc/v3/partner/4016280633.md) |
| 服务商 | 修改商品券批次组发放预算 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/update-budget` | [4016280642](https://pay.weixin.qq.com/doc/v3/partner/4016280642.md) |
| 服务商 | 批次组批量关联门店 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/associate-stores` | [4016280620](https://pay.weixin.qq.com/doc/v3/partner/4016280620.md) |
| 服务商 | 批次组批量取消关联门店 | `POST /v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/disassociate-stores` | [4016280629](https://pay.weixin.qq.com/doc/v3/partner/4016280629.md) |
| 服务商 | 向用户发放商品券批次组 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupon-bundles` | [4016280664](https://pay.weixin.qq.com/doc/v3/partner/4016280664.md) |
| 服务商 | 向用户预发放商品券批次组 | `POST /v3/marketing/partner/product-coupon/users/{openid}/pre-send-coupon-bundle` | [4016280670](https://pay.weixin.qq.com/doc/v3/partner/4016280670.md) |
| 服务商 | 失效用户商品券组 | `POST /v3/marketing/partner/product-coupon/users/{openid}/coupon-bundles/{user_coupon_bundle_id}/deactivate` | [4016280658](https://pay.weixin.qq.com/doc/v3/partner/4016280658.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 调起与参数 | 点金计划 · 小程序左上角返回键管理 | [4012072514](https://pay.weixin.qq.com/doc/v3/partner/4012072514.md) |
| 伙伴 | 入站 | 投放计划状态变更通知 | [4016168699](https://pay.weixin.qq.com/doc/v3/partner/4016168699.md) |
| 伙伴 | 调起与参数 | 商品券 · 调起小程序发券组件 | [单券](https://pay.weixin.qq.com/doc/v3/partner/4016434346.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435568.md) |
| 伙伴 | 调起与参数 | 商品券 · 调起小程序核销组件 | [单券](https://pay.weixin.qq.com/doc/v3/partner/4016110739.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435640.md) |
| 伙伴 | 入站 | 商品券回调通知 | [单券](https://pay.weixin.qq.com/doc/v3/partner/4015780862.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4016435717.md) |
| 伙伴 | 入站 | 商品券 · 图片生成回调通知 | [单券](https://pay.weixin.qq.com/doc/v3/partner/4017327744.md) [多次](https://pay.weixin.qq.com/doc/v3/partner/4017327759.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C7

**微信支付分、停车与高速免密** · 42 条固定路由

已完成离线验收。见[接入指南](../README.md#支付分与交通)、[API 索引](../API.md#支付分与交通)及[请求契约](../spec/B18.jsonl)。支付分、停车和高速免密各自提供直连与服务商[退款申请及查询](../spec/traffic-refunds.jsonl)，共 12 个入口，复用既有路径，未重复计数。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 预签约 | `POST /v3/mobileplus/contract/presign` | [4070039012](https://pay.weixin.qq.com/doc/v3/merchant/4070039012.md) |
| 直连 | 通过签约协议号查询签约信息 | `GET /v3/mobileplus/contract/querycontractbycontractno` | [4070039016](https://pay.weixin.qq.com/doc/v3/merchant/4070039016.md) |
| 直连 | 通过商户签约号查询签约信息 | `GET /v3/mobileplus/contract/querycontractbyoutcontractno` | [4070039034](https://pay.weixin.qq.com/doc/v3/merchant/4070039034.md) |
| 直连 | 解约 | `POST /v3/mobileplus/contract/terminatecontract` | [4070039052](https://pay.weixin.qq.com/doc/v3/merchant/4070039052.md) |
| 直连 | 创建代扣订单 | `POST /v3/mobileplus/orders` | [4070039068](https://pay.weixin.qq.com/doc/v3/merchant/4070039068.md) |
| 直连 | 查询订单详情 | `GET /v3/mobileplus/orders/out-trade-no/{out_trade_no}` | [4070042584](https://pay.weixin.qq.com/doc/v3/merchant/4070042584.md) |
| 直连 | 创建支付分订单 | `POST /v3/payscore/serviceorder` | [4012587900](https://pay.weixin.qq.com/doc/v3/merchant/4012587900.md) |
| 直连 | 查询支付分订单 | `GET /v3/payscore/serviceorder` | [4012587902](https://pay.weixin.qq.com/doc/v3/merchant/4012587902.md) |
| 直连 | 取消支付分订单 | `POST /v3/payscore/serviceorder/{out_order_no}/cancel` | [4012587905](https://pay.weixin.qq.com/doc/v3/merchant/4012587905.md) |
| 直连 | 完结支付分订单 | `POST /v3/payscore/serviceorder/{out_order_no}/complete` | [4012587955](https://pay.weixin.qq.com/doc/v3/merchant/4012587955.md) |
| 直连 | 修改订单金额 | `POST /v3/payscore/serviceorder/{out_order_no}/modify` | [4012587957](https://pay.weixin.qq.com/doc/v3/merchant/4012587957.md) |
| 直连 | 同步订单状态 | `POST /v3/payscore/serviceorder/{out_order_no}/sync` | [4012587962](https://pay.weixin.qq.com/doc/v3/merchant/4012587962.md) |
| 直连 | 创建停车入场 | `POST /v3/vehicle/parking/parkings` | [4012533937](https://pay.weixin.qq.com/doc/v3/merchant/4012533937.md) |
| 直连 | 查询车牌服务开通信息 | `GET /v3/vehicle/parking/services/find` | [4012534043](https://pay.weixin.qq.com/doc/v3/merchant/4012534043.md) |
| 直连 | 查询订单 | `GET /v3/vehicle/transactions/out-trade-no/{out_trade_no}` | [4012534308](https://pay.weixin.qq.com/doc/v3/merchant/4012534308.md) |
| 直连 | 扣费受理 | `POST /v3/vehicle/transactions/parking` | [4012534352](https://pay.weixin.qq.com/doc/v3/merchant/4012534352.md) |
| 服务商、平台 | 提交停车场进件申请 | `POST /v3/parking/reminders/application` | [4019557780](https://pay.weixin.qq.com/doc/v3/partner/4019557780.md) |
| 服务商、平台 | 查询停车场进件申请单 | `GET /v3/parking/reminders/application/query` | [4019557794](https://pay.weixin.qq.com/doc/v3/partner/4019557794.md) |
| 服务商、平台 | 查询停车场进件申请单列表 | `GET /v3/parking/reminders/applications` | [4019557811](https://pay.weixin.qq.com/doc/v3/partner/4019557811.md) |
| 服务商、平台 | 撤回停车场进件申请 | `POST /v3/parking/reminders/application/withdraw` | [4019557799](https://pay.weixin.qq.com/doc/v3/partner/4019557799.md) |
| 服务商、平台 | 同步车辆入场通知 | `POST /v3/parking/reminders/entry` | [4019557757](https://pay.weixin.qq.com/doc/v3/partner/4019557757.md) |
| 服务商、平台 | 同步车辆离场通知 | `POST /v3/parking/reminders/exit` | [4019557725](https://pay.weixin.qq.com/doc/v3/partner/4019557725.md) |
| 服务商、平台 | 同步支付结果通知 | `POST /v3/parking/reminders/payment` | [4019557765](https://pay.weixin.qq.com/doc/v3/partner/4019557765.md) |
| 服务商、平台 | 同步非临停扩展支付 | `POST /v3/parking/reminders/ext-payment` | [4020338487](https://pay.weixin.qq.com/doc/v3/partner/4020338487.md) |
| 服务商、平台 | 查询停车场信息 | `GET /v3/parking/reminders/parking-lot` | [4023070758](https://pay.weixin.qq.com/doc/v3/partner/4023070758.md) |
| 服务商、平台 | 主动查询停车费用 | `POST /v3/parking/reminders/parking-fee` | [4019557825](https://pay.weixin.qq.com/doc/v3/partner/4019557825.md) |
| 服务商 | 预签约 | `POST /v3/mobileplus/contract/presign` | [4070039293](https://pay.weixin.qq.com/doc/v3/partner/4070039293.md) |
| 服务商 | 通过签约协议号查询签约信息 | `GET /v3/mobileplus/contract/querycontractbycontractno` | [4070039350](https://pay.weixin.qq.com/doc/v3/partner/4070039350.md) |
| 服务商 | 通过商户签约号查询签约信息 | `GET /v3/mobileplus/contract/querycontractbyoutcontractno` | [4070039402](https://pay.weixin.qq.com/doc/v3/partner/4070039402.md) |
| 服务商 | 解约 | `POST /v3/mobileplus/contract/terminatecontract` | [4070039492](https://pay.weixin.qq.com/doc/v3/partner/4070039492.md) |
| 服务商 | 创建代扣订单 | `POST /v3/mobileplus/orders` | [4070039553](https://pay.weixin.qq.com/doc/v3/partner/4070039553.md) |
| 服务商 | 查询订单详情 | `GET /v3/mobileplus/orders/out-trade-no/{out_trade_no}` | [4070042620](https://pay.weixin.qq.com/doc/v3/partner/4070042620.md) |
| 服务商 | 创建支付分订单 | `POST /v3/payscore/partner/serviceorder` | [4013138534](https://pay.weixin.qq.com/doc/v3/partner/4013138534.md) |
| 服务商 | 查询支付分订单 | `GET /v3/payscore/partner/serviceorder` | [4013138559](https://pay.weixin.qq.com/doc/v3/partner/4013138559.md) |
| 服务商 | 取消支付分订单 | `POST /v3/payscore/partner/serviceorder/{out_order_no}/cancel` | [4013138589](https://pay.weixin.qq.com/doc/v3/partner/4013138589.md) |
| 服务商 | 完结支付分订单 | `POST /v3/payscore/partner/serviceorder/{out_order_no}/complete` | [4013138598](https://pay.weixin.qq.com/doc/v3/partner/4013138598.md) |
| 服务商 | 修改支付分订单金额 | `POST /v3/payscore/partner/serviceorder/{out_order_no}/modify` | [4013138819](https://pay.weixin.qq.com/doc/v3/partner/4013138819.md) |
| 服务商 | 同步支付分订单状态 | `POST /v3/payscore/partner/serviceorder/{out_order_no}/sync` | [4013138975](https://pay.weixin.qq.com/doc/v3/partner/4013138975.md) |
| 服务商 | 创建停车入场 | `POST /v3/vehicle/parking/parkings` | [4012533994](https://pay.weixin.qq.com/doc/v3/partner/4012533994.md) |
| 服务商 | 查询车牌服务开通信息 | `GET /v3/vehicle/parking/services/find` | [4012534183](https://pay.weixin.qq.com/doc/v3/partner/4012534183.md) |
| 服务商 | 查询订单 | `GET /v3/vehicle/transactions/out-trade-no/{out_trade_no}` | [4012534441](https://pay.weixin.qq.com/doc/v3/partner/4012534441.md) |
| 服务商 | 扣费受理 | `POST /v3/vehicle/transactions/parking` | [4012534427](https://pay.weixin.qq.com/doc/v3/partner/4012534427.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 入站 | 高速手机+免密支付 · 签解约通知 | [4070042543](https://pay.weixin.qq.com/doc/v3/merchant/4070042543.md) |
| 直连 | 入站 | 高速手机+免密支付 · 支付结果通知 | [4070042569](https://pay.weixin.qq.com/doc/v3/merchant/4070042569.md) |
| 直连 | 调起与参数 | 高速手机+免密支付 · 拉起签约小程序 | [4071038582](https://pay.weixin.qq.com/doc/v3/merchant/4071038582.md) |
| 直连 | 入站 | 高速手机+免密支付 · 退款回调 | [4071039297](https://pay.weixin.qq.com/doc/v3/merchant/4071039297.md) |
| 直连 | 调起与参数 | 微信支付分 · 确认页 · 补调起参数 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012587945.md) [Android](https://pay.weixin.qq.com/doc/v3/merchant/4012587909.md) [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4012596359.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4015271805.md) [openBusinessView](https://pay.weixin.qq.com/doc/v3/merchant/4012587949.md) [旧跳转](https://pay.weixin.qq.com/doc/v3/merchant/4012596395.md) |
| 直连 | 入站 | 微信支付分 · 确认订单回调通知 | [4012587953](https://pay.weixin.qq.com/doc/v3/merchant/4012587953.md) |
| 直连 | 入站 | 微信支付分 · 支付成功回调通知 | [4012587960](https://pay.weixin.qq.com/doc/v3/merchant/4012587960.md) |
| 直连 | 入站 | 微信支付分 · 退款结果通知 | [4012587976](https://pay.weixin.qq.com/doc/v3/merchant/4012587976.md) |
| 直连 | 调起与参数 | 微信支付分 · 详情页 · 复核 V2 scoreDetail | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012587983.md) [Android](https://pay.weixin.qq.com/doc/v3/merchant/4012587980.md) [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4012596423.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4015271812.md) [openBusinessView](https://pay.weixin.qq.com/doc/v3/merchant/4012587984.md) [旧跳转](https://pay.weixin.qq.com/doc/v3/merchant/4012596449.md) |
| 直连 | 入站 | 微信支付分停车服务 · 停车入场状态变更通知 | [4012284177](https://pay.weixin.qq.com/doc/v3/merchant/4012284177.md) |
| 直连 | 调起与参数 | 微信支付分停车服务 · 小程序调起支付分停车服务开通页 | [4012284186](https://pay.weixin.qq.com/doc/v3/merchant/4012284186.md) |
| 直连 | 调起与参数 | 微信支付分停车服务 · H5调起微信支付分停车服务开通页 | [4012284235](https://pay.weixin.qq.com/doc/v3/merchant/4012284235.md) |
| 直连 | 调起与参数 | 微信支付分停车服务 · App拉起微信支付分停车服务开通页 | [4012284257](https://pay.weixin.qq.com/doc/v3/merchant/4012284257.md) |
| 直连 | 入站 | 微信支付分停车服务 · 订单支付结果通知 | [4012284311](https://pay.weixin.qq.com/doc/v3/merchant/4012284311.md) |
| 直连 | 调起与参数 | 微信支付分停车服务 · 微信垫资还款 | [4012284369](https://pay.weixin.qq.com/doc/v3/merchant/4012284369.md) |
| 直连 | 入站 | 微信支付分停车服务 · 退款结果通知 | [4012083103](https://pay.weixin.qq.com/doc/v3/merchant/4012083103.md) |
| 伙伴 | 入站 | 停车缴费服务 · 商户查费回调 | [4024070065](https://pay.weixin.qq.com/doc/v3/partner/4024070065.md) |
| 伙伴 | 入站 | 高速手机+免密支付 · 签解约通知 | [4070042606](https://pay.weixin.qq.com/doc/v3/partner/4070042606.md) |
| 伙伴 | 入站 | 高速手机+免密支付 · 支付结果通知 | [4070042615](https://pay.weixin.qq.com/doc/v3/partner/4070042615.md) |
| 伙伴 | 调起与参数 | 高速手机+免密支付 · 拉起签约小程序 | [4071039421](https://pay.weixin.qq.com/doc/v3/partner/4071039421.md) |
| 伙伴 | 入站 | 高速手机+免密支付 · 退款回调 | [4071041118](https://pay.weixin.qq.com/doc/v3/partner/4071041118.md) |
| 伙伴 | 入站 | 微信支付分 · 确认订单回调通知 | [4012586137](https://pay.weixin.qq.com/doc/v3/partner/4012586137.md) |
| 伙伴 | 入站 | 微信支付分 · 支付成功回调通知 | [4012586136](https://pay.weixin.qq.com/doc/v3/partner/4012586136.md) |
| 伙伴 | 入站 | 微信支付分 · 退款结果通知 | [4012586138](https://pay.weixin.qq.com/doc/v3/partner/4012586138.md) |
| 伙伴 | 调起与参数 | 微信支付分 · 确认页 · 补调起参数 | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012607505.md) [Android](https://pay.weixin.qq.com/doc/v3/partner/4012607507.md) [iOS](https://pay.weixin.qq.com/doc/v3/partner/4012607508.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/partner/4015271745.md) [openBusinessView](https://pay.weixin.qq.com/doc/v3/partner/4012607510.md) [旧跳转](https://pay.weixin.qq.com/doc/v3/partner/4012607511.md) |
| 伙伴 | 调起与参数 | 微信支付分 · 详情页 · 复核 V2 scoreDetail | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012607518.md) [Android](https://pay.weixin.qq.com/doc/v3/partner/4012607513.md) [iOS](https://pay.weixin.qq.com/doc/v3/partner/4012607514.md) [鸿蒙](https://pay.weixin.qq.com/doc/v3/partner/4015271776.md) [openBusinessView](https://pay.weixin.qq.com/doc/v3/partner/4012607516.md) [旧跳转](https://pay.weixin.qq.com/doc/v3/partner/4012607517.md) |
| 伙伴 | 入站 | 微信支付分停车服务 · 停车入场状态变更通知 | [4012085798](https://pay.weixin.qq.com/doc/v3/partner/4012085798.md) |
| 伙伴 | 调起与参数 | 微信支付分停车服务 · 小程序调起微信支付分停车服务开通页 | [4012085969](https://pay.weixin.qq.com/doc/v3/partner/4012085969.md) |
| 伙伴 | 调起与参数 | 微信支付分停车服务 · H5调起微信支付分停车服务开通页 | [4012085997](https://pay.weixin.qq.com/doc/v3/partner/4012085997.md) |
| 伙伴 | 调起与参数 | 微信支付分停车服务 · App拉起微信支付分停车服务开通页 | [4012086028](https://pay.weixin.qq.com/doc/v3/partner/4012086028.md) |
| 伙伴 | 入站 | 微信支付分停车服务 · 订单支付结果通知 | [4012086059](https://pay.weixin.qq.com/doc/v3/partner/4012086059.md) |
| 伙伴 | 调起与参数 | 微信支付分停车服务 · 微信垫资还款 | [4012086207](https://pay.weixin.qq.com/doc/v3/partner/4012086207.md) |
| 伙伴 | 入站 | 微信支付分停车服务 · 退款结果通知 | [4012086319](https://pay.weixin.qq.com/doc/v3/partner/4012086319.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C8

**医保支付** · 8 条固定路由

已完成离线验收。见[接入指南](../README.md#医保支付)、[API 索引](../API.md#医保支付)及[请求契约](../spec/B19.jsonl)。伙伴路径覆盖服务商、银行与支付机构。医保退款通知是主动请求，收款成功通知是入站回调。一码付直连自费复用 V2 付款码，签约查询和换取付款凭据依赖省中台，不新增微信支付路径。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 医保自费混合收款下单 | `POST /v3/med-ins/orders` | [4016781466](https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md) |
| 直连 | 使用医保自费混合订单号查看下单结果 | `GET /v3/med-ins/orders/mix-trade-no/{mix_trade_no}` | [4016781479](https://pay.weixin.qq.com/doc/v3/merchant/4016781479.md) |
| 直连 | 使用商户订单号查看下单结果 | `GET /v3/med-ins/orders/out-trade-no/{out_trade_no}` | [4016781490](https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md) |
| 直连 | 医保退款通知 | `POST /v3/med-ins/refunds/notify` | [4016781561](https://pay.weixin.qq.com/doc/v3/merchant/4016781561.md) |
| 服务商、从业机构 | 医保自费混合收款下单 | `POST /v3/med-ins/orders` | [医保服务商](https://pay.weixin.qq.com/doc/v3/partner/4012503131.md) [医保间连](https://pay.weixin.qq.com/doc/v3/partner/4018300080.md) |
| 服务商、从业机构 | 使用医保自费混合订单号查看下单结果 | `GET /v3/med-ins/orders/mix-trade-no/{mix_trade_no}` | [医保服务商](https://pay.weixin.qq.com/doc/v3/partner/4012503155.md) [医保间连](https://pay.weixin.qq.com/doc/v3/partner/4018300081.md) |
| 服务商、从业机构 | 使用服务商订单号查看下单结果 | `GET /v3/med-ins/orders/out-trade-no/{out_trade_no}` | [医保服务商](https://pay.weixin.qq.com/doc/v3/partner/4012503286.md) [医保间连](https://pay.weixin.qq.com/doc/v3/partner/4018300082.md) |
| 服务商、从业机构 | 医保退款通知 | `POST /v3/med-ins/refunds/notify` | [医保服务商](https://pay.weixin.qq.com/doc/v3/partner/4012166534.md) [医保间连](https://pay.weixin.qq.com/doc/v3/partner/4018300085.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 调起与参数 | 医保支付 · 小程序调起医保自费混合支付 | [4016781545](https://pay.weixin.qq.com/doc/v3/merchant/4016781545.md) |
| 直连 | 调起与参数 | 医保支付 · JSAPI调起医保自费混合支付 | [4016781549](https://pay.weixin.qq.com/doc/v3/merchant/4016781549.md) |
| 直连 | 入站 | 医保支付 · 医保混合收款成功通知 | [4016781554](https://pay.weixin.qq.com/doc/v3/merchant/4016781554.md) |
| 伙伴 | 调起与参数 | 医保支付（服务商模式） · 小程序调起医保自费混合支付 | [4012166993](https://pay.weixin.qq.com/doc/v3/partner/4012166993.md) |
| 伙伴 | 调起与参数 | 医保支付（服务商模式） · JSAPI调起医保自费混合支付 | [4012809233](https://pay.weixin.qq.com/doc/v3/partner/4012809233.md) |
| 伙伴 | 入站 | 医保支付（服务商模式） · 医保混合收款成功通知 | [4012165722](https://pay.weixin.qq.com/doc/v3/partner/4012165722.md) |
| 伙伴 | 调起与参数 | 医保支付（间连模式） · 小程序调起医保自费混合支付 | [4018300079](https://pay.weixin.qq.com/doc/v3/partner/4018300079.md) |
| 伙伴 | 调起与参数 | 医保支付（间连模式） · JSAPI调起医保自费混合支付 | [4018300083](https://pay.weixin.qq.com/doc/v3/partner/4018300083.md) |
| 伙伴 | 入站 | 医保支付（间连模式） · 医保混合收款成功通知 | [4018303231](https://pay.weixin.qq.com/doc/v3/partner/4018303231.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## C9

**微信电子发票** · 14 条固定路由

已完成离线验收。见[接入指南](../README.md#微信电子发票)、[API 索引](../API.md#微信电子发票)和[请求契约](../spec/B20.jsonl)。另完成[计划第 7 节](api-supplement-plan.md#7-正文引用的配套接口)的 PDF 上传与插卡，单独计 2 条。动态下载与 5 种通知独立验证，均未计入固定路由。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 服务商 | 获取开通服务商电子发票能力邀请链接 | `GET /v3/new-tax-control-fapiao/fapiaomerchant/getspinviteurl` | [4015941495](https://pay.weixin.qq.com/doc/v3/partner/4015941495.md) |
| 服务商 | 获取邀请开通的商户信息 | `GET /v3/new-tax-control-fapiao/fapiaomerchant/listspinvitemchinfo` | [4015941524](https://pay.weixin.qq.com/doc/v3/partner/4015941524.md) |
| 服务商 | 检查子商户开票功能状态 | `GET /v3/new-tax-control-fapiao/merchant/{sub_mchid}/check-status` | [4015792561](https://pay.weixin.qq.com/doc/v3/partner/4015792561.md) |
| 服务商 | 创建电子发票卡券模板 | `POST /v3/new-tax-control-fapiao/card-template` | [4015792562](https://pay.weixin.qq.com/doc/v3/partner/4015792562.md) |
| 服务商 | 配置开发选项 | `PATCH /v3/new-tax-control-fapiao/merchant/development-config` | [4015792563](https://pay.weixin.qq.com/doc/v3/partner/4015792563.md) |
| 服务商 | 获取用户抬头填写链接 | `GET /v3/new-tax-control-fapiao/user-title/title-url` | [4015770776](https://pay.weixin.qq.com/doc/v3/partner/4015770776.md) |
| 服务商 | 获取用户填写抬头信息 | `GET /v3/new-tax-control-fapiao/user-title` | [4015784260](https://pay.weixin.qq.com/doc/v3/partner/4015784260.md) |
| 服务商 | 开具通用行业电子发票 | `POST /v3/new-tax-control-fapiao/fapiao-applications/issue-general` | [4015792574](https://pay.weixin.qq.com/doc/v3/partner/4015792574.md) |
| 服务商 | 开具不动产租赁行业电子发票 | `POST /v3/new-tax-control-fapiao/fapiao-applications/real-estate-leasing` | [4015941740](https://pay.weixin.qq.com/doc/v3/partner/4015941740.md) |
| 服务商 | 开具成品油行业电子发票 | `POST /v3/new-tax-control-fapiao/fapiao-applications/issue-refined-oil` | [4016760559](https://pay.weixin.qq.com/doc/v3/partner/4016760559.md) |
| 服务商 | 开具旅客运输行业电子发票 | `POST /v3/new-tax-control-fapiao/fapiao-applications/issue-passenger-transport` | [4025863376](https://pay.weixin.qq.com/doc/v3/partner/4025863376.md) |
| 服务商 | 冲红电子发票 | `POST /v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}/reverse` | [4015792575](https://pay.weixin.qq.com/doc/v3/partner/4015792575.md) |
| 服务商 | 查询电子发票 | `GET /v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}` | [4015792567](https://pay.weixin.qq.com/doc/v3/partner/4015792567.md) |
| 服务商 | 获取发票下载信息 | `GET /v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}/fapiao-files` | [4015792576](https://pay.weixin.qq.com/doc/v3/partner/4015792576.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 动态下载 | 微信电子发票 · 下载发票文件 | [4015792569](https://pay.weixin.qq.com/doc/v3/partner/4015792569.md) |
| 伙伴 | 入站 | 微信电子发票 · 用户发票抬头填写完成通知 | [4015792559](https://pay.weixin.qq.com/doc/v3/partner/4015792559.md) |
| 伙伴 | 入站 | 微信电子发票 · 发票开具结果通知 | [4015792570](https://pay.weixin.qq.com/doc/v3/partner/4015792570.md) |
| 伙伴 | 入站 | 微信电子发票 · 发票插入用户卡包成功通知 | [4015792578](https://pay.weixin.qq.com/doc/v3/partner/4015792578.md) |
| 伙伴 | 入站 | 微信电子发票 · 发票冲红结果通知 | [4015792571](https://pay.weixin.qq.com/doc/v3/partner/4015792571.md) |
| 伙伴 | 入站 | 微信电子发票 · 发票卡券作废通知 | [4015792560](https://pay.weixin.qq.com/doc/v3/partner/4015792560.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## D1

**V2 存量红包与银行卡付款** · 4 条固定路由

4 条固定路由和领取签名已通过离线验收，复用 [redPackets.get 查询红包记录](https://pay.weixin.qq.com/doc/v2/merchant/4011937431.md)，不重复计数。仅供已开通相应产品的直连商户。见[接入说明](../README.md#存量红包与银行卡付款)、[接口索引](../API.md#存量红包与银行卡付款)、[小程序红包示例](../examples/v2-mini-red-packet.ts)及[付款示例](../examples/v2-bank-transfers.ts)。尚未真机领取或真实出款。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| V2 | 小程序红包发放 | `POST /mmpaymkttransfers/sendminiprogramhb` | [4011937425](https://pay.weixin.qq.com/doc/v2/merchant/4011937425.md) |
| V2 | 付款到银行卡API | `POST /mmpaysptrans/pay_bank` | [4011939840](https://pay.weixin.qq.com/doc/v2/merchant/4011939840.md) |
| V2 | 查询付款银行API | `POST /mmpaysptrans/query_bank` | [4011941066](https://pay.weixin.qq.com/doc/v2/merchant/4011941066.md) |
| V2 | 获取 RSA 公钥（fraud.mch.weixin.qq.com） | `POST /risk/getpublickey` | [4011941097](https://pay.weixin.qq.com/doc/v2/merchant/4011941097.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| V2 | 调起与参数 | 小程序红包 · 领取红包接口 | [4011937428](https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## D2

**支付有礼、处置通知与平台注销旧流程** · 26 条固定路由

2026-12-26 核对 26 条路由和 1 份入站通知。支付有礼双角色 16 条、旧处置地址查询与删除 2 条、平台注销旧流程 6 条通过离线验收，均仅供仍获授权的存量接入。旧通知解析处罚、拦截和申诉 3 种事件，订阅消息另行接收。实际权限和替代覆盖范围待联调。见[接入与迁移](../README.md#存量接口与迁移)、[方法索引](../API.md#存量接口与迁移)、[存量契约](../spec/B21.jsonl)及[下线记录](../spec/retired-v3.jsonl)。

**创建、修改旧通知地址已于 2026-11-30 的专页明确标为下线。** 表中标为“已下线”的两行仅保留历史记录，SDK 不提供对应方法。删除前须确认新接收方案及停用授权。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 直连 | 创建全场满额送活动 | `POST /v3/marketing/paygiftactivity/unique-threshold-activity` | [4012487898](https://pay.weixin.qq.com/doc/v3/merchant/4012487898.md) |
| 直连 | 获取活动详情接口 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}` | [4012487971](https://pay.weixin.qq.com/doc/v3/merchant/4012487971.md) |
| 直连 | 获取活动发券商户号 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}/merchants` | [4012466149](https://pay.weixin.qq.com/doc/v3/merchant/4012466149.md) |
| 直连 | 获取活动指定商品列表 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}/goods` | [4012466448](https://pay.weixin.qq.com/doc/v3/merchant/4012466448.md) |
| 直连 | 终止活动 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/terminate` | [4012466523](https://pay.weixin.qq.com/doc/v3/merchant/4012466523.md) |
| 直连 | 新增活动发券商户号 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/merchants/add` | [4012466671](https://pay.weixin.qq.com/doc/v3/merchant/4012466671.md) |
| 直连 | 获取支付有礼活动列表 | `GET /v3/marketing/paygiftactivity/activities` | [4012489126](https://pay.weixin.qq.com/doc/v3/merchant/4012489126.md) |
| 直连 | 删除活动发券商户号 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/merchants/delete` | [4012466787](https://pay.weixin.qq.com/doc/v3/merchant/4012466787.md) |
| 服务商 | 创建全场满额送活动 | `POST /v3/marketing/paygiftactivity/unique-threshold-activity` | [4012492900](https://pay.weixin.qq.com/doc/v3/partner/4012492900.md) |
| 服务商 | 获取活动详情接口 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}` | [4012492967](https://pay.weixin.qq.com/doc/v3/partner/4012492967.md) |
| 服务商 | 获取活动发券商户号 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}/merchants` | [4012466191](https://pay.weixin.qq.com/doc/v3/partner/4012466191.md) |
| 服务商 | 获取活动指定商品列表 | `GET /v3/marketing/paygiftactivity/activities/{activity_id}/goods` | [4012466492](https://pay.weixin.qq.com/doc/v3/partner/4012466492.md) |
| 服务商 | 终止活动 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/terminate` | [4012466633](https://pay.weixin.qq.com/doc/v3/partner/4012466633.md) |
| 服务商 | 新增活动发券商户号 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/merchants/add` | [4012466735](https://pay.weixin.qq.com/doc/v3/partner/4012466735.md) |
| 服务商 | 获取支付有礼活动列表 | `GET /v3/marketing/paygiftactivity/activities` | [4012493214](https://pay.weixin.qq.com/doc/v3/partner/4012493214.md) |
| 服务商 | 删除活动发券商户号 | `POST /v3/marketing/paygiftactivity/activities/{activity_id}/merchants/delete` | [4012466827](https://pay.weixin.qq.com/doc/v3/partner/4012466827.md) |
| 服务商、渠道商、从业机构 | 查询商户违规通知回调地址 | `GET /v3/merchant-risk-manage/violation-notifications` | [4012471327](https://pay.weixin.qq.com/doc/v3/partner/4012471327.md) |
| 服务商、渠道商、从业机构 | 修改商户违规通知回调地址（已下线） | `PUT /v3/merchant-risk-manage/violation-notifications` | [4012471330](https://pay.weixin.qq.com/doc/v3/partner/4012471330.md) |
| 服务商、渠道商、从业机构 | 创建商户违规通知回调地址（已下线） | `POST /v3/merchant-risk-manage/violation-notifications` | [4012471333](https://pay.weixin.qq.com/doc/v3/partner/4012471333.md) |
| 服务商、渠道商、从业机构 | 删除商户违规通知回调地址 | `DELETE /v3/merchant-risk-manage/violation-notifications` | [4012471334](https://pay.weixin.qq.com/doc/v3/partner/4012471334.md) |
| 平台 | 提交注销申请单（同级补录） | `POST /v3/ecommerce/account/cancel-applications` | [4012476217](https://pay.weixin.qq.com/doc/v3/partner/4012476217.md) |
| 服务商 | 查询注销单状态（同级补录） | `GET /v3/ecommerce/account/cancel-applications/out-apply-no/{out_apply_no}` | [4012476223](https://pay.weixin.qq.com/doc/v3/partner/4012476223.md) |
| 服务商、平台 | 注销图片上传（同级补录） | `POST /v3/ecommerce/account/cancel-applications/media` | [4012691710](https://pay.weixin.qq.com/doc/v3/partner/4012691710.md) |
| 平台 | 提交已注销商户号可用余额提现申请单 | `POST /v3/mch_operate/risk/withdrawl-apply` | [4012488950](https://pay.weixin.qq.com/doc/v3/partner/4012488950.md) |
| 平台 | 商户提现申请单号查询提现申请单状态 | `GET /v3/mch_operate/risk/withdrawl-apply/out-request-no/{out_request_no}` | [4012476164](https://pay.weixin.qq.com/doc/v3/partner/4012476164.md) |
| 平台 | 微信支付提现申请单号查询提现申请单状态 | `GET /v3/mch_operate/risk/withdrawl-apply/applyment-id/{applyment_id}` | [4012778400](https://pay.weixin.qq.com/doc/v3/partner/4012778400.md) |

| 来源 | 类型 | 场景 | 官方正文 |
| --- | --- | --- | --- |
| 伙伴 | 入站 | 商户平台处置记录（下线中） | [4012079216](https://pay.weixin.qq.com/doc/v3/partner/4012079216.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## D3

**渠道商及从业机构开户意愿确认** · 4 条固定路由

2026-12-26 已实现并通过离线测试。四条接口均仅支持渠道商、银行、支付机构，机构提交时须传名下渠道商户号。申请审核与商户授权分别核实。配套图片上传已在 [B3](#b3) 覆盖，其专页仅列普通服务商，上传材料来源及实际权限待联调。见[接入说明](../README.md#商户开户意愿确认)、[方法索引](../API.md#商户开户意愿确认)、[固定契约](../spec/B22.jsonl)与[示例](../examples/opening-confirmations.ts)。

撤销行沿用盘点时的路径模板。只传微信支付申请单号时使用 `/{applyment_id}/cancel`，双号按[官方示例](https://pay.weixin.qq.com/doc/v3/partner/4012697627-curl.md)以业务编号为路径段、申请单号为查询参数，均不增加固定路由数。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 渠道商、从业机构 | 提交申请单 | `POST /v3/apply4subject/applyment/` | [4012722388](https://pay.weixin.qq.com/doc/v3/partner/4012722388.md) |
| 渠道商、从业机构 | 撤销申请单 | `POST /v3/apply4subject/applyment/{business_code}/cancel` | [4012697627](https://pay.weixin.qq.com/doc/v3/partner/4012697627.md) |
| 渠道商、从业机构 | 查询申请单审核结果 | `GET /v3/apply4subject/applyment` | [4012697715](https://pay.weixin.qq.com/doc/v3/partner/4012697715.md) |
| 渠道商、从业机构 | 获取商户开户意愿确认状态 | `GET /v3/apply4subject/applyment/merchants/{sub_mchid}/state` | [4012467549](https://pay.weixin.qq.com/doc/v3/partner/4012467549.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## D4

**AI 支付 x402** · 1 条固定路由

2026-12-26 已实现并通过离线测试。该页列在普通商户目录中，实际仅接受 SKILLHUB 服务开发者。按[接入准备](https://pay.weixin.qq.com/doc/v3/merchant/4035576711.md)完成企业认证、开通 SkillPay 并绑定合资格商户。SDK 使用专属域名与独立开发者签名，单列计数。普通订单负责支付通知、查证及退款。真实资格、工具交付及 H5 长链接长度待授权联调。见[接入说明](../README.md#ai-支付-x402)、[方法索引](../API.md#ai-支付-x402)、[固定契约](../spec/x402.json)及[示例](../examples/x402.ts)。

| 身份 | 操作 | 方法与路径 | 官方正文 |
| --- | --- | --- | --- |
| 开发者 | x402预下单 | `POST /aipay/preorder` | [4035576740](https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md) |

[回到批次表](#微信支付接口补充清单) · [实施与验收](api-supplement-plan.md)

## 本轮补录

2026-12-26 按[升级指引](https://pay.weixin.qq.com/doc/v3/merchant/4015273741.md)核对仍有存量权限的普通商户。以下是原计划第 7 节的关联页，未重复计入 431 条基线。批次、明细与企业付款回单分别核对标识及状态，参见[商户接入示例](../examples/legacy-batches.ts)。

| 固定路由 | 公开入口 | 正文 |
| --- | --- | --- |
| `POST /v3/transfer/batches` | `transfer.batches.create` | [发起存量商家批次转账](https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md) |
| `GET /v3/transfer/batches/batch-id/{batch_id}` | `transfer.batches.get` | [按微信批次单号查询](https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md) |
| `GET /v3/transfer/batches/out-batch-no/{out_batch_no}` | `transfer.batches.get` | [按商家批次单号查询](https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md) |
| `GET /v3/transfer/batches/batch-id/{batch_id}/details/detail-id/{detail_id}` | `transfer.batches.details.get` | [按微信批次和明细单号查询](https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md) |
| `GET /v3/transfer/batches/out-batch-no/{out_batch_no}/details/out-detail-no/{out_detail_no}` | `transfer.batches.details.get` | [按商家批次和明细单号查询](https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md) |
| `POST /v3/transfer/bill-receipt` | `transfer.billReceipt.apply` | [申请批次电子回单](https://pay.weixin.qq.com/doc/v3/merchant/4012458946.md) |
| `GET /v3/transfer/bill-receipt/{out_batch_no}` | `transfer.billReceipt.get` | [查询批次电子回单](https://pay.weixin.qq.com/doc/v3/merchant/4012458950.md) |
| `POST /v3/transfer-detail/electronic-receipts` | `transferDetail.electronicReceipts.apply` | [申请转账明细电子回单](https://pay.weixin.qq.com/doc/v3/merchant/4012458967.md) |
| `GET /v3/transfer-detail/electronic-receipts` | `transferDetail.electronicReceipts.get` | [查询转账明细电子回单](https://pay.weixin.qq.com/doc/v3/merchant/4012458972.md) |

[批次通知](https://pay.weixin.qq.com/doc/v3/merchant/4012269028.md)按 `MCHTRANSFER.BATCH.FINISHED` 和 `MCHTRANSFER.BATCH.CLOSED` 分两套明文。[回单下载](https://pay.weixin.qq.com/doc/v3/merchant/4012269010.md)使用签名响应返回的短效链接。新版另兼容[业务示例的下载路径](https://pay.weixin.qq.com/doc/v3/merchant/4018940876.md)。

[付款码仿真](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)的 4 条路径独立于 41 条生产 V2 路由，见[示例](../examples/v2-sandbox.ts)。

| 仿真请求 | 入口 | 双向证书 |
| --- | --- | --- |
| `POST /xdc/apiv2getsignkey/sign/getsignkey` | `V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey` | 无需 |
| `POST /xdc/apiv2sandbox/pay/micropay` | `sandbox.xdc.apiV2Sandbox.pay.microPay` | 无需 |
| `POST /xdc/apiv2sandbox/pay/orderquery` | `sandbox.xdc.apiV2Sandbox.pay.orderQuery` | 无需 |
| `POST /xdc/apiv2sandbox/secapi/pay/reverse` | `sandbox.xdc.apiV2Sandbox.secapi.pay.reverse` | 需要 |
