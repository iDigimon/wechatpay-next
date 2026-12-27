import { setImmediate as yieldToLoop } from 'node:timers/promises'
import { ResponseValidationError } from '../core/errors.js'
import type { Deadline } from '../core/deadline.js'
import { connectionFailure } from './failure.js'

export function discard(response: Response) {
  if (response instanceof Response) void response.body?.cancel().catch(() => {})
}

/** 共享读流时限。解压管道失败时也要唤醒仍在等待下一块的读取器。 */
export async function* readChunks(
  id: string,
  response: Response,
  d: Deadline,
  pipelineSignal?: AbortSignal,
) {
  const reader = response.body?.getReader()
  if (!reader) return
  const cancel = () => {
    void reader.cancel().catch(() => {})
  }
  pipelineSignal?.addEventListener('abort', cancel, { once: true })
  try {
    for (let reads = 0; ; reads++) {
      // 已缓冲的分块可能只产生微任务。即使一直读到空块也须让外部取消有机会执行。
      if (reads && reads % 256 === 0) await yieldToLoop()
      d.check()
      if (pipelineSignal?.aborted) return
      const part = await d.wait(reader.read())
      if (part.done) return
      if (part.value.byteLength) yield part.value
    }
  } catch (error) {
    d.check()
    if (error instanceof ResponseValidationError) throw error
    throw connectionFailure(id, error)
  } finally {
    pipelineSignal?.removeEventListener('abort', cancel)
    cancel()
    reader.releaseLock()
  }
}

export async function readBody(
  id: string,
  response: Response,
  d: Deadline,
  limit = 2 * 1024 * 1024,
) {
  const length = response.headers.get('content-length')
  if (
    (response.headers.get('content-encoding') ?? 'identity').toLowerCase() !== 'identity' ||
    (length !== null && (!/^\d{1,16}$/.test(length) || Number(length) > limit))
  ) {
    discard(response)
    throw new ResponseValidationError(id)
  }
  const parts: Uint8Array[] = []
  let size = 0
  for await (const chunk of readChunks(id, response, d)) {
    size += chunk.byteLength
    if (size > limit) throw new ResponseValidationError(id)
    parts.push(chunk)
  }
  if (length !== null && Number(length) !== size) throw new ResponseValidationError(id)
  return Buffer.concat(parts, size)
}
