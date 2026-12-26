import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { PartnerClient, ResponseValidationError } from '../../src/index.js'
import { config, verifyRequest, reply } from '../helpers.js'
import { uploadBrandImage, saveBrandSharingBill } from '../../examples/brand-assets.js'

test('品牌入驻与名片会员各用专属上传路径，核对签名元数据、图片字节与返回标识', async () => {
  const img = Buffer.from('89504E470D0A1A0A', 'hex')
  const media_url = 'https://wxpaylogo.qpic.cn/demo/brand.jpg'
  const seen: string[] = []
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        seen.push(req.target)
        const form = await new Response(Uint8Array.from(req.body!), {
          headers: { 'Content-Type': req.headers['Content-Type']! },
        }).formData()
        const meta = String(form.get('meta'))
        verifyRequest({ ...req, body: Buffer.from(meta) })
        assert.deepEqual(JSON.parse(meta), {
          filename: '商标.png',
          sha256: createHash('sha256').update(img).digest('hex'),
        })
        assert.deepEqual(Buffer.from(await (form.get('file') as File).arrayBuffer()), img)
        return reply(seen.length === 1 ? { media_id: 'BRAND_001' } : { media_url })
      },
    },
  })
  assert.equal(await uploadBrandImage(client, 'application', '商标.png', img), 'BRAND_001')
  assert.equal(await uploadBrandImage(client, 'member', '商标.png', img), media_url)
  await assert.rejects(uploadBrandImage(client, 'application', '证件.pdf', img))
  await assert.rejects(
    uploadBrandImage(client, 'application', '文件.jpg', new Uint8Array(5 * 1024 * 1024 + 1)),
  )
  await assert.rejects(
    uploadBrandImage(client, 'member', '文件.jpg', new Uint8Array(2 * 1024 * 1024 + 1)),
  )
  assert.deepEqual(seen, ['/v3/merchant/media/upload', '/v3/marketing/favor/media/image-upload'])
})
test('连锁分账账单按原收款方申请，下载校验解压后的原文，摘要错误不写入目标', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'brand-bills-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const target = '/v3/bill/downloadurl?token=A%2FB%3D'
  const file = join(dir, '账单.csv')
  const data = Buffer.from('交易时间,金额（元）\n2026-12-23,1.00\n')
  let hash_value = '0'.repeat(40)
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (req.target === target) return new Response(Uint8Array.from(gzipSync(data)))
        assert.equal(
          req.target,
          '/v3/profitsharing/bills?sub_mchid=1900000109&bill_date=2026-12-23&tar_type=GZIP',
        )
        return reply({
          download_url: 'https://api.mch.weixin.qq.com' + target,
          hash_type: 'SHA1',
          hash_value,
        })
      },
    },
  })
  const save = () => saveBrandSharingBill(client, '1900000109', '2026-12-23', file)
  await assert.rejects(save(), ResponseValidationError)
  hash_value = createHash('sha1').update(data).digest('hex')
  assert.equal(await save(), data.length)
  assert.deepEqual(await readFile(file), data)
})
