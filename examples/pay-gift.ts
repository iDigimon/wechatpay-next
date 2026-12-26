import {
  ConnectionError,
  HTTPError,
  TimeoutError,
  type PartnerClient,
  type PayGiftCreateParams,
  type PayGiftAddParams,
  type PayGiftRemoveParams,
  type WeChatPay,
} from 'wechatpay-next'

type Client = WeChatPay | PartnerClient
type Owner = { creator_merchant_id: string; belong_merchant_id: string }
type Saved = Owner & { activity_id: string }

// 旧入口逐步停止新增活动。新投放见 delivery-plans.ts，本例只查证已保存的原请求。
// 业务系统在首次提交前须核实旧接口权限、同品牌关系、商家券有效期、券码和库存，
// 持久化并锁定创建方、归属商户、唯一请求号和原始参数。结果不明时不得换单重发。
export async function findPayGift(
  client: Client,
  owner: Owner,
  original: PayGiftCreateParams,
  offset = 0,
) {
  const gifts = client.marketing.payGiftActivity
  const { out_request_no, activity_name } = original.activity_base_info
  const limit = 100
  const page = await gifts.activities.list({ offset, limit, activity_name })
  // 活动名称是模糊搜索条件，不能凭名称确认。列表可能省略关键字段。
  const rows = page.data ?? []
  const matching = rows.filter((row) => row.activity_base_info?.out_request_no === out_request_no)
  const activity_id = matching[0]?.activity_id
  if (!matching.length && rows.length === limit)
    return { state: 'next', offset: offset + 1 } as const
  if (!activity_id || matching.length !== 1) return { state: 'unconfirmed' } as const
  const detail = await gifts.activities.get({ activity_id })
  if (
    detail.creator_merchant_id !== owner.creator_merchant_id ||
    detail.belong_merchant_id !== owner.belong_merchant_id ||
    detail.activity_base_info.out_request_no !== out_request_no ||
    detail.activity_base_info.activity_name !== activity_name
  )
    throw new Error('活动与已保存的原单不符')
  return { state: 'found', activity_id, status: detail.activity_status } as const
}

type Change = PayGiftAddParams | PayGiftRemoveParams

// reserve 在同一事务内检查授权、前一次变更是否已确认、请求单号和活动版本，并保存变更。
// 发券名单需从 gifts.activities.merchants.list 分页读取，详情和活动列表中的名单可能省略。
export async function updatePayGiftMerchants(
  client: Client,
  saved: Saved,
  change: Change,
  reserve: (request: Change) => Promise<boolean>,
) {
  const request = structuredClone(change)
  const gifts = client.marketing.payGiftActivity
  const { activity_id, creator_merchant_id, belong_merchant_id } = saved
  if (request.activity_id !== activity_id) throw new Error('变更单活动号不符')
  const detail = await gifts.activities.get({ activity_id })
  if (
    detail.creator_merchant_id !== creator_merchant_id ||
    detail.belong_merchant_id !== belong_merchant_id ||
    detail.activity_status !== 'ONGOING_ACT_STATUS' ||
    !(await reserve(structuredClone(request)))
  )
    throw new Error('请核实活动状态、归属与上次变更结果')

  try {
    if ('add_request_no' in request) {
      const result = await gifts.activities.merchants.add(request)
      // HTTP 200 也可能部分校验失败，保留变更单，按失败列表逐项核实。
      if (result.invalid_merchant_id_list?.length)
        return { state: 'rejectedItems', items: result.invalid_merchant_id_list } as const
    } else await gifts.activities.merchants.delete(request)
  } catch (error) {
    if (!(
      error instanceof ConnectionError ||
      error instanceof TimeoutError ||
      error instanceof HTTPError
    ))
      throw error
    // 未知结果只读查证，不重发，签名和归属错误交由人工处理。
  }

  const page = await gifts.activities.merchants.list({ activity_id, offset: 0, limit: 100 })
  const current = new Set(page.data?.map((item) => item.mchid))
  // 只有完整名单才可用来判定删除。跨页时保留原请求，继续查完整名单并核实并发变更。
  const complete = current.size === page.total_count
  const observed = request.merchant_id_list.every((id) =>
    'add_request_no' in request ? current.has(id) : complete && !current.has(id),
  )
  return { state: observed ? 'observed' : 'unconfirmed' } as const
}
