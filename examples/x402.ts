import type { NativePrepayParams, WeChatPay } from 'wechatpay-next'
import type { X402Client, X402PreorderParams } from 'wechatpay-next/x402'

/** 商户服务端按已登录用户和商品目录构造，Skill 名称、版本及产品标识取自已上架的配置。 */
export type X402Order = {
  native: NativePrepayParams & { time_expire: string }
  skill_info: X402PreorderParams['payment_required']['skill_info']
  product_id: string
}

function deadline(time_expire: string) {
  const now = Math.floor(Date.now() / 1000)
  const end = Math.floor(Date.parse(time_expire) / 1000)
  // 本例让授权早于普通订单到期，且从本次调用起最长 15 分钟。
  const expires = Math.min(end - 1, now + 900)
  if (!Number.isSafeInteger(expires) || expires <= now) throw new Error('请核实原单有效期')
  return String(expires)
}

/**
 * Skill 已声明支付插件。仅信任本次会话实际可用的工具列表，无法确认时停止下单。
 * reserve 在事务中核对用户授权、开发者与商户绑定、商品和价格，按商户号及订单号
 * 锁定并保存唯一提交意图。任一步超时或失败都保留记录，后台先查原单，禁止盲目重发。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4035576716.md
 */
export async function startX402Payment(
  merchant: WeChatPay,
  developer: X402Client,
  toolNames: readonly string[] | undefined,
  order: X402Order,
  reserve: (order: X402Order) => Promise<boolean>,
): Promise<Response> {
  if (!toolNames?.some((name) => name.includes('weixinpay_')))
    throw new Error('请升级智能体或安装微信 AI 支付插件后重试')

  const saved = structuredClone(order)
  if (!(await reserve(structuredClone(saved)))) throw new Error('请核对授权与已有订单')
  const { native, skill_info, product_id } = saved
  const expires_at = deadline(native.time_expire)
  const { code_url } = await merchant.transactions.native.prepay(native)
  // 只使用验签后的原始下单结果。链接不得从对话或前端获取，也不自行拼接或截断。
  const result = await developer.preorder({
    payment_required: {
      skill_info,
      pay_type: 'GOODS_PAY',
      pay_mode: 'AUTH_AND_PAY',
      expires_at,
      pay_items: [{ product_id, pay_data: { type: 'code_url', value: code_url } }],
    },
  })
  // 将此响应直接交给当前用户的支付插件，保留 WeixinPay-Required，禁止记录、缓存或转述。
  return developer.paymentRequired(result)
}

/**
 * 由商户后台按原单补查。拉起支付后由用户逐笔确认，Skill 不轮询或重复发起支付。
 * 查单确认或收到验签解密并核对过的支付通知后，在同一事务中按原单和交易号只履约一次。
 */
export async function checkX402Payment(merchant: WeChatPay, order: X402Order) {
  const {
    out_trade_no,
    amount: { total },
  } = order.native
  const row = await merchant.transactions.get({ out_trade_no })
  if (row.trade_state !== 'SUCCESS') return
  if (
    row.trade_type !== 'NATIVE' ||
    row.amount?.total !== total ||
    row.amount.currency !== 'CNY' ||
    !row.transaction_id
  )
    throw new Error('支付结果与原单不符')
  return row.transaction_id
}
