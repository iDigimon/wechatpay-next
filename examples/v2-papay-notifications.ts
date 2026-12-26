import type {
  PayV2Client,
  V2Notifications,
  V2PapayContractNotification,
  V2PapayPaymentNotification,
} from 'wechatpay-next/v2'

type Application = {
  mch_id: string
  plan_id: string
  contract_code: string
  request_serial: string
  /** 已从可信渠道核实签约用户时，才传该值。首次绑定须保存微信验签返回的 openid。 */
  openid?: string
}

type Charge = {
  appid: string
  mch_id: string
  contract_id: string
  out_trade_no: string
  total_fee: string
  openid: string
}

type Entry =
  | { kind: 'contract'; event: V2PapayContractNotification }
  | { kind: 'paid'; event: Extract<V2PapayPaymentNotification, { result_code: 'SUCCESS' }> }
  | { kind: 'reconcile'; event: Extract<V2PapayPaymentNotification, { result_code: 'FAIL' }> }

/**
 * 一份签约申请及其扣款通知。示例在进程内串行处理。
 * 生产系统须用数据库事务锁定协议，按商户、协议、订单去重，
 * 将状态、入账或补查任务一起保存。进程重启后从持久化记录恢复。
 */
export class ExamplePapayLedger {
  #tail = Promise.resolve()
  #change?: V2PapayContractNotification
  readonly #payments = new Map<string, V2PapayPaymentNotification>()

  constructor(
    private readonly saved: Application,
    private readonly orders: ReadonlyMap<string, Charge>,
    private readonly persist: (entry: Entry) => Promise<void>,
  ) {}

  /** 场景由服务端回调路由指定，分别使用配置的签解约或扣款结果地址。 */
  async receive(
    notifications: V2Notifications,
    scenario: 'papay_contract' | 'papay_payment',
    rawBody: Uint8Array,
  ) {
    try {
      const event = await notifications.parse({ scenario, rawBody })
      const work = this.#tail.then(async () => {
        if (event.mch_id !== this.saved.mch_id) throw new Error('商户不匹配')
        if (event.change_type !== undefined) await this.#contract(event)
        else await this.#payment(event)
      })
      this.#tail = work.catch(() => {})
      await work
      return notifications.acknowledge()
    } catch {
      return notifications.reject()
    }
  }

  async #contract(event: V2PapayContractNotification) {
    const old = this.#change
    const { plan_id, contract_code, request_serial, openid } = this.saved
    if (
      event.plan_id !== plan_id ||
      event.contract_code !== contract_code ||
      event.request_serial !== request_serial ||
      (openid !== undefined && event.openid !== openid) ||
      (old && (old.contract_id !== event.contract_id || old.openid !== event.openid))
    )
      throw new Error('签约申请与通知不一致')
    if (old?.change_type === event.change_type) {
      if (
        old.operate_time !== event.operate_time ||
        old.contract_termination_mode !== event.contract_termination_mode ||
        old.contract_expired_time !== event.contract_expired_time
      )
        throw new Error('重复通知内容冲突')
      return
    }
    if (old?.change_type === 'DELETE') {
      // 解约先到，迟到的原签约通知不能重新授权。重新签约使用全新的协议号。
      if (event.operate_time > old.operate_time) throw new Error('签约顺序异常，需查约')
      return
    }
    if (old && event.operate_time < old.operate_time) throw new Error('解约时间异常，需查约')
    await this.persist({ kind: 'contract', event })
    this.#change = event
  }

  async #payment(event: V2PapayPaymentNotification) {
    const order = this.orders.get(event.out_trade_no)
    // 解约后禁止新扣款，已受理的原单仍可能收到迟到的扣款结果。
    if (
      !order ||
      !this.#change ||
      order.appid !== event.appid ||
      order.mch_id !== event.mch_id ||
      order.out_trade_no !== event.out_trade_no ||
      order.contract_id !== event.contract_id ||
      this.#change.contract_id !== event.contract_id ||
      order.openid !== this.#change.openid ||
      (event.result_code === 'SUCCESS' &&
        (event.openid !== order.openid || event.total_fee !== order.total_fee))
    )
      throw new Error('扣款通知与本地原单不一致')
    const old = this.#payments.get(event.out_trade_no)
    if (old) {
      if (
        old.result_code !== event.result_code ||
        old.transaction_id !== event.transaction_id ||
        old.err_code !== event.err_code
      )
        throw new Error('扣款结果冲突，需查单')
      return
    }
    await this.persist(
      event.result_code === 'SUCCESS' ? { kind: 'paid', event } : { kind: 'reconcile', event },
    )
    this.#payments.set(event.out_trade_no, event)
  }
}

/** 补查结果与本地原单逐项比对。ACCEPT 仍在等待扣款。 */
export async function queryPapayCharge(client: PayV2Client, expected: Charge) {
  const result = await client.transactions.get({ out_trade_no: expected.out_trade_no })
  if (
    result.mch_id !== expected.mch_id ||
    result.appid !== expected.appid ||
    result.trade_type !== 'PAP' ||
    (result.contract_id !== undefined && result.contract_id !== expected.contract_id) ||
    (result.openid !== undefined && result.openid !== expected.openid) ||
    result.total_fee !== expected.total_fee
  )
    throw new Error('原单身份或金额不符')
  if (result.trade_state === 'SUCCESS' && !result.openid) throw new Error('支付成功凭据不完整')
  return result
}

/**
 * 在已持久化的 SYSTEMERROR 补查任务中执行。使用原订单所属商户的客户端。
 * 关单或查单结果不明时保留任务，先查证原单。确认 CLOSED 后仍需复核协议和扣费周期。
 */
export async function reconcilePapayFailure(
  client: PayV2Client,
  expected: Charge & { createdAtMs: number },
) {
  const key = { out_trade_no: expected.out_trade_no }
  const check = () => queryPapayCharge(client, expected)
  const order = await check()
  if (['NOTPAY', 'ACCEPT', 'PAYERROR'].includes(order.trade_state)) {
    // 微信要求订单生成满五分钟才可关单，未满时将补查任务延后。
    if (
      !Number.isSafeInteger(expected.createdAtMs) ||
      expected.createdAtMs <= 0 ||
      Date.now() - expected.createdAtMs < 300_000
    )
      throw new Error('请核对订单生成时间，满五分钟后再查单处理')
    await client.transactions.close(key)
    return check()
  }
  // 付款中、退款、未知状态均需另行核实。任何状态都不会自动换单重扣。
  return order
}
