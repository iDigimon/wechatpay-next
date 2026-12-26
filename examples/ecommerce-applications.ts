import {
  APIError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type EcommerceApplication,
  type EcommerceApplicationCreateParams,
  type PartnerClient,
} from 'wechatpay-next'

export type SavedEcommerceApplication = Pick<EcommerceApplication, 'out_request_no' | 'sub_mchid'> &
  Partial<Pick<EcommerceApplication, 'applyment_id'>>

const revocable = new Set([
  'CHECKING',
  'ACCOUNT_NEED_VERIFY',
  'AUDITING',
  'REJECTED',
  'NEED_SIGN',
  'FROZEN',
])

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
 * 一个实例只管理同一平台的一份申请。生产须按平台商户号和业务编号加锁并持久化提交、撤销标记。
 * 请求发出前保存操作意图，进程重启或操作未决时只调用 check。业务编号重用可能覆盖驳回的材料。
 * 确认关联的二级商户号唯一后再持久化。不要记录签约链接、汇款账户或原始资料。
 */
export class ExampleEcommerceApplication {
  readonly #saved: SavedEcommerceApplication
  #submitted = false
  #revokeAttempted = false

  constructor(
    private readonly platform: PartnerClient,
    saved: SavedEcommerceApplication,
    private readonly persist: (binding: SavedEcommerceApplication) => Promise<void>,
  ) {
    this.#saved = { ...saved }
  }

  /** 仅首次提交。微信已收到申请或传输结果未知时，沿用原业务编号查询。 */
  async submit(input: EcommerceApplicationCreateParams) {
    if (input.out_request_no !== this.#saved.out_request_no)
      throw new RequestValidationError('partner.ecommerce.applications.create', 'out_request_no')
    if (this.#submitted || this.#saved.applyment_id !== undefined || this.#saved.sub_mchid)
      throw new Error('申请已存在，请查原单')
    this.#submitted = true
    const accepted = await this.platform.ecommerce.applications
      .create(input)
      .catch((error: unknown) => {
        if (
          !uncertain(error) &&
          !(error instanceof APIError && error.code === 'RESOURCE_ALREADY_EXISTS')
        )
          throw error
        return undefined
      })
    if (accepted) {
      this.#saved.applyment_id = accepted.applyment_id
      await this.persist({ ...this.#saved })
    }
    return this.check()
  }

  /** 先核对本地编号和商户归属。待签约时也可能已分配商户号，只有 FINISH 才完成入驻。 */
  async check() {
    const { out_request_no, applyment_id } = this.#saved
    const row = await this.platform.ecommerce.applications.get(
      applyment_id === undefined ? { out_request_no } : { applyment_id },
    )
    const saved = this.#saved
    if (
      row.out_request_no !== out_request_no ||
      (saved.applyment_id !== undefined &&
        String(saved.applyment_id) !== String(row.applyment_id)) ||
      (saved.sub_mchid && row.sub_mchid && saved.sub_mchid !== row.sub_mchid)
    )
      throw new ResponseValidationError('partner.ecommerce.applications.get')
    this.#submitted = true
    if (saved.applyment_id === undefined || (row.sub_mchid && !saved.sub_mchid)) {
      saved.applyment_id = row.applyment_id
      if (row.sub_mchid) saved.sub_mchid = row.sub_mchid
      await this.persist({ ...saved })
    }
    return { row, onboarded: row.applyment_state === 'FINISH' }
  }

  /** 仅供确认授权撤销后调用。发出一次后只查状态，超时也不能自动再次撤销。 */
  async revoke() {
    const { row } = await this.check()
    if (!revocable.has(row.applyment_state) || this.#revokeAttempted)
      throw new Error('当前申请不可撤销或已申请撤销')
    this.#revokeAttempted = true
    const result = await this.platform.ecommerce.applications
      .revoke({ applyment_id: row.applyment_id })
      .catch((error: unknown) => {
        if (!uncertain(error)) throw error
        return undefined
      })
    if (result && result.out_request_no !== row.out_request_no)
      throw new ResponseValidationError('partner.ecommerce.applications.revoke')
    const { row: current } = await this.check()
    return { row: current, canceled: current.applyment_state === 'CANCELED' }
  }
}
