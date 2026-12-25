// 单独编译，避免根入口的导出掩盖 /v2 无法命名的返回类型。
import type PayV2Client from 'wechatpay-next/v2'

declare const pay: PayV2Client
export const query = (out_trade_no: string) => pay.transactions.get({ out_trade_no })
export const bill = (bill_date: string) => pay.bills.trade({ bill_date }).withResponse()
export const frontend = pay.frontend
