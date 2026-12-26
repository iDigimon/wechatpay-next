import type {
  EventMap,
  NotificationRequest,
  Notifications,
  NotificationReply,
} from 'wechatpay-next/callbacks'

type OrderScenario = 'payment' | 'refund' | 'partner_payment' | 'partner_refund'
export type Event = EventMap[OrderScenario]
export interface Repository {
  /** 生产实现须在数据库事务中锁定订单，持久化通知、状态变更和待处理的业务任务。 */
  commitOnce(event: Event): Promise<void>
}
/** HTTP 路由应固定选择场景，限制请求体大小并拒绝重复签名头。 */
export async function receive<R extends NotificationRequest<OrderScenario>>(
  notifications: Pick<Notifications, 'acknowledge' | 'reject'> & {
    parse: (request: NoInfer<R>) => Promise<Event>
  },
  store: Repository,
  request: R & Record<Exclude<keyof R, keyof NotificationRequest>, never>,
): Promise<NotificationReply> {
  try {
    const event = await notifications.parse(request)
    await store.commitOnce(event)
    return notifications.acknowledge()
  } catch {
    return notifications.reject()
  }
}
export function writeReply(response: import('node:http').ServerResponse, reply: NotificationReply) {
  response.writeHead(reply.status, reply.headers)
  response.end(reply.body ?? undefined)
}

interface ExpectedOrder {
  /** 服务商订单使用服务商的 mchId 和 appId，并记录实际下单的子商户信息。 */
  mchId: string
  appId: string
  subMchId?: string
  subAppId?: string
  outTradeNo: string
  total: number
  /** 本例只演示一笔部分退款，生产系统应按每笔退款单分别锁定和核算。 */
  refund?: { outRefundNo: string; amount: number }
}
type State = {
  transactionId?: string
  refundId?: string
  refundState?: 'SUCCESS' | 'CLOSED' | 'ABNORMAL'
}
/**
 * 单进程、单笔订单的事务语义示例。不可用作生产持久化存储。
 * 同一订单串行提交，写入失败不登记通知，允许平台重投。
 */
export class ExampleOrders implements Repository {
  #tail = Promise.resolve()
  readonly #seen = new Map<string, string>()
  #state: State = {}
  constructor(
    private readonly order: ExpectedOrder,
    private readonly persist: (state: Readonly<State>, id: string) => Promise<void>,
  ) {}
  get state() {
    return { ...this.#state }
  }
  commitOnce(event: Event) {
    const next = this.#tail.then(() => this.#commit(event))
    this.#tail = next.catch(() => {})
    return next
  }
  async #commit(event: Event) {
    const o = this.order,
      current = this.#state
    const data = event.plaintext
    const partner = o.subMchId !== undefined
    const matchesMerchant = partner
      ? data.sp_mchid === o.mchId && data.sub_mchid === o.subMchId
      : data.mchid === o.mchId
    if (
      !matchesMerchant ||
      data.out_trade_no !== o.outTradeNo ||
      data.amount.total !== o.total ||
      (current.transactionId !== undefined && current.transactionId !== data.transaction_id)
    )
      throw new Error('交易不匹配')
    const next = { ...current }
    let identity: string
    if (event.event_type === 'TRANSACTION.SUCCESS') {
      const p = event.plaintext
      const matchesApp = partner
        ? p.sp_appid === o.appId && p.sub_appid === o.subAppId
        : p.appid === o.appId
      if (!matchesApp || p.amount.currency !== 'CNY' || p.trade_state !== 'SUCCESS')
        throw new Error('支付信息不匹配')
      next.transactionId = p.transaction_id
      identity = p.transaction_id
    } else {
      const r = event.plaintext
      if (
        !current.transactionId ||
        !o.refund ||
        o.refund.outRefundNo !== r.out_refund_no ||
        r.amount.refund !== o.refund.amount ||
        o.refund.amount > o.total ||
        (current.refundId !== undefined && current.refundId !== r.refund_id)
      )
        throw new Error('退款信息不匹配')
      identity = r.refund_id
      next.refundId = r.refund_id
      // 终态后迟到的异常通知不能回退已完成的退款。终态互相冲突时另行查单。
      if (current.refundState === 'CLOSED' || current.refundState === 'SUCCESS') {
        if (r.refund_status !== 'ABNORMAL' && r.refund_status !== current.refundState)
          throw new Error('退款终态冲突')
      } else next.refundState = r.refund_status
    }
    const key = event.event_type + '/' + identity
    const prior = this.#seen.get(event.id)
    if (prior !== undefined) {
      if (key !== prior) throw new Error('通知 ID 冲突')
      return
    }
    if (next.transactionId !== current.transactionId || next.refundState !== current.refundState) {
      await this.persist(Object.freeze(next), event.id)
      this.#state = next
    }
    this.#seen.set(event.id, key)
  }
}
