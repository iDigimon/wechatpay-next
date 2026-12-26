import type {
  EventMap,
  Notifications,
  PartnerEcommerceWithdrawalNotificationData,
} from 'wechatpay-next/callbacks'
import { ecommerceNotificationHandler } from './ecommerce-notifications.js'

type Change = EventMap['partner_ecommerce_withdrawal']
type Status = PartnerEcommerceWithdrawalNotificationData['status']

/** 从可信的本地预约单读取。日终金额由微信计算，可能要等补查后才能确认。 */
export type SavedWithdrawal = {
  out_request_no: string
  withdraw_id: string
  account_type: 'BASIC' | 'FEES' | 'OPERATION'
} & (
  | { kind: 'platform'; sub_mchid?: never; amount: number }
  | { kind: 'subMerchant'; sub_mchid: string; amount: number }
  | { kind: 'dayEnd'; sub_mchid: string; amount?: number }
)

/**
 * 单笔提现单的内存示例。生产时按可信平台、二级商户及商户提现单号锁定原单，
 * 在同一事务持久化通知 ID、业务版本和补查任务。回调路径只入队，尽快应答。
 * 异步按原单查单，核对最终金额及退票，再更新账务。丢失通知也要定期补查。
 */
export class ExampleWithdrawalInbox {
  readonly #order: SavedWithdrawal
  readonly #seen = new Map<string, string>()
  readonly jobs: { withdraw_id: string; status: Status; update_time: string }[] = []

  constructor(order: SavedWithdrawal) {
    this.#order = { ...order }
  }

  async commitOnce({ id, plaintext: data }: Change) {
    const order = this.#order
    const dayEnd = data.status === 'ABNORMAL' || data.status === 'FINISHED'
    const amount = dayEnd ? data.total_amount : data.amount
    if (
      dayEnd !== (order.kind === 'dayEnd') ||
      data.sub_mchid !== order.sub_mchid ||
      data.out_request_no !== order.out_request_no ||
      data.withdraw_id !== order.withdraw_id ||
      data.account_type !== order.account_type ||
      (order.amount !== undefined && amount !== order.amount)
    )
      throw new Error('提现通知与原单不匹配')

    const { status, update_time, withdraw_id } = data
    const version = JSON.stringify([
      status,
      update_time,
      amount,
      data.success_amount,
      data.fail_amount,
      data.refund_amount,
    ])
    const previous = this.#seen.get(id)
    if (previous !== undefined && previous !== version) throw new Error('通知编号冲突')
    // 同单的新状态仍需补查，例如 SUCCESS 后退票或 FINISHED 后变为 ABNORMAL。
    // 不按到达顺序写入资金状态，防止乱序回调覆盖较新的结果。
    if (!previous && ![...this.#seen.values()].includes(version))
      this.jobs.push({ withdraw_id, status, update_time })
    this.#seen.set(id, version)
  }
}

/** 启动时为此平台固定 APIv3 密钥。平台自身的通知无商户号，须通过可信路由选中原单。 */
export function receiveWithdrawal(notifications: Notifications, order: SavedWithdrawal) {
  const inbox = new ExampleWithdrawalInbox(order)
  const handle = ecommerceNotificationHandler(
    notifications,
    'partner_ecommerce_withdrawal',
    inbox,
    order.sub_mchid,
  )
  return { handle, inbox }
}
