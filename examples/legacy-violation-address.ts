import { APIError, type PartnerClient } from 'wechatpay-next'

/** 仅根据验签后的 GET 响应判断是否有旧配置。不能以权限不足、缺字段或网络错误认定已关闭。 */
export async function inspectLegacyAddress(client: PartnerClient) {
  try {
    const { notify_url } = await client.merchantRiskManage.violationNotifications.get({})
    return notify_url
      ? ({ state: 'configured', url: notify_url } as const)
      : ({ state: 'unknown' } as const)
  } catch (error) {
    if (error instanceof APIError && error.status === 404 && error.code === 'NOT_FOUND')
      return { state: 'absent' } as const
    throw error
  }
}

/**
 * 仅供已获授权的停用操作。先调通订阅、核实拦截和申诉等事件的替代流程，
 * 再按合作伙伴账号加锁并从可信配置读取原地址。删除后无法通过旧接口恢复。
 * 平台的 DELETE 不带条件，请在整个操作期间避免其他管理员并行变更。
 */
export async function retireLegacyAddress(
  client: PartnerClient,
  approval: { expectedUrl: string; migrationVerified: true },
) {
  if (approval.migrationVerified !== true || !approval.expectedUrl)
    throw new Error('先核对原地址和替代通知覆盖范围')
  const before = await inspectLegacyAddress(client)
  if (before.state === 'absent') return before
  if (before.state !== 'configured' || before.url !== approval.expectedUrl)
    throw new Error('原配置无法确认或已变更，暂停关闭')
  try {
    await client.merchantRiskManage.violationNotifications.delete({})
    return { state: 'removed' } as const
  } catch (error) {
    // 结果不明时只读补查一次，读取失败或尚有配置时保留原错误，不要自动再删。
    const after = await inspectLegacyAddress(client).catch(() => undefined)
    if (after?.state === 'absent') return after
    throw error
  }
}
