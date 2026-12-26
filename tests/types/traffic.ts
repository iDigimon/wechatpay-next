import {
  type WeChatPay,
  type PartnerClient,
  type MobilePlusOrderCreateParams,
  type PartnerMobilePlusPresignParams,
  type ParkingOrderCreateParams,
  type ParkingServiceLaunch,
  type ParkingRepaymentLaunch,
  type MobilePlusSignLaunch,
  mobilePlusSignLaunch,
  parkingServiceLaunch,
  parkingRepaymentLaunch,
  isParkingRepaymentDue,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const agent: PartnerClient
const sub = { sub_mchid: '1900000101' }
const target = { plate_number: '粤B01234', plate_color: 'BLUE' } as const
const plate = {
  plate_no: target.plate_number,
  plate_color: target.plate_color,
  car_type: 'CAR',
} as const
const id = { openid: 'user' }
const signing = {
  plate,
  notify_url: 'https://merchant.example/sign',
  sign_scene: 'MINIPROGRAM',
  out_contract_code: 'contract_2',
  plan_id: 'p1',
} as const
client.mobilePlus.contract.presign({ ...signing, ...id }).then(({ pre_sign_token }) => {
  mobilePlusSignLaunch({ pre_sign_token, from: 'Highway' }) satisfies MobilePlusSignLaunch
})
const subSign = {
  ...signing,
  ...sub,
  sub_appid: 'wxSub',
  sub_openid: 'sub',
} satisfies PartnerMobilePlusPresignParams
agent.mobilePlus.contract.presign(subSign)
agent.mobilePlus.contract.presign({ ...signing, ...sub, ...id, sub_appid: 'wxSub' })
// @ts-expect-error 当前不开放 APP 签约
client.mobilePlus.contract.presign({ ...signing, ...id, sign_scene: 'APP' })
// @ts-expect-error 直连签约不能传子用户
client.mobilePlus.contract.presign({ ...signing, sub_openid: 'user' })
// @ts-expect-error 子用户不可缺少子应用
agent.mobilePlus.contract.presign({ ...signing, ...sub, sub_openid: 'sub' })
// @ts-expect-error 子用户与服务商用户互斥
agent.mobilePlus.contract.presign({ ...subSign, ...id })
const byOut = { plan_id: 'p1', out_contract_no: 'contract_2' }
client.mobilePlus.contract.queryContractByOutContractNo({ ...id, ...byOut }).then((c) => {
  if (c.contract_state === 'SIGNED') c.contract_no satisfies string
  if (c.contract_state === 'TERMINATED') c.cancel_time satisfies string
})
// @ts-expect-error 两种查约都要 OpenID
client.mobilePlus.contract.queryContractByOutContractNo(byOut)
const byContract = { ...id, contract_no: 'wxno' }
agent.mobilePlus.contract.queryContractByContractNo(byContract)
// @ts-expect-error 查约不能追加子商户号
agent.mobilePlus.contract.queryContractByContractNo({ ...byContract, sub_mchid: '19' })
client.mobilePlus.contract.terminateContract(byContract)
agent.mobilePlus.contract.terminateContract({ ...byContract, ...sub })
// @ts-expect-error 解约必须使用原子商户
agent.mobilePlus.contract.terminateContract(byContract)
// @ts-expect-error 解约必须传服务商 OpenID
agent.mobilePlus.contract.terminateContract({ ...sub, sub_openid: 'sub', contract_no: 'wxno' })
declare const trip: MobilePlusOrderCreateParams
client.mobilePlus.orders.create(trip)
agent.mobilePlus.orders.create({ ...trip, ...sub })
// @ts-expect-error 下单仅接收 openid
agent.mobilePlus.orders.create({ ...trip, ...sub, sub_openid: 'sub' })
// @ts-expect-error 场景信息不可遗漏通道类型
const _missingChannel: MobilePlusOrderCreateParams['scene_info']['mobile_plus_info'] = {
  ...target,
  car_type: 'CAR',
  start_time: 't1',
  end_time: 't2',
  entrance: '入口',
  exit: '出口',
}
client.mobilePlus.orders.get({ out_trade_no: 'no' }).then((result) => {
  if (result.trade_state === 'SUCCESS') result.transaction_id satisfies string
  result.trade_type satisfies 'PAP'
})
// @ts-expect-error 高速查单须传子商户号
agent.mobilePlus.orders.get({ out_trade_no: 'no' })

const vehicle = { ...id, ...target }
client.vehicle.parking.services.find(vehicle)
agent.vehicle.parking.services.find({ ...vehicle, ...sub })
// @ts-expect-error 查询车主状态使用配置中的 appid
client.vehicle.parking.services.find({ ...vehicle, appid: 'wxOther' })
const entry = {
  ...target,
  out_parking_no: 'local',
  notify_url: 'https://merchant.example/entry',
  parking_name: '车场',
  start_time: '2026-08-09T08:00:00+08:00',
  free_duration: 600,
}
agent.vehicle.parking.parkings.create({ ...entry, ...sub }).then((r) => {
  if (r.state === 'BLOCKED') r.block_reason satisfies string
})
// @ts-expect-error 不接受 UNKNOWN
client.vehicle.parking.parkings.create({ ...entry, plate_color: 'UNKNOWN' })
declare const park: ParkingOrderCreateParams
agent.vehicle.transactions.parking({ ...park, ...sub, profit_sharing: 'Y' }).then((r) => {
  r.amount.currency satisfies 'CNY'
  r.parking_info.parking_id satisfies string
})
// @ts-expect-error 停车分账标记不是布尔值
client.vehicle.transactions.parking({ ...park, profit_sharing: true })
// @ts-expect-error 当前仅支持停车场景
client.vehicle.transactions.parking({ ...park, trade_scene: 'ETC' })
// @ts-expect-error 停车扣费必须携带本次入场信息
client.vehicle.transactions.parking({ ...park, parking_info: undefined })
client.vehicle.transactions.get({ out_trade_no: 'P001' }).then((r) => {
  if (r.trade_state === 'SUCCESS') r.transaction_id satisfies string
  isParkingRepaymentDue(r)
})
// @ts-expect-error 代子商户查询必须给出子商户号
agent.vehicle.transactions.get({ out_trade_no: 'P001' })

const merchant = { role: 'merchant', mchid: '19' } as const
const partner = { role: 'partner', mchid: '19', ...sub } as const
parkingServiceLaunch({ ...merchant, platform: 'miniapp', ...vehicle }).extraData
  .trade_scene satisfies 'PARKING'
parkingServiceLaunch({ ...partner, platform: 'app', ...vehicle })
  .userName satisfies 'gh_518c42c65952'
parkingServiceLaunch({ ...partner, platform: 'h5', ...vehicle }) satisfies ParkingServiceLaunch
// @ts-expect-error 服务商调起须传子商户
parkingServiceLaunch({ ...merchant, role: 'partner', platform: 'miniapp', ...vehicle })
// @ts-expect-error 预签约跳转不可遗漏已分配的来源
mobilePlusSignLaunch({ pre_sign_token: 'token' })
const repayment = {
  ...partner,
  platform: 'miniapp',
  nonce_str: 'nonce',
  sub_openid: 'sub',
} as const
parkingRepaymentLaunch({ ...repayment, sub_appid: 'wxSub' }).extraData
  .appid satisfies 'wx5e73c65404eee268'
parkingRepaymentLaunch({
  ...merchant,
  platform: 'app',
  appid: 'wxApp',
  nonce_str: 'N',
  ...id,
}) satisfies ParkingRepaymentLaunch
// @ts-expect-error 子用户必须提供子应用
parkingRepaymentLaunch(repayment)
// @ts-expect-error 不能填两种用户标识
parkingRepaymentLaunch({ ...repayment, ...id, sub_appid: 'wxSub' })
// @ts-expect-error 还款仅支持小程序或 App
parkingRepaymentLaunch({ ...merchant, platform: 'h5', nonce_str: 'N', ...id })
// @ts-expect-error App 还款需要应用 ID
parkingRepaymentLaunch({ ...merchant, platform: 'app', nonce_str: 'N', ...id })
