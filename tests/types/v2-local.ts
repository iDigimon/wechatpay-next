import type {
  Client,
  Credentials,
  PartnerClient,
  V2PapayContractNotification,
  V2PaymentNotification,
} from 'wechatpay-next/v2'
import { Notifications } from 'wechatpay-next/v2'

declare const credentials: Credentials
declare const merchant: Client
declare const partner: PartnerClient
declare const rawBody: Uint8Array
const { parse } = new Notifications({ credentials })
const subMchId = '1900000222'
const subAppId = 'wxSub'
const payment: V2PaymentNotification = await parse({ scenario: 'payment', rawBody })
const contract: V2PapayContractNotification = await parse({
  scenario: 'papay_contract',
  subMchId,
  rawBody,
})
const charge = await parse({ scenario: 'papay_payment', subMchId, subAppId, rawBody })
const verified: string = (
  await partner.notifications.parse({ scenario: 'refund', subMchId, rawBody })
).sub_mch_id
void [payment, contract, charge, verified]

// @ts-expect-error 支付中签约只有直连入口。
parse({ scenario: 'contract_payment', subMchId, rawBody })
// @ts-expect-error 签解约只接受预期子商户号。
parse({ scenario: 'papay_contract', subMchId, subAppId, rawBody })
// @ts-expect-error 子应用身份需要同时指定子商户号。
parse({ scenario: 'papay_payment', subAppId, rawBody })
// @ts-expect-error 服务商代扣须传入服务端可信的子商户号。
partner.notifications.parse({ scenario: 'papay_payment', rawBody })
// @ts-expect-error 普通商户代扣不能指定子商户。
merchant.notifications.parse({ scenario: 'papay_payment', subMchId, rawBody })
