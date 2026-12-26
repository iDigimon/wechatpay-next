// 单张券与礼包的数量和缩略图规则在类型层和运行时均检查。
export function refinePayGiftType(name, result) {
  if (name !== 'PayGiftRule') return result
  const image = '(PayGiftAward & {thumbnail_url:string})'
  return (
    result +
    " & ({send_content:'SINGLE_COUPON';award_list:[PayGiftAward]}|" +
    "{send_content:'GIFT_PACKAGE';award_list:[" +
    [image, image, image, image + '?', image + '?'].join(',') +
    ']})'
  )
}
