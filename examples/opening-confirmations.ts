import {
  APIError,
  ConnectionError,
  HTTPError,
  TimeoutError,
  type OpeningApplication,
  type OpeningApplicationCreateParams,
  type OpeningApplicationCreated,
  type PartnerClient,
} from 'wechatpay-next'

// 单门店示例。用同一签名主体、渠道与原始业务编号读取受信的本地记录。
// 查询应答不保证回显门店或申请编号，不能用前端传来的标识拼凑绑定关系。
export type SavedOpening = Readonly<{
  sub_mchid: string
  business_code: string
  submittedAt: number
  applyment_id?: OpeningApplicationCreated['applyment_id']
}>

function original({ business_code, applyment_id }: SavedOpening) {
  return applyment_id === undefined ? { business_code } : { applyment_id }
}

async function review(client: PartnerClient, order: SavedOpening) {
  const { business_code } = order
  const row = await client.apply4subject.applyment.get(original(order))
  // 按微信支付单号查询时，如另有业务申请编号回显，也须与本地原单一致。
  if (row.business_code !== undefined && row.business_code !== business_code)
    throw new Error('申请编号与原单不符')
  return row
}

function uncertain(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    ((error instanceof HTTPError || error instanceof APIError) &&
      (error.status === 429 || error.status >= 500))
  )
}

/**
 * 绑定渠道商的签名凭据，或绑定银行、支付机构的凭据并在申请中指定其下属 channel_id。
 * reserve 在事务中核对门店、主体、经办授权及材料，用签名方和业务编号去重，
 * 锁定门店，安全保存原单和提交意图。保存失败或已占用时不得发送。
 * 成功后持久化返回的申请编号。重启、验签异常或补查失败保留原绑定，核实后只查原单。
 */
export async function startOpeningConfirmation(
  client: PartnerClient,
  sub_mchid: string,
  input: OpeningApplicationCreateParams,
  reserve: (saved: SavedOpening, request: OpeningApplicationCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const targets = request.addition_info?.confirm_mchid_list
  if (targets && (targets.length !== 1 || targets[0] !== sub_mchid))
    throw new Error('此示例仅受理同一门店的开户申请')
  const api = client.apply4subject.applyment
  const { authorize_state } = await api.merchants.state({ sub_mchid })
  if (authorize_state === 'AUTHORIZE_STATE_AUTHORIZED')
    return { state: 'already-authorized' } as const

  const saved = { sub_mchid, business_code: request.business_code, submittedAt: Date.now() }
  if (!(await reserve({ ...saved }, structuredClone(request))))
    throw new Error('请核对门店授权和已有申请')
  try {
    const { applyment_id } = await api.create(request)
    return { state: 'submitted', saved: { ...saved, applyment_id } } as const
  } catch (error) {
    if (!uncertain(error)) throw error
    return {
      state: 'queried',
      saved,
      progress: await checkOpeningConfirmation(client, saved),
    } as const
  }
}

/**
 * 建议由任务每五分钟查一次。审核通过后还须核实该门店已授权。
 * 小程序码只交给核实身份的联系人，禁止记录原始材料、码或驳回详情。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012064824.md
 */
export async function checkOpeningConfirmation(client: PartnerClient, saved: SavedOpening) {
  const { sub_mchid, submittedAt } = saved
  const api = client.apply4subject.applyment
  const { applyment_state, qrcode_data } = await review(client, saved)
  switch (applyment_state) {
    case 'APPLYMENT_STATE_EDITTING':
      // 人工复核后可用原编号处理，勿自动重提。
      return { state: 'review-original' } as const
    case 'APPLYMENT_STATE_WAITTING_FOR_AUDIT':
      return { state: 'auditing' } as const
    case 'APPLYMENT_STATE_REJECTED':
      // 由获授权人员核对驳回原因，撤销并确认作废后再换新业务编号。
      return { state: 'review-rejection' } as const
    case 'APPLYMENT_STATE_FREEZED':
      // 可能已有主体入驻，只能由驳回原因中指定的联系人继续办理。
      return { state: 'verify-contact' } as const
    case 'APPLYMENT_STATE_CANCELED':
      return { state: 'canceled' } as const
    case 'APPLYMENT_STATE_PASSED': {
      const { authorize_state } = await api.merchants.state({ sub_mchid })
      if (authorize_state === 'AUTHORIZE_STATE_AUTHORIZED') return { state: 'complete' } as const
      break
    }
    case 'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_CONTACT':
    case 'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_LEGALPERSON':
      break
    default:
      throw new Error('请核实申请状态')
  }
  // 码有效期 30 天。接口未给签发时间，从首次提交保守计时，轮询不刷新期限。
  // 确认过期后需先撤销再申请，审核已通过时请先人工核实能否撤销。
  const age = Date.now() - submittedAt
  if (!Number.isFinite(age) || age < 0 || age >= 30 * 86400000)
    return { state: 'verify-expiry' } as const
  if (!qrcode_data) return { state: 'await-code' } as const
  return { state: 'scan', applyment_state, qrcode_data } as const
}

/**
 * 修改材料或确认码过期时单独办理。reserveCancel 先验证撤销授权，核对原单与最新状态，
 * 再原子记录唯一一次撤销意图。未经确认作废，不能换号重提。
 */
export async function cancelOpeningConfirmation(
  client: PartnerClient,
  saved: SavedOpening,
  reserveCancel: (
    order: SavedOpening,
    state: OpeningApplication['applyment_state'],
  ) => Promise<boolean>,
) {
  const api = client.apply4subject.applyment
  const order = { ...saved }
  const key = original(order)
  const { authorize_state } = await api.merchants.state({ sub_mchid: order.sub_mchid })
  if (authorize_state === 'AUTHORIZE_STATE_AUTHORIZED') throw new Error('门店已授权')
  const { applyment_state } = await review(client, order)
  if (applyment_state === 'APPLYMENT_STATE_CANCELED') return true
  if (
    ![
      'APPLYMENT_STATE_WAITTING_FOR_AUDIT',
      'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_CONTACT',
      'APPLYMENT_STATE_WAITTING_FOR_CONFIRM_LEGALPERSON',
      'APPLYMENT_STATE_REJECTED',
    ].includes(applyment_state) ||
    !(await reserveCancel({ ...order }, applyment_state))
  )
    throw new Error('请核实申请状态及撤销授权')
  try {
    await api.cancel(key)
  } catch (error) {
    if (!uncertain(error)) throw error
  }
  return (await review(client, order)).applyment_state === 'APPLYMENT_STATE_CANCELED'
}
