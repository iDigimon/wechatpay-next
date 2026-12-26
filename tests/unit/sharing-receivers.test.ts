import { test } from 'node:test'
import assert from 'node:assert/strict'
import { constants, privateDecrypt, publicEncrypt } from 'node:crypto'
import WeChatPay, {
  ConfigurationError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import { addSupplier, storeOwner } from '../../examples/sharing-receivers.js'
import { config, reply, v, verifyRequest } from '../helpers.js'

const merchant = { type: 'MERCHANT_ID', account: '190001001' } as const
const supplier = { ...merchant, name: '测试供应商', relation_type: 'SUPPLIER' } as const
const person = { type: 'PERSONAL_OPENID', account: 'synthetic-openid' } as const
const custom = { ...person, relation_type: 'CUSTOM', custom_relation: '合作门店' } as const
const sub = { sub_mchid: '1900000109' }
const owner = { ...sub, type: 'PERSONAL_SUB_OPENID', account: 'synthetic-sub-openid' } as const
const oaep = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' }
const encrypt = (value: string, key = v.merchantPublicKey) =>
  publicEncrypt({ key, ...oaep }, Buffer.from(value)).toString('base64')
const decrypt = (value: string) =>
  privateDecrypt({ key: v.platformPrivateKey, ...oaep }, Buffer.from(value, 'base64')).toString()

for (const [title, Client, identity] of [
  ['直连', WeChatPay, {}],
  ['服务商', PartnerClient, sub],
] as const) {
  test(title + '添加分账接收方时先加密姓名再签名，返回姓名时解密并核对原值', async () => {
    const observed: unknown[] = []
    const requests: TransportRequest[] = []
    const pay = new Client({
      ...config,
      platformKeys: [
        { kind: 'publicKey', id: 'PUB_KEY_ID_123', publicKey: v.merchantPublicKey },
        ...config.platformKeys,
      ],
      activePlatformId: v.platformId,
      onRequest(details) {
        observed.push(details)
      },
      transport: {
        async send(req) {
          requests.push(req)
          const { appid: _appid, name, ...rest } = JSON.parse(req.body!.toString())
          return reply({ ...rest, name: encrypt(decrypt(name)), extension: true })
        },
      },
    })
    const { add } = pay.profitSharing.receivers
    for (const fields of [supplier, { ...person, name: '测试员工', relation_type: 'STAFF' }]) {
      const params = Object.freeze({ ...identity, ...fields })
      const result = await add(params as never)
      assert.deepEqual(result, { ...params, extension: true })
      const req = requests.at(-1)!
      verifyRequest(req)
      assert.equal(req.target, '/v3/profitsharing/receivers/add')
      assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
      assert(!req.body!.includes(fields.name))
      const body = JSON.parse(req.body!.toString())
      assert.deepEqual({ ...body, name: decrypt(body.name) }, { ...params, appid: v.appId })
      assert(!JSON.stringify(observed).includes(fields.name))
      assert(!JSON.stringify(observed).includes(fields.account))
    }
    assert.equal(requests.length, 2)
  })
  test(title + '分账接收方校验账户、姓名、身份和自定义关系，非法输入零发送', async () => {
    let sends = 0
    const transport = {
      async send() {
        sends++
        return reply({})
      },
    }
    const pay = new Client({ ...config, transport })
    const { add, delete: remove } = pay.profitSharing.receivers
    for (const bad of [
      { ...merchant, relation_type: 'SUPPLIER' },
      { ...supplier, name: undefined },
      { ...supplier, name: ' ' },
      { ...supplier, name: '敏'.repeat(72) },
      { ...supplier, account: 'abc' },
      { ...supplier, account: '1'.repeat(33) },
      { ...supplier, appid: 'wxOverride' },
      { ...supplier, mchid: '100' },
      { ...custom, custom_relation: undefined },
      { ...custom, custom_relation: ' ' },
      { ...custom, custom_relation: '一'.repeat(11) },
      { ...custom, relation_type: 'PARTNER' },
      { ...custom, account: ' ' },
      { ...custom, account: 'a'.repeat(65) },
      { ...person, relation_type: 'UNKNOWN' },
      ...(Client === WeChatPay
        ? [
            { ...owner, sub_appid: 'wxSub', relation_type: 'USER' },
            { ...supplier, relation_type: 'SERVICE_PROVIDER' },
            { ...supplier, ...sub },
          ]
        : [
            { ...owner, relation_type: 'USER' },
            { ...supplier, sub_mchid: undefined },
            { ...supplier, sub_appid: '??' },
          ]),
    ]) {
      await assert.rejects(add({ ...identity, ...bad } as never), RequestValidationError)
    }
    for (const bad of [
      { ...merchant, account: 'bad' },
      supplier,
      owner,
      { ...person, appid: 'wxOther' },
      { ...person, type: 'UNKNOWN' },
      { ...person, sub_mchid: Client === WeChatPay ? sub.sub_mchid : undefined },
    ])
      await assert.rejects(remove({ ...identity, ...bad } as never), RequestValidationError)
    const { appId: _id, ...withoutApp } = config
    const noApp = new Client({ ...withoutApp, transport })
    await assert.rejects(
      noApp.profitSharing.receivers.add({ ...identity, ...supplier } as never),
      ConfigurationError,
    )
    await assert.rejects(
      noApp.profitSharing.receivers.delete({ ...identity, ...merchant } as never),
      ConfigurationError,
    )
    assert.equal(sends, 0)
  })

  test(title + '分账接收方必须匹配申请的账号、类型、关系、商户，姓名必须经验证', async () => {
    const original = { ...identity, ...custom, name: '模拟姓名' }
    const success = { ...original, name: encrypt(original.name) }
    let response: unknown = success
    const pay = new Client({
      ...config,
      transport: {
        async send() {
          return response instanceof Response ? response : reply(response)
        },
      },
    })
    const { add, delete: remove } = pay.profitSharing.receivers
    const submit = () => add(original as never)
    assert.deepEqual(await submit(), original)
    // 姓名在响应中选填，不得用本地明文填充。
    response = { ...identity, ...custom }
    assert.deepEqual(await submit(), response)
    response = new Response(JSON.stringify({ ...success, name: '无效密文' }))
    await assert.rejects(submit(), SignatureError)
    for (const patch of [
      { account: 'wrong' },
      { type: 'MERCHANT_ID' },
      { relation_type: 'PARTNER' },
      { custom_relation: undefined },
      { custom_relation: '其他' },
      { sub_mchid: '999' },
      { sub_appid: 'wxOther' },
      { name: '明文' },
      { name: encrypt('不匹配') },
      { name: encrypt(original.name, v.platformPublicKey) },
      { name: encrypt(' ') },
    ]) {
      response = { ...success, ...patch }
      await assert.rejects(
        submit(),
        (error) =>
          error instanceof ResponseValidationError &&
          !JSON.stringify(error).includes(original.name),
      )
    }
    const fields = { ...identity, ...merchant }
    for (const patch of [{ account: '987' }, { type: 'PERSONAL_OPENID' }, { sub_mchid: '999' }]) {
      response = { ...fields, ...patch }
      await assert.rejects(remove(fields as never), ResponseValidationError)
    }
  })
}

test('直连供应商与服务商子商户店主示例按各自身份添加，删除沿用原应用和账号', async () => {
  const requests: Record<string, unknown>[] = []
  const transport = {
    async send(req: TransportRequest) {
      const body = JSON.parse(req.body!.toString())
      requests.push(body)
      const { appid: _app, sub_appid: _subApp, name: _name, ...result } = body
      return reply(result)
    },
  }
  await addSupplier(new WeChatPay({ ...config, transport }), merchant.account, supplier.name)
  const partner = new PartnerClient({ ...config, transport })
  const sub_appid = 'wxSub'
  const store = storeOwner(partner, { ...sub, sub_appid, sub_openid: owner.account })
  await store.add()
  await store.remove()
  assert.equal(requests.length, 3)
  assert.deepEqual(
    { ...requests[0], name: decrypt(String(requests[0]!.name)) },
    { ...supplier, appid: v.appId },
  )
  assert.deepEqual(requests[1], {
    ...owner,
    sub_appid,
    appid: v.appId,
    relation_type: 'STORE_OWNER',
  })
  assert.deepEqual(requests[2], { ...owner, sub_appid, appid: v.appId })
})

test('服务商可添加 SERVICE_PROVIDER 商户关系，响应非自定义说明保留为扩展信息', async () => {
  const params = { ...supplier, ...sub, relation_type: 'SERVICE_PROVIDER' } as const
  const success = { ...params, custom_relation: '代理商' }
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply({ ...success, name: encrypt(success.name) })
      },
    },
  })
  assert.deepEqual(await partner.profitSharing.receivers.add(params), success)
})
