import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type TransferAuthorization,
  type TransferAuthorizationCreateParams,
  type TransferCreateAuthorizedParams,
  type TransferCreateWithAuthorizationParams,
  type WeChatPay,
} from 'wechatpay-next'

type Account = Pick<
  TransferAuthorizationCreateParams,
  'out_authorization_no' | 'openid' | 'user_display_name' | 'transfer_scene_id'
>

function checkAccount(row: TransferAuthorization, expected: Account) {
  if (
    row.out_authorization_no !== expected.out_authorization_no ||
    row.openid !== expected.openid ||
    row.user_display_name !== expected.user_display_name ||
    (row.transfer_scene_id !== undefined && row.transfer_scene_id !== expected.transfer_scene_id)
  )
    throw new ResponseValidationError('transfers.authorizations.get')
}

function uncertain(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    ((error instanceof HTTPError || error instanceof APIError) &&
      (error.status >= 500 || error.status === 429))
  )
}

/**
 * 先在本地保存授权申请。仅首次取得提交权的任务可传 firstAttempt=true。
 * 单独申请的授权有效期 24 小时。调起成功只表示展示了授权页，仍须查单或等待授权通知。
 * 通过 preTransferWithAuthorization 同时申请时，收款成功也可能未授权，查授权可能返回 NOT_FOUND。
 */
export async function requestAuthorization(
  client: WeChatPay,
  saved: TransferAuthorizationCreateParams,
  firstAttempt: boolean,
) {
  const account = structuredClone(saved)
  const { userConfirmAuthorization: authorizations } = client.fundApp.mchTransfer
  let launchPackage: string | undefined
  if (firstAttempt) {
    try {
      const created = await authorizations.create(account)
      launchPackage = created.package_info
    } catch (error) {
      // INVALID_REQUEST 可能表示原申请已生效或已解除，只能按原授权单核实。
      if (!uncertain(error) && !(error instanceof APIError && error.code === 'INVALID_REQUEST'))
        throw error
    }
  }
  const row = await authorizations.get({ out_authorization_no: account.out_authorization_no })
  checkAccount(row, account)
  if (row.state === 'WAIT_USER_CONFIRM' && launchPackage) {
    const launch = client.frontend.transfer({ channel: 'miniapp', package_info: launchPackage })
    return { row, launch }
  }
  // 查询生效中授权得到的 package_info 只能展示授权信息，不能代替授权申请时的参数。
  return { row }
}

/**
 * 发起 preTransferWithAuthorization 后按原商户单号补查。收款和授权分别核实，不以某一方的成功代替另一方。
 * 用户拒绝授权时仍可收款，授权查询可能返回 NOT_FOUND。只有查到 TAKING_EFFECT 才能免确认转账。
 */
export async function checkTransferWithAuthorization(
  client: WeChatPay,
  saved: TransferCreateWithAuthorizationParams,
) {
  const order = structuredClone(saved)
  const bill = await client.fundApp.mchTransfer.transferBills.get({
    out_bill_no: order.out_bill_no,
  })
  if (
    bill.openid !== order.openid ||
    bill.transfer_amount !== order.transfer_amount ||
    bill.transfer_remark !== order.transfer_remark ||
    (bill.user_name !== undefined && bill.user_name !== order.user_name)
  )
    throw new ResponseValidationError('transfers.get')
  const info = order.authorization_info
  if (bill.state !== 'SUCCESS' || !info) return { bill }
  const authorization = await client.fundApp.mchTransfer.userConfirmAuthorization
    .get({
      out_authorization_no: info.out_authorization_no,
    })
    .catch((error: unknown) => {
      if (error instanceof APIError && error.status === 404 && error.code === 'NOT_FOUND')
        return undefined
      throw error
    })
  if (authorization)
    checkAccount(authorization, {
      ...info,
      openid: order.openid,
      transfer_scene_id: order.transfer_scene_id,
    })
  return { bill, authorization }
}

/**
 * 只向已核实的授权付款。转账前在事务内保存授权对应的用户、授权双单号、场景和转账单据。
 * 同一个 out_bill_no 只提交一次。补查时即使授权已解除，也按原转账单号查询处理结果。
 */
export async function transferToAuthorizedUser(
  client: WeChatPay,
  saved: {
    account: Account & { authorization_id: string }
    payment: TransferCreateAuthorizedParams
  },
  firstAttempt: boolean,
) {
  const { account, payment } = structuredClone(saved)
  if (
    payment.transfer_scene_id !== account.transfer_scene_id ||
    (payment.authorization_id !== undefined &&
      payment.authorization_id !== account.authorization_id) ||
    (payment.out_authorization_no !== undefined &&
      payment.out_authorization_no !== account.out_authorization_no)
  )
    throw new Error('转账申请与本地授权不一致')
  if (firstAttempt) {
    const row = await client.fundApp.mchTransfer.userConfirmAuthorization.get({
      out_authorization_no: account.out_authorization_no,
    })
    checkAccount(row, account)
    if (row.state !== 'TAKING_EFFECT' || row.authorization_id !== account.authorization_id)
      throw new Error('用户尚未授权或授权已失效')
    try {
      // HTTP 成功但状态不是 SUCCESS 时，保留原单，联系微信支付核实，禁止换号重发。
      return await client.fundApp.mchTransfer.transferBills.transfer(payment)
    } catch (error) {
      const existing =
        error instanceof APIError && ['ALREADY_EXISTS', 'ORDER_CLOSED'].includes(error.code)
      if (!existing && !uncertain(error)) throw error
    }
  }
  const result = await client.fundApp.mchTransfer.transferBills.get({
    out_bill_no: payment.out_bill_no,
  })
  // 发起时使用授权单号，查单响应可以不含 openid。若有则仍须核对。
  if (
    result.transfer_amount !== payment.transfer_amount ||
    result.transfer_remark !== payment.transfer_remark ||
    (result.openid !== undefined && result.openid !== account.openid) ||
    (result.user_name !== undefined && result.user_name !== payment.user_name)
  )
    throw new ResponseValidationError('transfers.get')
  return result
}

/** 接到用户解约请求后，先锁定本地授权并停止新的转账。解除超时只能先按原单号查询。 */
export async function closeAuthorization(
  client: WeChatPay,
  saved: Account & { authorization_id?: string },
  firstAttempt: boolean,
) {
  const account = structuredClone(saved)
  const key = { out_authorization_no: account.out_authorization_no }
  const { userConfirmAuthorization: authorizations } = client.fundApp.mchTransfer
  const current = await authorizations.get(key)
  checkAccount(current, account)
  if (
    account.authorization_id !== undefined &&
    account.authorization_id !== current.authorization_id
  )
    throw new ResponseValidationError('transfers.authorizations.get')
  // 待用户确认时保留本地停付标记，继续跟踪，只有已生效的授权才可主动解除。
  if (!firstAttempt || current.state !== 'TAKING_EFFECT') return current
  const row = await authorizations.close(key).catch((error: unknown) => {
    if (uncertain(error)) return authorizations.get(key)
    throw error
  })
  checkAccount(row, account)
  if (row.authorization_id !== current.authorization_id)
    throw new ResponseValidationError('transfers.authorizations.close')
  // 仅 CLOSED 可以确认已解约。其他结果保留任务，稍后继续补查。
  return row
}
