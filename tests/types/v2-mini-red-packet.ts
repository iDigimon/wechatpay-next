import type {
  APIPromise,
  PayV2Client,
  V2Params,
  V2RedPacketLaunch,
  V2Result,
} from 'wechatpay-next/v2'
import type { V2RedPacketLaunch as RootLaunch } from 'wechatpay-next'
import { queryMiniRedPacket, sendMiniRedPacket } from '../../examples/v2-mini-red-packet.js'

declare const pay: PayV2Client
const input = {
  mch_billno: '1900000001202612260000000001',
  send_name: '测试商户',
  re_openid: 'user',
  total_amount: 100,
  wishing: '祝福',
  remark: '活动红包',
  act_name: '活动',
  scene_id: 'PRODUCT_1',
} satisfies V2Params<'mmpaymkttransfers.sendMiniProgramHb'>
const send = pay.mmpaymkttransfers.sendMiniProgramHb
const sent = send(input) satisfies APIPromise<V2Result<'mmpaymkttransfers.sendMiniProgramHb'>>
sendMiniRedPacket(pay, input)
queryMiniRedPacket(pay, input)
const { redPacket } = pay.frontend
sent.then((packet) => {
  packet.package satisfies string
  packet.send_listid satisfies string
  const launch = redPacket(packet) satisfies Promise<V2RedPacketLaunch>
  launch satisfies Promise<RootLaunch>
  launch.then((data) => {
    data.signType satisfies 'MD5'
    data.timeStamp satisfies string
    data.nonceStr satisfies string
    data.package satisfies string
    data.paySign satisfies string
    // @ts-expect-error appId 参与签名，前端参数不含 appId
    data.appId.toString()
  })
})
// @ts-expect-error 不能通过配置外字段替换身份
send({ ...input, wxappid: 'wxOther' })
// @ts-expect-error 仅允许八种场景
send({ ...input, scene_id: 'PRODUCT_9' })
// @ts-expect-error 固定通知方式由 SDK 写入
send({ ...input, notify_way: 'MINI_PROGRAM_JSAPI' })
// @ts-expect-error 小程序红包不允许指定人数
send({ ...input, total_num: 2 })
// @ts-expect-error 普通红包的 client_ip 不适用
send({ ...input, client_ip: '127.0.0.1' })
// @ts-expect-error 金额以整数分传入
send({ ...input, total_amount: '100' })
// @ts-expect-error 不支持重试参数
send(input, { maxRetries: 1 })
// @ts-expect-error 不接受手拼的领取凭据
redPacket({ package: 'abc' })
declare const ordinary: V2Result<'mmpaymkttransfers.sendRedPack'>
// @ts-expect-error 普通红包没有小程序的 package
redPacket(ordinary)
declare const query: V2Result<'mmpaymkttransfers.getHbInfo'>
// @ts-expect-error 不能从查单结果提取领取凭据
redPacket(query)
