# 离线预期

样例于 2026-12-25 对照微信支付普通商户与服务商接口编写，URL 见 spec 和公开 API 索引。所有标识、金额和密钥均为合成数据，测试密钥公开且不具备商户权限。请勿在生产环境使用。打包时排除整个测试目录。

- `contracts.jsonl` 独立列出路径、身份、认证、应答与重试。`routes.jsonl` 的 default 是基准场景，另覆盖小程序和按交易号退款。成功与失败正文在测试端签名，错误消息为合成文本。
- `vectors.json` 和 `frontend.jsonl` 使用 Python cryptography 50.0.0 独立生成。RSA 2048 位测试密钥，PKCS#1 v1.5 与 SHA-256。按[请求签名](https://pay.wechatpay.cn/doc/v3/merchant/4012365337)、[JSAPI](https://pay.wechatpay.cn/doc/v3/merchant/4012791857)和[小程序](https://pay.wechatpay.cn/doc/v3/merchant/4012791898)分别构造带末尾 LF 的 UTF-8 串。固定时间、随机数、签名原文和 Base64 签名均可独立核对。
- `callback_samples.jsonl` 中的 raw 是 Python 序列化的原始通知。按[支付通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791861)与[退款通知](https://pay.wechatpay.cn/doc/v3/merchant/4012791865)，用 AESGCM.encrypt 生成含 16 字节认证标签的密文，对时间戳、随机串、原文三行签名。invalidRaw 只多一个空格。该差异必须使验签失败。无关联数据的场景按空字节处理。
- 两种查单的 [微信支付订单号](https://pay.wechatpay.cn/doc/v3/merchant/4012791858) 与 [商户订单号](https://pay.wechatpay.cn/doc/v3/merchant/4012791859) 规则不同。前者返回 scene_info 时要求 device_id，后者可缺失。未支付响应允许缺少付款信息。退款与查单均要求恰好一个原订单标识。对照 SDK 不替代接口依据。

- 服务商请求以服务商身份签名，两种查单的查询串都含 `sp_mchid`、`sub_mchid`。退款申请在正文传 `sub_mchid`，退款查询在查询串传。调起向量使用子商户 AppID 和服务商测试私钥。[支付](https://pay.wechatpay.cn/doc/v3/partner/4012085146)和[退款](https://pay.wechatpay.cn/doc/v3/partner/4012085298)回调使用独立 nonce，同名事件分别验证场景和商户身份。

- `v3-resources.jsonl` 独立列出 V3 响应与通知的模型、分类和关键字段的必填性。
- `v2-contracts.jsonl` 单独维护 21 个操作的路径、字段注入、证书、签名和必填响应字段，禁止从生成路由反向生成。生成检查与 `tests/v2-helpers.ts` 的路由样例共用预期路径和证书要求。`tests/contracts/v2.test.ts` 对每个成功样例逐项删除必填字段，并在需要时重新签名。
- V2 [签名向量](https://pay.wechatpay.cn/doc/v2/merchant/4011985891)在 `tests/unit/v2.test.ts`。测试端独立构造签名和退款密文，通知用例在 `tests/unit/v2-notifications.test.ts`。`tests/transport/v2.test.ts` 在本地 HTTPS 回环服务上检查客户端证书隔离。

这些文件只作为测试预期。构建、测试和验包无需 Python 或外部商户服务。
