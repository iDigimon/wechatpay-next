/** 存量商家转账到零钱的两个批次终态使用不同的明文表。 */
export function validTransferBatchNotification(data: Record<string, unknown>) {
  const { total_num, total_amount, success_num, success_amount, fail_num, fail_amount } = data
  if ((total_num as number) > 3000 || (data.update_time as string).length > 64) return false
  if (data.batch_status === 'CLOSED')
    return (
      data.mchid !== undefined &&
      data.close_reason !== undefined &&
      [success_num, success_amount, fail_num, fail_amount].every((value) => value === undefined)
    )
  return (
    data.close_reason === undefined &&
    typeof success_num === 'number' &&
    typeof success_amount === 'number' &&
    typeof fail_num === 'number' &&
    typeof fail_amount === 'number' &&
    success_num + fail_num === total_num &&
    success_amount + fail_amount === total_amount &&
    (success_num === 0) === (success_amount === 0) &&
    (fail_num === 0) === (fail_amount === 0)
  )
}
