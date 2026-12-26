import {
  ParkingFeeResponder,
  type ParkingFeeConfig,
  type ParkingFeeResult,
  type SignatureHeaders,
} from 'wechatpay-next/callbacks'

// 在可信的服务商入口初始化，parkingInfoScvUrl 必须与进件地址完全一致。
// 从 HTTP 接收时计时。网关建连限制 2 秒，查费读写限制 3 秒。
export function parkingQueryHandler(
  config: ParkingFeeConfig,
  find: (
    merchant: string,
    parkingOrder: string,
    signal: AbortSignal,
  ) => Promise<{ merchantLotId: string; plate: string; current: ParkingFeeResult } | undefined>,
) {
  const fees = new ParkingFeeResponder(config)
  return async (headers: SignatureHeaders, rawBody: Uint8Array, receivedAt: number) => {
    const remaining = Math.floor(2500 - (performance.now() - receivedAt))
    if (remaining <= 0) throw new Error('查费时间不足')
    const reply = await fees.respond(
      { headers, rawBody },
      async ({ plaintext }, signal) => {
        // 只查本服务商的本地订单。重复请求读取最新累计费用，避免缓存过期的未支付状态。
        const order = await find(config.mchId, plaintext.out_serial_number, signal)
        if (
          !order ||
          (plaintext.plate_number && plaintext.plate_number !== order.plate) ||
          (plaintext.out_parking_id && plaintext.out_parking_id !== order.merchantLotId)
        ) {
          return { code: 'FAIL', message: '停车单不存在' }
        }
        return order.current
      },
      remaining,
    )
    // 原文已签名。验签或解密异常交由 HTTP 层拒绝，不记录车牌和通知明文。
    return new Response(reply.body, reply)
  }
}
