import type { PartnerClient, PayV2Client, WeChatPay } from 'wechatpay-next'

declare const pay: WeChatPay
declare const partner: PartnerClient
declare const legacy: PayV2Client

// 模拟应用封装库。由编译器推断资源类型，不能手工标注来规避声明生成问题。
export const transactions = pay.transactions
export const native = pay.transactions.native
export const jsapi = pay.transactions.jsapi
export const refunds = pay.refunds
export const frontend = pay.frontend
export const partnerTransactions = partner.transactions
export const partnerNative = partner.transactions.native
export const partnerJsapi = partner.transactions.jsapi
export const partnerRefunds = partner.refunds
export const partnerFrontend = partner.frontend
export const v2Frontend = legacy.frontend
