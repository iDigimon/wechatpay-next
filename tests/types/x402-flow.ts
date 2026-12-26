import type { NativePrepayParams, WeChatPay } from 'wechatpay-next'
import type { X402Client } from 'wechatpay-next/x402'
import { checkX402Payment, startX402Payment, type X402Order } from '../../examples/x402.js'

declare const merchant: WeChatPay
declare const developer: X402Client
declare const order: X402Order
declare const native: NativePrepayParams
declare const reserve: (saved: X402Order) => Promise<boolean>
const tools = ['mcp__agent__weixinpay_register'] as const

startX402Payment(merchant, developer, tools, order, reserve) satisfies Promise<Response>
checkX402Payment(merchant, order) satisfies Promise<string | undefined>
// @ts-expect-error 此示例约束授权期限，要求明确提供原单的支付截止时间
startX402Payment(merchant, developer, tools, { ...order, native }, reserve)
// @ts-expect-error 商户身份不能代替 SkillHub 开发者
startX402Payment(merchant, merchant, tools, order, reserve)
// @ts-expect-error 原单查证应使用商户客户端
checkX402Payment(developer, order)
// @ts-expect-error 不可绕过下单前的授权核实与登记
startX402Payment(merchant, developer, tools, order)
