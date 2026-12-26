import type {
  PartnerClient,
  WeChatPay,
  EcommerceWithdrawalCreateParams,
  EcommerceWithdrawalDetail,
  EcommerceWithdrawalSubMerchantCreateParams,
  EcommerceWithdrawalSubMerchantDetail,
  EcommerceWithdrawalDayEndCreateParams,
  EcommerceWithdrawalDayEndDetail,
} from 'wechatpay-next'

declare const platform: PartnerClient
declare const direct: WeChatPay
const withdrawals = platform.ecommerce.withdrawals
const out_request_no = 'W2026122601'
const sub_mchid = '1900000109'
const withdraw_id = '12321937198237912739132791732912793127931279317929791239112122'
const own = {
  out_request_no,
  account_type: 'FEES',
  amount: 500,
} satisfies EcommerceWithdrawalCreateParams
const sub = {
  sub_mchid,
  out_request_no,
  amount: 500,
} satisfies EcommerceWithdrawalSubMerchantCreateParams
const day = {
  sub_mchid,
  out_request_no,
  calculate_amount_type: 'ALLOW_CURRENT_BALANCE',
  reserve_amount: 100,
} satisfies EcommerceWithdrawalDayEndCreateParams
withdrawals.create(own).then((receipt) => {
  receipt.withdraw_id satisfies string
  // @ts-expect-error 普通预约受理不含银行到账状态
  receipt.status satisfies string
})
withdrawals.get({ withdraw_id }).then((r) => r satisfies EcommerceWithdrawalDetail)
withdrawals.get({ out_request_no }).then((r) => r.solution satisfies string)
withdrawals.subMerchants.create(sub).then((r) => r.sub_mchid satisfies string)
withdrawals.subMerchants
  .get({ sub_mchid, withdraw_id })
  .then((r) => r satisfies EcommerceWithdrawalSubMerchantDetail)
withdrawals.subMerchants
  .get({ sub_mchid, out_request_no })
  .then(
    (r) => r.status satisfies 'INIT' | 'CREATE_SUCCESS' | 'SUCCESS' | 'FAIL' | 'CLOSE' | 'REFUND',
  )
withdrawals.dayEnd.create(day).then((r) => r satisfies EcommerceWithdrawalDayEndDetail)
withdrawals.dayEnd.get({ sub_mchid, out_request_no }).then((r) => {
  r.status satisfies 'CREATED' | 'PROCESSING' | 'FINISHED' | 'ABNORMAL'
  r.refund_amount satisfies number | undefined
})
// @ts-expect-error 直连商户无平台提现入口
void direct.ecommerce
// @ts-expect-error 平台出款账户必填
withdrawals.create({ out_request_no, amount: 1 })
// @ts-expect-error 平台提现不接受二级商户号
withdrawals.create({ ...own, sub_mchid })
// @ts-expect-error 两种单号互斥
withdrawals.get({ out_request_no, withdraw_id })
// @ts-expect-error 查询需要单号
withdrawals.get({})
// @ts-expect-error 二级商户号必填
withdrawals.subMerchants.create(own)
// @ts-expect-error 二级商户账户类型枚举
withdrawals.subMerchants.create({ ...sub, account_type: 'AVAILABLE' })
// @ts-expect-error 二级商户查单不可省略商户号
withdrawals.subMerchants.get({ withdraw_id })
// @ts-expect-error 两种单号互斥
withdrawals.subMerchants.get({ sub_mchid, withdraw_id, out_request_no })
// @ts-expect-error 按日终余额预约必须指定计算方式
withdrawals.dayEnd.create({ sub_mchid, out_request_no })
// @ts-expect-error 按日终余额预约不指定提现金额
withdrawals.dayEnd.create({ ...day, amount: 500 })
// @ts-expect-error 仅用商户预约提现单号查询日终提现
withdrawals.dayEnd.get({ sub_mchid, withdraw_id })
