import type { PartnerClient, WeChatPay } from 'wechatpay-next'

/** 从已核准的供应商档案取值。全称按明文传入 SDK，不要记录请求或响应中的姓名。 */
export async function addSupplier(client: WeChatPay, account: string, name: string) {
  await client.profitSharing.receivers.add({
    type: 'MERCHANT_ID',
    account,
    name,
    relation_type: 'SUPPLIER',
  })
}

/** 服务商按已授权的子商户与应用绑定关系，使用该应用下取得的 OpenID。 */
export function storeOwner(
  partner: PartnerClient,
  identity: { sub_mchid: string; sub_appid: string; sub_openid: string },
) {
  const { sub_mchid, sub_appid, sub_openid } = identity
  const receiver = {
    sub_mchid,
    sub_appid,
    type: 'PERSONAL_SUB_OPENID',
    account: sub_openid,
  } as const
  return {
    async add() {
      await partner.profitSharing.receivers.add({ ...receiver, relation_type: 'STORE_OWNER' })
    },
    /** 确认后续不再向该接收方分账时才删除，保留原业务记录以便对账。 */
    async remove() {
      await partner.profitSharing.receivers.delete(receiver)
    },
  }
}
