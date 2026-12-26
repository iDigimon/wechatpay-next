export interface RequestOptions {
  /** 总超时，单位为毫秒，默认 10000。 */
  timeout?: number
  /** 由调用方中止本次操作。 */
  signal?: AbortSignal
  /** 只读 GET 允许的额外尝试次数，默认 0。 */
  maxRetries?: number
}
export const partnerTypes = [
  'service_provider',
  'platform',
  'channel',
  'bank',
  'payment_institution',
  'clearing',
] as const
export type PartnerType = (typeof partnerTypes)[number]
export interface Operation {
  partnerTypes?: PartnerType[]
  relatedDocs?: string[]
  idempotencyKey?: true
  upload?: 'file' | 'video' | 'complaint' | 'marketing' | 'invoice' | 'legacyCancellation'
  id: string
  name: string
  title: string
  role: 'merchant' | 'partner'
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path: string
  inject: Record<string, 'appId' | 'mchId'>
  params: string
  auth: 'merchantV3'
  verify: 'platformSignature' | 'imageStream' | 'favorFlow'
  status: number
  result: string
  retry: boolean
  evidence: 'official' | 'snapshot' | 'reference'
  checked: string
  url: string
  miniapp?: string
  /** 授权后转账查单复用普通查单路径。 */
  authorized?: string
  /** 当共用同一方法的路由按请求正文中的单号类型区分时，指定选路字段。 */
  selector?: string
  /** 写操作中随路径签名、从 JSON 正文移出的业务字段。 */
  queryFields?: string[]
  /** 仅签名路径，不发送 JSON 正文。 */
  emptyBody?: true
  /** 下载链接的有效期，单位秒。 */
  downloadTTL?: number
}
export type FieldRule =
  | { kind: 'enum'; values: string[] }
  | { kind: 'array'; item: FieldRule }
  | { kind: 'model'; name: string }
  | { kind: 'text' | 'string'; limit?: number }
  | { kind: 'bytes' | 'url'; limit: number }
  | {
      kind:
        | 'positiveInt32'
        | 'mobilePlateColor'
        | 'papayDays'
        | 'papayContractId'
        | 'complaintId'
        | 'complaintMediaId'
        | 'binary'
        | 'mediaId'
        | 'bankAliasCode'
        | 'int64Id'
        | 'uint64'
        | 'integer'
        | 'int32'
        | 'positive'
        | 'uint'
        | 'boolean'
        | 'trueOnly'
        | 'mchId'
        | 'mchId64'
        | 'appId'
        | 'orderNo'
        | 'tradeNo'
        | 'refundNo'
        | 'sharingNo'
        | 'transferBillNo'
        | 'orderNo64'
        | 'goodsId'
        | 'ip'
        | 'dateTime'
        | 'prepayId'
    }

export type Rules = Record<
  string,
  {
    fields: Record<string, FieldRule>
    resource?:
      | 'complaintImage'
      | 'complaintAddress'
      | 'complaintAction'
      | 'complaintQuery'
      | 'complaintNotification'
      | 'partnerMedia'
      | 'ecommerceSubsidy'
      | 'ecommerceSharing'
      | 'favor'
      | 'businessCircle'
      | 'smartGuide'
      | 'brandMember'
      | 'brandManagement'
      | 'brandSharing'
      | 'goldPlan'
      | 'deliveryPlan'
      | 'productCoupon'
      | 'productStock'
      | 'productUser'
      | 'invoice'
      | 'invoiceNotification'
      | 'legacyCancellation'
      | 'legacyViolationAddress'
      | 'legacyViolation'
      | 'openingConfirmation'
      | 'payGift'
      | 'medical'
      | 'medicalNotification'
      | 'payScore'
      | 'mobilePlus'
      | 'parking'
      | 'parkingReminder'
      | 'parkingFeeQuery'
      | 'trafficNotification'
      | 'productNotification'
      | 'brandNotification'
      | 'marketingNotification'
      | 'marketingImage'
      | 'favorFlow'
      | 'marketingPartnership'
      | 'busiFavor'
      | 'ecommerceBalance'
      | 'ecommerceWithdrawal'
      | 'ecommerceWithdrawalNotification'
      | 'ecommerceOverseas'
      | 'ecommerceRefund'
      | 'ecommerceApplication'
      | 'ecommerceCancellation'
      | 'ecommerceSubjectChange'
      | 'subApplication'
      | 'subSettlement'
      | 'inactiveVerification'
      | 'bankList'
      | 'subMerchantLimitations'
      | 'merchantSubscription'
      | 'prepay'
      | 'transaction'
      | 'partnerTransaction'
      | 'refund'
      | 'refundNotification'
      | 'combine'
      | 'bill'
      | 'subMerchantBill'
      | 'transfer'
      | 'transferCreate'
      | 'transferCancel'
      | 'transferAuthorization'
      | 'transferReceipt'
      | 'transferReceiptApplication'
      | 'legacyBatch'
      | 'transferBatchNotification'
      | 'transferNotification'
      | 'transferAuthorizationNotification'
      | 'profitSharingOrder'
      | 'profitSharingRemaining'
      | 'profitSharingRatio'
      | 'profitSharingReturn'
      | 'profitSharingReceiver'
      | 'profitSharingNotification'
      | 'securityEcho'
      | 'securityNotification'
      | 'certificates'
    onlyIfTrue?: { flag: string; field: string }
    when?: { field: string; equals: string; required: string[] }
    requiredIf?: { field: string; equals: string; required: string; optional?: string[] }[]
    oneOf?: string[]
    paired?: Record<string, string>
    requires?: { parent: string; key: string; required: string; equals?: string }
    open: boolean
  }
>
