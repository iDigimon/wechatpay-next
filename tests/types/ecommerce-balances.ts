import type {
  APIPromise,
  EcommerceBalance,
  EcommerceBalanceDayEndParams,
  EcommerceBalanceGetParams,
  EcommerceBalanceSubMerchantDayEndParams,
  EcommerceBalanceSubMerchantGetParams,
  EcommerceSubMerchantBalance,
  EcommerceSubMerchantDayEndBalance,
  PartnerClient,
  PartnerEcommerceBalancesResource,
  PartnerEcommerceBalancesSubMerchantsResource,
  WeChatPay,
} from 'wechatpay-next'

declare const platform: PartnerClient
declare const direct: WeChatPay
const { get, dayEndBalance, subMerchants }: PartnerEcommerceBalancesResource =
  platform.ecommerce.balances
const seller: PartnerEcommerceBalancesSubMerchantsResource = subMerchants
const sub_mchid = '1900000109'
const date = '2026-12-25'
const now: EcommerceBalanceGetParams = { account_type: 'BASIC' }
const end: EcommerceBalanceDayEndParams = { account_type: 'FEES', date }
const current: EcommerceBalanceSubMerchantGetParams = { sub_mchid, account_type: 'OPERATION' }
const daily: EcommerceBalanceSubMerchantDayEndParams = { sub_mchid, account_type: 'DEPOSIT', date }
const realtime: APIPromise<EcommerceBalance> = get(now)
const snapshot: APIPromise<EcommerceBalance> = dayEndBalance(end)
const funds: APIPromise<EcommerceSubMerchantBalance> = seller.get(current)
const closing: APIPromise<EcommerceSubMerchantDayEndBalance> = seller.endDayBalance(daily)
;(await realtime).pending_amount satisfies number | undefined
;(await snapshot).available_amount satisfies number
;(await funds).sub_mchid satisfies string
;(await closing).account_type satisfies 'BASIC' | 'DEPOSIT' | undefined
dayEndBalance(now)
seller.get({ sub_mchid })
seller.endDayBalance({ sub_mchid, date })
// @ts-expect-error 直连商户没有收付通余额入口
direct.ecommerce.balances.get(now)
// @ts-expect-error 平台必须指定出款账户
get({})
// @ts-expect-error 平台不支持保证金账户
dayEndBalance({ account_type: 'DEPOSIT', date })
// @ts-expect-error 平台日终余额必须指定账户
dayEndBalance({ date })
// @ts-expect-error 不能从平台入口查询二级商户
get({ account_type: 'BASIC', sub_mchid })
// @ts-expect-error 日终余额必须指定二级商户
seller.endDayBalance({ date })
// @ts-expect-error 二级商户日终日期必填
seller.endDayBalance({ sub_mchid })
// @ts-expect-error 二级商户日终余额不支持运营账户
seller.endDayBalance({ sub_mchid, date, account_type: 'OPERATION' })
// @ts-expect-error 仅实时查询支持二级商户手续费账户
seller.endDayBalance({ sub_mchid, date, account_type: 'FEES' })
// @ts-expect-error 实时查询不需要日期
seller.get({ sub_mchid, date })
