import { APIPromise as RootPromise, type PartnerClient, type WeChatPay } from 'wechatpay-next'
import {
  APIPromise,
  type PayV2Client,
  type ResponseInfo,
  type V2Result,
  type WithResponse,
} from 'wechatpay-next/v2'
import * as resources from './resources.mjs'
import * as legacy from './v2-only.mjs'

// 验包时本文件只与两个封装库的生成声明放在一起，不解析它们的源码。
const query: APIPromise<V2Result<'transactions.get'>> = legacy.query('ORDER123')
APIPromise satisfies typeof RootPromise
query satisfies RootPromise<V2Result<'transactions.get'>>
const bill: WithResponse<Buffer> = await legacy.bill('20261201')
const response: ResponseInfo = bill.response
void [query, response]

resources.transactions satisfies WeChatPay['transactions']
resources.native satisfies WeChatPay['transactions']['native']
resources.jsapi satisfies WeChatPay['transactions']['jsapi']
resources.refunds satisfies WeChatPay['refunds']
resources.frontend satisfies WeChatPay['frontend']
resources.partnerTransactions satisfies PartnerClient['transactions']
resources.partnerNative satisfies PartnerClient['transactions']['native']
resources.partnerJsapi satisfies PartnerClient['transactions']['jsapi']
resources.partnerRefunds satisfies PartnerClient['refunds']
resources.partnerFrontend satisfies PartnerClient['frontend']
resources.v2Frontend satisfies PayV2Client['frontend']
legacy.frontend satisfies PayV2Client['frontend']

// 同样的方法签名不足以代替客户端绑定的资源实例。
// @ts-expect-error 缺少实际客户端绑定。
const fake: WeChatPay['frontend'] = { payment: resources.frontend.payment }
void fake
