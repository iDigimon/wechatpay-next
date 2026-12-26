import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
  TransferAuthorizationNotificationData,
  TransferNotificationData,
} from 'wechatpay-next/callbacks'

type Scenario = 'transfer' | 'transfer_authorization'
type TransferEvent = EventMap[Scenario]
type Expected = {
  mchId: string
  appId: string
  openid: string
  bill?: Pick<TransferNotificationData, 'out_bill_no' | 'transfer_amount'> & {
    transfer_bill_no?: string
  }
  authorization?: Pick<TransferAuthorizationNotificationData, 'out_authorization_no'> & {
    authorization_id?: string
  }
}
type State = {
  bill?: Pick<TransferNotificationData, 'transfer_bill_no' | 'state'>
  authorization?: Pick<TransferAuthorizationNotificationData, 'authorization_id' | 'state'>
}

/**
 * 一个收款用户的一笔转账和一笔授权。两者分别核对，可以单独处理，也可按任意顺序到达。
 * 生产系统须从可信商户路由读取原申请，在数据库事务中锁定记录，按通知 ID 和单号幂等写入。
 * 未收到通知或核对失败时，按原商户转账单号、授权单号分别查单，切勿据转账成功推断已授权。
 */
export class ExampleTransferLedger {
  readonly #expected: Expected
  readonly #seen = new Map<string, string>()
  #tail = Promise.resolve()
  #state: State = {}

  constructor(
    expected: Expected,
    private readonly persist: (state: Readonly<State>, notificationId: string) => Promise<void>,
  ) {
    this.#expected = structuredClone(expected)
  }

  commitOnce(event: TransferEvent) {
    const next = this.#tail.then(() => this.#commit(event))
    this.#tail = next.catch(() => {})
    return next
  }

  async #commit(event: TransferEvent) {
    const expected = this.#expected
    if (event.plaintext.openid !== expected.openid) throw new Error('收款用户不匹配')
    const next = { ...this.#state }
    let identity: string
    if (event.event_type === 'MCHTRANSFER.BILL.FINISHED') {
      const data = event.plaintext
      const bill = expected.bill
      const saved = next.bill
      if (
        !bill ||
        data.mch_id !== expected.mchId ||
        data.out_bill_no !== bill.out_bill_no ||
        data.transfer_amount !== bill.transfer_amount ||
        (bill.transfer_bill_no !== undefined && bill.transfer_bill_no !== data.transfer_bill_no) ||
        (saved && (saved.transfer_bill_no !== data.transfer_bill_no || saved.state !== data.state))
      )
        throw new Error('转账单或终态不匹配')
      // 只有 SUCCESS 可确认转账成功。FAIL、CANCELLED 同为终态，不能覆盖已知的其他终态。
      identity = event.event_type + '/' + data.transfer_bill_no + '/' + data.state
      if (!saved) next.bill = { transfer_bill_no: data.transfer_bill_no, state: data.state }
    } else {
      const data = event.plaintext
      const auth = expected.authorization
      const saved = next.authorization
      if (
        !auth ||
        data.appid !== expected.appId ||
        data.out_authorization_no !== auth.out_authorization_no ||
        (auth.authorization_id !== undefined && auth.authorization_id !== data.authorization_id) ||
        (saved && saved.authorization_id !== data.authorization_id)
      )
        throw new Error('授权与原申请不匹配')
      identity = event.event_type + '/' + data.authorization_id
      // 关闭通知可先于确认通知到达。关闭后不得用迟到的确认通知恢复转账资格。
      if (!saved || (saved.state !== 'CLOSED' && data.state === 'CLOSED'))
        next.authorization = { authorization_id: data.authorization_id, state: data.state }
    }
    const previous = this.#seen.get(event.id)
    if (previous !== undefined && previous !== identity) throw new Error('通知 ID 冲突')
    if (this.#state.bill !== next.bill || this.#state.authorization !== next.authorization) {
      await this.persist(structuredClone(next), event.id)
      this.#state = next
    }
    this.#seen.set(event.id, identity)
  }
}

/** 在可信入口选择场景。授权通知不含商户号，须用对应商户的 APIv3 密钥及授权使用的 appId。 */
export async function receiveTransfer(
  notifications: Notifications,
  ledger: ExampleTransferLedger,
  request: NotificationRequest<Scenario>,
): Promise<NotificationReply> {
  try {
    await ledger.commitOnce(await notifications.parse(request))
    return notifications.acknowledge()
  } catch {
    return notifications.reject()
  }
}
