import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import WeChatPay, { APIPromise } from '../../src/index.js'
import { config, query, reply, unpaid } from '../helpers.js'

test('公开的 Promise 静态方法与拒绝分支不会产生额外的未处理拒绝', () => {
  const result = spawnSync(
    process.execPath,
    [
      '--unhandled-rejections=strict',
      '--import',
      'tsx',
      '--import',
      './tests/guard.mjs',
      '--input-type=module',
      '-e',
      `
      import assert from 'node:assert/strict'
      import { APIPromise as P } from './src/index.ts'
      assert.deepEqual(await P.all([]), [])
      assert.equal(await P.resolve('a'), 'a')
      assert.equal(await P.race([1,2]),1)
      assert.equal(await P.any([P.reject('x'),2]),2)
      assert.deepEqual(await P.allSettled([P.reject('x')]),[{status:'rejected', reason:'x'}])
      const {promise,resolve}=P.withResolvers()
      resolve(5)
      assert.equal(await promise,5)
      if(P.try) assert.equal(await P.try(()=>4),4)
      const failure = new Error('expected')
      await assert.rejects(new P(Promise.reject(failure)).withResponse(),failure)
      await assert.rejects(P.reject(failure).finally(()=>{}),failure)
      assert(!(P.resolve(1) instanceof P))
    `,
    ],
    { encoding: 'utf8' },
  )
  assert.equal(result.status, 0, result.stderr)
})
test('请求仍是 APIPromise，链式调用和元数据共享同一执行', async () => {
  let calls = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(unpaid)
      },
    },
  })
  const p = client.pay.transactions(query)
  assert(p instanceof APIPromise)
  const chained = p.then((x) => x.trade_state).finally(() => {})
  assert(!(chained instanceof APIPromise))
  const [a, b, c] = await Promise.all([p, p.withResponse(), chained])
  assert.equal(a, b.data)
  assert.equal(c, 'NOTPAY')
  assert.equal(calls, 1)
})
