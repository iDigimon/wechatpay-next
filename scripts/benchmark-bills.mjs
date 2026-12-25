import { setImmediate as nextTurn } from 'node:timers/promises'
import { validateV2Bill } from 'wechatpay-next/v2'

// 使用已构建的 SDK，计时和内存采样均不含构造样本的过程。
function sample(count) {
  const rows = [
    '记账时间,微信支付业务单号,资金流水单号,业务名称,业务类型,收支类型,收支金额（元）,账户结余（元）,资金变更提交申请人,备注,业务凭证号',
  ]
  for (let i = 0; i < count; i++)
    rows.push(`2026-12-01 01:00:00,WX${i},A${i},交易,交易,收入,1.00,${i + 1}.00,system,,T${i}`)
  rows.push(
    '资金流水总笔数,收入笔数,收入金额,支出笔数,支出金额',
    `${count},${count},${count}.00,0,0.00`,
  )
  return Buffer.from(rows.join('\n'))
}

await validateV2Bill('fundFlow', sample(1000))
const bytes = sample(100_000)
console.log(process.version, '100000 条资金流水', bytes.length, '字节')
for (let run = 1; run <= 3; run++) {
  globalThis.gc?.()
  await nextTurn()
  const startRss = process.memoryUsage.rss()
  let peak = startRss
  const measure = () => {
    peak = Math.max(peak, process.memoryUsage.rss())
  }
  const timer = setInterval(measure, 10)
  try {
    const start = performance.now()
    const firstTurn = nextTurn().then(() => performance.now() - start)
    await validateV2Bill('fundFlow', bytes)
    const elapsed = performance.now() - start
    measure()
    console.log({
      run,
      elapsedMs: elapsed.toFixed(1),
      firstImmediateMs: (await firstTurn).toFixed(1),
      sampledPeakRssMiB: (peak / 1024 ** 2).toFixed(1),
      rssIncreaseMiB: ((peak - startRss) / 1024 ** 2).toFixed(1),
    })
  } finally {
    clearInterval(timer)
  }
}
