import type {
  APIPromise,
  Complaint,
  ComplaintGetParams,
  ComplaintHistory,
  ComplaintHistoryBlock,
  ComplaintHistoryParams,
  ComplaintList,
  ComplaintListParams,
  PartnerClient,
  PartnerComplaint,
  PartnerComplaintList,
  WeChatPay,
} from 'wechatpay-next'
import { loadComplaintThread, scanComplaintIds } from '../../examples/complaint-query.js'

declare const partner: PartnerClient
declare const direct: WeChatPay
const dates = { begin_date: '2026-12-01', end_date: '2026-12-02' }
const id: ComplaintGetParams = { complaint_id: 'CMPL01' }
const filter: ComplaintListParams = {
  ...dates,
  limit: 50,
  offset: 0,
  complainted_mchid: '1900000109',
}
const paging: ComplaintHistoryParams = { ...id, limit: 300, offset: 0 }
const all: APIPromise<PartnerComplaintList> = partner.merchantService.complaintsV2.list(dates)
const list: APIPromise<ComplaintList> = direct.merchantService.complaintsV2.list(dates)
const childList: APIPromise<PartnerComplaintList> =
  partner.merchantService.complaintsV2.list(filter)
const get: APIPromise<Complaint> = direct.merchantService.complaintsV2.get(id)
const childGet: APIPromise<PartnerComplaint> = partner.merchantService.complaintsV2.get(id)
const history: APIPromise<ComplaintHistory> =
  direct.merchantService.complaintsV2.negotiationHistorys(id)
const partnerHistory: APIPromise<ComplaintHistory> =
  partner.merchantService.complaintsV2.negotiationHistorys(paging)
const blocks: ComplaintHistoryBlock[] | undefined = (await partnerHistory).data?.[0]?.normal_message
  ?.blocks
const phone: string | undefined = (await get).payer_phone
const owner: string = (await childGet).complainted_mchid
const children: string[] | undefined = (await childList).data?.map((x) => x.complainted_mchid)
const refund: number | undefined = (await all).data?.[0]?.apply_refund_amount
const log: string | undefined = (await history).data?.[0]?.click_message?.clicked_log_id
const address: string | undefined = (await list).data?.[0]?.additional_info?.share_power_info
  ?.return_address_info?.longitude
void [blocks, owner, children, refund, log, phone, address]
// @ts-expect-error 直连详情未声明被诉子商户号
const directChild: string = (await get).complainted_mchid
void directChild
// @ts-expect-error 投诉发生日期范围均为必填
direct.merchantService.complaintsV2.list({ begin_date: dates.begin_date })
// @ts-expect-error 分页参数必须为数字
partner.merchantService.complaintsV2.list({ ...dates, offset: '0' })
// @ts-expect-error 伙伴列表按 complainted_mchid 过滤
partner.merchantService.complaintsV2.list({ ...dates, sub_mchid: '1' })
// @ts-expect-error 传 undefined 意外将过滤查询扩大为全量
partner.merchantService.complaintsV2.list({ ...dates, complainted_mchid: undefined })
// @ts-expect-error 单号不能转换为数字
partner.merchantService.complaintsV2.get({ complaint_id: 1 })
// @ts-expect-error 查询详情只接受投诉单号
partner.merchantService.complaintsV2.get({ ...id, complainted_mchid: '1' })
// @ts-expect-error 历史请求不可混入日期
direct.merchantService.complaintsV2.negotiationHistorys({ ...id, begin_date: dates.begin_date })
// @ts-expect-error 协商历史必须传投诉单号
partner.merchantService.complaintsV2.negotiationHistorys({ offset: 10 })
scanComplaintIds({ kind: 'merchant', client: direct }, dates)
loadComplaintThread(
  { kind: 'partner', client: partner, complainted_mchid: '1900000109' },
  id.complaint_id,
)
// @ts-expect-error 伙伴按可信归属查询，必须指定子商户
scanComplaintIds({ kind: 'partner', client: partner }, dates)
