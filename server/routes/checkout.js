import { Router, json, raw } from 'express'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { rateLimit } from 'express-rate-limit'
import Razorpay from 'razorpay'
import { Buyer, CheckoutOrder, PaymentAttempt, WebhookDelivery } from '../payment-models.js'
import { defaultPages } from '../content/index.js'
import { checkoutPage, checkoutPlans, planKeyword } from '../checkout-catalog.js'
import { getPage } from '../store.js'
import { clean, customerFields } from '../payment-validation.js'
import { couponCodePattern, getCoupons } from '../coupons.js'
import { production } from '../config.js'
import { queueGhlPayment } from '../ghl-payments.js'

const fail = (status, message) => Object.assign(new Error(message), { publicStatus: status })
const intentPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const paymentPattern = /^pay_[a-zA-Z0-9]{1,64}$/
const orderPattern = /^order_[a-zA-Z0-9]{1,64}$/
export function validSignature(secret, data, signature) {
  if (!secret || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false
  return timingSafeEqual(createHmac('sha256', secret).update(data).digest(), Buffer.from(signature, 'hex'))
}
const gateway = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'Payments are temporarily unavailable.')
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
}
const paymentStatus = order => order.status === 'PAID'
  ? { status: order.status, payment_id: order.paymentId }
  : { status: order.status }
const summary = (order, notes) => ({ order_id: order.gatewayOrder, amount: order.amount, currency: order.currency,
  key: process.env.RAZORPAY_KEY_ID, description: order.planName, notes, ...paymentStatus(order) })

async function resolvePlan(page, planId, classTime) {
  const template = defaultPages.find(item => item.slug === page && checkoutPage(item))
  const matches = template ? checkoutPlans(await getPage(page)).filter(item => item.plan.planId === planId) : []
  const [selection] = matches
  if (matches.length !== 1 || (selection.batches ? !selection.batches.some(batch => batch.time === classTime) : classTime !== 'Self-paced'))
    throw fail(400, 'Please refresh and select an available plan and class.')
  return selection
}

async function priceOrder({ page, planId, classTime, couponCode }) {
  const { plan, planType, couponEligible } = await resolvePlan(page, planId, classTime)
  const baseAmount = Math.round(plan.price * 100)
  if (typeof plan.price !== 'number' || !Number.isSafeInteger(baseAmount) || baseAmount < 100 || baseAmount / 100 !== plan.price)
    throw fail(409, 'This plan is unavailable.')
  if (couponCode === undefined || couponCode === '') return { plan, planType, baseAmount, amount: baseAmount }
  if (typeof couponCode !== 'string' || !couponCodePattern.test(couponCode.trim().toUpperCase()))
    throw fail(400, 'Enter a valid coupon code.')
  if (!couponEligible) throw fail(400, 'Coupons are available only on live programs with a duration in months.')
  const code = couponCode.trim().toUpperCase()
  const coupon = (await getCoupons()).find(item => item.code === code && item.enabled === true)
  if (!coupon) throw fail(400, 'This coupon is invalid or disabled.')
  const discount = coupon.discount * 100
  const amount = baseAmount - discount
  if (!Number.isSafeInteger(discount) || discount < 100 || amount < 100)
    throw fail(400, 'This coupon cannot be applied to the current plan price.')
  return { plan, planType, baseAmount, amount, code }
}

async function createOrder(body) {
  const { intent, page, planId, classTime } = body
  const customer = customerFields(body.customer)
  if (!customer || !intentPattern.test(clean(intent)) || typeof page !== 'string' || typeof planId !== 'string'
      || typeof classTime !== 'string' || classTime.length > 200) throw fail(400, 'Check your details and selected class.')
  const { plan, planType, baseAmount, amount, code } = await priceOrder(body)
  const planDetails = { planKeyword: planKeyword(page, plan), planType, planMonths: plan.months, baseAmount }
  if (body.expectedAmount !== undefined && body.expectedAmount !== amount)
    throw fail(409, 'The payable amount changed. Review the price or apply the coupon again before paying.')
  const sdk = gateway()
  const buyer = await Buyer.findOneAndUpdate({ email: customer.email }, { $set: customer }, { upsert: true, returnDocument: 'after' })
  let order
  let created = false
  try {
    order = await CheckoutOrder.create({ intent, buyer: buyer._id, customerSnapshot: customer, page, planId, planName: plan.name, classTime, amount, couponCode: code, ...planDetails, creationLease: new Date(Date.now() + 60000) })
    created = true
  } catch (error) {
    if (error.code !== 11000) throw error
    order = await CheckoutOrder.findOne({ intent })
    if (!order || !order.buyer.equals(buyer._id) || order.page !== page || order.planId !== planId ||
        order.amount !== amount || order.classTime !== classTime || order.couponCode !== code) throw fail(409, 'Your selection changed. Reopen the form.')
  }
  const originalAmount = order.baseAmount ?? baseAmount
  const months = order.planMonths ?? plan.months
  const notes = {
    customer_name: customer.name, customer_email: customer.email, customer_phone: '+91' + customer.phone,
    customer_state: customer.state,
    class_time: classTime.replace(/^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i, '$1$3 - $2$3'),
    page, plan: order.planName,
    plan_id: planId, plan_keyword: order.planKeyword ?? planDetails.planKeyword, plan_type: order.planType ?? planType,
    plan_price_inr: String(originalAmount / 100),
    ...(months > 0 && { duration_months: String(months) }),
    coupon_applied: order.couponCode ? 'yes' : 'no',
    ...(order.couponCode
      ? { coupon_code: order.couponCode, discount_inr: String((originalAmount - amount) / 100) }
      : { source: 'website' }),
  }
  if (order.gatewayOrder) {
    if (['CANCELLED', 'FAILED'].includes(order.status)) {
      await CheckoutOrder.updateOne({ _id: order._id, status: order.status }, { $set: { status: 'PENDING' } })
      order = await CheckoutOrder.findById(order._id)
    }
    return summary(order, notes)
  }
  const receipt = String(order._id)
  // Recover by receipt before claiming a retry on an expired creation lease.
  let remote
  if (!created) {
    remote = (await sdk.orders.all({ receipt })).items.find(item => item.receipt === receipt)
    if (!remote) {
      const claimed = await CheckoutOrder.updateOne({ _id: order._id, status: 'CREATED', creationLease: { $lte: new Date() } },
        { $set: { creationLease: new Date(Date.now() + 60000) } })
      if (!claimed.modifiedCount) throw fail(503, 'Order creation is pending. Please retry shortly.')
    }
  }
  if (!remote) remote = await sdk.orders.create({ receipt, amount, currency: 'INR', notes })
  if (remote.receipt !== receipt || Number(remote.amount) !== amount || remote.currency !== 'INR') throw fail(409, 'Order details could not be confirmed.')
  await CheckoutOrder.updateOne({ _id: order._id, status: 'CREATED' }, { $set: { gatewayOrder: remote.id, status: 'PENDING' } })
  return summary(await CheckoutOrder.findById(order._id), notes)
}

export async function reconcile(order, payment, source) {
  if (!paymentPattern.test(payment.id) || payment.order_id !== order.gatewayOrder || Number(payment.amount) !== order.amount ||
      payment.currency !== order.currency) throw fail(409, 'Payment details do not match the order.')
  const state = payment.status
  if (!['authorized', 'captured', 'failed'].includes(state)) return paymentStatus(order)
  // Atomic predicates protect captured attempts and paid orders from stale or repeated deliveries.
  await PaymentAttempt.updateOne({ paymentId: payment.id }, { $setOnInsert: { order: order._id, status: state, method: payment.method } }, { upsert: true })
  await PaymentAttempt.updateOne({ paymentId: payment.id, order: order._id, status: { $nin: state === 'captured' ? ['captured'] : ['captured', 'failed'] } },
    { $set: { status: state, method: payment.method } })
  if (state === 'captured') await CheckoutOrder.updateOne({ _id: order._id, status: { $ne: 'PAID' } },
    { $set: { status: 'PAID', paymentId: payment.id, method: payment.method, verifiedBy: source, paidAt: new Date() } })
  else if (state === 'failed') await CheckoutOrder.updateOne({ _id: order._id, status: { $in: ['PENDING','CANCELLED'] } }, { $set: { status: 'FAILED' } })
  return paymentStatus(await CheckoutOrder.findById(order._id))
}

export const checkoutApi = Router()
checkoutApi.post('/webhook', raw({ type: 'application/json', limit: '256kb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !validSignature(process.env.RAZORPAY_WEBHOOK_SECRET, req.body, req.get('x-razorpay-signature')))
    throw fail(400, 'Invalid webhook signature.')
  const digest = createHash('sha256').update(req.body).digest('hex')
  if (await WebhookDelivery.exists({ digest })) return res.sendStatus(204)
  const event = JSON.parse(req.body.toString('utf8'))
  if (!['payment.authorized','payment.captured','payment.failed','order.paid'].includes(event.event)) return res.sendStatus(204)
  const payment = event.payload?.payment?.entity
  if (!payment || !orderPattern.test(clean(payment.order_id))) throw fail(400, 'Invalid event.')
  let order = await CheckoutOrder.findOne({ gatewayOrder: payment.order_id })
  if (!order) {
    // Ignore unrelated merchant orders, but repair a lost create-order response using the receipt.
    const remote = await gateway().orders.fetch(payment.order_id)
    if (/^[0-9a-f]{24}$/i.test(remote.receipt || '')) order = await CheckoutOrder.findOneAndUpdate({
      _id: remote.receipt, status: 'CREATED', amount: Number(remote.amount), currency: remote.currency,
    }, { $set: { gatewayOrder: payment.order_id, status: 'PENDING' } }, { returnDocument: 'after' })
    order ??= await CheckoutOrder.findOne({ gatewayOrder: payment.order_id })
  }
  if (order) {
    const result = await reconcile(order, payment, 'webhook')
    if (payment.status === 'captured' && result.payment_id === payment.id) await queueGhlPayment(order._id, payment.id)
    await WebhookDelivery.updateOne({ digest }, { $setOnInsert: { digest } }, { upsert: true })
  }
  res.sendStatus(204)
})
checkoutApi.use(json({ limit: '10kb' }), rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }))
checkoutApi.post('/quote', async (req, res) => {
  const { page, planId, classTime, couponCode } = req.body ?? {}
  if (typeof page !== 'string' || typeof planId !== 'string' || typeof classTime !== 'string' || classTime.length > 200)
    throw fail(400, 'Select an available plan and class.')
  const { baseAmount, amount, code } = await priceOrder({ page, planId, classTime, couponCode })
  res.json({ baseAmount, amount, code })
})
checkoutApi.post('/orders', async (req, res) => res.json(await createOrder(req.body ?? {})))
checkoutApi.post('/receipt', async (req, res) => {
  res.set('Cache-Control', 'no-store')
  const { intent, paymentId, debug } = req.body ?? {}
  if (!intentPattern.test(clean(intent)) || !paymentPattern.test(clean(paymentId))) throw fail(400, 'Invalid payment reference.')
  const order = await CheckoutOrder.findOne({ intent, paymentId, status: 'PAID' }).lean()
  if (!order) throw fail(404, 'No confirmed payment was found for this checkout.')
  const debugAvailable = !production && ['localhost', '127.0.0.1', '[::1]'].includes(req.hostname)
    && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
  if (debug !== true) return res.json({ amount: order.amount, currency: order.currency, debugAvailable })
  if (!debugAvailable) throw fail(404, 'Razorpay payload preview is unavailable.')
  const remote = await gateway().orders.fetch(order.gatewayOrder)
  if (remote.id !== order.gatewayOrder || Number(remote.amount) !== order.amount || remote.currency !== order.currency)
    throw fail(409, 'Razorpay order details do not match the confirmed payment.')
  const { amount, currency, receipt, notes } = remote
  return res.json({ order_id: remote.id, payment_id: order.paymentId, order_payload: { amount, currency, receipt, notes } })
})
checkoutApi.post('/verify', async (req, res) => {
  const { intent, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {}
  if (!intentPattern.test(clean(intent)) || !orderPattern.test(clean(razorpay_order_id)) || !paymentPattern.test(clean(razorpay_payment_id)))
    throw fail(400, 'Invalid payment reference.')
  const order = await CheckoutOrder.findOne({ intent, gatewayOrder: razorpay_order_id })
  if (!order || !validSignature(process.env.RAZORPAY_KEY_SECRET, order.gatewayOrder + '|' + razorpay_payment_id, razorpay_signature))
    throw fail(400, 'Payment verification failed.')
  const payment = await gateway().payments.fetch(razorpay_payment_id)
  if (payment.id !== razorpay_payment_id) throw fail(409, 'Payment reference mismatch.')
  res.json(await reconcile(order, payment, 'checkout'))
})
checkoutApi.post('/status', async (req, res) => {
  const { intent } = req.body ?? {}
  if (!intentPattern.test(clean(intent))) throw fail(400, 'Invalid order reference.')
  const order = await CheckoutOrder.findOne({ intent })
  if (!order?.gatewayOrder) throw fail(404, 'No Razorpay order was found for this checkout.')
  if (order.status === 'PAID') return res.json(paymentStatus(order))
  const { items } = await gateway().orders.fetchPayments(order.gatewayOrder)
  const payments = items.filter(payment =>
    paymentPattern.test(payment.id) && payment.order_id === order.gatewayOrder &&
    Number(payment.amount) === order.amount && payment.currency === order.currency,
  )
  const payment = payments.find(item => item.status === 'captured') ?? payments.find(item => item.status === 'authorized')
  if (payment) {
    const result = await reconcile(order, payment, 'gateway-status')
    return res.json(result.status === 'PAID' ? result : { status: 'AUTHORIZED' })
  }
  res.json({ status: payments.length && payments.every(item => item.status === 'failed') ? 'FAILED' : 'UNCONFIRMED' })
})
checkoutApi.post('/dismiss', async (req, res) => {
  if (!intentPattern.test(clean(req.body?.intent))) throw fail(400, 'Invalid order reference.')
  await CheckoutOrder.updateOne({ intent: req.body.intent, status: 'PENDING' }, { $set: { status: 'CANCELLED' } })
  res.sendStatus(204)
})
checkoutApi.use((error, _req, res, _next) => {
  const status = error.publicStatus || (error.type === 'entity.parse.failed' ? 400 : 503)
  res.status(status).json({ error: error.publicStatus ? error.message : 'Unable to confirm payment right now. Please try again.' })
})

