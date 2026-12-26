import {
  ConnectionError,
  TimeoutError,
  decryptPlatformCertificates,
  decryptSecurityEcho,
  matchesRefundAmount,
  type AbnormalRefundParams,
  type ClientOptions,
  type PartnerClient,
  type Refund,
  type RefundRequestAmount,
  type WeChatPay,
} from 'wechatpay-next'
import type { EventMap } from 'wechatpay-next/callbacks'

/** 使用独立的测试字符串，提前保存本次探测值供异步通知核对。 */
export async function probe(
  client: WeChatPay | PartnerClient,
  notify_url: string,
  challenge: string,
) {
  await client.security.echo({
    echo_message: 'sdk-probe',
    encrypted_echo_message: challenge,
    notify_url,
  })
}

/** 先在可信路由调用 Notifications.parse。回显通知没有商户标识，不能据此处理资金。 */
export function matchesProbe(
  event: EventMap['security' | 'partner_security'],
  merchantPrivateKey: ClientOptions['merchantPrivateKey'],
  challenge: string,
) {
  return (
    event.plaintext.echo_message === 'sdk-probe' &&
    decryptSecurityEcho(event.plaintext, merchantPrivateKey) === challenge
  )
}

/** 已有可信平台密钥的客户端才能验证下载结果。轮换前另行审核，保留旧证书以验证在途通知。 */
export async function inspectCertificates(client: WeChatPay | PartnerClient, apiV3Key: string) {
  const response = await client.certificates.list({})
  return decryptPlatformCertificates(response, apiV3Key).map((certificate) => ({
    serial: certificate.serialNumber,
    fingerprint: certificate.fingerprint256,
    validTo: certificate.validTo,
  }))
}

/** 先按本地记录核对异常退款，再提交银行卡信息。请求结果不明时只补查，不重复申请。 */
export async function resolveAbnormal(
  client: WeChatPay,
  params: AbnormalRefundParams,
  expected: { transaction_id: string; amount: RefundRequestAmount },
) {
  function check(row: Refund) {
    if (
      row.refund_id !== params.refund_id ||
      row.out_refund_no !== params.out_refund_no ||
      row.transaction_id !== expected.transaction_id ||
      !matchesRefundAmount(expected.amount, row.amount)
    )
      throw new Error('退款与本地记录不一致')
    return row
  }
  const query = async () =>
    check(await client.refund.domestic.refunds.get({ out_refund_no: params.out_refund_no }))
  const original = await query()
  if (original.status !== 'ABNORMAL') return original
  try {
    return check(await client.refund.domestic.refunds.applyAbnormalRefund(params))
  } catch (err) {
    if (err instanceof ConnectionError || err instanceof TimeoutError) return query()
    throw err
  }
}
