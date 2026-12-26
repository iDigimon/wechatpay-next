import {
  ConnectionError,
  TimeoutError,
  isParkingRepaymentDue,
  parkingServiceLaunch,
  type PartnerClient,
  type ParkingEntryCreateParams,
  type ParkingEntry,
  type ParkingOrderCreateParams,
  type PartnerParkingServiceFindParams,
  type WeChatPay,
} from 'wechatpay-next'

// 每次入场分别登记唯一的 out_parking_no 并保存完整请求。网络结果不明时保留原单，
// 后续若需重试，所有字段必须与首次记录一致。状态变更通知也要关联同一入场记录。
export async function registerParking(client: WeChatPay, input: ParkingEntryCreateParams) {
  const entry = await client.vehicle.parking.parkings.create(input)
  return entry
}

// ETC 与支付分停车是不同的授权。按可信用户身份查询车牌，用户返回后再次查证。
// 正常、暂停状态可引导到车牌管理。开通页仅用于 OUT_SERVICE。
export async function partnerParkingActivation(
  client: PartnerClient,
  mchid: string,
  params: PartnerParkingServiceFindParams,
) {
  const input = structuredClone(params)
  const service = await client.vehicle.parking.services.find(input)
  if (service.service_state !== 'OUT_SERVICE') return { service }
  return {
    service,
    launch: parkingServiceLaunch({ ...input, role: 'partner', platform: 'miniapp', mchid }),
  }
}

// 停车费、计费秒数和实际出场时间从服务端计费记录取得。扣费前锁定原单并核实当前入场状态。
// 离场扣费须使用微信入场 ID。依接入指引，只有扣费受理明确返回 ACCEPTED 才能按受理放行。
// 未知结果应先查原单，车道不能因等待超时直接放行。已支付与未决状态需分别处理。
export async function requestParkingCharge(
  client: WeChatPay,
  entry: ParkingEntry,
  original: ParkingOrderCreateParams,
) {
  const bill = structuredClone(original)
  const info = bill.parking_info
  if (
    entry.state !== 'NORMAL' ||
    entry.id !== info.parking_id ||
    entry.plate_number !== info.plate_number ||
    entry.plate_color !== info.plate_color ||
    entry.parking_name !== info.parking_name ||
    Date.parse(entry.start_time) !== Date.parse(info.start_time)
  )
    throw new Error('车牌服务或本次入场信息待核实')
  const { transactions: orders } = client.vehicle
  const { out_trade_no } = bill
  try {
    const result = await orders.parking(bill)
    return { accepted: result.trade_state === 'ACCEPTED', result }
  } catch (error) {
    if (!(error instanceof TimeoutError || error instanceof ConnectionError)) throw error
    const result = await orders.get({ out_trade_no })
    if (
      result.amount.total !== bill.amount.total ||
      result.parking_info.parking_id !== info.parking_id ||
      result.parking_info.plate_number !== info.plate_number ||
      result.parking_info.plate_color !== info.plate_color
    )
      throw new Error('请核实原停车订单')
    return { accepted: false, result }
  }
}

// 服务商原单包含授权子商户、原车牌、平台入场 ID、付款用户和整数分金额。
// SUCCESS 才能进入入账校验。微信垫资成功后，用户未还款时可再引导至还款页。
export async function checkPartnerParking(
  client: PartnerClient,
  saved: {
    sub_mchid: string
    out_trade_no: string
    parking_id: string
    plate_number: string
    plate_color: string
    total: number
    openid: string
  },
) {
  const { out_trade_no, sub_mchid } = saved
  const result = await client.vehicle.transactions.get({ out_trade_no, sub_mchid })
  const info = result.parking_info
  if (
    info.parking_id !== saved.parking_id ||
    info.plate_number !== saved.plate_number ||
    info.plate_color !== saved.plate_color ||
    result.amount.total !== saved.total ||
    result.payer.openid !== saved.openid
  )
    throw new Error('请核实原停车订单')
  return { result, showRepayment: isParkingRepaymentDue(result) }
}
