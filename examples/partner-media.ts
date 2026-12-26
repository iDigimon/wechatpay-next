import type { PartnerClient, PartnerMediaUploadParams } from 'wechatpay-next'

/** 由服务端读取受控文件，先验证来源、实际类型与用途。只把文件标识交给相应的进件字段。 */
export async function uploadApplicationMaterial(
  partner: PartnerClient,
  kind: 'document' | 'video',
  material: PartnerMediaUploadParams,
) {
  const { upload, videoUpload } = partner.merchant.media
  const result = await (kind === 'video' ? videoUpload : upload)(material)
  return result.media_id
}
