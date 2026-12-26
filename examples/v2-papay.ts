import type { PayV2Client, V2Params } from 'wechatpay-next/v2'
import type { ExamplePapayCycle } from './papay-notify.js'
import { queryPapayCharge } from './v2-papay-notifications.js'

type Binding = {
  mch_id: string
  appid: string
  openid: string
  contract_id: string
  plan_id: string
  contract_code: string
  request_serial: string
}

/**
 * 每个实例只管理一个已授权协议的一个扣费周期。绑定关系来自验签通知及查约结果。
 * 生产系统须按商户、协议和周期建立唯一约束。发送前锁定并复核本地授权，
 * 原子保存订单快照和 pending 标志。重启后已有申请只做原单补查。
 */
export class ExamplePapayCharge {
  readonly #binding: Binding
  readonly #order: V2Params<'pay.papPayApply'>
  #revoked = false
  #pending = false

  constructor(
    binding: Binding,
    order: V2Params<'pay.papPayApply'>,
    private readonly mode: 'automatic' | ExamplePapayCycle,
  ) {
    if (binding.contract_id !== order.contract_id) throw new Error('扣款协议不匹配')
    this.#binding = structuredClone(binding)
    this.#order = structuredClone(order)
  }

  /** 收到验签通过的解约通知或用户在本地取消授权时，立即停止新扣款。 */
  revoke() {
    this.#revoked = true
  }

  #check() {
    if (this.#revoked) throw new Error('本地授权已撤销')
    if (this.#pending) throw new Error('本周期已有扣款申请，请查原单')
  }

  /** 返回成功只代表受理。即使请求超时，也保留原单，交给 recover 补查。 */
  async submit(client: PayV2Client, now = () => new Date()) {
    this.#check()
    const { contract_id } = this.#order
    const current = await client.papay.queryContract({ contract_id })
    if (
      current.contract_state !== '0' ||
      Object.entries(this.#binding).some(([key, value]) => current[key] !== value)
    )
      throw new Error('签约状态、用户或协议与本地记录不符')
    // 查约期间可能已经解约，或并发任务已经提交。
    this.#check()
    if (this.mode !== 'automatic')
      this.mode.assertCanDeduct(
        {
          contract_id,
          contract_state: current.contract_state,
          mode: 'pre_notify',
          charge: 'ready',
        },
        this.#order.total_fee,
        now(),
      )
    this.#pending = true
    return client.pay.papPayApply(this.#order)
  }

  /** 可用于受理、超时、ORDER_ACCEPTED 或其他结果未知的情况。解约后仍能查原单。 */
  recover(client: PayV2Client) {
    const { appid, mch_id, openid, contract_id } = this.#binding
    const { out_trade_no, total_fee } = this.#order
    return queryPapayCharge(client, {
      appid,
      mch_id,
      openid,
      contract_id,
      out_trade_no,
      total_fee: String(total_fee),
    })
  }
}
