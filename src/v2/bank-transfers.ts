import { constants, createPublicKey, publicEncrypt, type KeyObject } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import { checkInput, isRecord } from '../resources/input.js'
import { validateFields } from './fields.js'
import type { V2Result } from './response.js'
import type { Fields } from './xml.js'

// 4011941281 的编号表列出 46 家银行。产品简介中的家数与表格不一致。
const bankCodes = [
  '1002',
  '1005',
  '1003',
  '1026',
  '1020',
  '1001',
  '1066',
  '1006',
  '1010',
  '1021',
  '1004',
  '1009',
  '1022',
  '1027',
  '1025',
  '1056',
  '4836',
  '1024',
  '1054',
  '4755',
  '4216',
  '4051',
  '4753',
  '4761',
  '4036',
  '4752',
  '4756',
  '4767',
  '4115',
  '4150',
  '4156',
  '4166',
  '4157',
  '4153',
  '4113',
  '4108',
  '4076',
  '4052',
  '4764',
  '4217',
  '4072',
  '4769',
  '4778',
  '4766',
  '4758',
  '4763',
] as const

/** 付款到银行卡的开户行编号。@see https://pay.weixin.qq.com/doc/v2/merchant/4011941281.md */
export type V2BankCode = (typeof bankCodes)[number]
type TransferId = { partner_trade_no: string }
type Create = TransferId & {
  /** 同一客户端 getPublicKey 返回的原对象，不能替换、复制或传入外部 PEM。 */
  public_key: V2Result<'bankTransfers.getPublicKey'>
  /** 经用户授权的对私储蓄卡号明文，保留前导零。SDK 加密后发送。 */
  bank_no: string
  /** 经用户授权的收款户名明文。SDK 加密后发送。 */
  true_name: string
  bank_code: V2BankCode
  /** 不含手续费的人民币分，单笔至多 200 万分。 */
  amount: number
  /** 最多 100 个字符，不应包含收款人身份信息。 */
  desc?: string
}

export type BankTransferParams<N> = N extends 'bankTransfers.getPublicKey'
  ? Record<string, never>
  : N extends 'bankTransfers.create'
    ? Create
    : TransferId

export type BankTransferResult<N> = N extends 'bankTransfers.get'
  ? {
      /** 以查询状态核实付款。文档示例中的“处理中”与 PROCESSING 均需再查。成功后仍可能退票。 */
      status: 'PROCESSING' | '处理中' | 'SUCCESS' | 'FAILED' | 'BANK_FAIL'
      pay_succ_time?: string
      reason?: string
    }
  : unknown

const orderFields = { partner_trade_no: 32 } as const
const payFields = {
  ...orderFields,
  bank_code: bankCodes,
  bank_no: 1024,
  true_name: 1024,
  amount: 'amount',
  'desc?': 100,
} as const

function validateOrder(operation: string, fields: Fields) {
  if (!/^[A-Za-z0-9]{8,32}$/.test(fields.partner_trade_no!))
    throw new RequestValidationError(operation, 'partner_trade_no')
}
function validatePayment(operation: string, fields: Fields) {
  validateOrder(operation, fields)
  if (Number(fields.amount) > 2_000_000) throw new RequestValidationError(operation, 'amount')
  if (!/^\d+$/.test(fields.bank_no!)) throw new RequestValidationError(operation, 'bank_no')
  // V2 仅接受一至三字节的 UTF-8 字符，必须在加密前检查。
  for (const field of ['true_name', 'desc'])
    if (/[\p{Cc}\u{10000}-\u{10ffff}]/u.test(fields[field] ?? ''))
      throw new RequestValidationError(operation, field)
}

export const bankTransferRules = {
  'bankTransfers.getPublicKey': { fields: {} },
  'bankTransfers.create': { fields: payFields, check: validatePayment },
  'bankTransfers.get': { fields: orderFields, check: validateOrder },
} as const

function validCode(data: Fields) {
  return !data.err_code || data.err_code === 'SUCCESS'
}

function validPayment(data: Fields) {
  // 文档的成功报文包含 0 手续费。只核对合法范围，不从金额反推实际收费。
  return (
    validCode(data) &&
    data.payment_no!.length <= 64 &&
    Number(data.amount) > 0 &&
    Number(data.amount) <= 2_000_000 &&
    /^\d+$/.test(data.cmms_amt!) &&
    Number(data.cmms_amt) <= 2500
  )
}

// 已由通用解码器核对签名（如有）、商户号、商户订单号、金额及必填字段。
export const bankTransferResponses = {
  'bankTransfers.getPublicKey': (data: Fields) =>
    validCode(data) && data.return_msg!.length <= 128 && data.pub_key!.length <= 2048,
  'bankTransfers.create': (data: Fields) => validPayment(data) && data.nonce_str!.length <= 32,
  'bankTransfers.get': (data: Fields) =>
    validPayment(data) &&
    ['PROCESSING', '处理中', 'SUCCESS', 'FAILED', 'BANK_FAIL'].includes(data.status!) &&
    /^[\da-f]{32}$/i.test(data.bank_no_md5!) &&
    /^[\da-f]{32}$/i.test(data.true_name_md5!) &&
    data.create_time!.length <= 32 &&
    (data.pay_succ_time?.length ?? 0) <= 32 &&
    (data.reason?.length ?? 0) <= 128,
}

function readKey(pem: string) {
  // createPublicKey 也能读取私钥和证书。只接受一个公钥块，按标准 DER 编码回读核对。
  const match =
    /^-----BEGIN (RSA PUBLIC KEY|PUBLIC KEY)-----\r?\n([A-Za-z0-9+/=\r\n]+)\r?\n-----END \1-----$/.exec(
      pem.trim(),
    )
  if (!match) throw new Error()
  const type = match[1] === 'PUBLIC KEY' ? 'spki' : 'pkcs1'
  const key = createPublicKey(pem)
  const bits = key.asymmetricKeyDetails?.modulusLength ?? 0
  if (
    key.asymmetricKeyType !== 'rsa' ||
    bits < 2048 ||
    // enc_* 最长 1024 个 Base64 字符。
    bits > 6144 ||
    key.export({ type, format: 'der' }).toString('base64') !== match[2]!.replace(/[\r\n]/g, '')
  )
    throw new Error()
  return key
}

const operation = 'v2.bankTransfers.create'
function protect(key: KeyObject, field: string, value: string) {
  const bytes = Buffer.from(value)
  try {
    return publicEncrypt(
      { key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
      bytes,
    ).toString('base64')
  } catch {
    throw new RequestValidationError(operation, field)
  } finally {
    bytes.fill(0)
  }
}

/** 每个 V2 客户端单独保存经证书通道取回的公钥，调用方不能指定密文或替换公钥。 */
export class BankTransferKeys {
  readonly #keys = new WeakMap<object, { key: KeyObject; snapshot: unknown }>()

  remember(data: unknown) {
    try {
      const result = data as V2Result<'bankTransfers.getPublicKey'>
      const key = readKey(result.pub_key)
      this.#keys.set(result, { key, snapshot: structuredClone(result) })
    } catch {
      throw new ResponseValidationError('v2.bankTransfers.getPublicKey')
    }
  }

  prepare(input: unknown): Fields {
    try {
      checkInput(input)
      if (!isRecord(input)) throw new RequestValidationError(operation, 'params')
      if (!Object.hasOwn(input, 'public_key'))
        throw new RequestValidationError(operation, 'public_key')
      const { public_key, ...params } = input
      const entry = isRecord(public_key) && this.#keys.get(public_key)
      if (!entry || !isDeepStrictEqual(public_key, entry.snapshot))
        throw new RequestValidationError(operation, 'public_key')
      const fields = validateFields(operation, payFields, params)
      validatePayment(operation, fields)
      const { bank_no, true_name, ...rest } = fields
      return {
        ...rest,
        enc_bank_no: protect(entry.key, 'bank_no', bank_no!),
        enc_true_name: protect(entry.key, 'true_name', true_name!),
      }
    } catch (error) {
      if (error instanceof RequestValidationError) throw error
      throw new RequestValidationError(operation, 'params')
    }
  }
}
