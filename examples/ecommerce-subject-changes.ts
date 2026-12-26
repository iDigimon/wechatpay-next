import {
  APIError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type PartnerClient,
  type EcommerceSubjectChange,
  type EcommerceSubjectChangeCreateParams,
} from 'wechatpay-next'

export type SavedSubjectChange = Pick<
  EcommerceSubjectChange,
  'merchant_code' | 'out_request_no'
> & { apply_id?: string }

function uncertain(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    ((error instanceof APIError || error instanceof HTTPError) &&
      (error.status === 429 || error.status >= 500))
  )
}

/**
 * 普通服务商和平台商户均可用。每个实例跟踪一份已获授权的申请。
 * 生产系统须按服务商和目标商户加锁，同一时间只保留一个进行中的申请。
 * 在发送前持久化业务编号、操作和发送标记。重启后只调用 check，禁止重放结果未知的写请求。
 * 确认驳回后，核实原因并沿用原业务申请编号提交修订资料。
 */
export class ExampleSubjectChange {
  readonly #key: Pick<SavedSubjectChange, 'merchant_code' | 'out_request_no'>
  #applyId: string | undefined
  #submitted = false
  #revokeAttempted = false

  constructor(
    private readonly partner: PartnerClient,
    saved: SavedSubjectChange,
  ) {
    const { merchant_code, out_request_no, apply_id } = saved
    this.#key = { merchant_code, out_request_no }
    this.#applyId = apply_id
  }

  /** 若未返回单号或单号超过查询路径的 32 字符上限，按商户号与原业务编号补查。 */
  async check() {
    const { get } = this.partner.mchAlterApply.mchSubjectAlterApplyment
    const row = await get(
      this.#applyId && this.#applyId.length <= 32 ? { apply_id: this.#applyId } : this.#key,
    )
    if (
      row.merchant_code !== this.#key.merchant_code ||
      row.out_request_no !== this.#key.out_request_no ||
      (this.#applyId !== undefined && row.apply_id !== this.#applyId)
    )
      throw new ResponseValidationError('partner.ecommerce.subjectChanges.get')
    this.#applyId = row.apply_id
    return row
  }

  /** 资料照片先取得 media_id，姓名、证件号和地址交给 SDK 加密。 */
  async submit(input: EcommerceSubjectChangeCreateParams) {
    if (
      input.merchant_code !== this.#key.merchant_code ||
      input.out_request_no !== this.#key.out_request_no
    )
      throw new RequestValidationError(
        'partner.ecommerce.subjectChanges.create',
        'merchant_code|out_request_no',
      )
    if (this.#submitted || this.#applyId !== undefined)
      throw new Error('已有主体变更申请，请补查原单')
    this.#submitted = true
    try {
      this.#applyId = (
        await this.partner.mchAlterApply.mchSubjectAlterApplyment.create(input)
      ).apply_id
    } catch (error) {
      if (!uncertain(error)) throw error
    }
    return this.check()
  }

  /** 仅在已确认撤销意图后调用。审核状态可能在查询后变化，微信返回 FAIL 时也需复查。 */
  async revoke() {
    const current = await this.check()
    if (
      ![
        'APPLYMENT_STATE_EDITTING',
        'APPLYMENT_STATE_AUDITING',
        'APPLYMENT_STATE_REJECTED',
      ].includes(current.state)
    )
      throw new Error('当前申请状态不可撤销')
    if (this.#revokeAttempted) throw new Error('已有撤销请求，请补查原单')
    this.#revokeAttempted = true
    let result: 'SUCCESS' | 'FAIL' | 'UNKNOWN'
    try {
      result = (
        await this.partner.mchAlterApply.mchSubjectAlterApplyment.revoke({
          apply_id: current.apply_id,
        })
      ).result
    } catch (error) {
      if (!uncertain(error)) throw error
      result = 'UNKNOWN'
    }
    const latest = await this.check()
    return { result, latest, revoked: latest.state === 'APPLYMENT_STATE_CANCELED' }
  }
}
