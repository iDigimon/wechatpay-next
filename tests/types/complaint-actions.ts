import type {
  APIPromise,
  ComplaintImmediateResponse,
  ComplaintMessage,
  ComplaintMessageAction,
  ComplaintMessageBlock,
  ComplaintUpdateRefundProgressParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const direct: WeChatPay
declare const partner: PartnerClient
const complaint_id = '200201820200101080076610000'
const directCase = { complaint_id, complainted_mchid: '1900000001' }
const partnerCase = { complaint_id, complainted_mchid: '1900000109' }
const mini = { appid: 'wxapp', path: 'pages/contact' }
const approve: ComplaintUpdateRefundProgressParams = {
  complaint_id,
  action: 'APPROVE',
  launch_refund_day: 0,
}
const reject: ComplaintUpdateRefundProgressParams = {
  complaint_id,
  action: 'REJECT',
  reject_reason: '已履行服务',
  reject_media_list: ['media'],
}
const action: ComplaintMessageAction = {
  action_type: 'ACTION_TYPE_SEND_MESSAGE',
  message_info: { content: '联系人工' },
}
const jump: ComplaintMessageAction = {
  action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM',
  mini_program_jump_info: mini,
}
const link: ComplaintMessageAction = {
  action_type: 'ACTION_TYPE_JUMP_URL',
  jump_url: 'https://merchant.example/status',
}
const message: ComplaintMessage = {
  sender_identity: 'MACHINE',
  blocks: [
    { type: 'TEXT', text: { text: '请选择', is_bold: true } },
    { type: 'IMAGE', image: { media_id: 'ID' } },
    { type: 'LINK', link: { text: '查进度', action: link } },
    { type: 'FAQ_LIST', faq_list: { faqs: [{ faq_title: '如何咨询？', action }] } },
    { type: 'BUTTON', button: { text: '打开小程序', action: jump } },
    {
      type: 'BUTTON_GROUP',
      button_group: { buttons: [{ text: '联系客服', action }], button_layout: 'LAYOUT_HORIZONTAL' },
    },
  ],
}
const reply: APIPromise<void> = direct.merchantService.complaintsV2.response({
  ...directCase,
  response_content: '已受理',
  mini_program_jump_info: { ...mini, text: '服务台' },
})
const done: APIPromise<void> = partner.merchantService.complaintsV2.complete(partnerCase)
const progress: APIPromise<void> = direct.merchantService.complaintsV2.updateRefundProgress(approve)
const refusal: APIPromise<void> = partner.merchantService.complaintsV2.updateRefundProgress(reject)
const live: APIPromise<ComplaintImmediateResponse> =
  partner.merchantService.complaintsV2.responseImmediateService({
    ...partnerCase,
    idempotent_id: 'SUPPORT001',
    message,
  })
const id: string = (await live).log_id
void [reply, done, progress, refusal, id]
// @ts-expect-error 完成投诉需要指定被诉商户号
direct.merchantService.complaintsV2.complete({ complaint_id })
// @ts-expect-error 不能将子商户查询字段错用于完成投诉
partner.merchantService.complaintsV2.complete({ complaint_id, sub_mchid: '1900000109' })
// @ts-expect-error 回复内容必填
direct.merchantService.complaintsV2.response({ ...directCase, response_images: ['a'] })
partner.merchantService.complaintsV2.response({
  ...partnerCase,
  response_content: '说明',
  // @ts-expect-error 普通回复的小程序跳转须带展示文案
  mini_program_jump_info: mini,
})
direct.merchantService.complaintsV2.updateRefundProgress({
  ...approve,
  // @ts-expect-error 退款审批正文没有商户号字段
  complainted_mchid: directCase.complainted_mchid,
})
// @ts-expect-error 同意时需给出工作日数
partner.merchantService.complaintsV2.updateRefundProgress({ complaint_id, action: 'APPROVE' })
// @ts-expect-error 拒绝时需说明原因
direct.merchantService.complaintsV2.updateRefundProgress({ complaint_id, action: 'REJECT' })
// @ts-expect-error 同意退款不能携带拒绝举证
partner.merchantService.complaintsV2.updateRefundProgress({
  ...approve,
  reject_media_list: ['img'],
})
// @ts-expect-error 拒绝退款不能传退款时间
direct.merchantService.complaintsV2.updateRefundProgress({ ...reject, launch_refund_day: 1 })
// @ts-expect-error 即时服务每次回复要有幂等号
direct.merchantService.complaintsV2.responseImmediateService({ ...directCase, message })
// @ts-expect-error 文本消息块的载荷必须是 text
const wrongBlock: ComplaintMessageBlock = { type: 'TEXT', image: { media_id: 'photo' } }
// @ts-expect-error 一个消息块只能设置一种内容
const mixed: ComplaintMessageBlock = {
  type: 'TEXT',
  text: { text: 'hello' },
  image: { media_id: 'photo' },
}
// @ts-expect-error 消息动作不能配置成网页链接
const wrongAction: ComplaintMessageAction = {
  action_type: 'ACTION_TYPE_SEND_MESSAGE',
  jump_url: 'https://merchant.example/help',
}
// @ts-expect-error 小程序跳转动作必须携带小程序页面
const missing: ComplaintMessageAction = { action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM' }
void [wrongBlock, mixed, wrongAction, missing]
