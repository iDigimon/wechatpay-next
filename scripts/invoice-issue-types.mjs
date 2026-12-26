const industryFields = {
  InvoiceIssueRealEstateLeasingItem: 'real_estate_leasing_information',
  InvoiceIssueRefinedOilItem: 'refined_oil_information',
  InvoiceIssuePassengerTransportItem: 'passenger_information',
}

function codes(count) {
  return Array.from({ length: count }, (_, i) => i + 1).join('|')
}

// 保留生成模型中各行业的单位枚举，并把折扣行和普通行区分为两个分支。
export function refineInvoiceIssueType(name, result) {
  if (name.endsWith('Information'))
    return result + ` & {export_business_policy_code?:1|2|3;vat_refund_levy_code?:${codes(12)}}`
  if (!name.endsWith('Item')) return result
  const fields = [
    'tax_rate:0|100|150|300|500|600|900|1000|1100|1300|1600|1700',
    'preferential_policy_code?:' + codes(20),
  ]
  for (const [industry, field] of Object.entries(industryFields))
    if (industry !== name) fields.push(field + '?:never')
  const ordinary = ['discount:false']
  if (name === 'InvoiceIssueRealEstateLeasingItem' || name === 'InvoiceIssueRefinedOilItem')
    ordinary.push('unit:string')
  if (name === 'InvoiceIssueRefinedOilItem') ordinary.push('quantity:number')
  return (
    result +
    ` & {${fields.join(';')}} & ({${ordinary.join(';')}} |` +
    '{discount:true;unit?:never;specification?:never;quantity?:never})'
  )
}
