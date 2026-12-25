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
export class ConfigurationError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '商户配置或密钥不合法')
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
  ) {
    super(operation, '请求参数不合法')
  }
}
export class SignatureError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '微信支付签名验证失败')
  }
}
export class SigningError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '商户签名失败')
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
    super(operation, '微信支付拒绝了请求')
  }
}
export class ConnectionError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '网络连接中断，写操作请按原单号查询')
  }
}
export class AbortError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '调用已取消')
  }
}
export class TimeoutError extends WeChatPayError {
  constructor(operation: string) {
    super(operation, '请求超时，写操作请按原单号查询')
  }
}
export class CallbackError extends WeChatPayError {
  constructor(readonly code: 'INPUT' | 'SIGNATURE' | 'ENVELOPE' | 'DECRYPTION' | 'RESOURCE') {
    super('notifications.parse', '通知校验失败')
  }
}
