import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PartnerClient, WeChatPay, ResponseValidationError } from '../../src/index.js'
import { config, reply, run, routes } from '../helpers.js'

test('直连、服务商和平台的普通与合单 Native 保留官方二维码链接并拒绝伪造地址', async () => {
  const native = routes.filter(
    (row) => row.id.endsWith('.native.prepay') && row.variant === 'default',
  )
  assert.equal(native.length, 6)
  for (const row of native) {
    let code_url = ''
    const Client = row.id.startsWith('v3.partner.') ? PartnerClient : WeChatPay
    const pay = new Client({
      ...config,
      ...(row.partnerType ? { partnerType: row.partnerType } : {}),
      transport: {
        async send() {
          return reply({ code_url })
        },
      },
    })
    for (code_url of [
      'weixin://wxpay/bizpayurl?pr=01Ab',
      'weixin://pay.weixin.qq.com/bizpayurl/up?pr=01%2Bb',
      'weixin://pay.wechatpay.cn/bizpayurl?sr=test',
    ]) {
      assert.deepEqual(await run(pay, row.id, row.params), { code_url })
    }
    for (code_url of [
      'https://wxpay/bizpayurl?pr=ok',
      'weixin://wxpay.example/bizpayurl?pr=ok',
      'weixin://wxpay/bizpayurl?pr=x&sr=y',
      'weixin://wxpay/bizpayurl?pr=bad%',
      'weixin://wxpay/bizpayurl?pr=',
      'weixin://wxpay/bizpayurl?pr=ok#fragment',
    ]) {
      await assert.rejects(run(pay, row.id, row.params), ResponseValidationError)
    }
  }
})
