import type { PapayNotifyParams, WeChatPay } from 'wechatpay-next'

interface CurrentCycle {
  /** 每次操作前，从本商户已验签的 V2 协议记录取得最新状态。0 为已签约。 */
  contract_id: string
  contract_state: string
  /** 以商户实际开通的模板为准，24 小时自动扣费模式不能再发独立通知。 */
  mode: 'pre_notify' | 'automatic'
  /** 处理中、结果未知或成功后都不能再次扣款。 */
  charge: 'ready' | 'pending' | 'paid'
}

function beijingDay(now: Date) {
  const local = new Date(now.getTime() + 8 * 3600_000)
  const hour = local.getUTCHours()
  if (!(hour >= 7 && hour < 22)) throw new Error('请在北京时间 07:00 至 22:00 之间操作')
  return Math.floor(local.getTime() / 86_400_000)
}

/**
 * 仅演示已开通预扣费通知权限的直连商户单个扣费周期。
 * 生产环境按商户、协议和周期加锁，在请求前持久化发送标记与快照，成功后写入通知日。
 * 超时或 RESOURCE_ALREADY_EXISTS 时应核实原通知，不能用今天的日期推算扣款窗口。
 */
export class ExamplePapayCycle {
  readonly #notice: PapayNotifyParams
  #attempted = false
  #noticeDay?: number

  constructor(notice: PapayNotifyParams) {
    this.#notice = structuredClone(notice)
  }

  #check(current: CurrentCycle) {
    if (
      current.contract_id !== this.#notice.contract_id ||
      current.contract_state !== '0' ||
      current.mode !== 'pre_notify' ||
      current.charge !== 'ready'
    )
      throw new Error('协议或扣费周期当前不可用')
  }

  /** 使用本商户的 V3 凭据。通知成功只表示已下发提醒。 */
  async notify(client: WeChatPay, current: CurrentCycle, now = new Date()) {
    this.#check(current)
    const today = beijingDay(now)
    if (this.#attempted) throw new Error('本周期已有通知申请，请核实原通知')
    this.#attempted = true
    await client.papay.contracts.notify(this.#notice)
    this.#noticeDay = today
  }

  /** 通过检查后，在同一事务中预占订单并标记 pending，再交给 V2 申请扣款。 */
  assertCanDeduct(current: CurrentCycle, cents: number, now = new Date()) {
    this.#check(current)
    const today = beijingDay(now)
    const days = this.#notice.deduct_duration?.count ?? 7
    if (
      this.#noticeDay === undefined ||
      today < this.#noticeDay + 2 ||
      today >= this.#noticeDay + 2 + days
    )
      throw new Error('未确认通知成功或不在可扣费期内')
    if (!Number.isSafeInteger(cents) || cents < 1 || cents > this.#notice.estimated_amount.amount)
      throw new Error('扣款金额须为正整数分，且不能超过通知金额')
  }
}
