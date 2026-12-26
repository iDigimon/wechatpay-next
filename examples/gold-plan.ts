import type { GoldPlanChangeParams, MiniappPayment, PartnerClient } from 'wechatpay-next'

// 由后台核实与特约商户的收单关系、授权范围和原设置。网络中断后到商户平台查证再操作。
export async function setGoldPlan(
  client: PartnerClient,
  input: GoldPlanChangeParams,
  approved: (change: GoldPlanChangeParams) => Promise<boolean>,
) {
  const change = { ...input }
  if (!(await approved({ ...change }))) throw new Error('请核实点金操作权限及原配置')
  return client.marketing.goldPlan.changeGoldPlanStatus(change)
}

type PaymentPage = { onUnload(fn: () => void): void }
type Pay = (
  options: MiniappPayment & {
    payCompletedPageOptions: { showNavBackButton: boolean }
    success(result: { payCompletedPage?: PaymentPage }): void
  },
) => void

/**
 * 将此函数放在小程序端，传入 wx.requestPayment 和服务端签好的支付参数。
 * 不传导航回调时隐藏左上角返回键；传入时可在卸载页面后调用 wx.navigateTo。
 * 页面退出不证明支付成功，须在服务端按原单查询或处理支付通知。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012072514.md
 */
export function payWithGoldPlan(payment: Pay, params: MiniappPayment, onReturn?: () => void) {
  payment({
    ...params,
    payCompletedPageOptions: { showNavBackButton: !!onReturn },
    success({ payCompletedPage }) {
      if (onReturn) payCompletedPage?.onUnload(onReturn)
    },
  })
}
