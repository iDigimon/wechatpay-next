/** SDK 统一错误，不附带请求、原始响应或底层错误对象。 */
export class WeChatPayError extends Error {
  constructor(
    readonly operation: string,
    message: string,
  ) {
    super(message)
    this.name = new.target.name
  }
}
const configMessages = {
  invalid_configuration: '配置项不合法',
  invalid_key: '密钥或证书不合法',
  missing_app_id: '请配置当前操作所需的 appId',
  invalid_transport: '传输实现需要提供 send 方法',
  unknown_field: '配置中有未声明的字段',
}
export class ConfigurationError extends WeChatPayError {
  constructor(
    operation: string,
    readonly field = operation,
    readonly code: keyof typeof configMessages = 'invalid_configuration',
  ) {
    super(operation, configMessages[code])
  }
}
export class PermissionError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '当前身份不适用')
  }
}
export class RequestValidationError extends WeChatPayError {
  constructor(
    operation: string,
    readonly field: string,
    readonly code: 'invalid_value' | 'unknown_field' | 'invalid_combination' = 'invalid_value',
  ) {
    super(operation, code === 'unknown_field' ? '请求中有未声明的字段' : '请求参数不合法')
  }
}
export class SignatureError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '微信支付签名验证失败')
  }
}
export class SigningError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, operation === 'x402.preorder' ? '开发者签名失败' : '商户签名失败')
  }
}
export class ResponseValidationError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '微信支付响应不符合契约')
  }
}
export class HTTPError extends WeChatPayError {
  constructor(
    operation: string,
    readonly status: number,
    readonly requestId?: string,
  ) {
    super(operation, '微信支付 HTTP 请求失败')
  }
}
/** 仅对验签通过的微信支付业务错误开放 code，不透传 message 和 detail。 */
export class APIError extends WeChatPayError {
  constructor(
    operation: string,
    readonly status: number,
    readonly code: string,
    readonly requestId?: string,
  ) {
    super(operation, '微信支付返回业务错误')
  }
}
export class ConnectionError extends WeChatPayError {
  constructor(
    operation: string,
    readonly retryable = false,
  ) {
    super(operation, '传输失败，写操作请先核实结果，避免重复提交')
  }
}
export class AbortError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '调用已取消')
  }
}
export class TimeoutError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '请求超时，写操作请先核实结果，避免重复提交')
  }
}
export class CallbackError extends WeChatPayError {
  constructor(
    readonly code: 'INPUT' | 'SIGNATURE' | 'ENVELOPE' | 'DECRYPTION' | 'RESOURCE',
    operation: 'notifications.parse' | 'v2.notifications.parse' = 'notifications.parse',
  ) {
    super(operation, '通知校验失败')
  }
}
