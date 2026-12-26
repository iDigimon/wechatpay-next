import {
  ConnectionError,
  TimeoutError,
  V2APIError,
  type PayV2Client,
  type V2Params,
} from 'wechatpay-next/v2'

type Packet = V2Params<'mmpaymkttransfers.sendMiniProgramHb'>
type SavedPacket = Pick<Packet, 'mch_billno' | 're_openid' | 'total_amount'> & {
  send_listid?: string
}

// 仅限已开通的直连商户。先按商户、活动和领取人锁定本地记录，持久化单号和原始参数。
// 已核实小程序的扫码场景和当前用户 OpenID 后再调用。切勿打印凭据、报文或领取参数。
export async function sendMiniRedPacket(client: PayV2Client, input: Packet) {
  const original = { ...input }
  try {
    const packet = await client.mmpaymkttransfers.sendMiniProgramHb(original)
    const launch = await client.frontend.redPacket(packet)
    // 保存 send_listid。只将 launch 返回给本次领取人，原样交给真机 wx.sendBizRedPacket。
    // 前端回调成功、失败或取消均需按原单查询，不能据此再次发放。
    return { source: 'sent', send_listid: packet.send_listid, launch } as const
  } catch (error) {
    if (error instanceof V2APIError && error.code === 'PROCESSING')
      return { source: 'pending', queryAfterMinutes: 20 } as const
    if (
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      error instanceof V2APIError
    )
      return queryMiniRedPacket(client, original)
    // 验签、解析等异常须保留原单，人工核实，禁止换号。
    throw error
  }
}

// 查询共用普通红包接口，限 30 天内。按发放时保存的原单逐项核对，不从前端取订单数据。
export async function queryMiniRedPacket(client: PayV2Client, original: SavedPacket) {
  const { mch_billno, total_amount, re_openid, send_listid } = original
  try {
    const result = await client.mmpaymkttransfers.getHbInfo({ mch_billno })
    const { detail_id, status, hblist } = result
    const refund = status === 'REFUND' || status === 'RFUND_ING'
    if (
      result.total_amount !== String(total_amount) ||
      (send_listid !== undefined && detail_id !== send_listid) ||
      result.send_type !== 'API' ||
      !result.send_time ||
      result.hb_type !== 'NORMAL' ||
      result.total_num !== '1' ||
      (hblist &&
        hblist.length > 0 &&
        (status !== 'RECEIVED' ||
          hblist.length !== 1 ||
          hblist[0]!.openid !== re_openid ||
          hblist[0]!.amount !== String(total_amount) ||
          !hblist[0]!.rcv_time)) ||
      (result.refund_amount !== undefined &&
        result.refund_amount !== (refund ? String(total_amount) : '0'))
    )
      throw new Error('红包信息与原单不一致，请人工核实')
    switch (status) {
      case 'SENDING': // 缺失 package 时，确认仍在发放中后可由业务按原号原参重入，不自动重发。
      case 'SENT': // 等待用户领取，未领取通常 24 小时后退款。
      case 'RECEIVED':
      case 'RFUND_ING': // 协议中的退款中拼写。
      case 'REFUND':
      case 'FAILED':
        return { source: 'query', detail_id, status } as const
      default:
        throw new Error('未知红包状态，请人工核实')
    }
  } catch (error) {
    // 查无记录可能是正在处理，保留待核实状态，数分钟后再查。
    if (error instanceof V2APIError && error.code === 'NOT_FOUND')
      return { source: 'pending', queryAfterMinutes: 5 } as const
    throw error
  }
}
