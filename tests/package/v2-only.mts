// 单独编译，避免根入口的导出掩盖 /v2 无法命名的返回类型。
import type PayV2Client from 'wechatpay-next/v2'

declare const pay: PayV2Client
export const query = (out_trade_no: string) => pay.transactions.get({ out_trade_no })
export const bill = (bill_date: string) => pay.bills.trade({ bill_date }).withResponse()
export const frontend = pay.frontend
export const sharing = pay.profitSharing
export const bankTransfers = pay.bankTransfers
export const redPackets = pay.redPackets
export const redPacketLaunch = pay.frontend.redPacket
export const papay = pay.papay
export const papayFrontend = pay.frontend.papay
export const parseContract = (rawBody: Buffer) =>
  pay.notifications.parse({ scenario: 'papay_contract', rawBody })
export const parsePayment = (rawBody: Buffer) =>
  pay.notifications.parse({ scenario: 'papay_payment', rawBody })
export const shorten = (long_url: string) => pay.tools.shortUrl({ long_url })
