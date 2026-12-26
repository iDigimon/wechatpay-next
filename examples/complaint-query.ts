import type {
  ComplaintHistoryEntry,
  ComplaintListParams,
  ComplaintSummary,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

// 从已认证用户和本地受理关系选择客户端。伙伴场景强制指定被诉子商户，禁止意外全量查询。
type Owner =
  | { kind: 'merchant'; client: WeChatPay }
  | { kind: 'partner'; client: PartnerClient; complainted_mchid: string }

type Page<T> = { data?: T[]; total_count?: number }
async function* pages<T>(
  limit: number,
  load: (offset: number, limit: number) => Promise<Page<T>>,
  identifier: (row: T) => string,
) {
  const seen = new Set<string>()
  let total: number | undefined
  for (;;) {
    const page = await load(seen.size, limit)
    total ??= page.total_count
    const rows = page.data ?? []
    if (
      (page.total_count !== undefined && total !== page.total_count) ||
      (total !== undefined &&
        (seen.size + rows.length > total || (rows.length === 0 && seen.size < total)))
    )
      throw new Error('分页中断或数据已变化，请重新查询')
    for (const row of rows) {
      const id = identifier(row)
      if (seen.has(id)) throw new Error('跨页出现重复记录，请重新查询')
      seen.add(id)
      yield row
    }
    if (seen.size === total || (total === undefined && rows.length < limit)) return
  }
}

/** 只保存投诉编号，不在批处理日志中保存用户联系方式。用本地商户键和投诉编号幂等写入。 */
export async function* scanComplaintIds(
  owner: Owner,
  dates: Pick<ComplaintListParams, 'begin_date' | 'end_date'>,
) {
  const { begin_date, end_date } = dates
  const { list } = owner.client.merchantService.complaintsV2
  const filter = owner.kind === 'partner' ? { complainted_mchid: owner.complainted_mchid } : {}
  const rows = pages<ComplaintSummary>(
    50,
    (offset, limit) => list({ begin_date, end_date, limit, offset, ...filter }),
    (row) => row.complaint_id,
  )
  for await (const row of rows) yield row.complaint_id
}

/** 仅处理本地已绑定的投诉单。先查详情并核对子商户，再取协商记录。 */
export async function loadComplaintThread(owner: Owner, complaint_id: string) {
  const { get, negotiationHistorys } = owner.client.merchantService.complaintsV2
  const { kind } = owner
  const expected = kind === 'partner' ? owner.complainted_mchid : undefined
  const detail = await get({ complaint_id })
  if (kind === 'partner' && detail.complainted_mchid !== expected)
    throw new Error('投诉所属商户不匹配')
  const entries: ComplaintHistoryEntry[] = []
  for await (const row of pages<ComplaintHistoryEntry>(
    100,
    (offset, limit) => negotiationHistorys({ complaint_id, offset, limit }),
    (row) => row.log_id,
  ))
    entries.push(row)
  return { state: detail.complaint_state, entries }
}
