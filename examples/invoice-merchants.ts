import type {
  PartnerClient,
  InvoiceTitleUrlParams,
  InvoiceInviteUrl,
  InvoiceTitleUrl,
} from 'wechatpay-next'

// 先保存 invite_code 与目标商户。调用会生成邀请，不对结果不明的请求重新生成。
export function inviteMerchant(client: PartnerClient, sub_mchid: string, invite_code: string) {
  return client.newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl({
    operation_type: 'AUTH_BINDING',
    fapiao_mode: ['TENCENT_DIGITAL_TAX'],
    fapiao_ability_type_list: ['BASE_ABILITY'],
    invite_code,
    sub_mchid,
  })
}

// 仅检查同一邀请和预期商户。时间窗最多七天，多页时按 offset 继续。
export async function checkMerchant(
  client: PartnerClient,
  expected: string,
  invite_code: string,
  start: string,
  end: string,
) {
  const { fapiaoMerchant: merchants } = client.newTaxControlFapiao
  const page = await merchants.listSpInviteMchInfo({
    query_time_start: start,
    query_time_end: end,
    offset: 0,
    limit: 10,
    invite_code,
    mch_invite_status: 'MCH_INVITE_SUCC',
  })
  if (!page.mch_invite_result_list?.some((item) => item.sub_mchid === expected)) return
  const { digital_tax_mode: mode } = await client.newTaxControlFapiao.merchant.checkStatus({
    sub_mchid: expected,
  })
  if (
    mode?.status === 'ENABLED' &&
    mode.ability_info?.some((x) => x.type === 'BASE_ABILITY' && x.status === 'AUTHORIZED')
  )
    return mode.billing_person_info
  return undefined
}

// 商户确认配置后执行一次。创建模板会覆盖旧模板，先保存返回的两种卡券模板 ID。
export function createTemplate(
  client: PartnerClient,
  sub_mchid: string,
  card_appid: string,
  payee_name: string,
) {
  return client.newTaxControlFapiao.cardTemplate.create({
    sub_mchid,
    card_appid,
    card_template_information: { payee_name },
  })
}

export function setInvoiceCallback(client: PartnerClient, sub_mchid: string, callback_url: string) {
  return client.newTaxControlFapiao.merchant.developmentConfig({
    sub_mch_code: sub_mchid,
    callback_url,
    show_fapiao_cell: true,
  })
}

// 非微信支付场景。应用保存申请单和用户映射，只把跳转信息交给该用户。
export function requestTitle(client: PartnerClient, input: InvoiceTitleUrlParams) {
  return client.newTaxControlFapiao.userTitle.titleUrl(input)
}

/**
 * 邀请商户开通或用户填写抬头。只使用已验签且归属已核实的原结果，交给当前用户。
 * 小程序将返回值传给 wx.navigateToMiniProgram。二维码模式另用邀请响应的 invite_url。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4015941495.md
 */
export function invoiceMiniapp(result: InvoiceInviteUrl | InvoiceTitleUrl) {
  const { miniprogram_appid: appId, miniprogram_path: path } = result
  if (
    typeof appId !== 'string' ||
    !/^[a-zA-Z0-9_-]{1,32}$/.test(appId) ||
    typeof path !== 'string' ||
    Array.from(path).length > 1024 ||
    !/^\/?[a-zA-Z0-9_-]/.test(path) ||
    /^[a-z][a-z0-9+.-]*:/i.test(path) ||
    /[\s\\\p{Cc}]/u.test(path)
  )
    throw new Error('请检查开票小程序的应用与路径')
  return { appId, path }
}

/**
 * WEB 来源使用公众号的 wx.config 和 openTagList，待 wx.ready 后启用 wx-open-launch-weapp。
 * attributes 通过属性绑定交给开放标签，不拼接到 HTML。跳转不代表已授权，等通知后再查询。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4015770776.md
 */
export async function prepareInvoiceTitle(client: PartnerClient, input: InvoiceTitleUrlParams) {
  const { source } = input
  const result = await requestTitle(client, input)
  const target = invoiceMiniapp(result)
  if (source === 'MINIPROGRAM') return { source, params: target } as const
  const username = result.miniprogram_user_name
  if (!username?.startsWith('gh_') || username.length === 3 || /[\s\p{Cc}]/u.test(username))
    throw new Error('请核实抬头填写小程序的原始账号')
  return { source, attributes: { username, path: target.path } } as const
}

// 收到用户填写完成通知并核实归属后再调用。抬头包含个人资料，勿直接记录。
export function readTitle(client: PartnerClient, sub_mchid: string, fapiao_apply_id: string) {
  return client.newTaxControlFapiao.userTitle.get({
    sub_mchid,
    fapiao_apply_id,
    scene: 'WITHOUT_WECHATPAY',
  })
}
