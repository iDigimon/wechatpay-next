import { readFileSync } from 'node:fs'
import { sign, verify } from 'node:crypto'
import assert from 'node:assert/strict'
import type {
  ClientOptions,
  PartnerClient,
  PartnerType,
  RequestOptions,
  TransportRequest,
  WeChatPay,
} from '../src/index.js'
import type { Scenario } from '../src/callbacks/index.js'
import v from './fixtures/vectors.json' with { type: 'json' }
export { v }

export const config = {
  mchId: v.mchId,
  appId: v.appId,
  merchantSerialNo: v.merchantSerialNo,
  merchantPrivateKey: v.merchantPrivateKey,
  platformKeys: [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }],
} as const satisfies ClientOptions
export const notificationConfig = {
  appId: v.appId,
  mchId: v.mchId,
  platformKeys: config.platformKeys,
  apiV3Key: v.apiV3Key,
}
export const fixed = { now: () => Number(v.timestamp), nonce: () => v.nonce }
export function lines<T>(name: string): T[] {
  return readFileSync(new URL('./fixtures/' + name + '.jsonl', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x))
}
export const contracts = lines<{
  id: string
  name: string
  role: 'merchant' | 'partner'
  method: string
  status: number
  verify: string
  retry: boolean
  partnerTypes?: PartnerType[]
}>('contracts')
export const routes = lines<{
  id: string
  params: Record<string, unknown>
  variant: string
  partnerType?: PartnerType
  idempotencyKey?: string
  encryptedFields?: string[]
  encryptedQuery?: string[]
  multipart?: string
  binary?: string
  target: string
  body: Record<string, unknown> | null
  success: Record<string, unknown> | null
  failure: { body: { code: string; message: string }; status: number }
}>('routes')
for (const row of routes)
  if (row.multipart)
    row.params.file = Uint8Array.from(Buffer.from(row.params.file as string, 'base64'))
export function expectedResponse(row: (typeof routes)[number]) {
  return row.binary
    ? Buffer.from(row.success!.base64 as string, 'base64')
    : (row.success ?? undefined)
}
export function successfulResponse(row: (typeof routes)[number], status: number) {
  if (row.binary)
    return new Response(Uint8Array.from(Buffer.from(row.success!.base64 as string, 'base64')), {
      headers: { 'Content-Type': row.binary, 'Request-ID': 'req-1' },
    })
  return reply(row.success, status)
}
export const samples = lines<{
  event: string
  scenario: Scenario
  headers: Record<string, string>
  raw: string
  invalidRaw: string
  plaintext: Record<string, unknown>
}>('callback_samples')
export const refundLookup = routes.find((r) => r.id === 'v3.refunds.get')!
export const unpaid = routes[0]!.success!
export const paid = routes[1]!.success!
export const query = { out_trade_no: 'T2026122501' }
export function run(
  client: Pick<
    WeChatPay | PartnerClient,
    | 'medical'
    | 'payScore'
    | 'mobilePlus'
    | 'parking'
    | 'marketing'
    | 'businessCircle'
    | 'smartGuide'
    | 'complaints'
    | 'profitSharing'
    | 'transaction'
    | 'transactions'
    | 'refunds'
    | 'bills'
    | 'security'
    | 'certificates'
    | 'combineTransaction'
    | 'combineTransactions'
  >,
  id: string,
  input: Record<string, unknown>,
  options?: RequestOptions,
) {
  if ('subMerchants' in client) {
    const partner = client as PartnerClient
    switch (id) {
      case 'v3.partner.openingConfirmations.create':
        return partner.openingConfirmations.create(input as never, options)
      case 'v3.partner.openingConfirmations.cancel':
        return partner.openingConfirmations.cancel(input as never, options)
      case 'v3.partner.openingConfirmations.get':
        return partner.openingConfirmations.get(input as never, options)
      case 'v3.partner.openingConfirmations.getState':
        return partner.openingConfirmations.getState(input as never, options)
      case 'v3.partner.legacyViolationCallbacks.get':
        return partner.legacyViolationCallbacks.get(input as never, options)
      case 'v3.partner.legacyViolationCallbacks.remove':
        return partner.legacyViolationCallbacks.remove(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.create':
        return partner.ecommerce.legacyCancellations.create(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.get':
        return partner.ecommerce.legacyCancellations.get(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.upload':
        return partner.ecommerce.legacyCancellations.upload(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.withdrawals.create':
        return partner.ecommerce.legacyCancellations.withdrawals.create(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.withdrawals.getByOutRequestNo':
        return partner.ecommerce.legacyCancellations.withdrawals.get(input as never, options)
      case 'v3.partner.ecommerce.legacyCancellations.withdrawals.getByApplymentId':
        return partner.ecommerce.legacyCancellations.withdrawals.get(input as never, options)
      case 'v3.partner.invoice.merchants.getInviteUrl':
        return partner.invoice.merchants.getInviteUrl(input as never, options)
      case 'v3.partner.invoice.merchants.listInvited':
        return partner.invoice.merchants.listInvited(input as never, options)
      case 'v3.partner.invoice.merchants.checkStatus':
        return partner.invoice.merchants.checkStatus(input as never, options)
      case 'v3.partner.invoice.templates.create':
        return partner.invoice.templates.create(input as never, options)
      case 'v3.partner.invoice.merchants.configure':
        return partner.invoice.merchants.developmentConfig(input as never, options)
      case 'v3.partner.invoice.titles.getUrl':
        return partner.invoice.titles.titleUrl(input as never, options)
      case 'v3.partner.invoice.titles.get':
        return partner.invoice.titles.get(input as never, options)
      case 'v3.partner.invoice.applications.issueGeneral':
        return partner.invoice.applications.issueGeneral(input as never, options)
      case 'v3.partner.invoice.applications.issueRealEstateLeasing':
        return partner.invoice.applications.realEstateLeasing(input as never, options)
      case 'v3.partner.invoice.applications.issueRefinedOil':
        return partner.invoice.applications.issueRefinedOil(input as never, options)
      case 'v3.partner.invoice.applications.issuePassengerTransport':
        return partner.invoice.applications.issuePassengerTransport(input as never, options)
      case 'v3.partner.invoice.applications.reverse':
        return partner.invoice.applications.reverse(input as never, options)
      case 'v3.partner.invoice.applications.get':
        return partner.invoice.applications.get(input as never, options)
      case 'v3.partner.invoice.files.get':
        return partner.invoice.files.get(input as never, options)
      case 'v3.partner.invoice.files.upload':
        return partner.invoice.files.uploadFapiaoFile(input as never, options)
      case 'v3.partner.invoice.applications.insert':
        return partner.invoice.applications.insertCards(input as never, options)
      case 'v3.partner.medical.orders.create':
        return partner.medical.orders.create(input as never, options)
      case 'v3.partner.medical.orders.getByMixTradeNo':
      case 'v3.partner.medical.orders.getByOutTradeNo':
        return partner.medical.orders.get(input as never, options)
      case 'v3.partner.medical.refunds.notify':
        return partner.medical.refunds.notify(input as never, options)
      case 'v3.partner.payScore.orders.create':
        return partner.payScore.orders.create(input as never, options)
      case 'v3.partner.payScore.orders.get':
        return partner.payScore.orders.get(input as never, options)
      case 'v3.partner.payScore.orders.cancel':
        return partner.payScore.orders.cancel(input as never, options)
      case 'v3.partner.payScore.orders.complete':
        return partner.payScore.orders.complete(input as never, options)
      case 'v3.partner.payScore.orders.modify':
        return partner.payScore.orders.modify(input as never, options)
      case 'v3.partner.payScore.orders.sync':
        return partner.payScore.orders.sync(input as never, options)
      case 'v3.partner.mobilePlus.contracts.presign':
        return partner.mobilePlus.contracts.presign(input as never, options)
      case 'v3.partner.mobilePlus.contracts.get':
        return partner.mobilePlus.contracts.get(input as never, options)
      case 'v3.partner.mobilePlus.contracts.getByOutContractNo':
        return partner.mobilePlus.contracts.getByOutContractNo(input as never, options)
      case 'v3.partner.mobilePlus.contracts.terminate':
        return partner.mobilePlus.contracts.terminate(input as never, options)
      case 'v3.partner.mobilePlus.orders.create':
        return partner.mobilePlus.orders.create(input as never, options)
      case 'v3.partner.mobilePlus.orders.get':
        return partner.mobilePlus.orders.get(input as never, options)
      case 'v3.partner.parking.entries.create':
        return partner.parking.entries.create(input as never, options)
      case 'v3.partner.parking.services.find':
        return partner.parking.services.find(input as never, options)
      case 'v3.partner.parking.orders.get':
        return partner.parking.orders.get(input as never, options)
      case 'v3.partner.parking.orders.create':
        return partner.parking.orders.create(input as never, options)
      case 'v3.partner.parking.reminders.applications.create':
        return partner.parking.reminders.applications.create(input as never, options)
      case 'v3.partner.parking.reminders.applications.get':
        return partner.parking.reminders.applications.get(input as never, options)
      case 'v3.partner.parking.reminders.applications.list':
        return partner.parking.reminders.applications.list(input as never, options)
      case 'v3.partner.parking.reminders.applications.withdraw':
        return partner.parking.reminders.applications.withdraw(input as never, options)
      case 'v3.partner.parking.reminders.entry':
        return partner.parking.reminders.entry(input as never, options)
      case 'v3.partner.parking.reminders.exit':
        return partner.parking.reminders.exit(input as never, options)
      case 'v3.partner.parking.reminders.payment':
        return partner.parking.reminders.payment(input as never, options)
      case 'v3.partner.parking.reminders.extPayment':
        return partner.parking.reminders.extPayment(input as never, options)
      case 'v3.partner.parking.reminders.getLot':
        return partner.parking.reminders.parkingLot(input as never, options)
      case 'v3.partner.parking.reminders.queryFee':
        return partner.parking.reminders.parkingFee(input as never, options)
      case 'v3.partner.payScore.refunds.create':
        return partner.payScore.refunds.create(input as never, options)
      case 'v3.partner.payScore.refunds.get':
        return partner.payScore.refunds.get(input as never, options)
      case 'v3.partner.mobilePlus.refunds.create':
        return partner.mobilePlus.refunds.create(input as never, options)
      case 'v3.partner.mobilePlus.refunds.get':
        return partner.mobilePlus.refunds.get(input as never, options)
      case 'v3.partner.parking.refunds.create':
        return partner.parking.refunds.create(input as never, options)
      case 'v3.partner.parking.refunds.get':
        return partner.parking.refunds.get(input as never, options)
      case 'v3.partner.brand.applications.create':
        return partner.brand.applications.create(input as never, options)
      case 'v3.partner.brand.applications.getByBusinessCode':
      case 'v3.partner.brand.applications.getByApplymentId':
        return partner.brand.applications.get(input as never, options)
      case 'v3.partner.brand.applications.cancel':
        return partner.brand.applications.cancelApplyment(input as never, options)
      case 'v3.partner.brand.cards.create':
        return partner.brand.cards.create(input as never, options)
      case 'v3.partner.brand.cards.publish':
        return partner.brand.cards.publish(input as never, options)
      case 'v3.partner.brand.cards.cancel':
        return partner.brand.cards.cancelApplyment(input as never, options)
      case 'v3.partner.brand.cards.get':
        return partner.brand.cards.get(input as never, options)
      case 'v3.partner.brand.cards.preview':
        return partner.brand.cards.previewUrl(input as never, options)
      case 'v3.partner.brand.cards.links.create':
        return partner.brand.cards.links.create(input as never, options)
      case 'v3.partner.brand.cards.links.unbind':
        return partner.brand.cards.links.unbindCardLink(input as never, options)
      case 'v3.partner.brand.cards.links.cancel':
        return partner.brand.cards.links.cancelApplyment(input as never, options)
      case 'v3.partner.brand.cards.links.list':
        return partner.brand.cards.links.list(input as never, options)
      case 'v3.partner.brand.cards.links.get':
        return partner.brand.cards.links.get(input as never, options)
      case 'v3.partner.brand.stores.create':
        return partner.brand.stores.create(input as never, options)
      case 'v3.partner.brand.stores.get':
        return partner.brand.stores.get(input as never, options)
      case 'v3.partner.brand.stores.list':
        return partner.brand.stores.list(input as never, options)
      case 'v3.partner.brand.stores.update':
        return partner.brand.stores.update(input as never, options)
      case 'v3.partner.brand.stores.delete':
        return partner.brand.stores.delete(input as never, options)
      case 'v3.partner.brand.stores.close':
        return partner.brand.stores.close(input as never, options)
      case 'v3.partner.brand.stores.resume':
        return partner.brand.stores.resume(input as never, options)
      case 'v3.partner.brand.authorities.get':
        return partner.brand.authorities.get(input as never, options)
      case 'v3.partner.brand.profitSharing.create':
        return partner.brand.profitSharing.create(input as never, options)
      case 'v3.partner.brand.profitSharing.get':
        return partner.brand.profitSharing.get(input as never, options)
      case 'v3.partner.brand.profitSharing.returns.create':
        return partner.brand.profitSharing.returns.create(input as never, options)
      case 'v3.partner.brand.profitSharing.returns.get':
        return partner.brand.profitSharing.returns.get(input as never, options)
      case 'v3.partner.brand.profitSharing.unfreeze':
        return partner.brand.profitSharing.finishOrder(input as never, options)
      case 'v3.partner.brand.profitSharing.remaining':
        return partner.brand.profitSharing.amounts(input as never, options)
      case 'v3.partner.brand.profitSharing.maxRatio':
        return partner.brand.profitSharing.brandConfigs(input as never, options)
      case 'v3.partner.brand.profitSharing.receivers.add':
        return partner.brand.profitSharing.receivers.add(input as never, options)
      case 'v3.partner.brand.profitSharing.receivers.delete':
        return partner.brand.profitSharing.receivers.delete(input as never, options)
      case 'v3.partner.brand.members.cards.create':
        return partner.brand.members.cards.create(input as never, options)
      case 'v3.partner.brand.members.cards.list':
        return partner.brand.members.cards.list(input as never, options)
      case 'v3.partner.brand.members.cards.get':
        return partner.brand.members.cards.get(input as never, options)
      case 'v3.partner.brand.members.cards.update':
        return partner.brand.members.cards.update(input as never, options)
      case 'v3.partner.brand.members.cards.invalidate':
        return partner.brand.members.cards.invalidate(input as never, options)
      case 'v3.partner.brand.members.userCards.get':
        return partner.brand.members.userCards.get(input as never, options)
      case 'v3.partner.brand.members.userCards.list':
        return partner.brand.members.userCards.list(input as never, options)
      case 'v3.partner.brand.members.userCards.update':
        return partner.brand.members.userCards.update(input as never, options)
      case 'v3.partner.brand.members.userCards.invalidate':
        return partner.brand.members.userCards.invalidate(input as never, options)
      case 'v3.partner.brand.members.preAuthTokens.create':
        return partner.brand.members.preAuthTokens.create(input as never, options)
      case 'v3.partner.brand.members.userCards.importByOpenid':
        return partner.brand.members.userCards.importByOpenid(input as never, options)
      case 'v3.partner.brand.members.userCards.confirm':
        return partner.brand.members.userCards.confirm(input as never, options)
      case 'v3.partner.brand.members.feeds.create':
        return partner.brand.members.feeds.create(input as never, options)
      case 'v3.partner.brand.members.discountActivities.create':
        return partner.brand.members.discountActivities.create(input as never, options)
      case 'v3.partner.brand.members.points.confirmExchange':
        return partner.brand.members.points.confirmExchange(input as never, options)
      case 'v3.partner.brand.members.points.sync':
        return partner.brand.members.points.sync(input as never, options)
      case 'v3.partner.marketing.goldPlan.change':
        return partner.marketing.goldPlan.changeGoldPlanStatus(input as never, options)
      case 'v3.partner.marketing.goldPlan.changeReceipt':
        return partner.marketing.goldPlan.changeCustomPageStatus(input as never, options)
      case 'v3.partner.marketing.goldPlan.setIndustryFilters':
        return partner.marketing.goldPlan.setAdvertisingIndustryFilter(input as never, options)
      case 'v3.partner.marketing.goldPlan.openAds':
        return partner.marketing.goldPlan.openAdvertisingShow(input as never, options)
      case 'v3.partner.marketing.goldPlan.closeAds':
        return partner.marketing.goldPlan.closeAdvertisingShow(input as never, options)
      case 'v3.partner.marketing.deliveryPlans.create':
        return partner.marketing.deliveryPlans.create(input as never, options)
      case 'v3.partner.marketing.deliveryPlans.list':
        return partner.marketing.deliveryPlans.list(input as never, options)
      case 'v3.partner.marketing.deliveryPlans.update':
        return partner.marketing.deliveryPlans.update(input as never, options)
      case 'v3.partner.marketing.deliveryPlans.terminate':
        return partner.marketing.deliveryPlans.terminate(input as never, options)
      case 'v3.partner.marketing.deliveryPlans.callbacks.set':
        return partner.marketing.deliveryPlans.callbacks.set(input as never, options)
      case 'v3.partner.marketing.productCoupons.media.upload':
        return partner.marketing.productCoupons.media.uploadImage(input as never, options)
      case 'v3.partner.marketing.productCoupons.create':
        return partner.marketing.productCoupons.create(input as never, options)
      case 'v3.partner.marketing.productCoupons.update':
        return partner.marketing.productCoupons.update(input as never, options)
      case 'v3.partner.marketing.productCoupons.get':
        return partner.marketing.productCoupons.get(input as never, options)
      case 'v3.partner.marketing.productCoupons.deactivate':
        return partner.marketing.productCoupons.deactivate(input as never, options)
      case 'v3.partner.marketing.productCoupons.callbacks.get':
        return partner.marketing.productCoupons.callbacks.get(input as never, options)
      case 'v3.partner.marketing.productCoupons.callbacks.set':
        return partner.marketing.productCoupons.callbacks.set(input as never, options)
      case 'v3.partner.marketing.productCoupons.imageTasks.create':
        return partner.marketing.productCoupons.imageTasks.create(input as never, options)
      case 'v3.partner.marketing.productCoupons.imageTasks.get':
        return partner.marketing.productCoupons.imageTasks.get(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.create':
        return partner.marketing.productCoupons.stocks.create(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.list':
        return partner.marketing.productCoupons.stocks.list(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.get':
        return partner.marketing.productCoupons.stocks.get(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.update':
        return partner.marketing.productCoupons.stocks.update(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.updateBudget':
        return partner.marketing.productCoupons.stocks.updateBudget(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.deactivate':
        return partner.marketing.productCoupons.stocks.deactivate(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.associateStores':
        return partner.marketing.productCoupons.stocks.associateStores(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.listStores':
        return partner.marketing.productCoupons.stocks.associatedStores(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.disassociateStores':
        return partner.marketing.productCoupons.stocks.disassociateStores(input as never, options)
      case 'v3.partner.marketing.productCoupons.stocks.uploadCodes':
        return partner.marketing.productCoupons.stocks.uploadCouponCodes(input as never, options)
      case 'v3.partner.marketing.productCoupons.stockBundles.create':
        return partner.marketing.productCoupons.stockBundles.create(input as never, options)
      case 'v3.partner.marketing.productCoupons.stockBundles.update':
        return partner.marketing.productCoupons.stockBundles.update(input as never, options)
      case 'v3.partner.marketing.productCoupons.stockBundles.updateBudget':
        return partner.marketing.productCoupons.stockBundles.updateBudget(input as never, options)
      case 'v3.partner.marketing.productCoupons.stockBundles.associateStores':
        return partner.marketing.productCoupons.stockBundles.associateStores(
          input as never,
          options,
        )
      case 'v3.partner.marketing.productCoupons.stockBundles.disassociateStores':
        return partner.marketing.productCoupons.stockBundles.disassociateStores(
          input as never,
          options,
        )
      case 'v3.partner.marketing.productCoupons.users.send':
        return partner.marketing.productCoupons.users.send(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.confirm':
        return partner.marketing.productCoupons.users.confirm(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.preSend':
        return partner.marketing.productCoupons.users.preSendCoupon(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.use':
        return partner.marketing.productCoupons.users.use(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.get':
        return partner.marketing.productCoupons.users.get(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.list':
        return partner.marketing.productCoupons.users.list(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.deactivate':
        return partner.marketing.productCoupons.users.deactivate(input as never, options)
      case 'v3.partner.marketing.productCoupons.users.return':
        return partner.marketing.productCoupons.users.return(input as never, options)
      case 'v3.partner.marketing.productCoupons.userBundles.send':
        return partner.marketing.productCoupons.userBundles.send(input as never, options)
      case 'v3.partner.marketing.productCoupons.userBundles.preSend':
        return partner.marketing.productCoupons.userBundles.preSendCouponBundle(
          input as never,
          options,
        )
      case 'v3.partner.marketing.productCoupons.userBundles.deactivate':
        return partner.marketing.productCoupons.userBundles.deactivate(input as never, options)
      case 'v3.partner.ecommerce.balances.get':
        return partner.ecommerce.balances.get(input as never, options)
      case 'v3.partner.ecommerce.balances.dayEnd':
        return partner.ecommerce.balances.dayEndBalance(input as never, options)
      case 'v3.partner.ecommerce.balances.subMerchants.get':
        return partner.ecommerce.balances.subMerchants.get(input as never, options)
      case 'v3.partner.ecommerce.balances.subMerchants.dayEnd':
        return partner.ecommerce.balances.subMerchants.endDayBalance(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.subMerchants.create':
        return partner.ecommerce.withdrawals.subMerchants.create(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.subMerchants.getByOutRequestNo':
      case 'v3.partner.ecommerce.withdrawals.subMerchants.getByWithdrawId':
        return partner.ecommerce.withdrawals.subMerchants.get(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.create':
        return partner.ecommerce.withdrawals.create(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.getByOutRequestNo':
      case 'v3.partner.ecommerce.withdrawals.getByWithdrawId':
        return partner.ecommerce.withdrawals.get(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.dayEnd.create':
        return partner.ecommerce.withdrawals.dayEnd.create(input as never, options)
      case 'v3.partner.ecommerce.withdrawals.dayEnd.get':
        return partner.ecommerce.withdrawals.dayEnd.get(input as never, options)
      case 'v3.partner.ecommerce.bills.withdrawalExceptions':
        return partner.ecommerce.bills.withdrawalExceptions(input as never, options)
      case 'v3.partner.ecommerce.bills.subMerchantFundFlow':
        return partner.ecommerce.bills.subMerchantFundFlow(input as never, options)
      case 'v3.partner.ecommerce.bills.overseas':
        return partner.ecommerce.bills.overseas(input as never, options)
      case 'v3.partner.ecommerce.overseas.remaining':
        return partner.ecommerce.overseas.availableAbroadAmounts(input as never, options)
      case 'v3.partner.ecommerce.overseas.create':
        return partner.ecommerce.overseas.create(input as never, options)
      case 'v3.partner.ecommerce.overseas.get':
        return partner.ecommerce.overseas.get(input as never, options)
      case 'v3.partner.ecommerce.bills.trade':
        return partner.ecommerce.bills.tradeBill(input as never, options)
      case 'v3.partner.ecommerce.bills.fundFlow':
        return partner.ecommerce.bills.fundFlow(input as never, options)
      case 'v3.partner.ecommerce.bills.profitSharing':
        return partner.ecommerce.bills.profitSharing(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.create':
        return partner.ecommerce.profitSharing.create(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.get':
        return partner.ecommerce.profitSharing.get(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.returns.create':
        return partner.ecommerce.profitSharing.returns.create(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.returns.get':
        return partner.ecommerce.profitSharing.returns.get(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.unfreeze':
        return partner.ecommerce.profitSharing.finishOrder(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.remaining':
        return partner.ecommerce.profitSharing.amounts(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.receivers.add':
        return partner.ecommerce.profitSharing.receivers.add(input as never, options)
      case 'v3.partner.ecommerce.profitSharing.receivers.delete':
        return partner.ecommerce.profitSharing.receivers.delete(input as never, options)
      case 'v3.partner.ecommerce.refunds.create':
        return partner.ecommerce.refunds.apply(input as never, options)
      case 'v3.partner.ecommerce.refunds.getByRefundId':
        return partner.ecommerce.refunds.get(input as never, options)
      case 'v3.partner.ecommerce.refunds.getByOutRefundNo':
        return partner.ecommerce.refunds.get(input as never, options)
      case 'v3.partner.ecommerce.refunds.getReturnAdvance':
        return partner.ecommerce.refunds.getReturnAdvance(input as never, options)
      case 'v3.partner.ecommerce.refunds.returnAdvance':
        return partner.ecommerce.refunds.returnAdvance(input as never, options)
      case 'v3.partner.ecommerce.refunds.applyAbnormal':
        return partner.ecommerce.refunds.applyAbnormalRefund(input as never, options)
      case 'v3.partner.ecommerce.subsidies.create':
        return partner.ecommerce.subsidies.create(input as never, options)
      case 'v3.partner.ecommerce.subsidies.return':
        return partner.ecommerce.subsidies.return(input as never, options)
      case 'v3.partner.ecommerce.subsidies.cancel':
        return partner.ecommerce.subsidies.cancel(input as never, options)
      case 'v3.partner.ecommerce.transactions.getByTransactionId':
        return partner.ecommerce.transactions(input as never, options)
      case 'v3.partner.ecommerce.transactions.getByOutTradeNo':
        return partner.ecommerce.transactions(input as never, options)
      case 'v3.partner.ecommerce.transactions.close':
        return partner.ecommerce.transactions.close(input as never, options)
      case 'v3.partner.ecommerce.transaction.native':
        return partner.ecommerce.transaction.native(input as never, options)
      case 'v3.partner.ecommerce.transaction.jsapi':
        return partner.ecommerce.transaction.jsapi(input as never, options)
      case 'v3.partner.ecommerce.transaction.app':
        return partner.ecommerce.transaction.app(input as never, options)
      case 'v3.partner.ecommerce.transaction.h5':
        return partner.ecommerce.transaction.h5(input as never, options)
      case 'v3.partner.ecommerce.combineTransactions.get':
        return partner.ecommerce.combineTransactions(input as never, options)
      case 'v3.partner.ecommerce.combineTransactions.close':
        return partner.ecommerce.combineTransactions.close(input as never, options)
      case 'v3.partner.ecommerce.combineTransaction.native':
        return partner.ecommerce.combineTransaction.native(input as never, options)
      case 'v3.partner.ecommerce.combineTransaction.jsapi':
        return partner.ecommerce.combineTransaction.jsapi(input as never, options)
      case 'v3.partner.ecommerce.combineTransaction.app':
        return partner.ecommerce.combineTransaction.app(input as never, options)
      case 'v3.partner.ecommerce.combineTransaction.h5':
        return partner.ecommerce.combineTransaction.h5(input as never, options)
      case 'v3.partner.ecommerce.applications.create':
        return partner.ecommerce.applications.create(input as never, options)
      case 'v3.partner.ecommerce.applications.getByOutRequestNo':
      case 'v3.partner.ecommerce.applications.getByApplymentId':
        return partner.ecommerce.applications.get(input as never, options)
      case 'v3.partner.ecommerce.applications.revokeByOutRequestNo':
      case 'v3.partner.ecommerce.applications.revokeByApplymentId':
        return partner.ecommerce.applications.revoke(input as never, options)
      case 'v3.partner.ecommerce.cancellations.validate':
        return partner.ecommerce.cancellations.validateCancel(input as never, options)
      case 'v3.partner.ecommerce.cancellations.create':
        return partner.ecommerce.cancellations.create(input as never, options)
      case 'v3.partner.ecommerce.cancellations.getByOutRequestNo':
      case 'v3.partner.ecommerce.cancellations.getByApplymentId':
        return partner.ecommerce.cancellations.get(input as never, options)
      case 'v3.partner.ecommerce.subjects.listSubMerchants':
        return partner.ecommerce.subjects.listSubMerchants(input as never, options)
      case 'v3.partner.ecommerce.subjectChanges.create':
        return partner.ecommerce.subjectChanges.create(input as never, options)
      case 'v3.partner.ecommerce.subjectChanges.revoke':
        return partner.ecommerce.subjectChanges.revoke(input as never, options)
      case 'v3.partner.ecommerce.subjectChanges.getByOutRequestNo':
      case 'v3.partner.ecommerce.subjectChanges.getByApplyId':
        return partner.ecommerce.subjectChanges.get(input as never, options)
      case 'v3.partner.media.upload':
        return partner.media.upload(input as never, options)
      case 'v3.partner.media.uploadVideo':
        return partner.media.videoUpload(input as never, options)
      case 'v3.partner.subMerchants.verifications.create':
        return partner.subMerchants.verifications.create(input as never, options)
      case 'v3.partner.subMerchants.verifications.get':
        return partner.subMerchants.verifications.get(input as never, options)
      case 'v3.partner.banks.personal':
        return partner.banks.personalBanking(input as never, options)
      case 'v3.partner.banks.corporate':
        return partner.banks.corporateBanking(input as never, options)
      case 'v3.partner.banks.branches':
        return partner.banks.branches(input as never, options)
      case 'v3.partner.subMerchants.applications.create':
        return partner.subMerchants.applications.create(input as never, options)
      case 'v3.partner.subMerchants.applications.getByApplymentId':
        return partner.subMerchants.applications.get(input as never, options)
      case 'v3.partner.subMerchants.applications.getByBusinessCode':
        return partner.subMerchants.applications.get(input as never, options)
      case 'v3.partner.subMerchants.settlement.modify':
        return partner.subMerchants.settlement.modifySettlement(input as never, options)
      case 'v3.partner.subMerchants.settlement.get':
        return partner.subMerchants.settlement.get(input as never, options)
      case 'v3.partner.subMerchants.settlement.getApplication':
        return partner.subMerchants.settlement.getApplication(input as never, options)
      case 'v3.partner.subMerchants.limitations.get':
        return partner.subMerchants.limitations.get(input as never, options)
    }
  }
  if (id === 'v3.papay.notify') {
    if (!('papay' in client)) throw new Error('预扣费通知仅支持直连')
    return (client as Pick<WeChatPay, 'papay'>).papay.notify(input as never, options)
  }
  if (id.startsWith('v3.transferBatches.')) {
    const batches = (client as WeChatPay).transferBatches
    switch (id.slice('v3.transferBatches.'.length)) {
      case 'create':
        return batches.create(input as never, options)
      case 'getByBatchId':
      case 'getByOutBatchNo':
        return batches.get(input as never, options)
      case 'getDetailByBatchId':
      case 'getDetailByOutBatchNo':
        return batches.getDetail(input as never, options)
      case 'receipts.apply':
        return batches.receipts.apply(input as never, options)
      case 'receipts.get':
        return batches.receipts.get(input as never, options)
      case 'receipts.applyDetail':
        return batches.receipts.applyDetail(input as never, options)
      case 'receipts.getDetail':
        return batches.receipts.getDetail(input as never, options)
    }
  }
  if (id.startsWith('v3.transfers.')) {
    if (!('transfers' in client)) throw new Error('商家转账仅支持直连')
    const transfers = (client as Pick<WeChatPay, 'transfers'>).transfers
    switch (id) {
      case 'v3.transfers.getByOutBillNo':
      case 'v3.transfers.getByTransferBillNo':
        return transfers.get(input as never, options)
      case 'v3.transfers.cancel':
        return transfers.cancel(input as never, options)
      case 'v3.transfers.create':
        return transfers.create(input as never, options)
      case 'v3.transfers.createAuthorized':
        return transfers.transfer(input as never, options)
      case 'v3.transfers.createWithAuthorization':
        return transfers.preTransferWithAuthorization(input as never, options)
      case 'v3.transfers.authorizations.create':
        return transfers.authorizations.create(input as never, options)
      case 'v3.transfers.authorizations.get':
        return transfers.authorizations.get(input as never, options)
      case 'v3.transfers.authorizations.close':
        return transfers.authorizations.close(input as never, options)
      case 'v3.transfers.receipts.applyByOutBillNo':
      case 'v3.transfers.receipts.applyByTransferBillNo':
        return transfers.receipts.apply(input as never, options)
      case 'v3.transfers.receipts.getByOutBillNo':
      case 'v3.transfers.receipts.getByTransferBillNo':
        return transfers.receipts.get(input as never, options)
    }
  }
  switch (id.replace(/^v3\.partner\./, 'v3.')) {
    case 'v3.marketing.payGifts.create':
      return client.marketing.payGifts.create(input as never, options)
    case 'v3.marketing.payGifts.get':
      return client.marketing.payGifts.get(input as never, options)
    case 'v3.marketing.payGifts.list':
      return client.marketing.payGifts.list(input as never, options)
    case 'v3.marketing.payGifts.terminate':
      return client.marketing.payGifts.terminate(input as never, options)
    case 'v3.marketing.payGifts.merchants.list':
      return client.marketing.payGifts.merchants.list(input as never, options)
    case 'v3.marketing.payGifts.merchants.add':
      return client.marketing.payGifts.merchants.add(input as never, options)
    case 'v3.marketing.payGifts.merchants.remove':
      return client.marketing.payGifts.merchants.remove(input as never, options)
    case 'v3.marketing.payGifts.goods.list':
      return client.marketing.payGifts.goods.list(input as never, options)
    case 'v3.marketing.memberCards.setRights':
      return client.marketing.memberCards.setRights(input as never, options)
    case 'v3.marketing.favor.stocks.create':
      return client.marketing.favor.stocks.create(input as never, options)
    case 'v3.marketing.favor.stocks.start':
      return client.marketing.favor.stocks.start(input as never, options)
    case 'v3.marketing.favor.stocks.pause':
      return client.marketing.favor.stocks.pause(input as never, options)
    case 'v3.marketing.favor.stocks.restart':
      return client.marketing.favor.stocks.restart(input as never, options)
    case 'v3.marketing.favor.stocks.list':
      return client.marketing.favor.stocks.list(input as never, options)
    case 'v3.marketing.favor.stocks.get':
      return client.marketing.favor.stocks.get(input as never, options)
    case 'v3.marketing.favor.stocks.merchants':
      return client.marketing.favor.stocks.merchants(input as never, options)
    case 'v3.marketing.favor.stocks.items':
      return client.marketing.favor.stocks.items(input as never, options)
    case 'v3.marketing.favor.coupons.list':
      return client.marketing.favor.coupons.list(input as never, options)
    case 'v3.marketing.favor.coupons.send':
      return client.marketing.favor.coupons.send(input as never, options)
    case 'v3.marketing.favor.coupons.get':
      return client.marketing.favor.coupons.get(input as never, options)
    case 'v3.marketing.favor.callbacks.get':
      return client.marketing.favor.callbacks.get(input as never, options)
    case 'v3.marketing.favor.callbacks.set':
      return client.marketing.favor.callbacks.set(input as never, options)
    case 'v3.marketing.media.upload':
      return client.marketing.media.imageUpload(input as never, options)
    case 'v3.marketing.favor.flows.use':
      return client.marketing.favor.flows.useFlow(input as never, options)
    case 'v3.marketing.favor.flows.refund':
      return client.marketing.favor.flows.refundFlow(input as never, options)
    case 'v3.marketing.partnerships.build':
      return client.marketing.partnerships.build(input as never, options)
    case 'v3.marketing.partnerships.list':
      return client.marketing.partnerships.list(input as never, options)
    case 'v3.marketing.busiFavor.stocks.create':
      return client.marketing.busiFavor.stocks.create(input as never, options)
    case 'v3.marketing.busiFavor.coupons.list':
      return client.marketing.busiFavor.coupons.list(input as never, options)
    case 'v3.marketing.busiFavor.coupons.get':
      return client.marketing.busiFavor.coupons.get(input as never, options)
    case 'v3.businessCircle.notifyPoints':
      return client.businessCircle.notifyPoints(input as never, options)
    case 'v3.businessCircle.getAuthorization':
      return client.businessCircle.getAuthorization(input as never, options)
    case 'v3.businessCircle.getPointsStatus':
      return client.businessCircle.getPointsStatus(input as never, options)
    case 'v3.businessCircle.syncParking':
      return client.businessCircle.syncParking(input as never, options)
    case 'v3.smartGuide.guides.list':
      return client.smartGuide.guides.list(input as never, options)
    case 'v3.smartGuide.guides.create':
      return client.smartGuide.guides.create(input as never, options)
    case 'v3.smartGuide.guides.update':
      return client.smartGuide.guides.update(input as never, options)
    case 'v3.smartGuide.guides.assign':
      return client.smartGuide.guides.assign(input as never, options)
    case 'v3.complaints.list':
      return client.complaints.list(input as never, options)
    case 'v3.complaints.get':
      return client.complaints.get(input as never, options)
    case 'v3.complaints.history':
      return client.complaints.negotiationHistorys(input as never, options)
    case 'v3.complaints.notifications.create':
      return client.complaints.notifications.create(input as never, options)
    case 'v3.complaints.notifications.get':
      return client.complaints.notifications.get(input as never, options)
    case 'v3.complaints.notifications.update':
      return client.complaints.notifications.update(input as never, options)
    case 'v3.complaints.notifications.delete':
      return client.complaints.notifications.delete(input as never, options)
    case 'v3.complaints.respond':
      return client.complaints.response(input as never, options)
    case 'v3.complaints.complete':
      return client.complaints.complete(input as never, options)
    case 'v3.complaints.updateRefundProgress':
      return client.complaints.updateRefundProgress(input as never, options)
    case 'v3.complaints.respondImmediate':
      return client.complaints.responseImmediateService(input as never, options)
    case 'v3.complaints.images.upload':
      return client.complaints.images.upload(input as never, options)
    case 'v3.complaints.images.download':
      return client.complaints.images.download(input as never, options)
    case 'v3.transactions.getByOutTradeNo':
    case 'v3.transactions.getByTransactionId':
      return client.transactions(input as never, options)
    case 'v3.transactions.close':
      return client.transactions.close(input as never, options)
    case 'v3.transaction.native':
      return client.transaction.native(input as never, options)
    case 'v3.transaction.jsapi':
      return client.transaction.jsapi(input as never, options)
    case 'v3.medical.orders.create':
      return client.medical.orders.create(input as never, options)
    case 'v3.medical.orders.getByMixTradeNo':
    case 'v3.medical.orders.getByOutTradeNo':
      return client.medical.orders.get(input as never, options)
    case 'v3.medical.refunds.notify':
      return client.medical.refunds.notify(input as never, options)
    case 'v3.payScore.orders.create':
      return client.payScore.orders.create(input as never, options)
    case 'v3.payScore.orders.get':
      return client.payScore.orders.get(input as never, options)
    case 'v3.payScore.orders.cancel':
      return client.payScore.orders.cancel(input as never, options)
    case 'v3.payScore.orders.complete':
      return client.payScore.orders.complete(input as never, options)
    case 'v3.payScore.orders.modify':
      return client.payScore.orders.modify(input as never, options)
    case 'v3.payScore.orders.sync':
      return client.payScore.orders.sync(input as never, options)
    case 'v3.mobilePlus.contracts.presign':
      return client.mobilePlus.contracts.presign(input as never, options)
    case 'v3.mobilePlus.contracts.get':
      return client.mobilePlus.contracts.get(input as never, options)
    case 'v3.mobilePlus.contracts.getByOutContractNo':
      return client.mobilePlus.contracts.getByOutContractNo(input as never, options)
    case 'v3.mobilePlus.contracts.terminate':
      return client.mobilePlus.contracts.terminate(input as never, options)
    case 'v3.mobilePlus.orders.create':
      return client.mobilePlus.orders.create(input as never, options)
    case 'v3.mobilePlus.orders.get':
      return client.mobilePlus.orders.get(input as never, options)
    case 'v3.parking.entries.create':
      return client.parking.entries.create(input as never, options)
    case 'v3.parking.services.find':
      return client.parking.services.find(input as never, options)
    case 'v3.parking.orders.get':
      return client.parking.orders.get(input as never, options)
    case 'v3.parking.orders.create':
      return client.parking.orders.create(input as never, options)
    case 'v3.payScore.refunds.create':
      return client.payScore.refunds.create(input as never, options)
    case 'v3.payScore.refunds.get':
      return client.payScore.refunds.get(input as never, options)
    case 'v3.mobilePlus.refunds.create':
      return client.mobilePlus.refunds.create(input as never, options)
    case 'v3.mobilePlus.refunds.get':
      return client.mobilePlus.refunds.get(input as never, options)
    case 'v3.parking.refunds.create':
      return client.parking.refunds.create(input as never, options)
    case 'v3.parking.refunds.get':
      return client.parking.refunds.get(input as never, options)
    case 'v3.refunds.create':
      return client.refunds.create(input as never, options)
    case 'v3.refunds.get':
      return client.refunds.get(input as never, options)
    case 'v3.transaction.app':
      return client.transaction.app(input as never, options)
    case 'v3.transaction.h5':
      return client.transaction.h5(input as never, options)
    case 'v3.refunds.applyAbnormal':
      return client.refunds.applyAbnormalRefund(input as never, options)
    case 'v3.security.echo':
      return client.security.echo(input as never, options)
    case 'v3.certificates.list':
      return client.certificates.list(input as never, options)
    case 'v3.profitSharing.get':
      return client.profitSharing.get(input as never, options)
    case 'v3.profitSharing.remaining':
      return client.profitSharing.amounts(input as never, options)
    case 'v3.profitSharing.create':
      return client.profitSharing.create(input as never, options)
    case 'v3.profitSharing.unfreeze':
      return client.profitSharing.unfreeze(input as never, options)
    case 'v3.profitSharing.returns.create':
      return client.profitSharing.returns.create(input as never, options)
    case 'v3.profitSharing.returns.get':
      return client.profitSharing.returns.get(input as never, options)
    case 'v3.profitSharing.receivers.add':
      return client.profitSharing.receivers.add(input as never, options)
    case 'v3.profitSharing.receivers.delete':
      return client.profitSharing.receivers.delete(input as never, options)
    case 'v3.bills.profitSharing':
      return client.bills.profitSharing(input as never, options)
    case 'v3.profitSharing.maxRatio':
      if (!('merchantConfigs' in client.profitSharing)) throw new Error('需要服务商')
      return client.profitSharing.merchantConfigs(input as never, options)
    case 'v3.bills.trade':
      return client.bills.tradeBill(input as never, options)
    case 'v3.bills.fundFlow':
      return client.bills.fundFlowBill(input as never, options)
    case 'v3.combineTransactions.get':
      return client.combineTransactions(input as never, options)
    case 'v3.combineTransactions.close':
      return client.combineTransactions.close(input as never, options)
    case 'v3.combineTransaction.app':
      return client.combineTransaction.app(input as never, options)
    case 'v3.combineTransaction.h5':
      return client.combineTransaction.h5(input as never, options)
    case 'v3.combineTransaction.native':
      return client.combineTransaction.native(input as never, options)
    case 'v3.combineTransaction.jsapi':
      return client.combineTransaction.jsapi(input as never, options)
    case 'v3.bills.subMerchantFundFlow':
      if (!('subMerchantFundFlowBill' in client.bills)) throw new Error('需要服务商')
      return client.bills.subMerchantFundFlowBill(input as never, options)
    default:
      throw new Error('未知操作')
  }
}
export function headersFor(
  raw: string,
  now = Math.floor(Date.now() / 1000),
  serial = v.platformId,
) {
  const nonce = 'mock-nonce'
  const signature = sign(
    'sha256',
    Buffer.from(now + '\n' + nonce + '\n' + raw + '\n'),
    v.platformPrivateKey,
  ).toString('base64')
  return {
    'Wechatpay-Timestamp': String(now),
    'Wechatpay-Serial': serial,
    'Wechatpay-Nonce': nonce,
    'Wechatpay-Signature': signature,
    'Request-ID': 'req-1',
    'Content-Type': 'application/json',
    'Set-Cookie': 'not-for-users',
  }
}
export function reply(value: unknown, status = 200, now?: number, serial?: string) {
  const raw = value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value)
  return new Response(status === 204 ? null : raw, {
    status,
    headers: headersFor(raw, now, serial),
  })
}

export function verifyRequest(req: TransportRequest, mchId = v.mchId) {
  const auth = req.headers.Authorization!
  assert.match(auth, /^WECHATPAY2-SHA256-RSA2048 /)
  const pairs = Object.fromEntries(
    Array.from(auth.matchAll(/(\w+)="([^"]+)"/g), (m) => [m[1]!, m[2]!]),
  )
  assert.equal(pairs.mchid, mchId)
  assert.equal(pairs.serial_no, v.merchantSerialNo)
  assert.match(pairs.timestamp!, /^\d+$/)
  assert.match(pairs.nonce_str!, /^[0-9a-f]{32}$/)
  const message = [
    req.method,
    req.target,
    pairs.timestamp,
    pairs.nonce_str,
    req.body?.toString() ?? '',
    '',
  ].join('\n')
  assert(
    verify(
      'sha256',
      Buffer.from(message),
      v.merchantPublicKey,
      Buffer.from(pairs.signature!, 'base64'),
    ),
    '请求签名与预期的请求正文或路径不匹配',
  )
  return pairs
}
