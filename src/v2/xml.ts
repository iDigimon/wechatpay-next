import { SaxesParser } from 'saxes'

export type Fields = Record<string, string>
export const xmlLimit = 2 * 1024 * 1024
const fieldName = /^[A-Za-z_][A-Za-z0-9_]{0,127}$/
function invalid(): never {
  throw new Error('Invalid V2 XML')
}

export function encodeXml(fields: Fields) {
  const parts = ['<xml>']
  for (const [name, value] of Object.entries(fields)) {
    if (
      !fieldName.test(name) ||
      /[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(value)
    )
      invalid()
    // 上报明细按协议放在 CDATA 中。拆开结束标记，保证解析结果与签名原文一致。
    const escaped =
      name === 'trades'
        ? '<![CDATA[' + value.replaceAll(']]>', ']]]]><![CDATA[>') + ']]>'
        : value
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('\r', '&#13;')
    parts.push('<' + name + '>' + escaped + '</' + name + '>')
  }
  const bytes = Buffer.from(parts.join('') + '</xml>')
  if (bytes.length > xmlLimit) invalid()
  return bytes
}

/** 只接受扁平字段。普通红包查询额外允许 hblist/hbinfo 列表。 */
export function parseXml(bytes: Uint8Array, root: 'xml' | 'root' = 'xml', allowList = false) {
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > xmlLimit) invalid()
  const input = new TextDecoder('utf8', { fatal: true }).decode(bytes)
  const parser = new SaxesParser()
  const fields: Fields = {}
  let hblist: Fields[] | undefined
  let current = fields
  let leaf: string | undefined
  let depth = 0,
    nodes = 0
  parser.on('doctype', invalid)
  parser.on('processinginstruction', invalid)
  parser.on('comment', invalid)
  parser.on('xmldecl', ({ encoding, version }) => {
    if (version !== '1.0' || (encoding && !/^utf-?8$/i.test(encoding))) invalid()
  })
  parser.on('opentag', ({ name, attributes }) => {
    if (
      ++nodes > 4096 ||
      Object.keys(attributes).length ||
      leaf ||
      !fieldName.test(name) ||
      Object.hasOwn(Object.prototype, name)
    )
      invalid()
    depth++
    if (depth === 1) {
      if (name !== root) invalid()
    } else if (allowList && depth === 2 && name === 'hblist') {
      if (hblist) invalid()
      hblist = []
    } else if (depth === 3 && hblist && name === 'hbinfo') {
      current = {}
      hblist.push(current)
    } else if (depth === 2 || depth === 4) {
      if (Object.hasOwn(current, name)) invalid()
      current[name] = ''
      leaf = name
    } else invalid()
  })
  function text(value: string) {
    if (leaf) current[leaf] += value
    else if (value.trim()) invalid()
  }
  parser.on('text', text)
  parser.on('cdata', text)
  parser.on('closetag', () => {
    leaf = undefined
    if (depth === 3) current = fields
    depth--
  })
  parser.write(input).close()
  if (!Object.keys(fields).length || (hblist && fields.sign !== undefined)) invalid()
  return { fields, hblist }
}
