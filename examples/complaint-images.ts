import { complaintImageId, type PartnerClient, type WeChatPay } from 'wechatpay-next'

type Owner =
  | { kind: 'merchant'; client: WeChatPay }
  | { kind: 'partner'; client: PartnerClient; complainted_mchid: string }

/**
 * 按本地已授权的商户和投诉单选择凭证。不要把客户端传入的任意 URL、媒体 ID 转发给微信支付。
 * 只展示当前用户有权查看的内容，避免在日志中记录凭证、链接或联系方式。
 */
export async function loadComplaintImage(owner: Owner, complaint_id: string, index = 0) {
  const { get } = owner.client.merchantService.complaintsV2
  const { images } = owner.client.merchantService
  const expected = owner.kind === 'partner' ? owner.complainted_mchid : undefined
  const detail = await get({ complaint_id })
  if (owner.kind === 'partner' && detail.complainted_mchid !== expected)
    throw new Error('投诉所属商户不匹配')
  const urls = detail.complaint_media_list
    ?.filter((entry) => entry.media_type === 'USER_COMPLAINT_IMAGE')
    .flatMap((entry) => entry.media_url)
  const url = urls?.[index]
  const media_id = url && complaintImageId(url)
  if (!media_id) throw new Error('未找到有效图片凭证')
  const { data, response } = await images.download({ media_id }).withResponse()
  // 返回原始字节和已核对的类型。实际展示前按业务要求检查文件内容并限制访问权限。
  return { bytes: data, type: response.headers.get('content-type') }
}
