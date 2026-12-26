import {
  medicalPaymentLaunch,
  type MedicalOrder,
  type MedicalPaymentLaunchResult,
  PartnerClient,
  type PartnerMedicalOrder,
  type WeChatPay,
} from 'wechatpay-next'

type Channel = 'miniapp' | 'jsapi'
type OrderFields =
  | 'mix_pay_status'
  | 'self_pay_status'
  | 'med_ins_pay_status'
  | 'mix_pay_type'
  | 'mix_trade_no'
  | 'appid'
  | 'openid'
  | 'prepay_id'
type Direct = Pick<MedicalOrder, OrderFields>
type Partner = Pick<PartnerMedicalOrder, OrderFields | 'sub_appid' | 'sub_openid'>

// 服务端从已核实归属的原订单读取以下字段，使用同一签名商户和应用。
// 自费部分的 prepay_id 有效期为两小时，记录基础下单时间，过期后先核实原单。
export function prepareMedicalPayment<C extends Channel>(
  client: WeChatPay,
  order: Direct,
  channel: C,
): Promise<MedicalPaymentLaunchResult<C>>
export function prepareMedicalPayment<C extends Channel>(
  client: PartnerClient,
  order: Partner,
  channel: C,
): Promise<MedicalPaymentLaunchResult<C>>
export async function prepareMedicalPayment(
  client: WeChatPay | PartnerClient,
  order: Direct | Partner,
  channel: Channel,
): Promise<MedicalPaymentLaunchResult> {
  const { mix_pay_status, mix_trade_no, mix_pay_type, prepay_id } = order
  // 可能已收到自费成功通知，医保仍在结算中，此时不要再次发起支付。
  if (
    mix_pay_status !== 'MIX_PAY_CREATED' ||
    order.self_pay_status !==
      (mix_pay_type === 'INSURANCE_ONLY' ? 'NO_SELF_PAY' : 'SELF_PAY_CREATED') ||
    order.med_ins_pay_status !==
      (mix_pay_type === 'CASH_ONLY' ? 'NO_MED_INS_PAY' : 'MED_INS_PAY_CREATED')
  )
    throw new Error('请先查证原单支付状态')
  const useSub = 'sub_openid' in order && Boolean(order.sub_openid)
  const partner = client instanceof PartnerClient
  if ('sub_appid' in order !== partner || useSub === Boolean(order.openid))
    throw new Error('请核对原单的应用及用户归属')
  // 服务商和从业机构均按用户标识选择应用。仅存在 sub_appid 不能推断用户归属。
  const appid = useSub ? order.sub_appid : order.appid
  if (mix_pay_type === 'INSURANCE_ONLY') {
    return channel === 'jsapi'
      ? medicalPaymentLaunch({ channel, mix_pay_type, mix_trade_no, appid })
      : medicalPaymentLaunch({ channel, mix_pay_type, mix_trade_no })
  }
  if (!prepay_id) throw new Error('缺少自费预支付标识，请先核对自费订单')
  if (channel === 'jsapi') {
    const payment =
      partner && useSub
        ? await client.frontend.payment({ channel, prepay_id, sub_appid: appid })
        : await client.frontend.payment({ channel, prepay_id })
    return medicalPaymentLaunch({ channel, mix_pay_type, mix_trade_no, appid, payment })
  }
  const payment =
    partner && useSub
      ? await client.frontend.payment({ channel, prepay_id, sub_appid: appid })
      : await client.frontend.payment({ channel, prepay_id })
  return medicalPaymentLaunch({ channel, mix_pay_type, mix_trade_no, payment })
}

// 以下为手机微信内的调用示意。前端只接收服务端组装的参数，不接触私钥或订单明文。
// 在页面 onShow 中也要通知服务端按原单号查单，避免遗漏用户直接返回的情形。
export function openMiniappMedicalPayment(
  wx: {
    requestMedicalInsurancePay?: (
      params: MedicalPaymentLaunchResult<'miniapp'> & { complete: () => void },
    ) => void
  },
  params: MedicalPaymentLaunchResult<'miniapp'>,
  checkOriginal: () => void,
) {
  if (!wx.requestMedicalInsurancePay) throw new Error('请升级手机微信后重试')
  wx.requestMedicalInsurancePay({ ...params, complete: checkOriginal })
}

// 公众号 H5 先通过 wx.config 配置 jsApiList 为 ['requestMedicalInsurancePay']，在 wx.ready 中调用。
// 成功、失败或取消后均应请求服务端查原单，不依赖前端结果入账。
export function openJsapiMedicalPayment(
  bridge: {
    invoke: (
      method: 'requestMedicalInsurancePay',
      params: MedicalPaymentLaunchResult<'jsapi'>,
      callback: () => void,
    ) => void
  },
  params: MedicalPaymentLaunchResult<'jsapi'>,
  checkOriginal: () => void,
) {
  bridge.invoke('requestMedicalInsurancePay', params, checkOriginal)
}
