import sandbox from '../spec/v2-sandbox.json' with { type: 'json' }
import { publicName, partnerLabels, isOrderQuery } from './resources.mjs'

export function renderApiDocs({
  x402,
  ops,
  entities,
  channels,
  callbacks,
  v2,
  v2Entities,
  transferLaunches,
  retired,
}) {
  const tick = (s) => '`' + s + '`'
  function methodName(operation) {
    const name = publicName(operation)
    return tick(isOrderQuery(name) ? name + '(params)' : name)
  }
  // 正文与路由表从同一份契约取方法名，避免改名后留下失效的调用提示。
  function methodRef(id) {
    const op = ops.find((item) => item.id === id)
    if (!op) throw new Error('文档引用了未知操作 ' + id)
    return tick(publicName(op))
  }
  function v2Link({ path, doc }) {
    if (
      path.startsWith('/mmpaysptrans/') ||
      path === '/risk/getpublickey' ||
      path === '/mmpaymkttransfers/sendminiprogramhb' ||
      path.startsWith('/papay/') ||
      path === '/pay/contractorder' ||
      path === '/pay/pappayapply' ||
      path.includes('profitsharing') ||
      path === '/tools/shorturl'
    )
      return 'https://pay.weixin.qq.com/doc/v2/merchant/' + doc + '.md'
    if (doc === 'face')
      return 'https://pay.wechatpay.cn/wiki/doc/wxfacepay/develop/android/facepay.html'
    if (doc.startsWith('90')) return 'https://developer.work.weixin.qq.com/document/path/' + doc
    return 'https://pay.wechatpay.cn/doc/v2/merchant/' + doc
  }
  const transferLinks = (purpose) =>
    transferLaunches
      .filter((x) => x.purpose === purpose)
      .map(
        (x) =>
          '[' +
          { jsapi: 'JSAPI 与小程序', android: 'Android', ios: 'iOS', harmony: '鸿蒙' }[x.platform] +
          '](' +
          x.url +
          ')',
      )
      .join('、')
  function relatedNotifications(event) {
    const labels =
      event.scenario === 'partner_medical_payment'
        ? ['间连']
        : event.scenario === 'partner_product_coupon'
          ? ['多次优惠']
          : event.scenario.endsWith('traffic_refund')
            ? ['高速', '停车']
            : []
    return labels.map((label, i) => ' / [' + label + '](' + event.relatedDocs[i] + ')').join('')
  }
  function apiName(id) {
    const { product, entity, method } = entities.targets.get(id)
    return tick(product) + ' · ' + tick(entity + '#' + method)
  }
  const v2Apis = Object.entries(v2Entities).map(([name, item]) => {
    const partner = item.partner
    const special = partner?.path ? ' · ' + tick(partner.path) : ''
    const source = item.doc
      ? '[' + tick(item.api) + '](https://pay.weixin.qq.com/doc/v2/merchant/' + item.doc + '.md)'
      : tick(item.api)
    const method = partner
      ? '[' +
        tick('Partner' + item.api) +
        '](https://pay.weixin.qq.com/doc/v2/partner/' +
        partner.doc +
        '.md)' +
        special
      : '—'
    return `| ${tick(name)} | ${source} | ${method} |`
  })
  const doc = [
    '# 微信支付 API 索引',
    '',
    '## API v3',
    '',
    '由 spec 生成。普通商户使用 `WeChatPay`，服务商使用 `PartnerClient`。下表请求由客户端绑定的商户签名。除投诉图片下载和代金券明细链接申请的 HTTP 200 可无签名外，成功响应均需平台验签。出现任一签名头时仍须完整验签。默认不重试。仅标明允许的 GET 可显式开启重试。时间为协议核对日期，离线覆盖不代表实际商户授权。',
    '',
    '### 业务类与路径对照',
    '',
    '从 `wechatpay-next/v3` 导入 `V3Credentials` 和 `Client` 或 `PartnerClient`。将表中的产品路径加在 `wechatpay-next/v3/api/` 后面。例如 `pay` 的 `OrderAPI#query` 表示从 `wechatpay-next/v3/api/pay` 导入 `OrderAPI`，使用 `new OrderAPI(client).query(params)`。已有的根入口客户端也可传给对应角色的业务类。[完整示例](examples/v3-entities.ts)',
    '',
    '同一方法占多行时按互斥参数选择操作 ID，实际只发起一个调用。操作 ID 对应选路后的日志与请求观测事件。不同产品可使用同一 HTTP 路径，按产品和角色选择业务类。',
    '',
    '### 出站请求',
    '',
    '下表列出相对于客户端实例的调用路径。省略 `/v3/`，路径段使用小驼峰，订单号等动态值放在参数中。直连用 `client.pay.transactions(params)` 查单，服务商用 `partner.pay.partner.transactions(params)`。参见 [V3 路径与调用方法](README.md#v3-路径与调用方法)。',
    '',
    '请求方法支持直接调用和解构传递。服务商的 `out_trade_no` 和 `out_refund_no` 各自在同一服务商号下跨子商户唯一。可用 `isPaidTransaction(order)` 检查成功状态、交易号、总额和币种，入账前仍须核对本地订单与商户归属。',
    '',
    'V3 请求文本支持 1 至 3 字节的 UTF-8 字符。服务商预付订单可按权限传 `funds_account: "PREPAID"`。退款补查时使用 `matchesRefundAmount(expected, actual)` 核对总额、退款额、币种以及双方均提供的出资明细。',
    '',
    '| 角色与兼容客户端 | 产品 · 业务类方法 | 路径调用与参数 | 操作 ID | 路由 | 成功 | 允许重试 | 依据 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...ops.map(
      (operation) =>
        `| ${operation.role === 'merchant' ? 'WeChatPay' : 'PartnerClient'}${operation.partnerTypes ? ' · ' + operation.partnerTypes.map((t) => partnerLabels[t]).join('、') : ''} | ${apiName(operation.id)} | ${methodName(operation)} · ${tick(operation.params)} | ${tick(operation.id)} | ${tick(operation.method + ' ' + operation.path)} | ${operation.status} ${tick(operation.result)} | ${operation.retry ? '是' : '否'} | [${operation.title}](${operation.url})${operation.authorized ? ' / [授权后](' + operation.authorized + ')' : ''}${operation.miniapp ? ' / [小程序](' + operation.miniapp + ')' : ''}${(operation.relatedDocs ?? []).map((url, i) => ' / [' + (operation.result === 'InvoiceFiles' ? '动态下载' : '同路径 ' + (i + 1)) + '](' + url + ')').join('')} · ${operation.evidence} ${operation.checked} |`,
    ),
    '',
    '### 动态文件下载',
    '',
    '使用原客户端核验并登记的原始响应，不能替换为 URL 或对象副本。分账账单从分账产品申请后交给同一客户端的支付账单类下载。发票返回 `Promise<Buffer>`，其他下载返回 `APIPromise<Buffer>` 或写入新文件后返回 `APIPromise<number>`。',
    '',
    '| 角色 | 原资源 | 产品 | 实例方法 |',
    '| --- | --- | --- | --- |',
    ...entities.downloads.map(({ role, entity, path, source }) => {
      const [product, name] = entity.split('.')
      const methods = source === 'invoice' ? ['download'] : ['download', 'downloadToFile']
      return `| ${role === 'merchant' ? '普通商户' : '合作伙伴'} | ${tick(path)} | ${tick(product)} | ${methods.map((m) => tick(name + '#' + m)).join(' · ')} |`
    }),
    '',
    '### 商户开户意愿确认',
    '',
    '[接入与权限](README.md#商户开户意愿确认) · [原单补查示例](examples/opening-confirmations.ts) · [接入准备](https://pay.weixin.qq.com/doc/v3/partner/4012064824.md) · [开发指引](https://pay.weixin.qq.com/doc/v3/partner/4012064832.md) · [常见问题](https://pay.weixin.qq.com/doc/v3/partner/4016644196.md)',
    '',
    '仅渠道商、银行、支付机构可用 `apply4subject.applyment`。后两种身份仅在提交时另传所属渠道的 `channel_id`。提交保留路径尾斜杠，查询进度不带尾斜杠。撤销只传微信支付申请单号时走 `POST /v3/apply4subject/applyment/{applyment_id}/cancel`。双号时按[官方示例](https://pay.weixin.qq.com/doc/v3/partner/4012697627-curl.md)把业务申请编号放入路径、申请单号放入查询串。撤销不发送正文。审核通过后仍须核实商户号授权。',
    '',
    '### 存量接口与迁移',
    '',
    '以下能力仅供仍具备相应权限的存量接入。详见[可用性与迁移说明](README.md#存量接口与迁移)。',
    '',
    '- [支付有礼](examples/pay-gift.ts)由普通商户或普通服务商调用 `marketing.payGiftActivity`。新投放优先使用[投放计划](examples/delivery-plans.ts)。',
    '- [处置通知地址](examples/legacy-violation-address.ts)仅保留 `merchantRiskManage.violationNotifications.get` 与 `merchantRiskManage.violationNotifications.delete`。旧回调场景为 `partner_legacy_violation`。见[旧通知与订阅并行处理](examples/legacy-violation.ts)。',
    '- [旧版注销和提现](examples/legacy-cancellation.ts)分别使用 `ecommerce.account.cancelApplications` 和 `mchOperate.risk.withdrawlApply`。新申请优先使用 `ecommerce.account.applyCancelWithdraw`，详见[新流程](README.md#注销与提现)。',
    '',
    '下表是已下线接口的历史记录，SDK 不生成调用方法。错误码也可能用于其他参数错误。',
    '',
    '| 已下线操作 | 旧请求 | 专页列明的错误 | 替代方案 |',
    '| --- | --- | --- | --- |',
    ...retired.map(
      (r) =>
        '| [' +
        r.title +
        '](' +
        r.url +
        ') · ' +
        r.updated +
        ' | ' +
        tick(r.method + ' ' + r.path) +
        ' | ' +
        tick(r.status + ' ' + r.code) +
        ' | [合作伙伴订阅](https://pay.weixin.qq.com/doc/v3/partner/4016022264.md) |',
    ),
    '',
    '### 微信电子发票',
    '',
    '普通服务商使用 `PartnerClient.newTaxControlFapiao`。见[接入指南](README.md#微信电子发票)和[邀请、配置及抬头](examples/invoice-merchants.ts)。[行业开票](examples/invoice-issue.ts)、[冲红与插卡](examples/invoice-cards.ts)成功返回 HTTP 202，仅表示已受理。用原申请单号查单，逐张核对结果。',
    '',
    '- [发票文件下载](examples/invoice-download.ts)在 `newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get` 验签后 30 秒内调用 `newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download`。动态地址只用于已开具的发票，免签并验证 SM3，返回 `Promise<Buffer>`。',
    '- [共用回调地址](examples/invoice-notifications.ts)调用 `Notifications.parseInvoice` 解析五种通知。先验签、解密、核对归属和幂等入库，再应答 204。',
    '',
    '### 医保支付',
    '',
    '[接入指南](README.md#医保支付)包含权限、字段、金额与恢复步骤。直连使用 `WeChatPay.medIns`，普通服务商、银行和支付机构使用 `PartnerClient.medIns`。伙伴请求表中第二份同路径文档对应间连。',
    '',
    '| 模式 | 开发指引 | 小程序 | JSAPI | 收款成功通知 |',
    '| --- | --- | --- | --- | --- |',
    '| 直连 | [接入](https://pay.weixin.qq.com/doc/v3/merchant/4016824681.md) | [调起](https://pay.weixin.qq.com/doc/v3/merchant/4016781545.md) | [调起](https://pay.weixin.qq.com/doc/v3/merchant/4016781549.md) | [medical_payment](https://pay.weixin.qq.com/doc/v3/merchant/4016781554.md) |',
    '| 服务商 | [接入](https://pay.weixin.qq.com/doc/v3/partner/4017149893.md) | [调起](https://pay.weixin.qq.com/doc/v3/partner/4012166993.md) | [调起](https://pay.weixin.qq.com/doc/v3/partner/4012809233.md) | [partner_medical_payment](https://pay.weixin.qq.com/doc/v3/partner/4012165722.md) |',
    '| 间连 | [接入](https://pay.weixin.qq.com/doc/v3/partner/4016824703.md) | [调起](https://pay.weixin.qq.com/doc/v3/partner/4018300079.md) | [调起](https://pay.weixin.qq.com/doc/v3/partner/4018300083.md) | [partner_medical_payment](https://pay.weixin.qq.com/doc/v3/partner/4018303231.md) |',
    '',
    '- [混合下单与补查](examples/medical-orders.ts)使用 `medicalIdDigest` 处理证件，调用 `medIns.orders.get` 时选 `mix_trade_no` 或 `out_trade_no`。伙伴另传 `sub_mchid`。',
    '- [调起示例](examples/medical-frontend.ts)用 `medicalPaymentLaunch` 组装控件参数。[收款通知](examples/medical-notifications.ts)以混合订单状态为准，验签解密后核对应用、医疗机构、用户和金额。',
    '- [医保退款通知](examples/medical-refunds.ts)是主动请求，`mix_trade_no` 在查询串，退款明细在 JSON 正文，成功返回 204。自费退款另行处理。',
    '- [一码付](examples/medical-one-code.ts)的签约查询和换码依赖省中台，直连自费调用 V2 付款码支付。见[直连指引](https://pay.weixin.qq.com/doc/v3/merchant/4026276043.md)和[伙伴指引](https://pay.weixin.qq.com/doc/v3/partner/4027117105.md)。',
    '',
    '### 支付分与交通',
    '',
    '[接入指南](README.md#支付分与交通)列出 42 条新增路由和 12 个共用退款入口。退款通过 `refund.domestic.refunds` 下的 `payScore`、`mobilePlus` 或 `parking` 申请和查询。以下链接分别给出直连与普通服务商的调起参数。',
    '',
    '- [支付分订单](examples/pay-score-orders.ts)按确认、完结和收款状态分别处理。[确认与详情](examples/pay-score-frontend.ts)分别使用 `payScoreConfirmLaunch` 和 `PayV2Client.frontend.scoreDetail`。',
    '- [高速手机免密](examples/mobile-plus.ts)先查协议归属，按签约车辆创建通行费订单。[支付分停车](examples/parking.ts)先核实入场状态，再申请扣费。[前端示例](examples/traffic-frontend.ts)含签约、开通、垫资还款。',
    '- [退款](examples/traffic-refunds.ts)入口按产品区分。支付分使用收款明细中的 `transaction_id`，持久化后按原退款单号补查。[异步通知](examples/traffic-notifications.ts)按本地原单核对归属，交易和退款分别去重。',
    '- [停车缴费](examples/parking-reminders.ts)同时支持普通服务商与平台商户。进出场和缴费是主动请求。[同步查费](examples/parking-fee.ts)用 `ParkingFeeResponder` 验签解密和签名应答，须在 3 秒内返回带 Authorization 的 HTTP 200 JSON。',
    '',
    '| 场景 | 普通商户 | 普通服务商 |',
    '| --- | --- | --- |',
    '| 确认页 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012587945.md) · [Android](https://pay.weixin.qq.com/doc/v3/merchant/4012587909.md) · [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4012596359.md) · [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4015271805.md) · [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012587949.md) · [旧版跳转](https://pay.weixin.qq.com/doc/v3/merchant/4012596395.md) | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012607505.md) · [Android](https://pay.weixin.qq.com/doc/v3/partner/4012607507.md) · [iOS](https://pay.weixin.qq.com/doc/v3/partner/4012607508.md) · [鸿蒙](https://pay.weixin.qq.com/doc/v3/partner/4015271745.md) · [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012607510.md) · [旧版跳转](https://pay.weixin.qq.com/doc/v3/partner/4012607511.md) |',
    '| 详情页 | [JSAPI](https://pay.weixin.qq.com/doc/v3/merchant/4012587983.md) · [Android](https://pay.weixin.qq.com/doc/v3/merchant/4012587980.md) · [iOS](https://pay.weixin.qq.com/doc/v3/merchant/4012596423.md) · [鸿蒙](https://pay.weixin.qq.com/doc/v3/merchant/4015271812.md) · [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012587984.md) · [旧版跳转](https://pay.weixin.qq.com/doc/v3/merchant/4012596449.md) | [JSAPI](https://pay.weixin.qq.com/doc/v3/partner/4012607518.md) · [Android](https://pay.weixin.qq.com/doc/v3/partner/4012607513.md) · [iOS](https://pay.weixin.qq.com/doc/v3/partner/4012607514.md) · [鸿蒙](https://pay.weixin.qq.com/doc/v3/partner/4015271776.md) · [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012607516.md) · [旧版跳转](https://pay.weixin.qq.com/doc/v3/partner/4012607517.md) |',
    '| 高速签约 | [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4071038582.md) | [小程序](https://pay.weixin.qq.com/doc/v3/partner/4071039421.md) |',
    '| 停车服务开通 | [小程序](https://pay.weixin.qq.com/doc/v3/merchant/4012284186.md) · [H5](https://pay.weixin.qq.com/doc/v3/merchant/4012284235.md) · [App](https://pay.weixin.qq.com/doc/v3/merchant/4012284257.md) | [小程序](https://pay.weixin.qq.com/doc/v3/partner/4012085969.md) · [H5](https://pay.weixin.qq.com/doc/v3/partner/4012085997.md) · [App](https://pay.weixin.qq.com/doc/v3/partner/4012086028.md) |',
    '| 垫资还款 | [小程序和 App](https://pay.weixin.qq.com/doc/v3/merchant/4012284369.md) | [小程序和 App](https://pay.weixin.qq.com/doc/v3/partner/4012086207.md) |',
    '',
    '### 投放与商品券',
    '',
    '[接入指南](README.md#投放与商品券)按业务顺序列出 45 条路由的使用条件。点金使用 `goldPlan.merchants`，投放和商品券使用 `marketing.partner`。普通服务商可使用全部接口，渠道商仅可用点金。',
    '',
    '- [点金计划](examples/gold-plan.ts)按特约商户与支付场景开关。小程序在 `wx.requestPayment` 中配置[返回键](https://pay.weixin.qq.com/doc/v3/partner/4012072514.md)。',
    '- [投放计划](examples/delivery-plans.ts)先校验库存与时间，按品牌查证。多次优惠按[开发指引](https://pay.weixin.qq.com/doc/v3/partner/4071591111.md)自定义投放。[投放条件](https://pay.weixin.qq.com/doc/v3/partner/4016111064.md)另约束可用批次和限领额度。',
    '- [商品券](examples/product-coupons.ts)核对品牌授权及服务商的通知地址。[图片](examples/product-images.ts)使用专用上传、拼图与抠图任务，按任务号补查。',
    '- [批次](examples/product-stocks.ts)按券管理库存、预传券码和关联门店。[批次组](examples/product-stock-bundles.ts)按组调整预算和门店，轮次索引从零开始。',
    '- [用户券](examples/product-users.ts)按原发券、核销或退券流水查证。[通知](examples/product-notifications.ts)区分投放状态与商品券事件，收到领券事件后逐张确认。',
    '- [小程序组件](examples/product-frontend.ts)用 `productCouponReceiveLaunch` 调起[单券领取](https://pay.weixin.qq.com/doc/v3/partner/4016434346.md)或[券组领取](https://pay.weixin.qq.com/doc/v3/partner/4016435568.md)，用 `productCouponUseLaunch` 组装[单券核销](https://pay.weixin.qq.com/doc/v3/partner/4016110739.md)和[多次优惠核销](https://pay.weixin.qq.com/doc/v3/partner/4016435640.md)的选品参数。核销结果须在服务端确认。',
    '',
    '### 品牌与会员',
    '',
    '[接入指南](README.md#品牌与会员)列出授权条件、处理顺序与补查方式。`PartnerClient` 的 `brand` 及 `brandBasic` 限普通服务商。以下操作和共用路径均按产品区分。',
    '',
    '- [品牌入驻](examples/brand-applications.ts)使用原业务编号或申请单号查证。[产品授权与门店](examples/brand-stores.ts)分别核对审核状态、营业状态。删除门店签名覆盖含品牌 ID 的 JSON 正文。[商家名片](examples/brand-cards.ts)区分申请撤销与生效后解绑。',
    '- [名片会员](examples/brand-members.ts)覆盖模板、用户卡、动态、优惠活动和积分。[微信会员卡权益](examples/member-card-rights.ts)按创建方身份调用 `marketing.memberCardOpen.cards.codes.rights`，普通商户与普通服务商均可使用。',
    '- [前端示例](examples/brand-frontend.ts)在服务端用 `brandMemberLaunch` 检查预授权有效期并生成[小程序](https://pay.weixin.qq.com/doc/v3/partner/4015273633.md)与[公众号 H5](https://pay.weixin.qq.com/doc/v3/partner/4015331476.md)的调起参数。用 `brandMemberAttach` 在原下单请求中[同步会员动态](https://pay.weixin.qq.com/doc/v3/partner/4015534755.md)。',
    '- [连锁品牌分账](examples/brand-sharing.ts)使用 `brand.profitSharing`。[通知示例](examples/brand-notifications.ts)分别使用服务商的 `partner_brand_member` 和接收方的 `partner_brand_profitsharing`，验签解密并可靠入库后应答 204。',
    '- [共享上传和下载](examples/brand-assets.ts)复用[资料图片](https://pay.weixin.qq.com/doc/v3/partner/4016276333.md)、[营销图片](https://pay.weixin.qq.com/doc/v3/partner/4015900513.md)、[分账账单](https://pay.weixin.qq.com/doc/v3/partner/4012715572.md)和[账单下载](https://pay.weixin.qq.com/doc/v3/partner/4012076073.md)。图片凭据分别为 `media_id` 和 `media_url`。',
    '',
    '### 营销与运营',
    '',
    '参见[接入指南](README.md#营销与运营)。同一路径按调用身份分别校验。伙伴在上表标注的商户类型范围内使用，均需先开通相应产品。',
    '',
    '- [代金券](examples/favor.ts)使用 `marketing.favor`。签名方与批次创建方可以不同，按原始凭证查券。创建方可通过 ' +
      methodRef('v3.marketing.favor.flows.use') +
      ' 或 ' +
      methodRef('v3.marketing.favor.flows.refund') +
      ' 申请明细，30 秒内将原对象传给同一客户端的 `marketing.favor.stocks.download` 或 `marketing.favor.stocks.downloadToFile`，SDK 校验 SHA1。',
    '- [营销图片和委托营销](examples/marketing.ts)使用 `marketing.favor.media` 与 `marketing.partnerships`。上传返回 `media_url`。建立关系时 `idempotency_key` 只放请求头，查询对象只编码一次。',
    '- [商家券](examples/busi-favor.ts)使用 `marketing.busiFavor`。按满减、折扣或换购选择一套规则，按用户、应用和批次查询，逐券核对。',
    '- [智慧商圈](examples/business-circle.ts)使用 `businessCircle`，积分以交易为单位去重。[支付即服务](examples/smart-guide.ts)使用 `smartGuide.guides`，更新用 PATCH，姓名、手机号及查询手机号由 SDK 加密。',
    '- [通知处理](examples/marketing-notifications.ts)按可信入口区分代金券核销和商圈三类通知。前者用 `acknowledge()` 返回 204，后者用 `acknowledgeBusinessCircle()` 返回 200 和成功正文。',
    '',
    '### 平台收付通账户、账单与跨境付款',
    '',
    '平台账户使用 `merchant.fund`，二级商户账户使用 `ecommerce.fund`，跨境付款使用 `fundsToOversea`。18 条新增路径限平台商户，3 条共用账单路径按上表的支持商户栏校验。参见[接入指南](README.md#平台收付通账户账单与跨境付款)。',
    '',
    '- [账户余额](examples/ecommerce-balances.ts)按平台和二级商户分开查实时、日终余额。[预约提现](examples/ecommerce-withdrawals.ts)按原单号补查。二级商户按日终余额提现单独使用 `platSolution.ecommerce.withdraw.dayEndBalanceWithdraw`。',
    '- [提现通知](examples/ecommerce-withdrawal-notification.ts)指定 `partner_ecommerce_withdrawal`。平台自身的明文无商户号，须通过可信接收入口选择平台密钥，并绑定本地原单。',
    '- [账单与异常文件](examples/ecommerce-bills.ts)按上表路径申请，再用同一客户端的 `ecommerce.bill.download` 或 `ecommerce.bill.downloadToFile` 下载[普通文件](https://pay.weixin.qq.com/doc/v3/partner/4012124894.md)或[加密分片](https://pay.weixin.qq.com/doc/v3/partner/4014314390.md)。分账链接 30 秒有效，其余 5 分钟。二级商户汇总账单固定使用 ALL。',
    '- [跨境付款](examples/ecommerce-overseas.ts)先核对剩余额度。受理或超时后按原商户出境单号、二级商户号和微信支付订单号查证，成功后核对购付汇账单。',
    '',
    '### 平台收付通交易、分账与退款',
    '',
    '平台收付通使用 `pay.partner.transactions.ecommerce` 和 `combineTransactions.ecommerce` 下单、查单和关单。普通支付和合单支付共复用 13 条已有路径，按平台文档单独校验。另有 17 条独立路径。详见[支付、补差与退款接入指南](README.md#平台收付通交易分账与退款)。',
    '',
    '- [普通支付与合单](examples/ecommerce-payments.ts)按笔指定 `settle_info`。普通支付查单、关单及合单支持普通服务商和平台商户。普通支付下单仅限平台商户。',
    '- [补差](examples/ecommerce-subsidies.ts)按普通服务商资格调用。支付结算后、分账前核对原单补差金额。已退款且无需补差时才可取消。',
    '- [分账与回退](examples/ecommerce-sharing.ts)按交易号、出资二级商户和原单号补查。解冻与分账均为异步处理，不能仅按受理结果入账。',
    '- [退款与垫付回补](examples/ecommerce-refunds.ts)支持微信退款号或商户退款号查单。原退款、分账回退、补差回退和垫付回补分别记账。',
    '- [四种通知](examples/ecommerce-notifications.ts)从可信入口指定下表的 `partner_ecommerce_*` 场景。分账动账由商户号接收方验签解密。',
    '',
    '### 平台收付通商户管理',
    '',
    '通过 `PartnerClient` 调用，身份按各接口的支持商户栏校验。见[接入与权限](README.md#平台收付通商户管理)。',
    '',
    '- [二级商户进件](examples/ecommerce-applications.ts)使用 `ecommerce.applyments`。查询和撤销使用 `out_request_no` 或 `applyment_id`，进件单号超过安全整数范围时保留十进制字符串。与特约商户进件的 `business_code` 分开保存。',
    '- [注销与主体查询](examples/ecommerce-cancellations.ts)中，' +
      methodRef('v3.partner.ecommerce.cancellations.validate') +
      ' 按普通服务商校验，`create` 和 `get` 按平台商户校验。注销单号为字符串，资金清退需逐笔核对。`ecommerce.subjectSubMerchants` 在签名前加密证件号，分页保留原始查询条件。',
    '- [修改主体](examples/ecommerce-subject-changes.ts)使用 `mchAlterApply.mchSubjectAlterApplyment`。按 `apply_id` 或 `merchant_code` 加 `out_request_no` 查询。撤销发送空正文 POST，返回 `FAIL` 或结果未知时按原编号复查。',
    '',
    '### 消费者投诉',
    '',
    '直连与合作伙伴各有 13 条路由。先[分页查单和核对归属](examples/complaint-query.ts)，再[回复、审批或完结](examples/complaint-actions.ts)。同意退款还须按原订单单独发起退款。即时服务以 `idempotent_id` 去重，`log_id` 可在协商历史中核对。见[接入指南](README.md#消费者投诉)。',
    '',
    '[投诉图片](examples/complaint-images.ts)上传最大 2 MiB。用 `complaintImageId(url)` 从已核实的凭证地址中提取原始标识，下载返回 Buffer。按照[文件与图片验签说明](https://pay.weixin.qq.com/doc/v3/merchant/4013053249.md)处理可无签名的二进制响应，有签名头仍须校验。',
    '',
    '[管理通知地址并接收回调](examples/complaint-notifications.ts)。两角色分别指定 `complaint` 和 `partner_complaint`。通知没有可靠的子商户号，入库去重、应答后再补查所属商户。',
    '',
    '### 特约商户管理',
    '',
    '`PartnerClient` 的 `partnerType` 默认普通服务商 `service_provider`。平台商户使用 `platform`，渠道商、银行和支付机构分别使用 `channel`、`bank`、`payment_institution`。各接口资格见上表。参阅[接入指南](README.md#特约商户管理)。',
    '',
    '[上传](examples/partner-media.ts)由 SDK 计算 SHA-256，签名 multipart 中的 `meta` 原文。[进件](examples/sub-applications.ts)超时按 `business_code` 查询。应用保存 `applyment_id` 时应保留完整精度。按账户类型查询[银行与支行](examples/partner-banks.ts)，提交[结算修改](examples/sub-settlement.ts)或[身份核实](examples/inactive-verifications.ts)后按子商户与平台单号补查。未取得平台单号时人工核实，避免重发。',
    '',
    '[合作伙伴订阅](examples/merchant-subscription.ts)使用 `partner_merchant_notify`。按主题核对 `message_content.merchant_code` 和业务编号，管控变更以 `mchOperationManage.merchantLimitations.get` 的补查结果为准。',
    '',
    '### 合单与普通订单',
    '',
    '服务商的普通交易与退款逐单传 `sub_mchid`。合单按 `combine_out_trade_no` 查询或关闭，服务商在各商品单传 `sub_mchid`。普通支付和合单的通知均为 `TRANSACTION.SUCCESS`，用可信入口指定场景，逐笔核对完整的本地订单。退款按原商品单办理。见[合单示例](examples/combine.ts)。',
    '',
    '### 商家转账',
    '',
    '仅 `WeChatPay`。`fundApp.mchTransfer.transferBills.get`、`fundApp.mchTransfer.elecSign.apply` 与 `fundApp.mchTransfer.elecSign.get` 都在 `out_bill_no` 和 `transfer_bill_no` 中选一个。发起后使用原单号补查，撤销受理也需查终态。`user_name` 传明文，由 SDK 加密。见[确认收款与撤销](examples/transfers.ts)。',
    '',
    '免确认收款须核对授权状态和用户。' +
      methodRef('v3.transfers.createAuthorized') +
      ' 使用 `authorization_id` 或 `out_authorization_no`，不能同时传入。转账与授权分别核对。见[授权示例](examples/transfer-authorization.ts)与[通知处理](examples/transfer-notifications.ts)。',
    '',
    '`frontend.transfer` 在本地生成调起参数。JSAPI 和小程序传原始 `package_info`，APP 传平台并使用已编码的 `query`。收款见' +
      transferLinks('transfer') +
      '。免确认授权见' +
      transferLinks('authorization') +
      '。',
    '',
    '回单 `FINISHED` 后将查询结果原对象传入同一客户端的 `fundApp.mchTransfer.elecSign.download` 或 `fundApp.mchTransfer.elecSign.downloadToFile`。链接 10 分钟有效，校验文件原始字节摘要。见[下载协议](https://pay.weixin.qq.com/doc/v3/merchant/4013866774.md)与[回单示例](examples/transfer-receipts.ts)。',
    '',
    '### 存量批次转账',
    '',
    '仅保留旧产品权限的普通商户使用 `transfer.batches`。[原单核对](examples/legacy-batches.ts)按同一类批次号与明细号查询，明细列表需传 `need_query_detail: true` 和 `detail_status`。收到 `transfer_batch` 完成通知后逐笔核对。',
    '',
    '批次或明细回单达到 `FINISHED` 后，十分钟内把原始响应传给同一客户端的 `transfer.billReceipt.download` 或 `transfer.billReceipt.downloadToFile`。见[下载文档](https://pay.weixin.qq.com/doc/v3/merchant/4012269010.md)及[接入条件](README.md#存量批次转账)。',
    '',
    '### 分账与回退',
    '',
    '下单时设置 `settle_info.profit_sharing`。见[接收方管理](examples/sharing-receivers.ts)、[额度与分账](examples/profit-sharing.ts)和[回退](examples/sharing-returns.ts)。商户号接收方必传 `name`，由 SDK 加密。服务商按出资方传 `sub_mchid`。`profitSharing.transactions.amounts` 只传交易号，`profitSharing.merchantConfigs` 仅服务商可用，单位为万分比。分账或解冻超时用 `profitSharing.orders.get` 查原单，`FINISHED` 后仍须逐项核对 `result`。回退用 `profitSharing.returnOrders.get` 补查。',
    '',
    '动账通知由商户号接收方验签、解密和核对发起方。两种方向共用 `TRANSACTION.SUCCESS`，按已验签的 `summary` 及本地单据区分分账与回退。见[动账示例](examples/sharing-notifications.ts)。',
    '',
    '### 账单下载',
    '',
    '把同一客户端的已验签申请结果原对象交给 `bill.download(bill, options)` 或 `bill.downloadToFile(bill, path, options)`，分别返回明文 Buffer 或写入字节数。下载使用限时地址，按原始查询串签名，按申请响应校验摘要。服务商申请交易账单时省略 `sub_mchid` 表示全部。加密资金账单逐片验证、解密，按 `bill_sequence` 合并。见[普通账单](https://pay.weixin.qq.com/doc/v3/merchant/4013071238.md)、[加密账单](https://pay.weixin.qq.com/doc/v3/partner/4014314390.md)与[示例](examples/bills.ts)。',
    '',
    '`profitSharing.bills` 的链接只有 30 秒有效，其他账单为 5 分钟。服务商省略 `sub_mchid` 申请全部分账账单。[品牌](https://pay.weixin.qq.com/doc/v3/partner/4012715572.md)和[平台](https://pay.weixin.qq.com/doc/v3/partner/4012761131.md)的分账账单共用该申请路径。下载协议见[直连](https://pay.weixin.qq.com/doc/v3/merchant/4012289690.md)与[服务商](https://pay.weixin.qq.com/doc/v3/partner/4012075366.md)。',
    '',
    '### 敏感字段与证书',
    '',
    '`security.echo` 的 `encrypted_echo_message`、`refund.domestic.refunds.applyAbnormalRefund` 的用户卡号与姓名都传明文，SDK 在签名前加密。回显响应经解密比对后返回。回调的内层测试值用 `decryptSecurityEcho(event.plaintext, merchantPrivateKey)` 解密。安全测试通知不含商户身份，不能绑定子商户。用 `decryptPlatformCertificates(await client.certificates.list({}), apiV3Key)` 检查证书，客户端不会自动变更信任。见[验签、证书与异常退款示例](examples/security.ts)。',
    '',
    '### 本地调起签名',
    '',
    '[公众号 JS-SDK](examples/channels.ts) 使用 `frontend.chooseWXPay({ prepay_id })`，服务商按原下单应用选填 `sub_appid`。页面签名单独取得，等 `wx.ready` 再传带 `timestamp` 的调起参数。支付分 APP 详情额外返回正式版 `extInfo`。',
    '',
    'JSAPI 和小程序调用 `frontend.payment({ channel, prepay_id })`。用子商户应用调起时传入下单使用的 `sub_appid`。APP 另传 `platform`（ios、android 或 harmony），子商户 APP 调起须同时传 `sub_appid` 和 `sub_mchid`。合单 APP 需核实实际下单应用及对应商户号，电商场景见[合单调起](https://pay.weixin.qq.com/doc/v3/partner/4012090949.md)。H5 直接使用 `h5_url`，回跳后使用查单或通知确认结果。见[APP 与 H5 示例](examples/channels.ts)。',
    '',
    ...channels.map(
      (channel) =>
        `- ${channel.role === 'merchant' ? '普通商户' : '服务商'} [${channel.channel}](${channel.url}) · ${channel.evidence} ${channel.checked}`,
    ),
    '',
    '### 通知',
    '',
    '在 `wechatpay-next/callbacks` 创建 `Notifications` 实例。通过可信路由选择场景，固定子商户入口在启动时调用 `receiver.forSubMerchant(subMchId)`，随后使用绑定实例的 `parse`。共享入口使用 `receiver.parse`。异步通知核对归属并完成持久化后再应答。停车缴费查费请求单独用 `ParkingFeeResponder.respond` 签名返回实时费用。',
    '',
    '| 场景 | 事件 | 明文类型 | 依据 |',
    '| --- | --- | --- | --- |',
    ...callbacks.map(
      (event) =>
        `| ${tick(event.scenario)} | ${tick(event.event)} | ${tick(event.model)} | [${event.title}](${event.url})${relatedNotifications(event)} · ${event.evidence} ${event.checked} |`,
    ),
    '',
  ]
  doc.push(
    '## AI 支付 x402',
    '',
    '从 `wechatpay-next/x402` 导入 `Credentials`、`Client` 和 `OrderAPI`。调用 `new OrderAPI(client).preorder(params)`，随后由同一客户端的订单实例调用 `paymentRequired(result)`。每个结果只能交付一次。[业务类示例](examples/x402-entities.ts)',
    '',
    `兼容入口从 ${tick('wechatpay-next/x402')} 导入 ${tick('X402Client')}。仅限 ${x402.developerPlatform} 服务开发者，使用 ${tick(x402.auth)} 和独立开发者密钥。核对日期 ${x402.checked}。`,
    '',
    `- [预下单](${x402.url})\u3000${tick('client.preorder(params, options?)')} 发送 ${tick(x402.method + ' ' + x402.origin + x402.path)}。原单支付信息支持 ${x402.payDataTypes.map(tick).join('、')}，有效期最多 ${x402.ttlSeconds} 秒。仅接受 HTTPS 下的 ${x402.status} 和有效的 ${tick('payment_code')}，无商户 V3 应答验签，不自动重试。`,
    `- [投递示例](examples/x402.ts)\u3000${tick('client.paymentRequired(result, options?)')} 将同一客户端的有效结果一次性写入 ${tick(x402.header)} 头，默认 HTTP 402，可选 200 和同值 JSON。履约以原单通知或查单为准。见[接入说明](README.md#ai-支付-x402)。`,
    '',
    '## API v2',
    '',
    '[V2 调起示例](examples/v2-launch.ts)涵盖五个渠道。付款码与非 H5 统一下单支持单品优惠，查单可指定 `version`，验签后用 `parseV2Promotions` 读取优惠项。',
    '',
    '### V2 业务类',
    '',
    '从 `wechatpay-next/v2` 导入 `Credentials`、`Client`、`PartnerClient` 或 `SandboxClient` 和下表的业务类。例如用 `new OrderAPI(client).query(params)` 查单。正式请求、服务商请求及仿真请求使用各自的身份和会话。[业务类示例](examples/v2-entities.ts)',
    '',
    '下表中的代扣专用查单、申请退款和查退款分别复用 `pay.orderQuery`、`secapi.pay.refund` 和 `pay.refundQuery` 的路径。服务商列列出对应专页，独立路径另行标注。仿真密钥由 `SignKeyAPI` 初始化，后续请求必须复用原仿真客户端。',
    '',
    '| 操作名 | 直连或仿真实例方法 | 服务商实例方法 |',
    '| --- | --- | --- |',
    ...v2Apis,
    '',
    '### V2 路径与协议',
    '',
    '使用独立的 `PayV2Client`，例如 `const client = new PayV2Client(config)`。在客户端上直接按路径调用，如 `client.pay.unifiedOrder(params)` 或 `client.secapi.pay.refund(params)`。请求均签名并只发送一次。H5 纯签约使用 GET，其他接口通过 POST 提交 XML。签名算法标为可选时，客户端可指定 `signType` 为 MD5 或 HMAC-SHA256。未指定时，H5 纯签约默认 HMAC-SHA256，其余默认 MD5。响应中的签名只要存在就会核验。企业微信接口依据参考实现和接口资料整理，需确认商户权限并联调。',
    '',
    '| 方法 | 路径 | 商户证书 | 请求签名算法 | 返回 | 依据 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...v2.map(
      (operation) =>
        `| ${tick(operation.name)} | ${tick(operation.method ? operation.method + ' ' + operation.path : (operation.origin ?? '') + operation.path)} | ${operation.cert ? '是' : '否'} | ${operation.path === '/payitil/report' ? '直连单笔可选，其余 MD5' : operation.algorithm === 'select' ? '可选' : operation.algorithm} | ${{ signed: '必须验签', optional: '可选签名', bill: '账单文件' }[operation.response]} | [${operation.title}](${v2Link(operation)}) |`,
    ),
    '',
    '本地调用包括 `frontend.payment`、`frontend.scoreDetail`、`frontend.couponPlugin`、`frontend.couponUrl`。服务商 APP 调起必须传下单使用的 `sub_mch_id`，由子商户应用调起时还须传 `sub_appid`。',
    '',
    '### V2 付款码仿真',
    '',
    '[仿真环境](https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md)使用 `const sandbox = await V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey(config)` 取得独立客户端。后续从 `sandbox.xdc.apiV2Sandbox` 调用付款、查单和撤销。仅撤销需要双向证书，见[独立客户端示例](examples/v2-sandbox.ts)。',
    '',
    ...Object.entries(sandbox.routes).map(
      ([name, route]) =>
        '- ' +
        tick(name) +
        '　' +
        tick(sandbox.method + ' ' + route.path) +
        (route.cert ? '（商户证书）' : ''),
    ),
    '',
    '### 存量红包与银行卡付款',
    '',
    '直连存量商户使用商户证书。[发放小程序红包](examples/v2-mini-red-packet.ts)后，使用同一客户端的 `frontend.redPacket` 生成 [wx.sendBizRedPacket 参数](https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md)，用 `mmpaymkttransfers.getHbInfo` [查询领取或退款状态](https://pay.weixin.qq.com/doc/v2/merchant/4011937431.md)。',
    '',
    '[银行卡付款](examples/v2-bank-transfers.ts)先调用 `risk.getPublicKey`，把原响应作为 `mmpaysptrans.payBank` 的 `public_key`。卡号和姓名由 SDK 加密。[银行编号表](https://pay.weixin.qq.com/doc/v2/merchant/4011941281.md)给出 `bank_code`。按原单号调用 `mmpaysptrans.queryBank` 核对付款和退票，见[存量产品接入说明](README.md#存量红包与银行卡付款)。',
    '',
    '### 前端发券',
    '',
    '[发券示例](examples/marketing-launches.ts)使用 APIv2 密钥在本地固定按 HMAC-SHA256 签名。`frontend.couponPlugin` 使用零起始下标，最多 10 张，见[直连插件](https://pay.weixin.qq.com/doc/v3/merchant/4012285674.md)与[伙伴插件](https://pay.weixin.qq.com/doc/v3/partner/4012285878.md)。`frontend.couponUrl` 生成小程序外使用的单张商家券链接，领取时间签名后追加，见[直连 H5](https://pay.weixin.qq.com/doc/v3/merchant/4012285783.md)与[伙伴 H5](https://pay.weixin.qq.com/doc/v3/partner/4012285900.md)。',
    '',
    '### 委托代扣',
    '',
    '支付中签约使用 `pay.contractOrder`，核对签约受理状态后将完整响应交给 `frontend.contractPayment`。支付和签约回调分别用 `contract_payment` 和 `papay_contract`。见[签约支付示例](examples/v2-papay-frontend.ts)。',
    '',
    '直连商户用 `papay.queryContract` 查约、`pay.papPayApply` 扣款、`papay.deleteContract` 解约。见[申请扣款与原单补查](examples/v2-papay.ts)。查询和解约用 `contract_id` 或同时传 `plan_id` 与 `contract_code`。扣款受理后用 `pay.orderQuery` 查原单，`ACCEPT` 表示等待扣款。',
    '',
    '直连委托代扣沿用 [pay.orderQuery 查单](https://pay.weixin.qq.com/doc/v2/merchant/4011987538.md)、[pay.closeOrder 关单](https://pay.weixin.qq.com/doc/v2/merchant/4011987803.md)、[secapi.pay.refund 申请退款](https://pay.weixin.qq.com/doc/v2/merchant/4011987741.md)、[pay.refundQuery 查退款](https://pay.weixin.qq.com/doc/v2/merchant/4011987766.md)和 [pay.downloadBill 下载账单](https://pay.weixin.qq.com/doc/v2/merchant/4011987833.md)。关单距订单生成至少 5 分钟，退款申请使用商户证书。',
    '',
    'H5 使用带签名查询串的 GET，默认 HMAC-SHA256。APP 预签约使用 XML POST，默认 MD5。两者可由客户端指定 `signType`。另外 4 个 V2 代扣接口固定 MD5，6 个均不发送商户证书。详见[接入说明](README.md#委托代扣与预扣费通知)。',
    '',
    '在 `frontend.papay` 用 `jsapi` 生成[公众号签约跳转](https://pay.weixin.qq.com/doc/v2/merchant/4011986768.md)，用 `miniapp` 获取[小程序参数](https://pay.weixin.qq.com/doc/v2/merchant/4011987274.md)。APP 先预签约，再用 `app` 获取[新版调起参数](https://pay.weixin.qq.com/doc/v2/merchant/4015996790.md)。已开通旧权限的模板可调用 `legacyApp`。见[签约调起示例](examples/v2-papay-frontend.ts)。',
    '',
    '在 `V2Notifications.parse` 用 `papay_contract` 验证[签约与解约](https://pay.weixin.qq.com/doc/v2/merchant/4011987586.md)，用 `papay_payment` 验证[扣款成功与失败](https://pay.weixin.qq.com/doc/v2/merchant/4011987465.md)。见[通知去重与解约处理](examples/v2-papay-notifications.ts)。',
    '',
    '独立预扣费通知使用 V3 的 `WeChatPay.papay.contracts.notify`，需单独开通权限。HTTP 204 验签成功后返回 `void`。等待期为通知当日和次日，见[周期和金额校验](examples/papay-notify.ts)。',
    '',
    '### V2 分账与 Native 短链接',
    '',
    '分账下单传 `profit_sharing: "Y"`。单次分账 `secapi.pay.profitSharing` 自动解冻余额，多次分账 `secapi.pay.multiProfitSharing` 保留余额，最后用独立单号调用 `secapi.pay.profitSharingFinish`。三者结果不明时按原交易号和商户分账单号调用 `pay.profitSharingQuery`。使用 `parseV2SharingReceivers` 读取接收方明细。回退须经商户接收方授权，结果不明用原商户回退单号和原分账单标识调用 `pay.profitSharingReturnQuery`。见[分账与回退示例](examples/v2-profit-sharing.ts)。',
    '',
    '`pay.profitSharingQuery` 与 `pay.profitSharingOrderAmountQuery` 只注入商户号，不传应用 ID。`pay.profitSharingOrderAmountQuery` 及两条回退接口按 `return_code` 判断请求是否成功，回退另核对 `result`。[动账通知](https://pay.weixin.qq.com/doc/v2/merchant/4011984273.md)由商户接收方使用 V3 的 `profitsharing` 场景验签解密，见[动账示例](examples/sharing-notifications.ts)。',
    '',
    '`tools.shortUrl` 传入原始 Native 二维码链接。SDK 先签名，再对 `long_url` 编码一次，返回 `short_url`。见[短链接示例](examples/v2-short-url.ts)。',
    '',
    '### 其他 V2 接口',
    '',
    '`payitil.report` 支持批量上报（`trades`）、[直连按次上报](https://pay.weixin.qq.com/doc/v2/merchant/4011935222.md)（`return_msg`、`execute_time_`、`return_code`、`result_code`）和[服务商按次上报](https://pay.wechatpay.cn/doc/v2/partner/4011941350)（`sub_mch_id`、`execute_time_`、`return_code`、`result_code`）。批量与按次互斥，都要填写 `interface_url` 和 `user_ip`。普通商户批量上报地址固定为 `https://api.mch.weixin.qq.com/pay/batchreport/micropay/total`，[服务商批量上报](https://pay.wechatpay.cn/doc/v2/partner/4011941680)按所报接口填写。普通红包小于 100 分或大于 20000 分时须传 `scene_id`。',
    '',
    '通过 `V2Notifications` 实例的 `parse` 处理[支付通知](https://pay.wechatpay.cn/doc/v2/merchant/4011937152)和[退款通知](https://pay.wechatpay.cn/doc/v2/merchant/4011940955)。',
    '',
    '从 `wechatpay-next/v2` 导入 `findV2Refund(result, { out_refund_no })` 可在当前页查找退款明细。超过一年半的订单可用 `pay.refundQuery({ transaction_id, refund_id })` 同时核对两个微信单号。',
    '',
    '服务商下载交易账单时，省略 `sub_mch_id` 表示全量，显式传入缺值会被拒绝。资金账单如有 `Digest` 会先校验，随后可通过 `.withResponse()` 读取摘要。两种账单均返回原始字节。调用 `await validateV2Bill(kind, bytes, { signal })` 分批核对现行格式的明细表头和汇总，交易账单传 `trade`，资金账单传 `fundFlow`。',
    '',
  )

  return doc.join('\n')
}
