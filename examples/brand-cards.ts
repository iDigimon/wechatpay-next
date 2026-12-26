import type {
  BrandCardCreateParams,
  BrandCardLinkCreateParams,
  BrandCardLinkGetParams,
  BrandCardLookupParams,
  BrandCardPublishParams,
  PartnerClient,
} from 'wechatpay-next'

/** 先完整保存所有配置，后续同编号修订会覆盖整份申请。只向该品牌的授权人员展示预览二维码。 */
export async function draftBrandCard(
  client: PartnerClient,
  input: BrandCardCreateParams,
  reserve: (input: BrandCardCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('请按原业务编号核实名片配置')
  return client.brand.card.cardConfigs.create(request)
}

/** 预览链接到期后、提交发布前，可按原申请标识重新获取。 */
export async function refreshBrandCardPreview(client: PartnerClient, key: BrandCardLookupParams) {
  const request = structuredClone(key)
  const { cardConfigs: cards } = client.brand.card
  const draft = await cards.get(request)
  if (draft.applyment_state !== 'DRAFTING') throw new Error('当前名片已不处于配置阶段')
  return cards.previewUrl({ brand_id: draft.brand_id, applyment_id: draft.applyment_id })
}

/** 在本地事务中复核品牌、预览版本、发布方式与商家确认，确保同一版本只提交一次。 */
export async function publishBrandCard(
  client: PartnerClient,
  input: BrandCardPublishParams,
  claim: (request: BrandCardPublishParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (request.publish_type === 'SCHEDULED_PUBLISH') {
    const delay = Date.parse(request.scheduled_publish_time) - Date.now()
    if (!(delay > 3600000 && delay <= 90 * 86400000))
      throw new Error('定时发布须在一小时后、九十天内')
  }
  if (!(await claim(structuredClone(request)))) throw new Error('名片版本未确认或已提交')
  // 请求超时按 business_code 或 applyment_id 查询审核进度，PUBLISHED 才是已生效。
  return client.brand.card.cardConfigs.publish(request)
}

function sameAccount(
  row: { payment_scene: string; appid?: string; service_id?: string; card_link_mchid?: string },
  expected: BrandCardLinkCreateParams,
) {
  return (
    row.payment_scene === expected.payment_scene &&
    (row.appid || undefined) === expected.appid &&
    (row.service_id || undefined) === expected.service_id &&
    (row.card_link_mchid || undefined) === expected.card_link_mchid
  )
}

/** 解除已生效规则前按原申请核实账号。仍在申请中的记录走撤销流程。 */
export async function unbindBrandCard(
  client: PartnerClient,
  saved: BrandCardLinkCreateParams,
  claim: (key: BrandCardLinkGetParams) => Promise<boolean>,
) {
  const { business_code, ...account } = structuredClone(saved)
  const key = { business_code, brand_id: account.brand_id }
  const { cardLinks: links } = client.brand.card
  const current = await links.get(key)
  if (
    current.configuration_state !== 'IN_EFFECT' ||
    !sameAccount(current, { business_code, ...account })
  )
    throw new Error('请核对生效中的连接及交易账号')
  if (!(await claim({ ...key }))) throw new Error('未授权解除或该连接已处理')
  return links.unbindCardLink(account)
}
