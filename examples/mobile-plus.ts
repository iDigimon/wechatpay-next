import {
  APIError,
  ConnectionError,
  TimeoutError,
  mobilePlusSignLaunch,
  type PartnerClient,
  type WeChatPay,
  type MobilePlusPresignParams,
  type PartnerMobilePlusPresignParams,
  type MobilePlusOrderCreateParams,
  type PartnerMobilePlusOrderCreateParams,
} from 'wechatpay-next'

// 先在业务库中为车牌、用户和已审核的方案创建唯一签约号，重签也不能复用旧号。
// from 由交通业务分配。预签约码须在两小时内交给原用户，勿写入日志。
export async function beginHighwaySign(
  client: WeChatPay,
  request: MobilePlusPresignParams,
  from: string,
) {
  const { pre_sign_token } = await client.mobilePlus.contract.presign(request)
  return mobilePlusSignLaunch({ pre_sign_token, from })
}

// 服务商也可以传 openid。使用 sub_openid 时必须提供绑定的 sub_appid。
export async function beginPartnerHighwaySign(
  client: PartnerClient,
  request: PartnerMobilePlusPresignParams,
  from: string,
) {
  const { pre_sign_token } = await client.mobilePlus.contract.presign(request)
  return mobilePlusSignLaunch({ pre_sign_token, from })
}

// 从签约小程序返回后重新查约。签约时为 out_contract_code，查询时为 out_contract_no。
// 服务商查约不接收子商户号，收到协议后需用本地记录核对归属，缺少关键字段时暂缓扣款。
export async function checkPartnerSign(
  client: PartnerClient,
  saved: PartnerMobilePlusPresignParams,
  openid: string,
) {
  const { plan_id, out_contract_code, sub_mchid, plate } = saved
  if (saved.openid && saved.openid !== openid) throw new Error('请核对原签约用户')
  const result = await client.mobilePlus.contract.queryContractByOutContractNo({
    openid,
    plan_id,
    out_contract_no: out_contract_code,
  })
  if (result.contract_state !== 'SIGNED') return
  if (
    result.sub_mchid !== sub_mchid ||
    result.plate?.plate_no !== plate.plate_no ||
    result.plate.plate_color !== plate.plate_color ||
    result.plate.car_type !== plate.car_type
  )
    throw new Error('签约身份或车牌待核对')
  return result.contract_no
}

function needsLookup(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    (error instanceof APIError &&
      ['ORDER_ACCEPTED', 'ORDER_PAID', 'ORDER_CLOSED', 'OUT_TRADE_NO_USED'].includes(error.code))
  )
}

// 通行费和用户来自已锁定的服务端原单，按 out_trade_no 唯一登记，不从前端取金额。
// 扣费时使用签约用户在服务商应用下的 openid。请勿传 sub_openid。
export async function partnerToll(
  client: PartnerClient,
  input: PartnerMobilePlusOrderCreateParams,
) {
  const bill = structuredClone(input)
  const { orders, contract: contracts } = client.mobilePlus
  const { contract_no, openid, sub_mchid, out_trade_no } = bill
  const signed = await contracts.queryContractByContractNo({ contract_no, openid })
  const trip = bill.scene_info.mobile_plus_info
  if (
    signed.contract_state !== 'SIGNED' ||
    signed.sub_mchid !== sub_mchid ||
    signed.plate?.plate_no !== trip.plate_number ||
    signed.plate.plate_color !== trip.plate_color ||
    signed.plate.car_type !== trip.car_type
  )
    throw new Error('请核实用户、协议、子商户与车牌')
  try {
    await orders.create(bill)
  } catch (error) {
    if (!needsLookup(error)) throw error
  }
  // 查询为空或状态未决时继续保留原单，不能换号重扣。查证结果与支付通知共用幂等入账逻辑。
  const order = await orders.get({ out_trade_no, sub_mchid })
  const actual = order.scene_info.mobile_plus_info
  if (
    order.sub_mchid !== sub_mchid ||
    order.contract_no !== contract_no ||
    (order.payer?.openid !== openid && order.trade_state === 'SUCCESS') ||
    order.amount.total !== bill.total_fee ||
    (order.amount.currency ?? 'CNY') !== (bill.currency ?? 'CNY') ||
    trip.plate_number !== actual.plate_number ||
    trip.plate_color !== actual.plate_color
  )
    throw new Error('请核实原代扣记录')
  return order
}

export async function checkDirectToll(client: WeChatPay, original: MobilePlusOrderCreateParams) {
  const bill = structuredClone(original)
  const order = await client.mobilePlus.orders.get({ out_trade_no: bill.out_trade_no })
  const actual = order.scene_info.mobile_plus_info
  if (
    order.contract_no !== bill.contract_no ||
    (order.trade_state === 'SUCCESS' && order.payer?.openid !== bill.openid) ||
    actual.plate_number !== bill.scene_info.mobile_plus_info.plate_number ||
    actual.plate_color !== bill.scene_info.mobile_plus_info.plate_color ||
    order.amount.total !== bill.total_fee ||
    (order.amount.currency ?? 'CNY') !== (bill.currency ?? 'CNY')
  )
    throw new Error('请核实原代扣记录')
  return order
}

// 先核对本地协议号与用户。HTTP 200 也可能返回解约中，不能将提示当失败重试。
// 仅在通知或查约确认 TERMINATED 后标为终态。在途扣款另按原交易单号查询。
export async function terminateHighway(
  client: PartnerClient,
  openid: string,
  contract_no: string,
  sub_mchid: string,
) {
  const { contract: contracts } = client.mobilePlus
  const key = { openid, contract_no }
  const original = await contracts.queryContractByContractNo(key)
  if (original.sub_mchid !== sub_mchid) throw new Error('请核对签约子商户')
  if (original.contract_state !== 'SIGNED') return original.contract_state
  try {
    await contracts.terminateContract({ ...key, sub_mchid, terminate_scene: 'MERCHANT_TERMINATE' })
  } catch (error) {
    if (!(error instanceof TimeoutError || error instanceof ConnectionError)) throw error
  }
  const result = await contracts.queryContractByContractNo(key)
  if (result.sub_mchid !== sub_mchid) throw new Error('请核对解约子商户')
  return result.contract_state
}
