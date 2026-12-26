import {
  complaintImageId,
  type APIPromise,
  type ComplaintImageDownloadParams,
  type ComplaintImageUploadParams,
  type ComplaintImageUploaded,
  type PartnerClient,
  type WeChatPay,
  type PartnerType,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const partner: PartnerClient
const type: PartnerType = 'clearing'
const material: ComplaintImageUploadParams = { filename: 'proof.jpg', file: Buffer.alloc(10) }
const sent: APIPromise<ComplaintImageUploaded> = partner.merchantService.images.upload(material)
const input: ComplaintImageDownloadParams = { media_id: 'file123==' }
const { download } = client.merchantService.images
const received: APIPromise<Buffer> = download(input, { maxRetries: 1 })
const bytes: Buffer = (await partner.merchantService.images.download(input).withResponse()).data
const id: string | undefined = complaintImageId(
  'https://api.mch.weixin.qq.com/v3/merchant-service/images/file123%3D%3D',
)
void [type, sent, received, bytes, id]
// @ts-expect-error 上传需要原始文件字节
client.merchantService.images.upload({ filename: 'proof.jpg', file: '/tmp/example' })
// @ts-expect-error 不允许外部摘要
partner.merchantService.images.upload({ ...material, sha256: 'hash' })
// @ts-expect-error 对外只接收媒体标识
download({ url: 'https://example.org' })
// @ts-expect-error 子商户号不能作为图片接口的查询参数
partner.merchantService.images.download({ ...input, complainted_mchid: '1' })
// @ts-expect-error 下载结果是二进制
const result: APIPromise<ComplaintImageUploaded> = download(input)
void result
