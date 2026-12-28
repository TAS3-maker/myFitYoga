import { CheckoutOrder } from './payment-models.js'
import { databaseReady } from './store.js'

export async function queueGhlPayment(orderId, paymentId) {
  if (!process.env.GHL_WEBHOOK_URL?.trim()) return
  await CheckoutOrder.updateOne({
    _id: orderId, paymentId, status: 'PAID', 'ghl.nextAttemptAt': { $exists: false }, 'ghl.deliveredAt': { $exists: false },
  }, { $set: { 'ghl.nextAttemptAt': new Date() } })
}

async function paymentPayload(order) {
  const snapshot = order.customerSnapshot
  let notes = {}
  if (!snapshot?.email || !order.planKeyword || order.baseAmount == null) {
    const credentials = Buffer.from(process.env.RAZORPAY_KEY_ID + ':' + process.env.RAZORPAY_KEY_SECRET).toString('base64')
    const response = await fetch('https://api.razorpay.com/v1/orders/' + encodeURIComponent(order.gatewayOrder), {
      headers: { Authorization: 'Basic ' + credentials }, redirect: 'error', signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) throw new Error('Could not retrieve the Razorpay order.')
    const remote = await response.json()
    if (remote.id !== order.gatewayOrder || Number(remote.amount) !== order.amount || remote.currency !== order.currency)
      throw new Error('Razorpay order details do not match.')
    notes = remote.notes ?? {}
  }
  const baseAmount = order.baseAmount ?? (notes.plan_price_inr ? Math.round(Number(notes.plan_price_inr) * 100) : order.amount)
  return {
    event: 'payment.captured',
    payment_id: order.paymentId,
    order_id: order.gatewayOrder,
    paid_at: order.paidAt?.toISOString(),
    payment_method: order.method ?? '',
    amount_paise: order.amount,
    amount_paid_inr: order.amount / 100,
    currency: order.currency,
    customer_name: snapshot?.name ?? notes.customer_name ?? '',
    customer_email: snapshot?.email ?? notes.customer_email ?? '',
    customer_phone: snapshot?.phone ? '+91' + snapshot.phone : notes.customer_phone ?? '',
    customer_state: snapshot?.state ?? notes.customer_state ?? '',
    page: order.page,
    plan: order.planName,
    plan_id: order.planId,
    plan_keyword: order.planKeyword ?? notes.plan_keyword ?? '',
    plan_type: order.planType ?? notes.plan_type ?? '',
    class_time: order.classTime,
    duration_months: order.planMonths ?? Number(notes.duration_months || 0),
    plan_price_inr: baseAmount / 100,
    coupon_applied: order.couponCode ? 'yes' : 'no',
    coupon_code: order.couponCode ?? '',
    discount_inr: order.couponCode ? (baseAmount - order.amount) / 100 : 0,
  }
}

export async function drainGhlPayments() {
  const destination = process.env.GHL_WEBHOOK_URL?.trim()
  if (!destination || !databaseReady()) return
  if (!URL.canParse(destination)) throw new Error('Invalid GHL webhook URL.')
  const url = new URL(destination)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('GHL webhook URL must use HTTPS.')

  // The claim serializes delivery across cron invocations and app instances.
  for (let index = 0; index < 5; index++) {
    const now = new Date()
    const leaseUntil = new Date(+now + 120_000)
    const order = await CheckoutOrder.findOneAndUpdate({
      'ghl.nextAttemptAt': { $lte: now }, 'ghl.deliveredAt': { $exists: false },
      $or: [{ 'ghl.leaseUntil': { $exists: false } }, { 'ghl.leaseUntil': { $lte: now } }],
    }, { $set: { 'ghl.leaseUntil': leaseUntil }, $inc: { 'ghl.attempts': 1 } },
    { sort: { 'ghl.nextAttemptAt': 1 }, returnDocument: 'after' }).lean()
    if (!order) return
    const claim = { _id: order._id, 'ghl.leaseUntil': leaseUntil }
    try {
      const payload = await paymentPayload(order)
      const response = await fetch(url, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': order.paymentId },
        body: JSON.stringify(payload),
      })
      await response.body?.cancel().catch(() => {})
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
    } catch {
      const delay = Math.min(60, 2 ** Math.min(order.ghl.attempts, 6)) * 60_000
      await CheckoutOrder.updateOne(claim, {
        $set: { 'ghl.nextAttemptAt': new Date(Date.now() + delay) },
        $unset: { 'ghl.leaseUntil': '' },
      })
      console.warn('GHL payment delivery will retry:', order.paymentId)
      continue
    }
    await CheckoutOrder.updateOne(claim, {
      $set: { 'ghl.deliveredAt': new Date() },
      $unset: { 'ghl.nextAttemptAt': '', 'ghl.leaseUntil': '' },
    })
  }
}
