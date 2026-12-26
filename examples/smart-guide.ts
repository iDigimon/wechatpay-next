import type {
  PartnerClient,
  PartnerSmartGuideAssignParams,
  PartnerSmartGuideListParams,
  SmartGuideCreateParams,
  WeChatPay,
} from 'wechatpay-next'

/** 企业微信商家按门店和员工 ID 查询，只有业务系统已获得注册提交权时才允许创建。
 * 接口超时后只按原条件查询，不重发注册。不得记录员工姓名、手机号或个人二维码。
 */
export async function registerGuide(
  merchant: WeChatPay,
  input: SmartGuideCreateParams,
  reserve: (storeId: number, userId: string) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { store_id, userid } = request
  const { list, create } = merchant.smartGuide.guides
  const page = await list({ store_id, userid })
  const guide = page.data?.[0]
  if (
    guide?.guide_id &&
    guide.userid === userid &&
    guide.store_id === store_id &&
    page.data?.length === 1 &&
    (page.total_count === undefined || page.total_count === 1)
  )
    return guide.guide_id
  if (page.total_count !== 0 || page.data?.length) throw new Error('请核对门店及已注册服务人员')
  if (!(await reserve(store_id, userid))) throw new Error('已有注册记录，请按门店和员工 ID 查询')
  return (await create(request)).guide_id
}

/** 普通服务商先确认支付即服务已开通并授权。每次翻页保留特约商户、门店和查询条件。 */
export async function* listStoreGuides(client: PartnerClient, input: PartnerSmartGuideListParams) {
  const params = structuredClone(input)
  const limit = params.limit ?? 10
  let offset = params.offset ?? 0
  for (;;) {
    const page = await client.smartGuide.guides.list({ ...params, limit, offset })
    const rows = page.data ?? []
    if (!rows.length) return
    for (const row of rows) yield row
    offset += rows.length
    if (page.total_count !== undefined && offset >= page.total_count) return
  }
}

/** PATCH 仅提交实际变更值。姓名、手机号均传明文。个人微信商家不能修改员工个人二维码。 */
export function updateGuideMobile(
  client: PartnerClient,
  sub_mchid: string,
  guide_id: string,
  mobile: string,
) {
  return client.smartGuide.guides.update({ sub_mchid, guide_id, mobile })
}

/** 在下单后、调起支付前完成分配，已支付的订单无法补展示名片。
 * claim 在事务内核对商户、门店、服务人员、订单和未支付状态，并为本次分配去重。
 */
export async function assignGuideBeforePayment(
  client: PartnerClient,
  params: PartnerSmartGuideAssignParams,
  claim: (row: PartnerSmartGuideAssignParams) => Promise<boolean>,
) {
  const request = structuredClone(params)
  if (!(await claim(structuredClone(request)))) return false
  await client.smartGuide.guides.assign(request)
  return true
}
