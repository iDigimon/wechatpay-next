import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type EcommerceScenario = Extract<keyof EventMap, `partner_ecommerce_${string}`>
type Delivery = Pick<NotificationRequest, 'headers' | 'rawBody'>

/**
 * 启动时用可信配置固定 HTTP 路由、接收商户和场景。请求只能提供签名头与未经改写的原始字节。
 *
 * - 普通支付和退款共用 notifications.ts 的 ExampleOrders，核对原支付后再记退款。
 *   refund_account 不足以证明实际垫资方，回补前查退款单确认。
 * - 合单使用 combine.ts 的 ExampleCombineOrder，逐个核对二级商户及商品单。
 *   跨商户合单不要绑定单一 subMchId。
 * - 分账动账使用接收方密钥与 sharing-notifications.ts 的 ExampleSharingLedger。
 *   分账及回退同名，核对已签名摘要、发起方、出资方、原单及剩余额度。
 *
 * 生产环境的 commitOnce 需在同一事务内按通知 ID 和业务单号去重、持久化及登记后续任务。
 * 重复投递可直接应答成功，状态冲突先查单。通知未送达时由后台任务主动补查。
 */
export function ecommerceNotificationHandler<S extends EcommerceScenario>(
  notifications: Notifications,
  scenario: S,
  store: { commitOnce: (event: EventMap[NoInfer<S>]) => Promise<void> },
  subMchId?: string,
) {
  const bound = subMchId === undefined ? undefined : notifications.forSubMerchant(subMchId)
  return async ({ headers, rawBody }: Delivery): Promise<NotificationReply> => {
    try {
      const request = { scenario, headers, rawBody }
      const event = bound ? await bound.parse<S>(request) : await notifications.parse<S>(request)
      await store.commitOnce(event)
      return notifications.acknowledge()
    } catch {
      return notifications.reject()
    }
  }
}
