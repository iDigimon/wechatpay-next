import { isDeepStrictEqual } from 'node:util'
import { systemSources } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { checkInput } from '../resources/input.js'
import { compactDate } from './fields.js'
import type { V2Result } from './response.js'
import { sign, type V2Credentials } from './sign.js'
import type { Fields } from './xml.js'

export const miniRedPacketRequest = {
  fields: {
    mch_billno: 'bill',
    send_name: 32,
    re_openid: 32,
    total_amount: 'positiveInt32',
    wishing: 128,
    act_name: 32,
    remark: 256,
    'scene_id?': [
      'PRODUCT_1',
      'PRODUCT_2',
      'PRODUCT_3',
      'PRODUCT_4',
      'PRODUCT_5',
      'PRODUCT_6',
      'PRODUCT_7',
      'PRODUCT_8',
    ],
  },
  check(operation: string, fields: Fields, mchId?: string) {
    const bill = fields.mch_billno!
    // 商户号、日期、十位当日流水。共享查询仍兼容既有普通红包单号。
    if (
      !mchId ||
      !bill.startsWith(mchId) ||
      !/^\d{18}$/.test(bill.slice(mchId.length)) ||
      !compactDate(bill.slice(-18, -10), false)
    )
      throw new RequestValidationError(operation, 'mch_billno')
    const amount = Number(fields.total_amount)
    if ((amount < 100 || amount > 20_000) && !fields.scene_id)
      throw new RequestValidationError(operation, 'scene_id', 'invalid_combination')
    for (const [name, value] of Object.entries(fields))
      if (/[\u{10000}-\u{10ffff}]/u.test(value)) throw new RequestValidationError(operation, name)
    fields.total_num = '1'
    fields.notify_way = 'MINI_PROGRAM_JSAPI'
  },
} as const

/** 发放时返回未编码的参数串。核对内外两层身份，保留原始字段顺序及签名值。 */
export function validMiniRedPacket(data: Fields, sent: Fields) {
  if (!data.package || !/^[!-~]+$/.test(data.package) || data.send_listid!.length > 32) return false
  const params = new URLSearchParams(data.package)
  if (new Set(params.keys()).size !== params.size) return false
  return (
    !!params.get('sendid')?.trim() &&
    !!params.get('ver')?.trim() &&
    !!params.get('sign')?.trim() &&
    params.get('mchid') === sent.mch_id &&
    params.get('appid') === sent.wxappid
  )
}

export interface V2RedPacketLaunch {
  /** 秒级时间戳字符串。 */
  timeStamp: string
  nonceStr: string
  /** 已按领取协议编码一次。直接传给 wx.sendBizRedPacket。 */
  package: string
  signType: 'MD5'
  /** 小写十六进制签名，signType 不参与签名。 */
  paySign: string
}
type Packet = V2Result<'mmpaymkttransfers.sendMiniProgramHb'>

/** 发放响应可以无签名。仅允许同一客户端经证书通道取得并校验过的原始响应调起。 */
export class MiniRedPacketGrants {
  readonly #grants = new WeakMap<Packet, { issued: number; snapshot: Packet }>()

  remember(data: unknown) {
    const result = data as Packet
    this.#grants.set(result, { issued: systemSources.now(), snapshot: { ...result } })
  }

  launch(result: Packet, config: Required<V2Credentials>): V2RedPacketLaunch {
    const operation = 'v2.frontend.redPacket'
    const grant = this.#grants.get(result)
    const now = systemSources.now()
    // 平台从实际发放时起计算退款期限。按本地收到响应的时间再限制使用期，不能替代查单。
    if (!grant || now < grant.issued || now >= grant.issued + 86_400)
      throw new RequestValidationError(operation, 'result')
    try {
      checkInput(result)
      if (!isDeepStrictEqual(result, grant.snapshot)) throw new Error()
    } catch {
      throw new RequestValidationError(operation, 'result')
    }
    const fields = {
      timeStamp: String(now),
      nonceStr: systemSources.nonce(),
      package: encodeURIComponent(grant.snapshot.package),
    }
    // 4011937428 要求签名使用编码后的 package，排除 signType，返回小写 MD5。
    const paySign = sign({ appId: config.appId, ...fields }, config.apiV2Key, 'MD5').toLowerCase()
    return { ...fields, signType: 'MD5', paySign }
  }
}
