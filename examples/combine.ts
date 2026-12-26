import type {
  AppPlatform,
  PartnerClient,
  PartnerCombineAppPrepayParams,
  PartnerCombineJsapiPrepayParams,
} from 'wechatpay-next'
import type { EventMap } from 'wechatpay-next/callbacks'

/** 合单 APP 调起使用合单发起方的应用和商户号。先持久化合单及全部商品单。 */
export async function partnerCombineApp<A extends AppPlatform>(
  client: PartnerClient,
  order: PartnerCombineAppPrepayParams,
  platform: A,
) {
  const { prepay_id } = await client.combineTransactions.app(order)
  return client.frontend.payment({ channel: 'app', platform, prepay_id })
}

/** 服务商使用子商户小程序的 OpenID 时，调起使用同一子商户的 AppID。 */
export async function partnerCombineMiniapp(
  client: PartnerClient,
  order: PartnerCombineJsapiPrepayParams,
) {
  const sub_appid = order.combine_payer_info.sub_openid
    ? order.sub_orders.find((item) => item.sub_appid)?.sub_appid
    : undefined
  const { prepay_id } = await client.combineTransactions.jsapi(order)
  return client.frontend.payment({
    channel: 'miniapp',
    prepay_id,
    ...(sub_appid ? { sub_appid } : {}),
  })
}

interface ExpectedCombineOrder {
  appId: string
  mchId: string
  combineOutTradeNo: string
  items: {
    outTradeNo: string
    /** 直连填商品单所属商户号，服务商填服务商号并另填子商户信息。 */
    mchId: string
    subMchId?: string
    subAppId?: string
    total: number
  }[]
}

type CombineEvent = EventMap['combine' | 'partner_combine']
type Payment = Readonly<{ outTradeNo: string; transactionId: string; payerAmount: number }>

/**
 * 单进程、单笔合单示例。只接收 Notifications.parse 按可信场景解析的事件。
 * 生产中应在同一事务内锁定本地订单、核对商品单、记录通知 ID 并提交全部支付结果。
 * 数据库为合单号和每笔交易号设置唯一约束，保证跨进程及重启后也能去重。
 */
export class ExampleCombineOrder {
  #tail = Promise.resolve()
  #paid?: readonly Payment[]
  constructor(
    private readonly expected: ExpectedCombineOrder,
    private readonly persist: (payments: readonly Payment[], eventId: string) => Promise<void>,
  ) {}
  commitOnce(event: CombineEvent) {
    const next = this.#tail.then(() => this.#commit(event))
    this.#tail = next.catch(() => {})
    return next
  }
  async #commit({ plaintext, id }: CombineEvent) {
    const { appId, mchId, combineOutTradeNo, items } = this.expected
    const { combine_appid, combine_mchid, combine_out_trade_no, sub_orders } = plaintext
    if (
      combine_appid !== appId ||
      combine_mchid !== mchId ||
      combine_out_trade_no !== combineOutTradeNo ||
      sub_orders.length !== items.length
    )
      throw new Error('合单不匹配')

    // 商品单顺序可能改变。按本地下单时保存的订单号逐笔核对，不能只比总额。
    const byNumber = new Map(sub_orders.map((order) => [order.out_trade_no, order]))
    const payments = items.map(({ outTradeNo, mchId, subMchId, subAppId, total }, index) => {
      const order = byNumber.get(outTradeNo)
      if (
        !order ||
        order.mchid !== mchId ||
        order.sub_mchid !== subMchId ||
        order.sub_appid !== subAppId ||
        order.trade_state !== 'SUCCESS' ||
        order.amount.currency !== 'CNY' ||
        order.amount.total_amount !== total
      )
        throw new Error('商品单不匹配')
      byNumber.delete(outTradeNo)
      const {
        transaction_id: transactionId,
        amount: { payer_amount: payerAmount },
      } = order
      const prior = this.#paid?.[index]
      if (prior && (prior.transactionId !== transactionId || prior.payerAmount !== payerAmount))
        throw new Error('重复通知的支付信息冲突')
      return Object.freeze({ outTradeNo, transactionId, payerAmount })
    })
    if (this.#paid) return
    await this.persist(Object.freeze(payments), id)
    this.#paid = payments
  }
}
