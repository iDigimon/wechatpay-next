import type {
  BrandStoreCreateParams,
  BrandStoreListParams,
  BrandStoreParams,
  BrandStoreUpdateParams,
  PartnerClient,
} from 'wechatpay-next'

/** 先确认具体产品在授权清单中。权限不明时应到平台复核。 */
export async function createBrandStore(
  client: PartnerClient,
  input: BrandStoreCreateParams,
  reserve: (input: BrandStoreCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { productAuthorities: authorities } = client.brandBasic.partner.brands
  const { brandStores: stores } = client.brand.partner.store
  const rights = await authorities.get({ brand_id: request.brand_id })
  if (!rights.authorization_product?.includes('BRAND_PRODUCT_AUTHORITY_BRAND_STORE'))
    throw new Error('请复核品牌门店权限')
  // 按品牌和商家门店编号保存提交意图。超时按原编号遍历列表核实，不能自动再次创建。
  if (!request.store_basics?.store_reference_id || !(await reserve(structuredClone(request))))
    throw new Error('需提供唯一商家门店编号并确认未重复提交')
  return stores.create(request)
}

export async function* listBrandStores(client: PartnerClient, filter: BrandStoreListParams) {
  const query = structuredClone(filter)
  const limit = query.limit ?? 20
  let offset = query.offset ?? 0
  while (true) {
    const page = await client.brand.partner.store.brandStores.list({ ...query, limit, offset })
    const rows = page.data ?? []
    yield* rows
    offset += rows.length
    if (rows.length < limit || (page.total_count !== undefined && offset >= page.total_count))
      return
  }
}

/** 资料审核进度和当前营业状态分开处理。只传本次要修改的资料。 */
export async function updateBrandStore(client: PartnerClient, input: BrandStoreUpdateParams) {
  const request = structuredClone(input)
  const { brand_id, store_id } = request
  const { brandStores: stores } = client.brand.partner.store
  const before = await stores.get({ brand_id, store_id })
  if (before.store_id !== store_id || before.audit_state === 'PROCESSING')
    throw new Error('门店待核实或审核尚未完成')
  return stores.update(request)
}

/** 暂停营业可恢复。业务若要求永久删除，另走人工核对和授权流程。 */
export async function setBrandStoreBusiness(
  client: PartnerClient,
  input: BrandStoreParams,
  action: 'close' | 'resume',
) {
  const key = structuredClone(input)
  const { brandStores: stores } = client.brand.partner.store
  const current = await stores.get(key)
  const required = action === 'close' ? 'OPEN' : 'CLOSED'
  if (current.store_id !== key.store_id || current.store_state !== required)
    throw new Error('门店状态已变化，请重新确认')
  return stores[action](key)
}
