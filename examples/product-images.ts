import type {
  PartnerClient,
  ProductCouponImageTaskParams,
  ProductCouponImageCreateParams,
} from 'wechatpay-next'

// 先在可信端核验图片内容和尺寸。商品券图片上传返回 image_url，供抠图或券面使用。
export async function prepareCutOut(
  client: PartnerClient,
  brand_id: string,
  task_id: string,
  filename: string,
  file: Uint8Array,
): Promise<ProductCouponImageCreateParams> {
  const { image_url } = await client.marketing.partner.productCoupon.media.uploadImage({
    filename,
    file,
  })
  return { brand_id, task_id, image_generation_type: 'CUT_OUT', cut_out: { image_url } }
}

// 任务号在签名服务商范围内唯一。在事务中保存原始图片和任务参数，断线后按原号查任务。
export async function submitImageTask(
  client: PartnerClient,
  input: ProductCouponImageCreateParams,
  reserve: (request: ProductCouponImageCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('请查证原任务')
  return client.marketing.partner.productCoupon.imageGenerationTasks.create(request)
}

// 由已验签入库的回调触发，也可以限频补查。生成失败时不要把原图当成已生成的头图。
export async function checkCover(client: PartnerClient, key: ProductCouponImageTaskParams) {
  const { brand_id, task_id, image_generation_type } = key
  const result = await client.marketing.partner.productCoupon.imageGenerationTasks.get({
    brand_id,
    task_id,
    image_generation_type,
  })
  if (result.task_state !== 'SUCCESS') return { state: result.task_state }
  return {
    state: result.task_state,
    url:
      result.image_generation_type === 'CUT_OUT'
        ? result.cut_out_result.image_url
        : result.combine_image_result.image_url,
  }
}
