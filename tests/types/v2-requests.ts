import {
  validateV2Bill,
  type PayV2Client,
  type V2Params,
  type V2ReportTrade,
} from 'wechatpay-next/v2'

declare const pay: PayV2Client
const day = { bill_date: '20261201' }
const sub_mch_id = '1900000109'
const sub_appid = 'wxSub'
pay.bills.trade(day)
pay.bills.trade({ ...day, sub_mch_id })
const raw = await pay.bills.trade(day)
await validateV2Bill('trade', raw, { signal: new AbortController().signal })
// @ts-expect-error 校验器只接受 AbortSignal
await validateV2Bill('trade', raw, { signal: 'stop' })
declare const ordinary: V2Params<'redPackets.send'>
pay.redPackets.send({ ...ordinary, scene_id: 'PRODUCT_8' })
// @ts-expect-error 普通红包的场景必须使用协议枚举
pay.redPackets.send({ ...ordinary, scene_id: 'PRODUCT_9' })
// @ts-expect-error 显式缺失不能等同于下载全量账单
pay.bills.trade({ ...day, sub_mch_id: undefined })
// @ts-expect-error 显式缺失的子商户应用不能当成省略
pay.transactions.get({ transaction_id: 'TX100', sub_mch_id, sub_appid: undefined })

const common = {
  interface_url: 'https://api.mch.weixin.qq.com/pay/unifiedorder',
  user_ip: '127.0.0.1',
}
declare const trades: readonly V2ReportTrade[]
const batch: V2Params<'reports.submit'> = {
  ...common,
  interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total',
  trades,
}
const statuses = { return_code: 'SUCCESS', result_code: 'FAIL' } as const
const report = { ...common, ...statuses, execute_time_: 123 }
const partner: V2Params<'reports.submit'> = { ...report, sub_mch_id }
pay.reports.submit(batch)
pay.reports.submit({ ...common, trades, sub_mch_id, sub_appid })
// @ts-expect-error 普通商户批量上报应使用指定地址
pay.reports.submit({ ...common, trades })
pay.reports.submit(partner)
pay.reports.submit({ ...partner, sub_appid, err_code: 'SYSTEMERROR', time: '20261201123456' })
const directReport = { ...report, return_msg: 'OK' }
pay.reports.submit(directReport)
// @ts-expect-error 直连单笔不能传子商户应用
pay.reports.submit({ ...directReport, sub_appid })
// @ts-expect-error 直连按次上报要求返回信息
pay.reports.submit(report)
// @ts-expect-error 缺少耗时
pay.reports.submit({ ...common, ...statuses, sub_mch_id })
// @ts-expect-error 耗时字段名带有末尾下划线
pay.reports.submit({ ...common, ...statuses, sub_mch_id, execute_time: 100 })
// @ts-expect-error 耗时只能传数字
pay.reports.submit({ ...partner, execute_time_: '1' })
// @ts-expect-error 返回码只能是 SUCCESS 或 FAIL
pay.reports.submit({ ...partner, return_code: 'UNKNOWN' })
// @ts-expect-error 缺少业务结果
pay.reports.submit({ ...common, sub_mch_id, execute_time_: 0, return_code: 'SUCCESS' })
const mixed = { ...partner, trades }
// @ts-expect-error 变量也不能混合按次上报和批量上报
pay.reports.submit(mixed)
// @ts-expect-error 批量上报不接受按次上报的可选字段
pay.reports.submit({ ...batch, err_code: 'SYSTEMERROR' })

const history = { transaction_id: 'TX100', refund_id: 'WX2' }
pay.refunds.get(history)
pay.refunds.get({ ...history, sub_mch_id, sub_appid })
pay.refunds.get({ transaction_id: 'TX100' })
pay.refunds.get({ refund_id: 'WX2' })
// @ts-expect-error 两个微信单号不可再混入商户退款单号
pay.refunds.get({ ...history, out_refund_no: 'REF2' })
// @ts-expect-error 不支持商户订单号和微信退款单号组合
pay.refunds.get({ out_trade_no: 'ORDER1', refund_id: 'WX2' })
// @ts-expect-error 不支持微信订单号与商户退款单号组合
pay.refunds.get({ transaction_id: 'TX100', out_refund_no: 'REF2' })
// @ts-expect-error 不支持仅传子商户号
pay.refunds.get({ sub_mch_id })
