import {
  V2SandboxClient,
  ConnectionError,
  TimeoutError,
  V2APIError,
  HTTPError,
  type V2SandboxOptions,
  type V2Params,
} from 'wechatpay-next/v2'

type Trial = Pick<
  V2Params<'pay.microPay'>,
  'out_trade_no' | 'total_fee' | 'body' | 'auth_code' | 'spbill_create_ip'
>

/**
 * 付款码仿真验收。单独的测试入口、单号和存储，不得触发生产履约。
 * 正常用例分别使用 1、2、3 分。异常用例由 config.negativeTest 选择。
 * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md
 */
export async function openTrials(config: V2SandboxOptions) {
  const { negativeTest } = config
  const sandbox = await V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey(config)
  async function verifyMicropay(trial: Trial) {
    const { out_trade_no, total_fee } = trial
    // 仅仿真超时用例需要缩短超时；每次验收使用新单号，不能盲目重复付款。
    const timeout = negativeTest && negativeTest !== 'MICROPAY_USERPAYING' ? 450 : 10000
    let attempt: 'accepted' | 'unconfirmed' = 'unconfirmed'
    try {
      await sandbox.xdc.apiV2Sandbox.pay.microPay(trial, { timeout })
      attempt = 'accepted'
    } catch (error) {
      if (!(
        error instanceof ConnectionError ||
        error instanceof TimeoutError ||
        error instanceof HTTPError ||
        error instanceof V2APIError
      ))
        throw error
    }
    const queryTimeout = negativeTest === 'MICROPAY_PAY_QUERY_TIMEOUT' ? 450 : 10000
    const { data } = await sandbox.xdc.apiV2Sandbox.pay.orderQuery(
      { out_trade_no },
      { timeout: queryTimeout },
    )
    if (data.trade_state === 'SUCCESS' && Number(data.total_fee) !== total_fee)
      throw new Error('仿真交易金额不符')
    return { sandbox: true, attempt, trade_state: data.trade_state } as const
  }

  // 支付和查单均超时才进入人工核实分支。先确认撤销条件、原订单和双向证书，再显式调用。
  // 仿真客户端保留同一沙箱密钥，不要改用正式的 secapi.pay.reverse。
  function reverseTrial(out_trade_no: string) {
    return sandbox.xdc.apiV2Sandbox.secapi.pay.reverse({ out_trade_no })
  }
  return { verifyMicropay, reverseTrial }
}
