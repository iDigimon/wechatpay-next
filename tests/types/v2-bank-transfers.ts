import type { PayV2Client, V2BankCode, V2Params, V2Result, APIPromise } from 'wechatpay-next/v2'
import { payBankV2 } from '../../examples/v2-bank-transfers.js'

declare const client: PayV2Client
const { getPublicKey, create, get } = client.bankTransfers
getPublicKey() satisfies APIPromise<V2Result<'bankTransfers.getPublicKey'>>
const public_key = await getPublicKey({}, { timeout: 5000 })
public_key.pub_key satisfies string
const bank_code: V2BankCode = '1002'
const saved = {
  partner_trade_no: 'TESTORDER01',
  bank_code,
  bank_no: '6200000000000000123',
  true_name: '示例用户',
  amount: 100,
} as const
const input = { ...saved, public_key } satisfies V2Params<'bankTransfers.create'>
const receipt = await create({ ...input, desc: '付款' }).withResponse()
receipt.data.cmms_amt satisfies string
create(input) satisfies APIPromise<V2Result<'bankTransfers.create'>>
const result = await get({ partner_trade_no: saved.partner_trade_no })
result.status satisfies 'PROCESSING' | '处理中' | 'SUCCESS' | 'FAILED' | 'BANK_FAIL'
result.bank_no_md5 satisfies string
result.true_name_md5 satisfies string
payBankV2(client, saved, 'query', receipt.data)
// @ts-expect-error 取公钥只接受空的业务参数
getPublicKey({ partner_trade_no: 'forbidden' })
// @ts-expect-error 不接受手工设置商户号
getPublicKey({ mch_id: '123' })
// @ts-expect-error 不能覆盖传输源
getPublicKey({}, { origin: 'https://example.com' })
// @ts-expect-error 公钥是必需参数
create(saved)
// @ts-expect-error 不可直接传 PEM
create({ ...input, public_key: public_key.pub_key })
// @ts-expect-error 密文由 SDK 构造
create({ ...input, enc_bank_no: 'ciphertext' })
// @ts-expect-error 身份由客户端绑定
create({ ...input, appid: 'override' })
// @ts-expect-error 仅接受银行编号表中的值
create({ ...input, bank_code: '9999' })
// @ts-expect-error 银行卡号必须传字符串
create({ ...input, bank_no: 6210 })
// @ts-expect-error 以整数分传金额
create({ ...input, amount: '100' })
// @ts-expect-error 付款接口不能要求自动重试
create(input, { maxRetries: 1 })
// @ts-expect-error 必须用商户付款单号查单
get({ payment_no: 'WX01' })
// @ts-expect-error 查询接口不接受银行卡号
get({ partner_trade_no: 'TESTORDER01', bank_no: '6210' })
// @ts-expect-error 付款结果需要单独查询
const paid: 'SUCCESS' = receipt.data.status
void paid
