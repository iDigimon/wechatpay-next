// 单独编译，避免根入口的导出掩盖 /v2 无法命名的返回类型。
import type PayV2Client from 'wechatpay-next/v2'

declare const client: PayV2Client
export const query = (out_trade_no: string) => client.pay.orderQuery({ out_trade_no })
export const bill = (bill_date: string) => client.pay.downloadBill({ bill_date }).withResponse()
export const frontend = client.frontend
export const pay = client.pay
export const secapi = client.secapi
export const risk = client.risk
export const mmpaysptrans = client.mmpaysptrans
export const mmpaymkttransfers = client.mmpaymkttransfers
export const redPacketLaunch = client.frontend.redPacket
export const papay = client.papay
export const papayFrontend = client.frontend.papay
export const parseContract = (rawBody: Buffer) =>
  client.notifications.parse({ scenario: 'papay_contract', rawBody })
export const parsePayment = (rawBody: Buffer) =>
  client.notifications.parse({ scenario: 'papay_payment', rawBody })
export const shorten = (long_url: string) => client.tools.shortUrl({ long_url })
