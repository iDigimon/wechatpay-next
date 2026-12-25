import { ResponseValidationError } from '../core/errors.js'
import type { Deadline } from '../core/deadline.js'
import { connectionFailure } from './failure.js'

export function discard(response: Response) {
  void response.body?.cancel().catch(() => {})
}
export async function readBody(
  id: string,
  response: Response,
  d: Deadline,
  limit = 2 * 1024 * 1024,
) {
  const length = response.headers.get('content-length')
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > limit)) {
    discard(response)
    throw new ResponseValidationError(id)
  }
  const reader = response.body?.getReader()
  if (!reader) return Buffer.alloc(0)
  const parts: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const part = await d.wait(reader.read())
      if (part.done) break
      size += part.value.byteLength
      if (size > limit) throw new ResponseValidationError(id)
      parts.push(part.value)
    }
    return Buffer.concat(parts, size)
  } catch (error) {
    void reader.cancel().catch(() => {})
    d.check()
    if (error instanceof ResponseValidationError) throw error
    throw connectionFailure(id, error)
  } finally {
    reader.releaseLock()
  }
}
