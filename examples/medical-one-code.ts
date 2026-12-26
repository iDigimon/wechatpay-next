import type { PayV2Client } from 'wechatpay-next/v2'

// 下列类型是本地适配层。各省中台的签约状态和付款凭据接口由接入方对接。
// 先核验用户签约、预结算。在医保结算前换取本笔凭据，按返回渠道处理。
// 仅展示微信直连商户在已完成医保结算后的自费扣款，间连由相应收单机构处理。
type PaymentCredential = {
  channel: 'wechat_direct'
  out_trade_no: string
  auth_code: string
  amount: number
}

export function payMedicalCash(
  client: PayV2Client,
  order: {
    out_trade_no: string
    cash: number
    spbill_create_ip: string
    insuranceSettled: boolean
  },
  credential: PaymentCredential,
) {
  if (
    !order.insuranceSettled ||
    credential.channel !== 'wechat_direct' ||
    credential.out_trade_no !== order.out_trade_no ||
    !Number.isSafeInteger(order.cash) ||
    order.cash <= 0 ||
    credential.amount !== order.cash
  )
    throw new Error('一码付凭据、渠道、医保状态或金额不符')
  // 凭据必须为本次换得的付款码。切勿传入医保电子凭证 ectoken、复用旧码或记录凭据。
  // 发起前持久化原单。USERPAYING 或结果未知时等待后查单，不能重放付款请求。
  return client.transactions.micropay({
    out_trade_no: order.out_trade_no,
    body: '医疗自费',
    total_fee: order.cash,
    auth_code: credential.auth_code,
    spbill_create_ip: order.spbill_create_ip,
  })
}

export async function queryMedicalCash(
  client: PayV2Client,
  out_trade_no: string,
  expectedCash: number,
) {
  const result = await client.transactions.get({ out_trade_no })
  if (result.trade_state !== 'SUCCESS') return false
  if (
    result.trade_type !== 'MICROPAY' ||
    result.total_fee !== String(expectedCash) ||
    result.out_trade_no !== out_trade_no
  )
    throw new Error('请复核自费支付结果')
  return true
}
