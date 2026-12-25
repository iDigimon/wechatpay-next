export function callbackTypes(contracts) {
  const scenarios = [...new Set(contracts.map((c) => c.scenario))]
  const entries = scenarios.map((s) => {
    const types = contracts
      .filter((c) => c.scenario === s)
      .map(
        (c) =>
          `Notification<'${c.event}','${c.original}', Types.${c.model} & {${c.state}:'${c.value}'}>`,
      )
    return s + ': ' + types.join(' | ')
  })
  return `import type * as Types from './models.js'
 import type {Notification} from '../callbacks/envelope.js'
 export const events=${JSON.stringify(contracts)} as const
 export interface EventMap {${entries.join('\n')}}`
}
