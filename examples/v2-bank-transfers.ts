import { createHash } from 'node:crypto'
import {
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  V2APIError,
  type PayV2Client,
  type V2Params,
  type V2Result,
} from 'wechatpay-next/v2'

type Saved = Omit<V2Params<'mmpaysptrans.payBank'>, 'public_key'>
type Receipt = Pick<V2Result<'mmpaysptrans.payBank'>, 'payment_no' | 'cmms_amt'>

function md5(value: string) {
  return createHash('md5').update(value, 'utf8').digest('hex')
}

/**
 * 仅供已开通的直连商户。取得用户同意并核实对私储蓄卡信息，使用受保护的业务存储。
 * 先按商户和 partner_trade_no 锁定、保存原参数并预留金额和手续费。只对首次提交用 submit。
 * 进程恢复或已有受理回执时仅用 query，禁止并发付款和查询。不得记录卡号、姓名、摘要或报文。
 */
export async function payBankV2(
  client: PayV2Client,
  saved: Saved,
  action: 'submit' | 'query',
  recorded?: Receipt,
) {
  const request = { ...saved }
  if (action === 'submit') {
    if (recorded) throw new Error('已受理的付款请按原单查询')
    const public_key = await client.risk.getPublicKey()
    try {
      const { payment_no, cmms_amt } = await client.mmpaysptrans.payBank({ ...request, public_key })
      // 保存受理回执，稍后回查。这里只确认已受理，资金是否到账以查单和对账为准。
      return { state: 'accepted', payment_no, cmms_amt } as const
    } catch (error) {
      if (!(
        error instanceof TimeoutError ||
        error instanceof ConnectionError ||
        error instanceof HTTPError ||
        error instanceof SignatureError ||
        error instanceof ResponseValidationError ||
        error instanceof V2APIError
      ))
        throw error
      // 付款通信或业务失败时先查原单。保持原始出款预留，禁止自动重发。
    }
  }

  let result
  try {
    result = await client.mmpaysptrans.queryBank({ partner_trade_no: request.partner_trade_no })
  } catch (error) {
    // 未查到可能仍在处理。数分钟后再次查原单，超过查询有效期时人工核实。
    if (error instanceof V2APIError && ['ORDERNOTEXIST', 'NOT_FOUND'].includes(error.code))
      return { state: 'unconfirmed' } as const
    throw error
  }
  if (
    Number(result.amount) !== request.amount ||
    result.bank_no_md5.toLowerCase() !== md5(request.bank_no) ||
    result.true_name_md5.toLowerCase() !== md5(request.true_name) ||
    (recorded &&
      (result.payment_no !== recorded.payment_no || result.cmms_amt !== recorded.cmms_amt))
  )
    throw new Error('付款查询与原单不符，请人工核实')

  // PROCESSING 继续查单。FAILED 需确认失败后另行审批。SUCCESS 后仍可能变为 BANK_FAIL，
  // 银行退票时需核实本金和手续费退回情况，按原单幂等对账。
  // 官方示例返回中文“处理中”。SDK 保留签名原值，业务层统一标记为待查。
  const state = result.status === '处理中' ? 'PROCESSING' : result.status
  return { state, payment_no: result.payment_no, cmms_amt: result.cmms_amt } as const
}
