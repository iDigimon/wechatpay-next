import assert from 'node:assert/strict'
import { join } from 'node:path'
import ts from 'typescript'

/**
 * 用有效的消费端代码检查已安装包的类型提示。
 * @param {string} dir
 * @param {'mts' | 'cts'} extension
 */
export function verifyEditor(dir, extension) {
  const file = join(dir, 'editor.' + extension)
  const imports =
    extension === 'mts'
      ? "import * as X from 'wechatpay-next/x402'\nimport * as SDK from 'wechatpay-next'\nimport * as C from 'wechatpay-next/callbacks'"
      : "import X = require('wechatpay-next/x402')\nimport SDK = require('wechatpay-next')\nimport C = require('wechatpay-next/callbacks')"
  const code = `${imports}
declare const developer: X.X402Client
declare const xInput: X.X402PreorderParams
developer.preorder(xInput, { timeout: 500 }).then(result402=>result402.payment_code)
declare const config: SDK.ClientOptions
declare const trust: C.NotificationConfig
declare const source: SDK.RefundSource
declare const promotion: SDK.Promotion
declare const selector: SDK.TransactionGetParams
declare const close: SDK.TransactionCloseParams
void [source.amount, promotion.amount, selector.out_trade_no, close.out_trade_no]
const app=new SDK.WeChatPay(config)
app.transactions({ transaction_id: 'TX' }).then(byId=>byId.transaction_id)
void app.transactions.close
declare const jsapiOrder: SDK.JsapiPrepayParams
app.transaction.jsapi(jsapiOrder).then(prepared=>prepared.prepay_id)
declare const h5Order: SDK.H5PrepayParams
app.transaction.h5(h5Order).then(redirect=>redirect.h5_url)
const call=app.transactions({ out_trade_no: 'X' }, { timeout: 500 })
call.withResponse().then(({data})=>data.trade_state)
app.bills.tradeBill({bill_date:'2026-10-01'})
app.bills.profitSharing({ bill_date:'2026-10-01' })
app.profitSharing.receivers.delete({ type:'MERCHANT_ID',account:'1900000123' })
app.profitSharing.returns.get({ out_return_no:'R1',out_order_no:'S1' })
void app.combineTransaction.native
app.combineTransactions({ combine_out_trade_no:'X' }).then(combined=>combined.sub_orders)
void app.combineTransactions.close
app.transferBatches.get({out_batch_no:'B1',need_query_detail:false}).then(batch=>batch.transfer_batch)
app.transferBatches.receipts.get({out_batch_no:'B1'}).then(batchFile=>batchFile.download_url)
app.frontend.chooseWXPay({prepay_id:'p'}).then(jsSdk=>jsSdk.timestamp)
app.transfers.get({ out_bill_no:'TR1' }).then(bill=>bill.state)
app.papay.notify({ contract_id:'123',estimated_amount:{ amount:75 } })
app.transfers.authorizations.get({ out_authorization_no:'AUTH1' })
app.transfers.receipts.get({ transfer_bill_no:'WX1' }).then(receipt=>receipt.download_url)
const confirmation=app.frontend.transfer({ channel:'jsapi', package_info:'AB+/=' })
void confirmation.package
const notify=new C.Notifications(trust)
notify.parse({scenario:'payment',rawBody:Buffer.alloc(0),headers:{}}).then(e=>e.plaintext.amount.total)
notify.parse({scenario:'transfer',rawBody:Buffer.alloc(0),headers:{}}).then(sent=>sent.plaintext.transfer_amount)
notify.parse({scenario:'transfer_authorization',rawBody:Buffer.alloc(0),headers:{}}).then(auth=>{
  if (auth.event_type==='MCHTRANSFER.AUTHORIZATION.CLOSED') return auth.plaintext.close_info.close_reason
  return auth.plaintext.authorization_id
})
const partner=new SDK.PartnerClient(config)
void partner.frontend.payment
void [app.refunds.create, partner.refunds.create]
partner.transactions({ sub_mchid: '123', transaction_id: 'TX' }).then(order=>order.sp_mchid)
notify.parse({scenario:'partner_payment',rawBody:Buffer.alloc(0),headers:{}}).then(ev=>ev.plaintext.sub_mchid)
partner.bills.profitSharing({ bill_date:'2026-10-01',sub_mchid:'123' })
partner.profitSharing.receivers.delete({ type:'MERCHANT_ID',account:'1900000123',sub_mchid:'123' })
partner.profitSharing.returns.get({ out_return_no:'R1',out_order_no:'S1',sub_mchid:'123' })
partner.profitSharing.merchantConfigs({ sub_mchid:'123' }).then(ratio=>ratio.max_ratio)
partner.media.upload({ filename:'proof.jpg',file:new Uint8Array(1) }).then(upload=>upload.media_id)
partner.banks.branches({ bank_alias_code:'1000009561',city_code:110100,limit:10 }).then(branches=>branches.count)
partner.subMerchants.applications.get({ business_code:'TEST123' }).then(sub=>sub.applyment_state)
partner.subMerchants.settlement.get({ sub_mchid:'123' }).then(account=>account.verify_result)
const platform = new SDK.PartnerClient({...config,partnerType:'platform'})
app.marketing.favor.stocks.get({ stock_id:'9999',stock_creator_mchid:'123' }).then(s=>s.stock_id)
void partner.marketing.favor.stocks.items
partner.marketing.favor.flows.useFlow({stock_id:'9999'}).then(f=>partner.marketing.favor.flows.download(f))
app.marketing.media.imageUpload({ filename:'demo.png',file:new Uint8Array(1) }).then(r=>r.media_url)
partner.marketing.partnerships.build({ idempotency_key:'part01',partner:{type:'MERCHANT',merchant_id:'123'},authorized_data:{business_type:'FAVOR_STOCK',stock_id:'990'} }).then(r=>r.state)
app.marketing.busiFavor.coupons.get({ coupon_code:'CODE',appid:'wxA',openid:'op1' }).then(c=>c.coupon_state)
partner.businessCircle.getAuthorization({ sub_mchid:'123',appid:'wxA',openid:'op1' })
partner.marketing.goldPlan.changeGoldPlanStatus({sub_mchid:'100',operation_type:'OPEN'})
partner.marketing.deliveryPlans.list({brand_id:'123'}).then(r=>r.plan_list?.[0]?.plan_id)
partner.marketing.deliveryPlans.callbacks.set({notify_url:'https://example.com/cb'})
partner.marketing.productCoupons.get({brand_id:'123',product_coupon_id:'p1'}).then(r=>r.usage_mode)
partner.invoice.merchants.checkStatus({sub_mchid:'1900000109'})
void partner.invoice.titles.titleUrl
partner.invoice.applications.get({sub_mchid:'1900000109',fapiao_apply_id:'INV01'})
partner.invoice.files.get({sub_mchid:'1900000109',fapiao_apply_id:'INV01'})
declare const downloadOptions: SDK.InvoiceDownloadOptions
downloadOptions.maxDownloadBytes
app.medical.orders.get({mix_trade_no:'M1'}).then(r=>r.med_ins_pay_status)
partner.medical.orders.get({sub_mchid:'1900000002',out_trade_no:'TRADE1'}).then(r=>r.sub_appid)
declare const refundNotice: SDK.MedicalRefundNotifyParams
app.medical.refunds.notify(refundNotice)
partner.medical.refunds.notify({...refundNotice,sub_mchid:'1900000111'})
SDK.medicalPaymentLaunch({channel:'miniapp',mix_pay_type:'INSURANCE_ONLY',mix_trade_no:'M1'}).mixTradeNo
app.payScore.orders.create
partner.payScore.refunds.create({sub_mchid:'1111',transaction_id:'WX123456',out_refund_no:'R1234',amount:{refund:1,total:1}})
app.mobilePlus.contracts.presign
partner.mobilePlus.orders.get
app.parking.orders.get
partner.parking.reminders.applications.create
platform.parking.reminders.parkingFee({out_serial_number:'P1'}).then(r=>r.parking_state)
SDK.payScoreConfirmLaunch({channel:'miniapp',package:'token'})
declare const parkingFee:C.ParkingFeeConfig
new C.ParkingFeeResponder(parkingFee).respond({headers:{},rawBody:Buffer.alloc(0)},event=>({code:'FAIL',message:event.plaintext.out_serial_number}))
partner.marketing.productCoupons.stocks.associatedStores
partner.marketing.productCoupons.media.uploadImage
partner.marketing.productCoupons.stockBundles
partner.marketing.productCoupons.users.confirm
partner.marketing.productCoupons.userBundles.preSendCouponBundle
partner.marketing.productCoupons.imageTasks.get({brand_id:'123',task_id:'task_01',image_generation_type:'CUT_OUT'})
SDK.productCouponReceiveLaunch({token:'token_1'})
SDK.productCouponUseLaunch({couponCode:'CODE',stockId:'1',authState:'verified'})
partner.brand.applications.get({business_code:'brand_001'})
partner.brand.authorities.get({brand_id:'123'})
partner.brand.stores.get({brand_id:'123',store_id:'100'})
partner.brand.cards.links.get({brand_id:'123',business_code:'link1'})
partner.brand.profitSharing.brandConfigs({brand_mchid:'1001'}).then(r=>r.max_ratio)
partner.brand.profitSharing.returns.get({sub_mchid:'1002',out_return_no:'R1',order_id:'S1'})
partner.brand.members.preAuthTokens.create({brand_id:'123',card_id:'C1',openid:'op1'}).then(SDK.brandMemberLaunch)
partner.brand.members.userCards.list({brand_id:'123',openid:'op1',offset:0,limit:10})
partner.brand.members.points
partner.brand.members.cards
partner.brand.members.feeds
app.marketing.memberCards.setRights({card_id:'C1',code:'C2',out_request_no:'R01',bonus_value:1})
SDK.brandMemberAttach({card_id:'C1',cell:'1_400'})
app.smartGuide.guides.update({ guide_id:'A1',name:'张三' })
notify.parse({scenario:'partner_favor_use',rawBody:Buffer.alloc(0),headers:{}}).then(ev=>ev.plaintext.stock_id)
notify.acknowledgeBusinessCircle()
platform.ecommerce.withdrawals.subMerchants.get({ sub_mchid:'123',out_request_no:'WD1' })
platform.ecommerce.withdrawals.dayEnd.create({ calculate_amount_type:'ONLY_DAY_END_BALANCE',sub_mchid:'123',out_request_no:'WD2' })
platform.ecommerce.overseas.create({ out_order_id:'O1',sub_mchid:'123',transaction_id:'TX1',amount:1,foreign_currency:'USD',goods_info:[{goods_name:'茶',goods_category:'饮品',goods_unit_price:1,goods_quantity:1}],seller_info:{oversea_business_name:'品牌',oversea_shop_name:'商店',seller_id:'S1'},payee_info:{payee_id:'P1'},express_info:{courier_number:'123',express_company_name:'物流'} })
platform.ecommerce.balances.subMerchants.endDayBalance({ date:'2026-11-04',sub_mchid:'123'}).then(r=>r.available_amount)
platform.ecommerce.withdrawals.get({withdraw_id:'W1'}).then(r=>r.status)
platform.ecommerce.bills.subMerchantFundFlow({ account_type:'ALL',bill_date:'2026-11-04',algorithm:'AEAD_AES_256_GCM'}).then(b=>platform.ecommerce.bills.download(b))
platform.ecommerce.overseas.availableAbroadAmounts({sub_mchid:'123',transaction_id:'TX1'}).then(r=>r.available_abroad_amount)
notify.parse({scenario:'partner_ecommerce_withdrawal',rawBody:Buffer.alloc(0),headers:{}}).then(ev=>ev.plaintext.withdraw_id)
platform.ecommerce.transaction.jsapi({sub_mchid:'123',out_trade_no:'ITEM11',description:'茶',amount:{total:20},notify_url:'https://test.example/notify',payer:{sp_openid:'O'}, settle_info:{profit_sharing:true,subsidy_amount:10}})
platform.ecommerce.transactions.close({ sub_mchid:'123',out_trade_no:'ITEM11' })
void platform.ecommerce.combineTransaction.jsapi
void platform.ecommerce.combineTransactions.close
platform.ecommerce.combineTransactions({ combine_out_trade_no:'TX0001' }).then(b=>b.sub_orders)
platform.ecommerce.profitSharing.amounts({ transaction_id:'TX1' }).then(r=>r.unsplit_amount)
partner.ecommerce.subsidies.create({ sub_mchid:'123',transaction_id:'TX1',amount:20,description:'补差' }).then(r=>r.subsidy_id)
platform.ecommerce.refunds.get({ sub_mchid:'123',out_refund_no:'R1' }).then(r=>r.amount.advance)
notify.parse({scenario:'partner_ecommerce_refund',rawBody:Buffer.alloc(0),headers:{}}).then(ev=>ev.plaintext.refund_account)
platform.ecommerce.applications.get({ out_request_no:'P001' }).then(item=>item.applyment_state)
platform.ecommerce.applications.revoke({ applyment_id:'9223372036854775807' })
const channelClient = new SDK.PartnerClient({...config,partnerType:'channel'})
channelClient.openingConfirmations.get({ business_code:'REVIEW_1' }).then(opening=>opening.applyment_state)
channelClient.openingConfirmations.getState({ sub_mchid:'123' }).then(confirmed=>confirmed.authorize_state)
app.marketing.payGifts.get({ activity_id:'ACT1' })
partner.marketing.payGifts.list({ offset:0,limit:10 })
partner.legacyViolationCallbacks.get({}).then(legacyAddress=>legacyAddress.notify_url)
partner.ecommerce.legacyCancellations.get({ out_apply_no:'C001' })
platform.ecommerce.legacyCancellations.withdrawals.get({ out_request_no:'W001' })
notify.forSubMerchant('123').parse({scenario:'partner_legacy_violation',rawBody:Buffer.alloc(0),headers:{}}).then(oldNotice=>oldNotice.plaintext.record_id)
platform.ecommerce.cancellations.get({ applyment_id:'C001' }).then(item=>item.cancel_state)
partner.ecommerce.cancellations.validateCancel({ sub_mchid:'123' }).then(item=>item.validate_result)
platform.ecommerce.subjects.listSubMerchants({ cert_number:'91110101MA00000001',organization_type:'SUBJECT_TYPE_ENTERPRISE' }).then(page=>page.data)
partner.ecommerce.subjectChanges.get({ merchant_code:'123',out_request_no:'A1' }).then(item=>item.state)
platform.subMerchants.verifications.get({ sub_mchid:'123',verification_id:'V1' }).then(check=>check.state)
partner.subMerchants.limitations.get({ sub_mchid:'123' }).then(limits=>limits.limited_functions)
app.complaints.list({ begin_date:'2026-10-01',end_date:'2026-10-02' }).then(page=>page.data)
app.complaints.notifications.create({ url:'https://example.test/complaints' }).then(address=>address.mchid)
app.complaints.images.upload({ filename:'proof.png',file:Buffer.alloc(1) })
app.complaints.response({ complaint_id:'C1',complainted_mchid:'123',response_content:'已联系' })
partner.complaints.get({ complaint_id:'C1' }).then(detail=>detail.complainted_mchid)
partner.complaints.notifications.delete({})
partner.complaints.images.download({ media_id:'abc' }).then(bytes=>bytes.byteLength)
partner.complaints.responseImmediateService({ complaint_id:'C1',complainted_mchid:'123',idempotent_id:'key1',message:{ blocks:[{type:'TEXT',text:{text:'回复'}}] } }).then(log=>log.log_id)
const imageId:string|undefined=SDK.complaintImageId('https://api.mch.weixin.qq.com/v3/merchant-service/images/abc')
notify.parse({scenario:'complaint',rawBody:Buffer.alloc(0),headers:{}}).then(complaint=>complaint.plaintext.complaint_id)
notify.parse({scenario:'partner_complaint',rawBody:Buffer.alloc(0),headers:{}}).then(alert=>alert.plaintext.action_type)
notify.forSubMerchant('123').parse({scenario:'partner_merchant_notify',rawBody:Buffer.alloc(0),headers:{}}).then(notice=>notice.plaintext.message_content.merchant_code)
notify.parse({scenario:'profitsharing',rawBody:Buffer.alloc(0),headers:{}}).then(direct=>direct.plaintext.receiver.account)
notify.parse({scenario:'partner_profitsharing',rawBody:Buffer.alloc(0),headers:{}}).then(shared=>shared.plaintext.receiver.account)
declare const v2config: SDK.V2ClientOptions
const v2=new SDK.PayV2Client(v2config)
v2.tools.shortUrl({ long_url:'weixin://wxpay/bizpayurl?pr=abc' }).then(link=>link.short_url)
v2.papay.queryContract({ contract_id:'123' }).then(agreement=>agreement.contract_state)
declare const miniPacket: SDK.V2Params<'mmpaymkttransfers.sendMiniProgramHb'>
declare const orderForBank: Omit<SDK.V2Params<'mmpaysptrans.payBank'>, 'public_key'>
v2.mmpaymkttransfers.sendMiniProgramHb(miniPacket).then(packet=>v2.frontend.redPacket(packet)).then(claim=>claim.paySign)
v2.risk.getPublicKey().then(key=>v2.mmpaysptrans.payBank({ public_key:key,...orderForBank }))
v2.mmpaysptrans.queryBank({ partner_trade_no:'BANK1234' }).then(payout=>payout.status)
v2.frontend.papay.jsapi({ plan_id:123,request_serial:'123',contract_code:'MEMBER1',contract_display_account:'A',notify_url:'https://shop.example/notify' })
v2.notifications.parse({scenario:'papay_contract',rawBody:Buffer.alloc(0)}).then(change=>change.change_type)
v2.notifications.parse({scenario:'papay_payment',rawBody:Buffer.alloc(0)}).then(debit=>debit.result_code)
v2.pay.profitSharingQuery({ transaction_id:'42000001',out_order_no:'S1' }).then(batch=>SDK.parseV2SharingReceivers(batch))
v2.pay.profitSharingRemoveReceiver({ receiver:{type:'MERCHANT_ID',account:'1900000109'} })
v2.pay.profitSharingReturnQuery({ out_order_no:'S1',out_return_no:'R1' }).then(reversal=>reversal.result)
v2.pay.orderQuery({ out_trade_no: 'TEST1234' }).then(result=>result.trade_state)
declare const v2Refund: SDK.V2Params<'secapi.pay.refund'>
v2.secapi.pay.refund(v2Refund)
void v2.mmpaymkttransfers.promotion.payWwSpTrans2Pocket
void v2.cgiBin.mch.customs.customDeclareOrder
void v2.cgiBin.mch.newCustoms.customDeclareRedeclare
void v2.payitil.report
void v2.face.getWxPayFaceAuthInfo
void SDK.V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey
declare const trial: SDK.V2SandboxClient
void trial.xdc.apiV2Sandbox.pay.microPay
void trial.xdc.apiV2Sandbox.secapi.pay.reverse
`
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    types: ['node'],
    strict: true,
    skipLibCheck: true,
  }
  const service = ts.createLanguageService({
    ...ts.sys,
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    getCompilationSettings: () => options,
    getCurrentDirectory: () => dir,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    getScriptFileNames: () => [file],
    getScriptVersion: (path) => (path === file ? String(code.length) : '1'),
    getScriptSnapshot(path) {
      const source = path === file ? code : ts.sys.readFile(path)
      if (source !== undefined) return ts.ScriptSnapshot.fromString(source)
    },
  })
  /** @param {string} prefix */
  function position(prefix) {
    const index = code.indexOf(prefix)
    assert.notEqual(index, -1, prefix)
    return index + prefix.length
  }
  /**
   * @param {string} prefix
   * @param {string[]} expected
   * @param {string[]} [excluded]
   */
  function completions(prefix, expected, excluded = []) {
    const list = service.getCompletionsAtPosition(file, position(prefix), {})?.entries ?? []
    const names = new Set(list.map((item) => item.name))
    for (const item of expected) assert(names.has(item), prefix + ' missing ' + item)
    for (const item of excluded) assert(!names.has(item), prefix + ' unexpected ' + item)
  }
  /**
   * @param {string} prefix
   * @param {RegExp} pattern
   */
  function hover(prefix, pattern) {
    const info = service.getQuickInfoAtPosition(file, position(prefix))
    assert.match(ts.displayPartsToString(info?.documentation), pattern, prefix)
  }
  try {
    assert.deepEqual(
      service.getSemanticDiagnostics(file).map((d) => d.messageText),
      [],
    )
    completions(
      'developer.',
      ['preorder', 'paymentRequired'],
      ['transaction', 'transactions', 'refunds'],
    )
    completions('developer.preorder(xInput, { ', ['timeout', 'signal'], ['maxRetries'])
    completions('result402=>result402.', ['payment_code'], ['expires_at'])
    hover('developer.', /预下单/)
    completions(
      'app.',
      [
        'transaction',
        'transactions',
        'refunds',
        'frontend',
        'combineTransaction',
        'combineTransactions',
        'profitSharing',
        'transferBatches',
        'transfers',
        'papay',
        'complaints',
        'security',
        'certificates',
        'bills',
      ],
      [
        'request',
        'media',
        'subMerchants',
        'banks',
        'brand',
        'ecommerce',
        'invoice',
        'openingConfirmations',
        'legacyViolationCallbacks',
      ],
    )
    const channels = ['native', 'jsapi', 'app', 'h5']
    for (const scope of ['app', 'platform.ecommerce']) {
      for (const resource of ['transaction', 'combineTransaction']) {
        completions(scope + '.' + resource + '.', channels, ['get', 'close'])
        completions(scope + '.' + resource + 's.', ['close'], ['get', ...channels])
      }
      completions(scope + '.combineTransactions({ ', ['combine_out_trade_no'], ['out_trade_no'])
    }
    completions('prepared=>prepared.', ['prepay_id'])
    completions('redirect=>redirect.', ['h5_url'])
    completions('app.transactions({ ', ['out_trade_no', 'transaction_id'], ['mchid'])
    completions("'X' }, { ", ['timeout', 'maxRetries', 'signal'])
    completions(
      'app.bills.',
      ['tradeBill', 'fundFlowBill', 'profitSharing', 'download', 'downloadToFile'],
      ['subMerchantFundFlowBill', 'trade', 'fundFlow'],
    )
    const sharing = ['amounts', 'get', 'create', 'receivers', 'returns']
    completions(
      'partner.',
      [
        'transaction',
        'transactions',
        'combineTransaction',
        'combineTransactions',
        'brand',
        'profitSharing',
        'bills',
        'media',
        'subMerchants',
        'banks',
        'complaints',
        'ecommerce',
        'openingConfirmations',
        'legacyViolationCallbacks',
      ],
      ['transfers', 'transferBatches', 'papay'],
    )
    completions(
      'channelClient.openingConfirmations.',
      ['get', 'getState', 'cancel', 'create'],
      ['upload'],
    )
    completions(
      'channelClient.openingConfirmations.get({ ',
      ['business_code', 'applyment_id'],
      ['channel_id', 'sub_mchid'],
    )
    completions(
      'opening=>opening.',
      ['applyment_state', 'qrcode_data', 'reject_param', 'reject_reason'],
      ['authorize_state'],
    )
    completions('confirmed=>confirmed.', ['authorize_state'], ['applyment_state'])
    hover('channelClient.openingConfirmations.', /开户意愿/)
    completions('app.marketing.payGifts.', [
      'get',
      'list',
      'create',
      'terminate',
      'goods',
      'merchants',
    ])
    completions(
      'partner.marketing.payGifts.list({ ',
      ['offset', 'activity_status'],
      ['sub_mchid', 'sp_mchid'],
    )
    completions('partner.marketing.payGifts.list({ offset:0,', ['limit', 'activity_name'])
    completions('partner.legacyViolationCallbacks.', ['get', 'remove'], ['create', 'update', 'set'])
    completions('legacyAddress=>legacyAddress.', ['notify_url'])
    completions(
      'partner.ecommerce.legacyCancellations.',
      ['get', 'create', 'upload', 'withdrawals'],
      ['validate'],
    )
    completions(
      'platform.ecommerce.legacyCancellations.withdrawals.get({ ',
      ['applyment_id', 'out_request_no'],
      ['out_apply_no'],
    )
    completions('oldNotice=>oldNotice.plaintext.', [
      'record_id',
      'sub_mchid',
      'risk_type',
      'punish_time',
    ])
    hover('app.marketing.payGifts.', /支付有礼/)
    hover('partner.legacyViolationCallbacks.', /违规通知/)
    hover('partner.ecommerce.legacyCancellations.', /注销/)
    completions('app.marketing.', ['favor', 'partnerships', 'busiFavor', 'media'])
    completions('app.marketing.media.', ['imageUpload'], ['upload'])
    completions('partner.marketing.favor.', ['flows', 'stocks', 'coupons', 'callbacks'])
    completions(
      'partner.marketing.favor.flows.',
      ['useFlow', 'refundFlow', 'download', 'downloadToFile'],
      ['use', 'refund'],
    )
    for (const client of ['app', 'partner']) {
      completions(
        client + '.marketing.favor.stocks.',
        ['create', 'get', 'list', 'merchants', 'items', 'start', 'pause', 'restart'],
        ['listMerchants', 'listItems'],
      )
    }
    completions('app.marketing.busiFavor.coupons.', ['get', 'list'], ['send'])
    completions('partner.marketing.partnerships.build({ ', ['idempotency_key'])
    completions('partner.businessCircle.', [
      'notifyPoints',
      'getAuthorization',
      'getPointsStatus',
      'syncParking',
    ])
    completions('app.smartGuide.guides.', ['create', 'list', 'update', 'assign'])
    completions('app.smartGuide.guides.update({ ', ['guide_id', 'mobile'], ['sub_mchid'])
    hover('partner.marketing.partnerships.', /Idempotency-Key/)
    hover('app.marketing.favor.stocks.', /批次/)
    completions('partner.invoice.', ['merchants', 'titles', 'templates', 'applications', 'files'])
    completions('partner.invoice.titles.', ['titleUrl'], ['getUrl'])
    completions(
      'partner.invoice.merchants.',
      ['getInviteUrl', 'listInvited', 'checkStatus', 'developmentConfig'],
      ['configure'],
    )
    completions(
      'partner.invoice.applications.',
      [
        'issueGeneral',
        'realEstateLeasing',
        'issueRefinedOil',
        'issuePassengerTransport',
        'insertCards',
        'reverse',
        'get',
      ],
      ['issueRealEstateLeasing', 'insert'],
    )
    completions('partner.invoice.files.', ['get', 'uploadFapiaoFile', 'download'], ['upload'])
    completions('downloadOptions.', ['timeout', 'signal', 'maxDownloadBytes'], ['maxRetries'])
    completions('app.medical.', ['orders', 'refunds'])
    completions('app.medical.orders.', ['create', 'get'])
    completions('partner.medical.refunds.', ['notify'])
    completions('app.payScore.orders.', ['create', 'get', 'cancel', 'complete', 'modify', 'sync'])
    completions('app.mobilePlus.contracts.', ['presign', 'get', 'getByOutContractNo', 'terminate'])
    completions('app.parking.', ['entries', 'services', 'orders', 'refunds'], ['reminders'])
    completions(
      'partner.parking.reminders.',
      ['applications', 'entry', 'exit', 'payment', 'extPayment', 'parkingLot', 'parkingFee'],
      ['getLot', 'queryFee'],
    )
    completions('partner.marketing.', ['goldPlan', 'deliveryPlans', 'productCoupons'])
    completions('app.marketing.', ['favor'], ['goldPlan', 'deliveryPlans', 'productCoupons'])
    completions(
      'partner.marketing.goldPlan.',
      [
        'changeGoldPlanStatus',
        'changeCustomPageStatus',
        'openAdvertisingShow',
        'closeAdvertisingShow',
        'setAdvertisingIndustryFilter',
      ],
      ['change', 'changeReceipt', 'openAds', 'closeAds', 'setIndustryFilters'],
    )
    completions('partner.marketing.deliveryPlans.', [
      'create',
      'list',
      'terminate',
      'update',
      'callbacks',
    ])
    completions('partner.marketing.productCoupons.', [
      'stocks',
      'stockBundles',
      'users',
      'userBundles',
      'create',
      'get',
      'deactivate',
      'update',
      'imageTasks',
      'callbacks',
      'media',
    ])
    completions('partner.marketing.productCoupons.media.', ['uploadImage'], ['upload'])
    completions(
      'partner.marketing.productCoupons.stocks.',
      ['associatedStores', 'uploadCouponCodes'],
      ['listStores', 'uploadCodes'],
    )
    completions(
      'partner.marketing.productCoupons.users.',
      ['send', 'confirm', 'get', 'use', 'return', 'list', 'preSendCoupon', 'deactivate'],
      ['preSend'],
    )
    completions(
      'partner.marketing.productCoupons.userBundles.',
      ['preSendCouponBundle'],
      ['preSend'],
    )
    hover('partner.marketing.deliveryPlans.', /投放计划/)
    hover('partner.marketing.productCoupons.', /商品券/)
    completions('partner.brand.', [
      'applications',
      'stores',
      'authorities',
      'cards',
      'members',
      'profitSharing',
    ])
    completions('partner.brand.applications.', ['cancelApplyment'], ['cancel'])
    completions(
      'partner.brand.cards.',
      ['create', 'cancelApplyment', 'get', 'publish', 'previewUrl', 'links'],
      ['cancel', 'preview'],
    )
    completions(
      'partner.brand.cards.links.',
      ['unbindCardLink', 'cancelApplyment'],
      ['unbind', 'cancel'],
    )
    completions('partner.brand.members.', [
      'userCards',
      'cards',
      'preAuthTokens',
      'feeds',
      'discountActivities',
      'points',
    ])
    completions('partner.brand.members.userCards.', [
      'get',
      'update',
      'list',
      'invalidate',
      'confirm',
      'importByOpenid',
    ])
    completions(
      'partner.brand.profitSharing.',
      [...sharing, 'finishOrder', 'brandConfigs'],
      ['merchantConfigs', 'maxRatio', 'remaining', 'unfreeze'],
    )
    completions('app.marketing.memberCards.', ['setRights'])
    hover('partner.brand.profitSharing.', /万分/)
    hover('partner.brand.members.preAuthTokens.', /预授权/)
    completions(
      'platform.ecommerce.balances.',
      ['get', 'dayEndBalance', 'subMerchants'],
      ['endDayBalance', 'dayEnd'],
    )
    completions(
      'platform.ecommerce.balances.subMerchants.',
      ['get', 'endDayBalance'],
      ['dayEndBalance', 'dayEnd'],
    )
    completions('platform.ecommerce.balances.subMerchants.endDayBalance({ ', [
      'date',
      'account_type',
    ])
    completions(
      'platform.ecommerce.withdrawals.',
      ['create', 'get', 'subMerchants', 'dayEnd'],
      ['dayEndBalance', 'endDayBalance'],
    )
    completions("platform.ecommerce.withdrawals.subMerchants.get({ sub_mchid:'123',", [
      'withdraw_id',
      'out_request_no',
    ])
    completions(
      'platform.ecommerce.withdrawals.dayEnd.create({ ',
      ['calculate_amount_type', 'reserve_amount'],
      ['amount'],
    )
    completions(
      'platform.ecommerce.overseas.',
      ['create', 'get', 'availableAbroadAmounts'],
      ['amounts', 'remaining'],
    )
    completions('platform.ecommerce.overseas.create({ ', ['out_order_id', 'presale_info'])
    completions(
      'platform.ecommerce.bills.',
      [
        'tradeBill',
        'fundFlow',
        'profitSharing',
        'withdrawalExceptions',
        'subMerchantFundFlow',
        'overseas',
        'download',
        'downloadToFile',
      ],
      ['trade'],
    )
    completions(
      'platform.ecommerce.bills.subMerchantFundFlow({ ',
      ['account_type', 'tar_type'],
      ['sub_mchid'],
    )
    hover('platform.ecommerce.bills.', /二级商户|交易账单/)
    completions('platform.ecommerce.', [
      'balances',
      'withdrawals',
      'bills',
      'overseas',
      'applications',
      'subjects',
      'cancellations',
      'subjectChanges',
      'transaction',
      'transactions',
      'combineTransaction',
      'combineTransactions',
      'profitSharing',
      'subsidies',
      'refunds',
    ])
    completions(
      'platform.ecommerce.profitSharing.',
      [...sharing, 'finishOrder'],
      ['maxRatio', 'merchantConfigs', 'brandConfigs', 'remaining', 'unfreeze'],
    )
    completions('partner.ecommerce.subsidies.', ['create', 'return', 'cancel'])
    completions(
      'platform.ecommerce.refunds.',
      ['get', 'apply', 'returnAdvance', 'getReturnAdvance', 'applyAbnormalRefund'],
      ['create', 'applyAbnormal'],
    )
    completions('platform.ecommerce.refunds.get({ ', ['sub_mchid'], ['sp_mchid'])
    completions(
      "platform.ecommerce.refunds.get({ sub_mchid:'123',",
      ['refund_id', 'out_refund_no'],
      ['sp_mchid'],
    )
    hover('partner.ecommerce.subsidies.', /补差/)
    completions('platform.ecommerce.applications.', ['get', 'create', 'revoke'])
    completions(
      'platform.ecommerce.applications.get({ ',
      ['out_request_no', 'applyment_id'],
      ['business_code'],
    )
    completions('platform.ecommerce.applications.revoke({ ', ['out_request_no', 'applyment_id'])
    completions(
      'partner.ecommerce.cancellations.',
      ['validateCancel', 'create', 'get'],
      ['validate'],
    )
    completions('partner.ecommerce.cancellations.validateCancel({ ', ['sub_mchid'], ['mchid'])
    completions('platform.ecommerce.cancellations.get({ ', ['out_request_no', 'applyment_id'])
    completions('platform.ecommerce.subjects.listSubMerchants({ ', [
      'cert_number',
      'limit',
      'offset',
    ])
    completions('partner.ecommerce.subjectChanges.', ['get', 'create', 'revoke'])
    completions('partner.ecommerce.subjectChanges.get({ ', ['merchant_code', 'apply_id'])
    hover('platform.ecommerce.applications.', /二级商户/)
    hover('platform.ecommerce.subjects.', /主体/)
    completions('partner.media.', ['upload', 'videoUpload'], ['uploadVideo'])
    completions('partner.media.upload({ ', ['filename'], ['sha256', 'meta'])
    completions("partner.media.upload({ filename:'proof.jpg',", ['file'])
    completions('upload=>upload.', ['media_id'])
    completions(
      'partner.banks.',
      ['personalBanking', 'corporateBanking', 'branches'],
      ['listPersonal', 'listCorporate', 'listBranches', 'personal', 'corporate'],
    )
    completions('partner.banks.branches({ ', ['bank_alias_code', 'offset'])
    completions("partner.banks.branches({ bank_alias_code:'1000009561',", ['city_code'])
    completions("partner.banks.branches({ bank_alias_code:'1000009561',city_code:110100,", [
      'limit',
    ])
    completions('branches=>branches.', ['bank_alias_code', 'count', 'total_count', 'data'])
    completions('partner.subMerchants.', [
      'applications',
      'settlement',
      'limitations',
      'verifications',
    ])
    completions('partner.subMerchants.applications.', ['create', 'get'])
    completions('partner.subMerchants.applications.get({ ', ['business_code', 'applyment_id'])
    completions('sub=>sub.', ['applyment_state', 'applyment_id', 'sub_mchid'])
    completions(
      'partner.subMerchants.settlement.',
      ['get', 'modifySettlement', 'getApplication'],
      ['modify'],
    )
    completions('partner.subMerchants.settlement.get({ ', ['sub_mchid', 'account_number_rule'])
    completions('account=>account.', ['account_number', 'verify_result', 'verify_fail_reason'])
    completions('platform.subMerchants.verifications.', ['create', 'get'])
    completions('platform.subMerchants.verifications.get({ ', ['sub_mchid'])
    completions("platform.subMerchants.verifications.get({ sub_mchid:'123',", ['verification_id'])
    completions('check=>check.', ['verification_id', 'state', 'fail_reason'])
    completions('partner.subMerchants.limitations.', ['get'])
    completions('partner.subMerchants.limitations.get({ ', ['sub_mchid'], ['mchid', 'sp_mchid'])
    completions('limits=>limits.', ['mchid', 'limited_functions', 'recovery_specifications'])
    for (const client of ['app', 'partner']) {
      completions(
        client + '.complaints.',
        [
          'list',
          'get',
          'negotiationHistorys',
          'notifications',
          'response',
          'responseImmediateService',
          'complete',
          'updateRefundProgress',
          'images',
        ],
        ['listHistory', 'history', 'respond', 'respondImmediate'],
      )
      completions(client + '.complaints.notifications.', ['create', 'get', 'update', 'delete'])
      completions(client + '.complaints.images.', ['upload', 'download'], ['uploadVideo'])
    }
    completions(
      'app.complaints.list({ ',
      ['begin_date', 'limit', 'offset', 'complainted_mchid'],
      ['sub_mchid'],
    )
    completions('page=>page.', ['data', 'limit', 'offset', 'total_count'])
    completions('app.complaints.notifications.create({ ', ['url'], ['mchid'])
    completions('address=>address.', ['mchid', 'url'])
    completions('app.complaints.images.upload({ ', ['filename'], ['sha256'])
    completions('app.complaints.response({ ', [
      'complaint_id',
      'response_images',
      'jump_url',
      'mini_program_jump_info',
    ])
    completions('partner.complaints.get({ ', ['complaint_id'], ['complainted_mchid', 'sub_mchid'])
    completions('detail=>detail.', [
      'complaint_id',
      'complainted_mchid',
      'complaint_state',
      'need_immediate_service',
    ])
    completions('partner.complaints.images.download({ ', ['media_id'], ['url'])
    completions(
      'partner.complaints.responseImmediateService({ ',
      ['complaint_id'],
      ['response_content'],
    )
    completions(
      "partner.complaints.responseImmediateService({ complaint_id:'C1',complainted_mchid:'123',",
      ['idempotent_id'],
    )
    completions('log=>log.', ['log_id'])
    completions('complaint.plaintext.', ['complaint_id', 'action_type'], ['sub_mchid'])
    completions('alert.plaintext.', ['complaint_id', 'action_type'], ['complainted_mchid'])
    completions('notice.plaintext.', ['message_content', 'topic_name'])
    completions('notice.plaintext.message_content.', [
      'merchant_code',
      'business_code',
      'business_state',
    ])
    completions('app.papay.', ['notify'])
    completions('app.papay.notify({ ', ['contract_id'], ['mchid', 'appid', 'sub_mchid'])
    completions("app.papay.notify({ contract_id:'123',", ['estimated_amount'])
    hover('app.papay.', /预扣费/)
    completions('app.transferBatches.', ['get', 'getDetail', 'create', 'receipts'])
    completions('app.transferBatches.receipts.', [
      'get',
      'apply',
      'getDetail',
      'applyDetail',
      'download',
      'downloadToFile',
    ])
    completions('batch=>batch.', ['transfer_batch', 'transfer_detail_list'])
    completions(
      'jsSdk=>jsSdk.',
      ['timestamp', 'nonceStr', 'package', 'paySign', 'signType'],
      ['timeStamp', 'appId'],
    )
    hover('batchFile=>batchFile.', /10 分钟/)
    completions(
      'app.transfers.',
      [
        'create',
        'get',
        'cancel',
        'preTransferWithAuthorization',
        'transfer',
        'authorizations',
        'receipts',
      ],
      ['createWithAuthorization', 'createAuthorized'],
    )
    completions('app.transfers.authorizations.', ['create', 'get', 'close'])
    completions('app.transfers.receipts.', ['apply', 'get', 'download', 'downloadToFile'])
    completions(
      'app.transfers.get({ ',
      ['out_bill_no', 'transfer_bill_no'],
      ['mch_id', 'sub_mchid'],
    )
    completions(
      'app.transfers.authorizations.get({ ',
      ['out_authorization_no', 'is_display_authorization'],
      ['authorization_id'],
    )
    completions('app.transfers.receipts.get({ ', ['out_bill_no', 'transfer_bill_no'])
    completions('bill=>bill.', ['mch_id', 'transfer_bill_no', 'state', 'transfer_amount'])
    completions('receipt=>receipt.', ['state', 'hash_type', 'hash_value', 'download_url'])
    completions('app.frontend.', ['payment', 'transfer'])
    completions('partner.frontend.', ['payment'], ['transfer'])
    completions(
      "app.frontend.transfer({ channel:'jsapi', ",
      ['package_info'],
      ['prepay_id', 'appId', 'mchId'],
    )
    completions('confirmation.', ['appId', 'mchId', 'package'], ['then', 'paySign'])
    completions("notify.parse({scenario:'", [
      'medical_payment',
      'partner_medical_payment',
      'partner_invoice_title',
      'partner_invoice_issue',
      'partner_invoice_insert',
      'partner_invoice_reverse',
      'partner_invoice_discard',

      'pay_score_order',
      'partner_mobile_plus_contract',
      'parking_payment',
      'partner_parking_fee',
      'payment',
      'transfer',
      'transfer_authorization',
      'partner_merchant_notify',
      'partner_legacy_violation',
      'complaint',
      'partner_complaint',
    ])
    completions('sent.plaintext.', ['mch_id', 'state', 'transfer_amount', 'openid'], ['sub_mchid'])
    completions('auth.plaintext.', ['appid', 'state', 'authorization_id', 'close_info'], ['mch_id'])
    completions('auth.plaintext.close_info.', ['close_reason', 'close_time'])
    completions(
      'app.profitSharing.',
      [...sharing, 'unfreeze'],
      ['remaining', 'maxRatio', 'merchantConfigs', 'brandConfigs', 'finishOrder'],
    )
    completions(
      'partner.profitSharing.',
      [...sharing, 'unfreeze', 'merchantConfigs'],
      ['brandConfigs', 'finishOrder', 'maxRatio', 'remaining'],
    )
    for (const client of ['app', 'partner']) {
      completions(
        client + '.refunds.',
        ['create', 'get', 'applyAbnormalRefund'],
        ['apply', 'applyAbnormal'],
      )
      completions(client + '.profitSharing.receivers.', ['add', 'delete'])
      completions(client + '.profitSharing.returns.', ['create', 'get'])
      const query = client + '.profitSharing.returns.get({ '
      completions(query, ['out_return_no'], ['order_id'])
      completions(query + "out_return_no:'R1',", ['out_order_no'], ['order_id'])
    }
    completions(
      'partner.bills.',
      ['profitSharing', 'subMerchantFundFlowBill', 'tradeBill', 'fundFlowBill'],
      ['subMerchantFundFlow', 'trade', 'fundFlow'],
    )
    completions('app.bills.profitSharing({ ', ['bill_date', 'tar_type'], ['sub_mchid'])
    completions('partner.bills.profitSharing({ ', ['bill_date', 'tar_type'])
    completions("partner.bills.profitSharing({ bill_date:'2026-10-01',", ['sub_mchid'])
    completions('partner.profitSharing.merchantConfigs({ ', ['sub_mchid'], ['mchid'])
    completions('ratio=>ratio.', ['sub_mchid', 'max_ratio'])
    completions('direct.plaintext.', ['mchid', 'out_order_no', 'receiver'], ['sub_mchid'])
    completions(
      'shared.plaintext.',
      ['sp_mchid', 'sub_mchid', 'out_order_no', 'receiver'],
      ['mchid'],
    )
    completions('call.', ['withResponse', 'then'])
    completions('=>data.', ['trade_state', 'amount', 'out_trade_no'])
    completions('e.plaintext.', ['transaction_id', 'amount', 'payer'])
    completions('partner.transactions({ ', ['sub_mchid'], ['sp_mchid', 'mchid'])
    completions("sub_mchid: '123', ", ['out_trade_no', 'transaction_id'], ['sp_mchid', 'mchid'])
    completions('order=>order.', ['sp_mchid', 'sub_mchid', 'sp_appid', 'sub_appid'], ['mchid'])
    completions('ev.plaintext.', ['sp_mchid', 'sub_mchid', 'payer'])
    completions(
      'v2.',
      [
        'pay',
        'secapi',
        'tools',
        'payitil',
        'mmpaymkttransfers',
        'cgiBin',
        'face',
        'papay',
        'risk',
        'mmpaysptrans',
        'frontend',
        'notifications',
      ],
      [
        'v2',
        'transactions',
        'refunds',
        'bills',
        'work',
        'profitSharing',
        'bankTransfers',
        'redPackets',
        'reports',
        'customs',
      ],
    )
    completions('v2.risk.', ['getPublicKey'])
    completions('v2.mmpaysptrans.', ['payBank', 'queryBank'], ['getPublicKey', 'create', 'get'])
    completions(
      'v2.mmpaysptrans.payBank({ ',
      ['public_key', 'bank_code', 'bank_no', 'true_name', 'amount', 'partner_trade_no'],
      ['enc_bank_no', 'enc_true_name', 'sign', 'mch_id', 'appid'],
    )
    completions('payout=>payout.', [
      'bank_no_md5',
      'true_name_md5',
      'cmms_amt',
      'status',
      'payment_no',
    ])
    completions('v2.mmpaymkttransfers.', [
      'sendMiniProgramHb',
      'getHbInfo',
      'sendRedPack',
      'sendWorkWxRedPack',
      'queryWorkWxRedPack',
      'promotion',
    ])
    completions('v2.mmpaymkttransfers.promotion.', ['payWwSpTrans2Pocket', 'queryWwSpTrans2Pocket'])
    completions('v2.cgiBin.mch.customs.', ['customDeclareOrder', 'customDeclareQuery'])
    completions('v2.cgiBin.mch.newCustoms.', ['customDeclareRedeclare'])
    completions('v2.payitil.', ['report'])
    completions('v2.face.', ['getWxPayFaceAuthInfo'], ['getAuthInfo'])
    completions('claim=>claim.', ['timeStamp', 'nonceStr', 'package', 'signType', 'paySign'])
    hover('v2.risk.', /公钥/)
    hover('v2.mmpaymkttransfers.', /小程序红包/)
    completions(
      'v2.papay.',
      ['queryContract', 'preEntrustWeb', 'h5EntrustWeb', 'deleteContract'],
      ['get', 'preEntrust', 'h5', 'apply', 'terminate', 'contractOrder'],
    )
    completions('agreement=>agreement.', ['contract_id', 'contract_state', 'request_serial'])
    completions('v2.frontend.papay.', ['jsapi', 'miniapp', 'app', 'legacyApp'])
    completions('v2.frontend.papay.jsapi({ ', ['plan_id'], ['sign', 'timestamp', 'appid'])
    completions("v2.notifications.parse({scenario:'", ['papay_contract', 'papay_payment'])
    completions('change=>change.', ['change_type', 'contract_id'])
    completions('debit=>debit.', ['result_code', 'out_trade_no'])
    hover('v2.papay.', /查询签约/)
    completions('v2.tools.', ['shortUrl', 'authCodeToOpenId'])
    completions('v2.tools.shortUrl({ ', ['long_url'], ['mch_id', 'sign', 'appid'])
    completions('link=>link.', ['short_url', 'sign'])
    completions(
      'v2.pay.',
      [
        'unifiedOrder',
        'orderQuery',
        'closeOrder',
        'microPay',
        'refundQuery',
        'downloadBill',
        'downloadFundFlow',
        'profitSharingQuery',
        'profitSharingAddReceiver',
        'profitSharingRemoveReceiver',
        'profitSharingOrderAmountQuery',
        'profitSharingReturnQuery',
        'contractOrder',
        'papPayApply',
      ],
      ['prepay', 'refund', 'reverse', 'profitSharing'],
    )
    completions(
      'v2.secapi.pay.',
      [
        'reverse',
        'refund',
        'profitSharing',
        'multiProfitSharing',
        'profitSharingFinish',
        'profitSharingReturn',
      ],
      ['unifiedOrder', 'refundQuery'],
    )
    completions('v2.pay.profitSharingQuery({ ', ['transaction_id'], ['sub_mch_id', 'appid'])
    completions(
      "v2.pay.profitSharingQuery({ transaction_id:'42000001',",
      ['out_order_no'],
      ['sub_mch_id', 'appid', 'transaction_id'],
    )
    completions('reversal=>reversal.', ['result', 'return_no', 'return_amount'])
    hover('v2.tools.', /短链接/)
    hover('v2.pay.', /查询分账/)
    completions('SDK.V2SandboxClient.', ['xdc'], ['open'])
    completions('SDK.V2SandboxClient.xdc.apiV2GetSignKey.sign.', ['getSignKey'])
    completions('trial.', ['xdc'], ['micropay', 'get', 'reverse'])
    completions(
      'trial.xdc.apiV2Sandbox.pay.',
      ['microPay', 'orderQuery'],
      ['reverse', 'unifiedOrder'],
    )
    completions('trial.xdc.apiV2Sandbox.secapi.pay.', ['reverse'])
    completions(
      'v2.pay.orderQuery({ ',
      ['out_trade_no', 'transaction_id', 'sub_mch_id'],
      ['sign', 'mch_id'],
    )
    completions('result=>result.', ['out_trade_no', 'trade_state', 'sign'])
    hover('app.', /查单/)
    hover("'X' }, { ", /毫秒/)
    hover('call.', /复用/)
    hover('notify.', /验证/)
    hover('app.transfers.', /转账/)
    hover('sent.plaintext.', /分/)
    hover('ratio=>ratio.', /万分/)
    hover('limits=>limits.', /受限能力/)
    hover('app.complaints.notifications.create({ ', /HTTPS/)
    hover('complaint.plaintext.', /投诉单号/)
    hover('notice.plaintext.message_content.', /商户号/)
    hover('source.', /出资金额.*分/)
    hover('promotion.', /优惠券面额.*分/)
    hover('selector.', /二选一/)
    hover('close.', /^商户订单号。$/)
  } finally {
    service.dispose()
  }
}
