import { publicName } from './resources.mjs'

export function renderApiDocs({ ops, channels, callbacks, v2 }) {
  const tick = (s) => '`' + s + '`'
  function v2Link(doc) {
    if (doc === 'face')
      return 'https://pay.wechatpay.cn/wiki/doc/wxfacepay/develop/android/facepay.html'
    if (doc.startsWith('90')) return 'https://developer.work.weixin.qq.com/document/path/' + doc
    return 'https://pay.wechatpay.cn/doc/v2/merchant/' + doc
  }
  const doc = [
    '# 微信支付 API 索引',
    '',
    '## API v3',
    '',
    '由 spec 生成。普通商户使用 `WeChatPay`，服务商使用 `PartnerClient` 并逐次指定 `sub_mchid`。全部出站请求由客户端绑定的商户签名，成功响应需平台验签。默认不重试。仅标明允许的 GET 可显式开启重试。时间为协议核对日期，离线覆盖不代表实际商户授权。',
    '',
    '### 出站请求',
    '',
    '请求方法支持直接调用和解构传递。服务商的 `out_trade_no` 和 `out_refund_no` 各自在同一服务商号下跨子商户唯一。可用 `isPaidTransaction(order)` 检查成功状态、交易号、总额和币种，入账前仍须核对本地订单与商户归属。',
    '',
    'V3 请求文本支持 1 至 3 字节的 UTF-8 字符。服务商预付订单可按权限传 `funds_account: "PREPAID"`。退款补查时使用 `matchesRefundAmount(expected, actual)` 核对总额、退款额、币种以及双方均提供的出资明细。',
    '',
    '| 客户端 | 调用与参数 | 路由 | 成功 | 允许重试 | 依据 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...ops.map(
      (operation) =>
        `| ${operation.role === 'merchant' ? 'WeChatPay' : 'PartnerClient'} | ${tick(publicName(operation))} · ${tick(operation.params)} | ${tick(operation.method + ' ' + operation.path)} | ${operation.status} ${tick(operation.result)} | ${operation.retry ? '是' : '否'} | [${operation.title}](${operation.url})${operation.miniapp ? ' / [小程序](' + operation.miniapp + ')' : ''} · ${operation.evidence} ${operation.checked} |`,
    ),
    '',
    '### 本地调起签名',
    '',
    '调用 `frontend.payment({ channel, prepay_id })`。由子商户应用调起时，服务商还需传入下单使用的 `sub_appid`。调起后使用查单或通知确认结果。',
    '',
    ...channels.map(
      (channel) =>
        `- ${channel.role === 'merchant' ? '普通商户' : '服务商'} [${channel.channel}](${channel.url}) · ${channel.evidence} ${channel.checked}`,
    ),
    '',
    '### 通知',
    '',
    '在 `wechatpay-next/callbacks` 创建 `Notifications` 实例。通过可信路由选择场景，固定子商户入口在启动时调用 `receiver.forSubMerchant(subMchId)`，随后使用绑定实例的 `parse`。共享入口使用 `receiver.parse`。核对归属并完成持久化后再应答。',
    '',
    '| 场景 | 事件 | 明文类型 | 依据 |',
    '| --- | --- | --- | --- |',
    ...callbacks.map(
      (event) =>
        `| ${tick(event.scenario)} | ${tick(event.event)} | ${tick(event.model)} | [${event.title}](${event.url}) · ${event.evidence} ${event.checked} |`,
    ),
    '',
  ]
  doc.push(
    '## API v2',
    '',
    '使用 `PayV2Client`。所有请求均签名后以 POST 发送一次。算法标为可选的接口使用客户端的 `signType`，默认为 MD5，也支持 HMAC-SHA256。响应中的签名只要存在就会核验。企业微信接口依据参考实现和接口资料整理，需确认商户权限并联调。',
    '',
    '| 方法 | 路径 | 商户证书 | 请求签名算法 | 返回 | 依据 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...v2.map(
      (operation) =>
        `| ${tick(operation.name)} | ${tick(operation.path)} | ${operation.cert ? '是' : '否'} | ${operation.algorithm === 'select' ? '可选' : operation.algorithm} | ${{ signed: '必须验签', optional: '可选签名', bill: '账单文件' }[operation.response]} | [${operation.title}](${v2Link(operation.doc)}) |`,
    ),
    '',
    '本地调用包括 `frontend.payment`、`frontend.scoreDetail`、`frontend.couponPlugin`、`frontend.couponUrl`。服务商 APP 调起必须传下单使用的 `sub_mch_id`，由子商户应用调起时还须传 `sub_appid`。',
    '',
    '`reports.submit` 支持批量上报（`trades`）和[服务商按次上报](https://pay.wechatpay.cn/doc/v2/partner/4011941350)（`sub_mch_id`、`execute_time_`、`return_code`、`result_code`）。两种报文互斥，都要填写 `interface_url` 和 `user_ip`。普通商户批量上报地址固定为 `https://api.mch.weixin.qq.com/pay/batchreport/micropay/total`，[服务商批量上报](https://pay.wechatpay.cn/doc/v2/partner/4011941680)按所报接口填写。普通红包小于 100 分或大于 20000 分时须传 `scene_id`。',
    '',
    '通过 `V2Notifications` 实例的 `parse` 处理[支付通知](https://pay.wechatpay.cn/doc/v2/merchant/4011937152)和[退款通知](https://pay.wechatpay.cn/doc/v2/merchant/4011940955)。',
    '',
    '从 `wechatpay-next/v2` 导入 `findV2Refund(result, { out_refund_no })` 可在当前页查找退款明细。超过一年半的订单可用 `refunds.get({ transaction_id, refund_id })` 同时核对两个微信单号。',
    '',
    '服务商下载交易账单时，省略 `sub_mch_id` 表示全量，显式传入缺值会被拒绝。资金账单如有 `Digest` 会先校验，随后可通过 `.withResponse()` 读取摘要。两种账单均返回原始字节。调用 `await validateV2Bill(kind, bytes, { signal })` 分批核对现行格式的明细表头和汇总，交易账单传 `trade`，资金账单传 `fundFlow`。',
    '',
  )

  return doc.join('\n')
}
