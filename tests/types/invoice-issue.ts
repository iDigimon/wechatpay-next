import type {
  APIPromise,
  InvoiceIssueBuyer,
  InvoiceIssueGeneralItem,
  InvoiceIssuePassenger,
  InvoiceIssueRealEstateLeasingItem,
  InvoiceIssueRefinedOilItem,
  InvoiceIssueTransaction,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const direct: WeChatPay
declare const partner: PartnerClient
const { issueGeneral, realEstateLeasing, issueRefinedOil, issuePassengerTransport } =
  partner.newTaxControlFapiao.fapiaoApplications
const buyer = { type: 'ORGANIZATION', name: '示例公司', taxpayer_id: 'TEST001' } as const
const tx = { pay_channel: 'WECHAT_PAY', transaction_id: 'TX001', amount: 1000 } as const
const input = { sub_mchid: '1900000101', fapiao_apply_id: 'A1', buyer_information: buyer }
const invoice = {
  fapiao_id: 'I1',
  total_amount: 1000,
  billing_person_id: 'USER001',
  fapiao_bill_type: 'COMM_FAPIAO' as const,
  transaction_information: [tx],
}
const item = {
  tax_code: '3070401000000000000',
  goods_name: '餐饮服务',
  discount: false,
  total_amount: 1000,
  tax_rate: 600,
} as const
const general = { ...input, fapiao_information: { ...invoice, items: [item] } }
issueGeneral(general) satisfies APIPromise<void>
const lease = { ...item, tax_code: '3040502020101000000', unit: 'SQUARE_METER' } as const
realEstateLeasing({
  ...input,
  fapiao_information: { ...invoice, items: [lease] },
}) satisfies APIPromise<void>
const oil = {
  ...item,
  tax_code: '1070101010100000000',
  unit: 'LITER',
  quantity: 125000000,
} as const
issueRefinedOil({
  ...input,
  fapiao_information: { ...invoice, items: [oil] },
}) satisfies APIPromise<void>
const travel = {
  name: '测试旅客',
  certificate_type: 'PASSPORT',
  certificate_number: 'TEST001',
  departure_date: '2026-12-01T12:00:00Z',
  departure_place: '示例起点',
  destination: '示例终点',
} as const
const ship = {
  ...travel,
  transportation_type: 'SHIP',
  transportation_classes: 'SHIP_FIRST_CLASS_CABIN',
} as const
issuePassengerTransport({
  ...input,
  fapiao_information: {
    ...invoice,
    items: [{ ...item, tax_code: '3010201010000000000', passenger_information: ship }],
  },
}) satisfies APIPromise<void>

// @ts-expect-error 普通商户不能代子商户开票
direct.newTaxControlFapiao.fapiaoApplications.issueGeneral(general)
// @ts-expect-error 服务商必须指定开票子商户
issueGeneral({
  fapiao_apply_id: 'A',
  buyer_information: buyer,
  fapiao_information: general.fapiao_information,
})
// @ts-expect-error 单位抬头须提供纳税人识别号
const _buyer: InvoiceIssueBuyer = { type: 'ORGANIZATION', name: '示例公司' }
// @ts-expect-error 交易标识只能选择一个
const _txBoth: InvoiceIssueTransaction = { ...tx, out_trade_no: 'T' }
// @ts-expect-error 不能遗漏两个交易标识
const _txNeither: InvoiceIssueTransaction = { pay_channel: 'WECHAT_PAY', amount: 1000 }
// @ts-expect-error 税率须用万分之一
const _rate: InvoiceIssueGeneralItem = { ...item, tax_rate: 6 }
// @ts-expect-error 折扣行禁填数量
const _discount: InvoiceIssueGeneralItem = { ...item, discount: true, quantity: 1 }
// @ts-expect-error 租赁行须提供面积单位
const _lease: InvoiceIssueRealEstateLeasingItem = item
// @ts-expect-error 成品油普通行须提供交易数量
const _oil: InvoiceIssueRefinedOilItem = { ...item, unit: 'TON' }
// @ts-expect-error 成品油限吨或升
const _fuel: InvoiceIssueRefinedOilItem = { ...oil, unit: 'METER' }
// @ts-expect-error 旅客信息不能混入通用发票
const _cross: InvoiceIssueGeneralItem = { ...item, passenger_information: ship }
// @ts-expect-error 船舶必须指定舱位
const _ship: InvoiceIssuePassenger = { ...travel, transportation_type: 'SHIP' }
// @ts-expect-error 非船舶不能指定舱位
const _car: InvoiceIssuePassenger = { ...ship, transportation_type: 'CAR' }
// @ts-expect-error 成功只代表受理
issueGeneral(general).then((r) => r.status)
