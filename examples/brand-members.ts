import type {
  BrandMemberCardCreateParams,
  BrandMemberCardParams,
  BrandMemberUserCardImportParams,
  BrandMemberUserCardConfirmParams,
  BrandMemberUserCardInvalidateParams,
  BrandMemberPointsSyncParams,
  BrandMemberExchangeConfirmParams,
  BrandMemberDiscountActivityCreateParams,
  BrandMemberFeedCreateParams,
  PartnerClient,
} from 'wechatpay-next'

// 只在可信服务端使用已获品牌代运营授权的普通服务商。reserve 用事务保存原始业务请求并占用唯一提交权。
// 发生断线或超时时保留原单，暂停自动写入。手机号和开卡信息传入明文，避免记录到日志。
type Reserve<T> = (request: T) => Promise<boolean>

export async function createMemberCard(
  client: PartnerClient,
  params: BrandMemberCardCreateParams,
  reserve: Reserve<BrandMemberCardCreateParams>,
) {
  const request = structuredClone(params)
  if (!(await reserve(structuredClone(request))))
    throw new Error('该模板已提交，请按品牌和原请求单号查证')
  return client.brand.partner.cardMember.cards.create(request)
}

// 结果未知时按品牌分页查找，再用模板 ID 核对原请求单号和绑定应用。查询为空时仍须人工查证。
export async function findMemberCard(
  client: PartnerClient,
  { brand_id, out_request_no, appid }: BrandMemberCardCreateParams,
) {
  const { cards } = client.brand.partner.cardMember
  for (let offset = 0; ;) {
    const { data = [], total_count } = await cards.list({ brand_id, offset, limit: 20 })
    const found = data.find((card) => card.out_request_no === out_request_no)
    if (found) {
      const card = await cards.get({ brand_id, card_id: found.card_id })
      if (card.out_request_no !== out_request_no || card.appid !== appid)
        throw new Error('模板与原申请不一致')
      return card
    }
    offset += data.length
    if (!data.length || offset >= total_count) return undefined
  }
}

// 即使是系统分配卡号的模板，存量导入也要自行提供原卡号或新生成的唯一值。用户已主动删除的卡不得再次导入。
export async function importMember(
  client: PartnerClient,
  params: BrandMemberUserCardImportParams,
  reserve: Reserve<BrandMemberUserCardImportParams>,
) {
  const request = structuredClone(params)
  const { brand_id, card_id, openid } = request
  const { cards, userCards } = client.brand.partner.cardMember
  const card = await cards.get({ brand_id, card_id })
  if (card.state !== 'CARD_EFFECTIVE') throw new Error('模板已停用')
  for (let offset = 0; ;) {
    const { data = [], total_count } = await userCards.list({ brand_id, openid, offset, limit: 20 })
    if (data.some((row) => row.card_id === card_id))
      throw new Error('用户已有该模板的卡，请核对原记录')
    offset += data.length
    if (!data.length && offset < total_count) throw new Error('未查全用户卡')
    if (offset >= total_count) break
  }
  if (!(await reserve(structuredClone(request)))) throw new Error('已导入或未获用户授权')
  return userCards.importByOpenid(request)
}

// 从已验签的开卡事件和本地记录构造请求，核对品牌、模板、用户及会员卡号。导入和下单同步无需再次确认。
// 模板使用商家分配模式时，开卡通知不带卡号，须先在本地生成并保存唯一卡号。
export async function confirmMembership(
  client: PartnerClient,
  params: BrandMemberUserCardConfirmParams,
  reserve: Reserve<BrandMemberUserCardConfirmParams>,
) {
  const request = structuredClone(params)
  if (!(await reserve(structuredClone(request)))) throw new Error('已提交确认或开卡资料不一致')
  return client.brand.partner.cardMember.userCards.confirm(request)
}

// 作废用户卡不可撤销，需事先告知并取得同意。若只是停止投放模板，应另行审批后调用 cards.invalidate。
export async function invalidateMember(
  client: PartnerClient,
  params: BrandMemberUserCardInvalidateParams,
  verifyConsentAndReserve: Reserve<BrandMemberUserCardInvalidateParams>,
) {
  const request = structuredClone(params)
  const { brand_id, card_id, openid, user_card_code } = request
  const { userCards } = client.brand.partner.cardMember
  const key = { brand_id, card_id, openid, user_card_code }
  const card = await userCards.get(key)
  if (card.user_card_state !== 'EFFECTIVE' || !(await verifyConsentAndReserve({ ...request })))
    throw new Error('未满足用户卡作废条件')
  await userCards.invalidate(request)
  return userCards.get(key)
}

// 只用于非微信支付渠道的会员动态。同步前按原交易、用户、卡号和唯一商家请求单号去重。
export async function syncMemberFeed(
  client: PartnerClient,
  params: BrandMemberFeedCreateParams,
  reserve: Reserve<BrandMemberFeedCreateParams>,
) {
  const request = { ...params }
  if (!(await reserve({ ...request }))) throw new Error('请先检查原动态')
  return client.brand.partner.cardMember.userFeeds.create(request)
}

// 以本地已复核的最新积分余额响应积分同步事件，按卡串行处理。旧事件不能用旧快照覆盖当前余额。
export async function syncMemberBalance(
  client: PartnerClient,
  loadCurrentOnce: () => Promise<BrandMemberPointsSyncParams | undefined>,
) {
  const request = await loadCurrentOnce()
  if (!request) return
  return client.brand.partner.cardMember.userPoints.sync(request)
}

/**
 * 根据已验签的兑券事件按品牌与 record_id 加锁，核对卡号、兑券模板和消耗积分。
 * reserve 仅对同意兑券的原单扣积分一次。finishOnce 必须在事务中按原单幂等结转或回滚。
 * 若调用中断，保留待查状态。仅收到已核验的明确失败结果后才可回滚。
 */
export async function settleExchange(
  client: PartnerClient,
  params: BrandMemberExchangeConfirmParams,
  reserve: Reserve<BrandMemberExchangeConfirmParams>,
  finishOnce: (
    request: BrandMemberExchangeConfirmParams,
    result: { coupon_code: string } | { rollback: boolean },
  ) => Promise<void>,
) {
  const request = { ...params }
  if (!(await reserve({ ...request }))) throw new Error('兑券记录重复或未通过核对')
  const result = await client.brand.partner.cardMember.userPoints.exchangeCoupon.confirm(request)
  if (result.state === 'POINT_EXCHANGE_COUPON_SUCCESS')
    await finishOnce(request, { coupon_code: result.coupon_code })
  else await finishOnce(request, { rollback: request.result === 'POINT_EXCHANGE_COUPON_ALLOW' })
  return result
}

// 核对活动和券批次的归属、时间、适用商品与剩余库存后保存原始请求。会员有礼还需逐轮核对优惠力度。
// 同一品牌与请求单号必须保留原始参数，重复提交可能返回活动最新状态。创建成功后仍可能处于审核中或已驳回。
export async function createMemberActivity(
  client: PartnerClient,
  params: BrandMemberDiscountActivityCreateParams,
  reserve: Reserve<BrandMemberDiscountActivityCreateParams>,
) {
  const request = structuredClone(params)
  if (!(await reserve(structuredClone(request)))) throw new Error('请按原活动单号查证')
  const activity = await client.brand.partner.cardMember.memberDiscountActivities.create(request)
  return {
    activity,
    approvedAndRunning:
      activity.review_state === 'REVIEW_APPROVED' && activity.activity_state === 'RUNNING',
  }
}

export async function pinCard(client: PartnerClient, key: BrandMemberCardParams) {
  const { brand_id, card_id } = key
  return client.brand.partner.cardMember.cards.update({ brand_id, card_id, need_pinned: true })
}
