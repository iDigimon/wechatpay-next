import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
  TrafficParkingEntryNotificationData,
  PartnerTrafficParkingEntryNotificationData,
} from 'wechatpay-next/callbacks'

type Channel =
  | 'pay_score_order'
  | 'mobile_plus_contract'
  | 'mobile_plus_payment'
  | 'parking_entry'
  | 'parking_payment'
  | 'traffic_refund'
type PartnerChannel = `partner_${Channel}`
type TrafficEvent = EventMap[Channel | PartnerChannel]
type Route =
  { scenario: Channel; subMchId?: never } | { scenario: PartnerChannel; subMchId: string }
type Plate = {
  plate_number: string
  plate_color: 'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN'
}

/** 必须来自本地订单或协议。服务商按签名服务商、预先绑定的子商户与业务单号查找。 */
export type LocalTrafficOrder =
  | { kind: 'score'; service_id: string; out_order_no: string; total?: number }
  | ({ kind: 'contract'; plan_id: string; contract_code: string; contract_id?: string } & Plate)
  | { kind: 'mobile'; out_trade_no: string; total: number }
  | ({ kind: 'entry'; parking_id: string; out_parking_no: string } & Plate)
  | ({ kind: 'parking'; parking_id: string; out_trade_no: string; total: number } & Plate)
  | { kind: 'refund'; transaction_id: string; out_refund_no: string; total: number; refund: number }

export type TrafficJob = { event: TrafficEvent; key: readonly string[] }

const channels = {
  score: 'pay_score_order',
  contract: 'mobile_plus_contract',
  mobile: 'mobile_plus_payment',
  entry: 'parking_entry',
  parking: 'parking_payment',
  refund: 'traffic_refund',
} as const satisfies Record<LocalTrafficOrder['kind'], Channel>

function isParkingPayment(
  event: TrafficEvent,
): event is EventMap['parking_payment' | 'partner_parking_payment'] {
  return event.plaintext.trade_scene === 'PARKING' && !!event.plaintext.parking_info
}

function checkOrder(event: TrafficEvent, order: LocalTrafficOrder): TrafficJob {
  const { event_type, plaintext: data } = event
  const conflict = new Error('通知与本地记录不符')
  switch (order.kind) {
    case 'score': {
      if (event.event_type !== 'PAYSCORE.USER_CONFIRM' && event.event_type !== 'PAYSCORE.USER_PAID')
        throw conflict
      const score = event.plaintext
      if (score.service_id !== order.service_id || score.out_order_no !== order.out_order_no)
        throw conflict
      if (
        score.state === 'DONE' &&
        (order.total === undefined ||
          (score.collection?.total_amount ?? score.total_amount) !== order.total)
      )
        throw conflict
      return { event, key: ['score', order.service_id, order.out_order_no, event_type] }
    }
    case 'contract': {
      if (
        event.event_type !== 'ENTRUST.SIGN' &&
        event.event_type !== 'ENTRUST.TERMINATE' &&
        event.event_type !== 'HIGHWAY_MOBILE_PLUS.SIGN' &&
        event.event_type !== 'HIGHWAY_MOBILE_PLUS.TERMINATE'
      )
        throw conflict
      const p = event.plaintext
      const colors = ['BLUE', 'YELLOW', 'BLACK', 'WHITE', 'GREEN', 'LIMEGREEN']
      const color = typeof p.plate_color === 'number' ? colors[p.plate_color - 1] : p.plate_color
      if (
        p.plan_id !== order.plan_id ||
        p.contract_code !== order.contract_code ||
        p.plate_number !== order.plate_number ||
        color !== order.plate_color ||
        (order.contract_id !== undefined && p.contract_id !== order.contract_id)
      )
        throw conflict
      // 开发指引和接口文档的事件名不同，按同一协议和同一种变更去重。
      return { event, key: ['contract', p.contract_id, p.change_type] }
    }
    case 'entry': {
      // 直连入场示例与扣费成功共用事件名，按可信的停车入场入口和明文单号判断。
      if (
        data.parking_id !== order.parking_id ||
        data.out_parking_no !== order.out_parking_no ||
        data.plate_number !== order.plate_number ||
        data.plate_color !== order.plate_color ||
        typeof data.state_update_time !== 'string'
      )
        throw conflict
      return { event, key: ['entry', order.parking_id, data.state_update_time] }
    }
    case 'refund': {
      if (
        event.event_type !== 'REFUND.SUCCESS' &&
        event.event_type !== 'REFUND.ABNORMAL' &&
        event.event_type !== 'REFUND.CLOSED'
      )
        throw conflict
      const refund = event.plaintext
      if (
        refund.transaction_id !== order.transaction_id ||
        refund.out_refund_no !== order.out_refund_no ||
        refund.amount.total !== order.total ||
        refund.amount.refund !== order.refund
      )
        throw conflict
      return { event, key: ['refund', refund.refund_id, event_type] }
    }
    case 'mobile':
      if (
        event.event_type !== 'TRANSACTION.INDUSTRY_SUCCESS' &&
        event.event_type !== 'TRANSACTION.INDUSTRY_FAILED'
      )
        throw conflict
      if (
        event.plaintext.out_trade_no !== order.out_trade_no ||
        event.plaintext.amount.total !== order.total
      )
        throw conflict
      return { event, key: ['mobile', order.out_trade_no, event_type] }
    case 'parking': {
      if (
        event.event_type !== 'TRANSACTION.SUCCESS' &&
        event.event_type !== 'TRANSACTION.FAIL' &&
        event.event_type !== 'TRANSACTION.PAY_BACK'
      )
        throw conflict
      if (!isParkingPayment(event)) throw conflict
      const p = event.plaintext
      if (
        p.out_trade_no !== order.out_trade_no ||
        p.amount.total !== order.total ||
        p.parking_info.parking_id !== order.parking_id ||
        p.parking_info.plate_number !== order.plate_number ||
        p.parking_info.plate_color !== order.plate_color
      )
        throw conflict
      // PAY_BACK 更新垫资还款状态，不增加商户已收金额。
      return { event, key: ['parking', order.out_trade_no, event_type] }
    }
  }
}

/**
 * route 由商户端按回调 URL 固定。子商户号、应用、预授权用户和扣款原单都应在可信数据中核实。
 * insertOnce 在同一事务中按商户、通知 ID 及业务键去重并写入待处理队列。冲突时保留原记录并查单。
 * 高速扣款通知按开发指引在 3 秒内应答，其他通知在 5 秒内应答。勿记录车牌、OpenID 或明文。
 * 停车缴费服务的同步查费通知另有专门的签名应答，不能使用这个异步处理器。
 */
export async function receiveTrafficNotice(
  receiver: Notifications,
  route: Route,
  { headers, rawBody }: Pick<NotificationRequest, 'headers' | 'rawBody'>,
  find: (event: TrafficEvent) => Promise<LocalTrafficOrder | undefined>,
  insertOnce: (job: TrafficJob) => Promise<'new' | 'duplicate' | 'conflict'>,
): Promise<NotificationReply> {
  try {
    if (route.scenario.startsWith('partner_') !== (route.subMchId !== undefined))
      return receiver.reject()
    const event =
      route.subMchId === undefined
        ? await receiver.parse({ scenario: route.scenario, headers, rawBody })
        : await receiver
            .forSubMerchant(route.subMchId)
            .parse({ scenario: route.scenario, headers, rawBody })
    const local = await find(event)
    if (!local || !route.scenario.endsWith(channels[local.kind])) return receiver.reject()
    const outcome = await insertOnce(checkOrder(event, local))
    return outcome === 'new' || outcome === 'duplicate' ? receiver.acknowledge() : receiver.reject()
  } catch {
    return receiver.reject()
  }
}

type Entry = TrafficParkingEntryNotificationData | PartnerTrafficParkingEntryNotificationData

/** 在事务中锁定同一入场记录。旧状态不能覆盖新状态，同一时刻的冲突状态要查证。 */
export function entryAction(current: Entry, next: Entry) {
  if (
    current.sp_mchid !== next.sp_mchid ||
    current.sub_mchid !== next.sub_mchid ||
    current.parking_id !== next.parking_id ||
    current.out_parking_no !== next.out_parking_no
  )
    throw new Error('停车入场单不符')
  const diff = Date.parse(next.state_update_time) - Date.parse(current.state_update_time)
  if (diff > 0) return 'apply'
  if (
    diff < 0 ||
    (current.parking_state === next.parking_state &&
      current.blocked_state_description === next.blocked_state_description)
  )
    return 'ignore'
  return 'query'
}

/** 在同一协议或服务单的锁内处理。解约与支付均不可被先前的消息回退。 */
export function trafficTransition(
  current: 'ADD' | 'DELETE' | 'DOING' | 'DONE',
  next: 'ADD' | 'DELETE' | 'DOING' | 'DONE',
) {
  if (
    current === next ||
    (current === 'DELETE' && next === 'ADD') ||
    (current === 'DONE' && next === 'DOING')
  )
    return 'ignore'
  if ((current === 'ADD' && next === 'DELETE') || (current === 'DOING' && next === 'DONE'))
    return 'apply'
  throw new Error('状态属于不同业务')
}
