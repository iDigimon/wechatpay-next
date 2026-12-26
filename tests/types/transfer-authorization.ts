import type {
  APIPromise,
  WeChatPay,
  PartnerClient,
  TransferAuthorization,
  TransferAuthorizationCreateResponse,
  ClosedTransferAuthorization,
  TransferCreateWithAuthorizationResponse,
  AuthorizedTransfer,
  TransferAuthorizationCreateParams,
  TransferCreateAuthorizedParams,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const partner: PartnerClient
const key = { out_authorization_no: 'Auth2026122601' }
const authorization_info = {
  ...key,
  user_display_name: '会员001',
  authorization_notify_url: 'https://merchant.example/auth',
}
const user = { openid: 'transfer-user-123', transfer_scene_id: '1000' }
const application: TransferAuthorizationCreateParams = {
  ...authorization_info,
  ...user,
  scene_info: { client_ip: '2001:db8::123', device_id: 'id', device_type: 'HARMONY' },
}
const transfer = {
  transfer_scene_id: user.transfer_scene_id,
  transfer_amount: 120,
  transfer_remark: '会员奖励',
  out_bill_no: 'Transfer2026122602',
  transfer_scene_report_infos: [
    { info_type: '活动名称', info_content: '新会员有礼' },
    { info_type: '奖励说明', info_content: '注册会员奖励' },
  ],
}
const { create, get, close } = client.fundApp.mchTransfer.userConfirmAuthorization
const a: APIPromise<TransferAuthorizationCreateResponse> = create(application)
const b: APIPromise<TransferAuthorization> = get({ ...key, is_display_authorization: false })
const c: APIPromise<ClosedTransferAuthorization> = close(key)
const d: APIPromise<TransferCreateWithAuthorizationResponse> =
  client.fundApp.mchTransfer.transferBills.preTransferWithAuthorization({
    ...transfer,
    ...user,
    authorization_info,
  })
await client.fundApp.mchTransfer.transferBills.preTransferWithAuthorization({
  ...transfer,
  ...user,
})
const args: TransferCreateAuthorizedParams = { ...transfer, ...key }
const e: APIPromise<AuthorizedTransfer> = client.fundApp.mchTransfer.transferBills.transfer(args)
await client.fundApp.mchTransfer.transferBills.transfer({
  ...transfer,
  authorization_id: 'A20261226000101',
})
const settled: 'CLOSED' = (await c).state
const pending: 'WAIT_USER_CONFIRM' = (await a).state
void [a, b, c, d, e, settled, pending]

// @ts-expect-error 免确认收款授权仅适用于直连商户
partner.fundApp.mchTransfer.userConfirmAuthorization.create(application)
// @ts-expect-error 必须明确用户
create({ ...authorization_info, transfer_scene_id: user.transfer_scene_id })
// @ts-expect-error 不能由调用方覆盖应用
create({ ...application, appid: 'wxOther' })
// @ts-expect-error 客户端设备类型不是任意字符串
create({ ...application, scene_info: { device_type: 'DESKTOP' } })
// @ts-expect-error 只允许传布尔值
get({ ...key, is_display_authorization: 'true' })
// @ts-expect-error 授权查询仅支持商户侧授权单号
get({ authorization_id: 'A20261226000101' })
// @ts-expect-error 解约无授权信息页选项
close({ ...key, is_display_authorization: true })
client.fundApp.mchTransfer.transferBills.preTransferWithAuthorization({
  ...transfer,
  ...user,
  // @ts-expect-error 嵌套授权申请须提供通知地址
  authorization_info: { ...key, user_display_name: '会员' },
})
// @ts-expect-error 两种授权单号互斥
client.fundApp.mchTransfer.transferBills.transfer({
  ...transfer,
  ...key,
  authorization_id: 'A20261226000101',
})
// @ts-expect-error 必须指定一种授权单号
client.fundApp.mchTransfer.transferBills.transfer(transfer)
// @ts-expect-error 授权后转账不允许改填 OpenID
client.fundApp.mchTransfer.transferBills.transfer({ ...args, openid: 'another' })
client.fundApp.mchTransfer.transferBills.transfer({
  ...args,
  // @ts-expect-error 授权后转账不允许提供转账通知地址
  notify_url: 'https://merchant.example/notify',
})
client.fundApp.mchTransfer.transferBills.transfer({
  ...transfer,
  ...key,
  // @ts-expect-error 授权后转账必须传场景报备信息
  transfer_scene_report_infos: undefined,
})
