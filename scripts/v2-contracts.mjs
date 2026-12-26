import assert from 'node:assert/strict'

// 独立维护端点、调用策略和成功响应的最低要求。必须在写入任一生成文件之前检查。
export function checkV2Contracts(routes, lines) {
  const fixtures = lines('tests/fixtures/v2-contracts.jsonl')
  const expected = new Map(fixtures.map((contract) => [contract.name, contract]))
  assert.equal(expected.size, fixtures.length, 'V2 预期中有重复操作')
  assert.deepEqual(new Set(routes.map(({ name }) => name)), new Set(expected.keys()), 'V2 操作列表')
  const samples = lines('tests/fixtures/v2-sharing.jsonl')
  const sharing = fixtures.filter(
    ({ path }) => path.includes('profitsharing') || path === '/tools/shorturl',
  )
  const examples = new Map(samples.map((sample) => [sample.name, sample]))
  assert.equal(examples.size, samples.length, 'V2 分账与短链样例重复')
  assert.deepEqual(
    new Set(examples.keys()),
    new Set(sharing.map((c) => c.name)),
    'V2 分账与短链样例',
  )
  for (const { name, required, singleCode, profile } of sharing) {
    const { params, success } = examples.get(name)
    assert(
      !['sign', 'sign_type', 'appid', 'mch_id', 'nonce_str', 'sub_mch_id', 'sub_appid'].some((k) =>
        Object.hasOwn(params, k),
      ),
      name + '.params',
    )
    assert.equal(success.return_code, 'SUCCESS', name + '.return_code')
    assert.equal(success.result_code, singleCode ? undefined : 'SUCCESS', name + '.result_code')
    assert.equal(Object.hasOwn(success, 'appid'), profile !== 'merchantOnly', name + '.appid')
    for (const key of ['mch_id', 'nonce_str', ...required])
      assert(success[key]?.trim(), name + '.' + key)
  }
  const papay = lines('tests/fixtures/v2-papay.jsonl')
  assert.deepEqual(
    papay.map((c) => c.name).sort(),
    fixtures
      .filter(
        ({ path }) =>
          path.startsWith('/papay/') ||
          path === '/pay/contractorder' ||
          path === '/pay/pappayapply',
      )
      .map((c) => c.name)
      .sort(),
    '委托代扣样例',
  )
  for (const { name, params, success, invalid, failure } of papay) {
    const contract = expected.get(name)
    assert.equal(success.result_code, 'SUCCESS', name + '.result_code')
    assert.equal(failure.result_code, 'FAIL', name + '.failure')
    assert(Object.keys(invalid).length > 0 && Object.keys(params).length > 0, name + '.params')
    for (const key of contract.required) assert(success[key]?.trim(), name + '.' + key)
    if (contract.method === 'GET') {
      assert.equal(contract.format, 'xml', name + '.format')
      assert.equal(contract.cert, false, name + '.cert')
    }
  }
  const launches = lines('tests/fixtures/v2-papay-launches.jsonl')
  assert.deepEqual(
    new Set(launches.map((row) => row.channel)),
    new Set(['jsapi', 'miniapp', 'app', 'ios', 'android']),
    '委托代扣调起',
  )
  const notices = lines('tests/fixtures/v2-papay-notifications.jsonl')
  assert.deepEqual(
    notices.map((row) => row.scenario + '.' + row.variant).sort(),
    ['papay_contract.ADD', 'papay_contract.DELETE', 'papay_payment.FAIL', 'papay_payment.SUCCESS'],
    '委托代扣通知',
  )
  // 存量接口按产品核对独立向量。小程序查询复用已有普通红包路由。
  const packets = lines('tests/fixtures/v2-mini-red-packet.jsonl')
  const bank = lines('tests/fixtures/v2-bank-transfers.jsonl')
  assert.deepEqual(packets.map((r) => r.name).sort(), [
    'mmpaymkttransfers.getHbInfo',
    'mmpaymkttransfers.sendMiniProgramHb',
  ])
  assert.deepEqual(bank.map((r) => r.name).sort(), [
    'mmpaysptrans.payBank',
    'mmpaysptrans.queryBank',
    'risk.getPublicKey',
  ])
  for (const { name, params, success, failure, invalid } of [...packets, ...bank]) {
    const contract = expected.get(name)
    assert(contract?.cert && contract.response === 'optional', name + '.cert')
    assert.equal(success.return_code, 'SUCCESS', name + '.return_code')
    assert.equal(success.result_code, 'SUCCESS', name + '.result_code')
    assert(failure.return_code === 'FAIL' || failure.result_code === 'FAIL', name + '.failure')
    assert(Object.keys(invalid).length > 0, name + '.invalid')
    assert(
      ![
        'mch_id',
        'appid',
        'wxappid',
        'nonce_str',
        'sign',
        'sign_type',
        'enc_true_name',
        'enc_bank_no',
      ].some((k) => Object.hasOwn(params, k)),
      name + '.params',
    )
    for (const key of contract.required) assert(success[key]?.trim(), name + '.' + key)
  }
  const sent = packets.find((x) => x.name === 'mmpaymkttransfers.sendMiniProgramHb')
  const lookup = packets.find((x) => x.name === 'mmpaymkttransfers.getHbInfo')
  assert.equal(sent.wire.notify_way, 'MINI_PROGRAM_JSAPI')
  assert.equal(sent.wire.total_num, '1')
  assert.equal(lookup.wire.bill_type, 'MCHT')
  assert.equal(lookup.success.detail_id, sent.success.send_listid)
  assert.equal(lookup.success.mch_billno, sent.params.mch_billno)
  const claims = lines('tests/fixtures/v2-mini-red-packet-launches.jsonl')
  assert.equal(claims.length, 1)
  assert.equal(claims[0].result.package, encodeURIComponent(sent.success.package))
  assert.match(claims[0].result.paySign, /^[0-9a-f]{32}$/)
  const payment = bank.find((r) => r.name === 'mmpaysptrans.payBank')
  const query = bank.find((r) => r.name === 'mmpaysptrans.queryBank')
  assert.equal(payment.params.partner_trade_no, query.params.partner_trade_no)
  assert.equal(payment.success.payment_no, query.success.payment_no)
  assert.equal(payment.success.amount, query.success.amount)
  assert.equal(String(payment.params.amount), payment.success.amount)
  for (const route of routes) {
    const contract = expected.get(route.name)
    for (const field of [
      'path',
      'profile',
      'cert',
      'algorithm',
      'response',
      'singleCode',
      'method',
      'format',
      'origin',
    ]) {
      assert.equal(route[field], contract[field], route.name + '.' + field)
    }
    // 商户证书只能按指定操作切换到风控域名，不能接受任意证书请求源。
    if (route.name === 'risk.getPublicKey') {
      assert.equal(route.origin, 'https://fraud.mch.weixin.qq.com', route.name + '.origin')
      assert.equal(route.path, '/risk/getpublickey', route.name + '.path')
      assert.equal(route.cert, true, route.name + '.cert')
    } else assert.equal(route.origin, undefined, route.name + '.origin')
    for (const item of [route, contract]) {
      assert.equal(
        new Set(item.required).size,
        item.required.length,
        route.name + '.required 有重复字段',
      )
    }
    for (const key of new Set([...contract.required, ...route.required])) {
      assert.equal(
        route.required.includes(key),
        contract.required.includes(key),
        route.name + '.' + key,
      )
    }
  }
}
