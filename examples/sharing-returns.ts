import {
  APIError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type PartnerClient,
  type PartnerProfitSharingOrder,
  type ProfitSharingOrder,
  type ProfitSharingReturn,
  type ProfitSharingReturnCreateParams,
  type WeChatPay,
} from 'wechatpay-next'

type Source =
  | { client: WeChatPay; order: ProfitSharingOrder; sub_mchid?: never }
  | { client: PartnerClient; order: PartnerProfitSharingOrder; sub_mchid: string }
type Intent = Pick<
  ProfitSharingReturnCreateParams,
  'out_return_no' | 'return_mchid' | 'amount' | 'description'
>

/**
 * 一个已核实归属的原分账单对应一个演示实例。接收方须同意回退，申请期限为 180 天。
 * 生产环境在数据库事务中锁定原单，按商户和回退单号去重，持久化金额预留与请求快照。
 * 进程重启后，已提交或状态不明的记录只能先补查。每笔分账单最多申请 50 次回退。
 */
export class ExampleSharingReturns {
  readonly #source: Source
  readonly #saved = new Map<string, Intent & { returnId?: string; terminal?: string }>()

  constructor(source: Source) {
    if (source.order.state !== 'FINISHED' || source.order.sub_mchid !== source.sub_mchid)
      throw new Error('分账单未完成或商户归属不匹配')
    this.#source = { ...source }
    this.#source.order = structuredClone(source.order)
  }

  /** 同一商户回退单号只提交一次。只有 SUCCESS 可确认资金已回退。 */
  async submitOrCheck(input: Intent): Promise<ProfitSharingReturn> {
    const { out_return_no, return_mchid, amount, description } = input
    const source = this.#source
    const { order_id, out_order_no, receivers } = source.order
    const receiver = receivers.find(
      (r) => r.type === 'MERCHANT_ID' && r.account === return_mchid && r.result === 'SUCCESS',
    )
    if (!receiver || !Number.isSafeInteger(amount) || amount <= 0)
      throw new Error('回退仅适用于已成功分账的商户接收方，金额须为正整数分')

    let saved = this.#saved.get(out_return_no)
    const first = saved === undefined
    if (saved) {
      if (
        saved.return_mchid !== return_mchid ||
        saved.amount !== amount ||
        saved.description !== description
      )
        throw new Error('回退单号与已保存申请冲突')
    } else {
      // 只有核对无误的 FAILED 释放额度。处理中、未知状态和提交结果不明时继续预留。
      // 若原回退单因 TIME_OUT_CLOSED 失败，使用新单号重试未完成金额，仍计入次数。
      let available = receiver.amount
      for (const row of this.#saved.values()) {
        if (row.return_mchid === return_mchid && row.terminal !== 'FAILED') available -= row.amount
      }
      if (this.#saved.size >= 50 || amount > available)
        throw new Error('超出分账可回退次数或可回退金额')
      saved = { out_return_no, return_mchid, amount, description }
      this.#saved.set(out_return_no, saved)
    }

    const check = (row: ProfitSharingReturn) => {
      if (
        row.order_id !== order_id ||
        row.out_order_no !== out_order_no ||
        row.out_return_no !== out_return_no ||
        row.sub_mchid !== source.sub_mchid ||
        row.return_mchid !== return_mchid ||
        row.amount !== amount ||
        row.description !== description ||
        (saved.returnId !== undefined && saved.returnId !== row.return_id) ||
        (saved.terminal !== undefined && saved.terminal !== row.result)
      )
        throw new ResponseValidationError('profitSharing.returns.verify')
      saved.returnId = row.return_id
      if (row.result === 'SUCCESS' || row.result === 'FAILED') saved.terminal = row.result
      return row
    }
    if (first) {
      // 用微信分账单号申请。即使原商户分账单号含竖线也可使用此方式。
      const params = { order_id, out_return_no, return_mchid, amount, description }
      try {
        const row =
          source.sub_mchid === undefined
            ? await source.client.profitSharing.returnOrders.create(params)
            : await source.client.profitSharing.returnOrders.create({
                ...params,
                sub_mchid: source.sub_mchid,
              })
        check(row)
        if (row.result === 'SUCCESS' || row.result === 'FAILED') return row
      } catch (err) {
        // 参数校验失败时 SDK 尚未发出请求，不占用回退额度。
        if (err instanceof RequestValidationError) this.#saved.delete(out_return_no)
        const uncertain =
          err instanceof ConnectionError ||
          err instanceof TimeoutError ||
          err instanceof SignatureError ||
          err instanceof ResponseValidationError ||
          ((err instanceof HTTPError || err instanceof APIError) && err.status >= 500)
        if (!uncertain) throw err
      }
    }

    // 补查不换号、不重复提交。若查询失败或仍在处理，保留额度并按原单继续核实。
    const query = { out_order_no, out_return_no }
    const row =
      source.sub_mchid === undefined
        ? await source.client.profitSharing.returnOrders.get(query)
        : await source.client.profitSharing.returnOrders.get({
            ...query,
            sub_mchid: source.sub_mchid,
          })
    return check(row)
  }
}
