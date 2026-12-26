import type {
  PayV2Client,
  V2PapayResource,
  V2PayResource,
  V2ContractPaymentParams,
  V2ContractPaymentResult,
  V2Params,
  V2Result,
} from 'wechatpay-next/v2'

declare const client: PayV2Client
const { preEntrustWeb, h5EntrustWeb, queryContract, deleteContract }: V2PapayResource = client.papay
const { contractOrder, papPayApply }: V2PayResource = client.pay
const byCode = { plan_id: '123', contract_code: 'MEMBER01' }
const byId = { contract_id: 'Wx15463511252015071056489715' }
const entrust = {
  ...byCode,
  request_serial: '9223372036854775807',
  contract_display_account: '会员',
  notify_url: 'https://merchant.example/contract',
}
const ticket: V2Result<'papay.preEntrustWeb'> = await preEntrustWeb({ ...entrust, return_app: 'Y' })
const id: string = ticket.pre_entrustweb_id
const link: string = (
  await h5EntrustWeb({ ...entrust, clientip: '2001:db8::1', request_serial: 123 })
).redirect_url
const order = {
  ...entrust,
  plan_id: 123,
  out_trade_no: 'ORDER01',
  total_fee: 100,
  body: '月卡',
  spbill_create_ip: '192.0.2.1',
  contract_notify_url: entrust.notify_url,
  notify_url: 'https://merchant.example/payment',
}
const native = await contractOrder({ ...order, trade_type: 'NATIVE', product_id: 'sku' })
const code: string = native.code_url
const redirect: string = (await contractOrder({ ...order, trade_type: 'MWEB' })).mweb_url
const result: 'SUCCESS' | 'FAIL' = (
  await contractOrder({ ...order, trade_type: 'JSAPI', openid: 'payer' })
).contract_result_code
const js = await contractOrder({ ...order, trade_type: 'JSAPI', openid: 'payer' })
const app = await contractOrder({ ...order, trade_type: 'APP' })
const { contractPayment } = client.frontend
const miniInput: V2ContractPaymentParams = { channel: 'miniapp', order: js }
const mini: V2ContractPaymentResult<'miniapp'> = await contractPayment(miniInput)
const fixed: 'MD5' = mini.signType
const jsAppId: string = (await contractPayment({ channel: 'jsapi', order: js })).appId
const appSign: string = (await contractPayment({ channel: 'app', order: app })).sign
// @ts-expect-error 支付中签约的预支付 ID 不能按统一下单配置调起
client.frontend.payment({ channel: 'jsapi', prepay_id: js.prepay_id })
// @ts-expect-error APP 订单不能走 JSAPI
contractPayment({ channel: 'jsapi', order: app })
// @ts-expect-error Native 使用链接
contractPayment({ channel: 'miniapp', order: native })
// @ts-expect-error 调起需要完整的签约订单
contractPayment({ channel: 'app', order: { prepay_id: app.prepay_id } })
// @ts-expect-error 支付中签约的签名方式不由调用方选择
contractPayment({ channel: 'jsapi', order: js, signType: 'HMAC-SHA256' })
void [fixed, jsAppId, appSign]
const original = await queryContract(byCode)
const state: '0' | '1' | '9' = (await queryContract(byId)).contract_state
const charge: V2Params<'pay.papPayApply'> = {
  contract_id: original.contract_id,
  out_trade_no: 'PAP01',
  body: '月卡',
  total_fee: 100,
  notify_url: 'https://merchant.example/papay',
}
const accepted: 'SUCCESS' = (await papPayApply(charge, { timeout: 1000 })).result_code
const remark = { contract_termination_remark: '不再续费' }
const closed: string = (await deleteContract({ ...byId, ...remark })).contract_code
deleteContract({ ...byCode, ...remark })
void [id, link, code, redirect, result, state, accepted, closed]

// @ts-expect-error 只支持返回 APP 标记 Y
preEntrustWeb({ ...entrust, return_app: 'N' })
// @ts-expect-error H5 必填用户 IP
h5EntrustWeb(entrust)
// @ts-expect-error 协议版本由 SDK 注入
preEntrustWeb({ ...entrust, version: '1.0' })
// @ts-expect-error 直连商户不传子商户号
contractOrder({ ...order, trade_type: 'APP', sub_mch_id: '123' })
// @ts-expect-error 签约方身份由客户端注入
contractOrder({ ...order, trade_type: 'APP', contract_appid: 'wx' })
// @ts-expect-error JSAPI 必填 openid
contractOrder({ ...order, trade_type: 'JSAPI' })
// @ts-expect-error Native 必填 product_id
contractOrder({ ...order, trade_type: 'NATIVE' })
// @ts-expect-error Native 不保证返回 H5 链接
const wrong: string = native.mweb_url
// @ts-expect-error 不能混用两种协议定位方式
queryContract({ ...byCode, ...byId })
// @ts-expect-error 模板号需要配合商户协议号
queryContract({ plan_id: '123' })
// @ts-expect-error 解约需要原因
deleteContract(byId)
// @ts-expect-error 缺少完整协议标识
deleteContract({ ...remark, contract_code: 'abc' })
// @ts-expect-error 扣款只能使用 PAP
papPayApply({ ...charge, trade_type: 'JSAPI' })
// @ts-expect-error V2 不允许自动重试扣款
papPayApply(charge, { maxRetries: 1 })
// @ts-expect-error 预扣费通知由 V3 发出
client.papay.notify(charge)
void wrong
