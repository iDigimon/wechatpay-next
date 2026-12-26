import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PartnerClient, ResponseValidationError, SignatureError } from '../../src/index.js'
import {
  inviteMerchant,
  invoiceMiniapp,
  prepareInvoiceTitle,
} from '../../examples/invoice-merchants.js'
import { config, reply, verifyRequest } from '../helpers.js'

const target = { miniprogram_appid: 'wxFapiao', miniprogram_path: 'pages/auth?t=abc%2F%3D&k=1' }
const profile = {
  sub_mchid: '1900000109',
  fapiao_apply_id: 'T-001',
  appid: 'wxCaller',
  openid: 'oExample',
  total_amount: 100,
}
const mini = { appId: target.miniprogram_appid, path: target.miniprogram_path }

test('发票邀请与抬头填写按微信小程序或网页场景仅转交必要字段，路径保持原值', async () => {
  const requests: string[] = []
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        requests.push(req.target)
        if (req.target.includes('/getspinviteurl?'))
          return reply({ ...target, invite_url: 'https://wxacurl.cn?sample=1' })
        if (req.target.includes('source=WEB'))
          return reply({ ...target, miniprogram_user_name: 'gh_demo@app' })
        return reply(target)
      },
    },
  })
  const invite = await inviteMerchant(client, profile.sub_mchid, 'INVITE-1')
  assert.deepEqual(invoiceMiniapp(invite), mini)
  assert.deepEqual(await prepareInvoiceTitle(client, { ...profile, source: 'MINIPROGRAM' }), {
    source: 'MINIPROGRAM',
    params: mini,
  })
  assert.deepEqual(
    await prepareInvoiceTitle(client, { ...profile, source: 'WEB', fapiao_apply_id: 'T-002' }),
    { source: 'WEB', attributes: { username: 'gh_demo@app', path: mini.path } },
  )
  assert.equal(requests.length, 3)
  assert.match(requests[1]!, /source=MINIPROGRAM/)
  assert.match(requests[2]!, /source=WEB/)
})

test('发票跳转拒绝未验签、缺少账号、应用不符或外部网址，不回显原链接', async () => {
  let response = new Response(JSON.stringify(target))
  const client = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return response
      },
    },
  })
  const load = () => prepareInvoiceTitle(client, { ...profile, source: 'WEB' })
  await assert.rejects(load(), SignatureError)
  response = reply(target)
  await assert.rejects(load(), ResponseValidationError)
  for (const miniprogram_user_name of ['wxAppId', 'gh_', 'gh_name invalid']) {
    response = reply({ ...target, miniprogram_user_name })
    await assert.rejects(load(), /原始账号/)
  }
  assert.throws(() => invoiceMiniapp({} as never), /请检查开票小程序/)
  for (const patch of [
    { miniprogram_appid: 'app id' },
    { miniprogram_path: 'a'.repeat(1025) },
    { miniprogram_path: 'pages/example?x=\0' },
    { miniprogram_path: '//other.example' },
    { miniprogram_path: 'https://other.example/?secret=1' },
    { miniprogram_path: '/pages/a\nb' },
  ]) {
    assert.throws(() => invoiceMiniapp({ ...target, ...patch }), /请检查开票小程序/)
  }
})
