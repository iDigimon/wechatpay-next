/** 申请时核对原分账单、接收方、金额和原因，防止复用回退单号却误收另一笔结果。
 * 查询只携带两个商户单号，其余字段由应用与已保存的申请核实。
 */
export function matchesSharingReturn(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  return [
    'order_id',
    'out_order_no',
    'out_return_no',
    'return_mchid',
    'amount',
    'description',
  ].every((field) => params[field] === undefined || data[field] === params[field])
}
