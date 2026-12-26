import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type SharingScenario = 'profitsharing' | 'partner_profitsharing'
type Movement = Readonly<{ order_id: string; out_order_no: string; amount: number }>
interface ExpectedShare {
  /** 接收通知和款项的商户。 */
  receiverMchId: string
  transactionId: string
  /** 直连填发起商户，服务商模式填发起服务商及出资子商户。 */
  source: { mchid: string } | { sp_mchid: string; sub_mchid: string }
  share: Movement
  returns: readonly Movement[]
}
type Entry = Movement & { direction: 'share' | 'return'; notificationId: string }

/**
 * 单笔分账、一个商户接收方和多次部分回退的示例。
 * 预期单据来自可信的本地记录或与发起方核实的结果。两种动账共用同一事件名，
 * 按已验签的 summary 区分分账与回退，再核对本地单据。单据缺失或回退先到时先补查。
 * 生产系统需用数据库事务锁定原单，按通知 ID 和业务单号去重，并持久化入账与回退额度。
 */
export class ExampleSharingLedger {
  #tail = Promise.resolve()
  readonly #seen = new Map<string, string>()
  readonly #posted = new Set<string>()
  #returned = 0

  constructor(
    private readonly expected: ExpectedShare,
    private readonly persist: (entry: Readonly<Entry>) => Promise<void>,
  ) {}

  commitOnce(event: EventMap[SharingScenario]) {
    const next = this.#tail.then(() => this.#commit(event))
    this.#tail = next.catch(() => {})
    return next
  }

  async #commit({ id, summary, plaintext: data }: EventMap[SharingScenario]) {
    const { receiverMchId, transactionId, source, share, returns } = this.expected
    const { receiver, order_id, out_order_no } = data
    const matchesSource =
      'mchid' in source
        ? data.mchid === source.mchid
        : data.sp_mchid === source.sp_mchid && data.sub_mchid === source.sub_mchid
    if (
      !matchesSource ||
      data.transaction_id !== transactionId ||
      receiver.account !== receiverMchId
    )
      throw new Error('分账归属不匹配')

    const matches = [share, ...returns].filter((row) => row.order_id === order_id)
    const [row] = matches
    if (
      matches.length !== 1 ||
      !row ||
      row.out_order_no !== out_order_no ||
      row.amount !== receiver.amount
    )
      throw new Error('动账单号或金额待核实')

    // https://pay.weixin.qq.com/doc/v3/merchant/4014547102.md
    const expectedSummary = row === share ? '分账' : '分账回退'
    if (summary !== expectedSummary) throw new Error('动账方向待核实')
    const isReturn = summary === '分账回退'

    const previous = this.#seen.get(id)
    if (previous !== undefined && previous !== order_id) throw new Error('通知 ID 冲突')
    if (!this.#posted.has(order_id)) {
      if (
        isReturn &&
        (!this.#posted.has(share.order_id) || row.amount > share.amount - this.#returned)
      )
        throw new Error('原分账或回退额度待核实')

      await this.persist({
        order_id,
        out_order_no,
        amount: row.amount,
        direction: isReturn ? 'return' : 'share',
        notificationId: id,
      })
      this.#posted.add(order_id)
      if (isReturn) this.#returned += row.amount
    }
    this.#seen.set(id, order_id)
  }
}

/** 由服务端固定路由选择场景，使用接收方的商户号和 APIv3 密钥创建 notifications。 */
export async function receiveSharing(
  notifications: Notifications,
  ledger: ExampleSharingLedger,
  request: NotificationRequest<SharingScenario>,
): Promise<NotificationReply> {
  try {
    await ledger.commitOnce(await notifications.parse(request))
    return notifications.acknowledge()
  } catch {
    return notifications.reject()
  }
}
