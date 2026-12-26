import assert from 'node:assert/strict'
import { createPublicKey, verify } from 'node:crypto'

// 与商户路由分开检查。域名和认证类型不能从商户目录继承。
export function checkX402(route, sample) {
  assert.equal(route.id, 'x402.preorder')
  assert.equal(route.role, 'developer')
  assert.equal(route.developerPlatform, 'SKILLHUB')
  assert.equal(route.auth, 'SKILLHUB-SHA256-RSA2048')
  assert.equal(route.origin, 'https://aipay.wxpapp.weixin.qq.com')
  assert.equal(route.method, 'POST')
  assert.equal(route.path, '/aipay/preorder')
  assert.equal(route.status, 200)
  assert.equal(route.verify, 'https')
  assert.equal(route.retry, false)
  assert.equal(route.maxLength, 64)
  assert.equal(route.ttlSeconds, 900)
  assert.equal(route.header, 'WeixinPay-Required')
  assert.equal(route.url, 'https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md')
  assert.match(route.checked, /^\d{4}-\d\d-\d\d$/)

  const { payment_required: payment } = sample.params
  assert.equal(route.developerPlatform, sample.developerPlatform)
  assert.equal(route.payType, payment.pay_type)
  assert.equal(route.payMode, payment.pay_mode)
  assert.deepEqual(
    route.payDataTypes,
    payment.pay_items.map((item) => item.pay_data.type),
  )
  assert.equal(Number(payment.expires_at) - sample.timestamp, route.ttlSeconds)
  assert.equal(sample.body, JSON.stringify(sample.params))
  assert.equal(
    sample.message,
    [route.method, route.path, sample.timestamp, sample.nonce, sample.body, ''].join('\n'),
  )
  const [prefix, signature] = sample.authorization.split(',signature=')
  assert.equal(
    prefix,
    `${route.auth} developer_platform="${route.developerPlatform}",developer_id="${sample.developerId}",pub_key_id="${sample.pubKeyId}",nonce_str="${sample.nonce}",timestamp="${sample.timestamp}"`,
  )
  assert.match(signature, /^"[A-Za-z0-9+/]{342}=="$/)
  const key = createPublicKey(sample.developerPrivateKey)
  assert.equal(key.asymmetricKeyType, 'rsa')
  assert.equal(key.asymmetricKeyDetails.modulusLength, 2048)
  assert(
    verify(
      'RSA-SHA256',
      Buffer.from(sample.message),
      key,
      Buffer.from(signature.slice(1, -1), 'base64'),
    ),
  )
  assert.match(sample.success.payment_code, /^[!-~]{1,64}$/)
  assert.equal(sample.error.code, 'SYSTEM_ERROR')
}
