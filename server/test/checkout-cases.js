import assert from 'node:assert/strict'
import { randomUUID, createHmac } from 'node:crypto'
import { createRequire } from 'node:module'
const axios = createRequire(import.meta.url)('axios').default
import { defaultPages } from '../content/index.js'
import { Page } from '../models.js'
import { Buyer, CheckoutOrder, PaymentAttempt, WebhookDelivery } from '../payment-models.js'

export async function exerciseCheckout(call) {
  process.env.RAZORPAY_KEY_ID = 'rzp_test_fixture'
  process.env.RAZORPAY_KEY_SECRET = 'fixture-secret'
  process.env.RAZORPAY_WEBHOOK_SECRET = 'fixture-hook'
  const sign = (key, data) => createHmac('sha256', key).update(data).digest('hex')
  const orders = []
  let payment
  const adapter = axios.defaults.adapter
  axios.defaults.adapter = async config => {
    let data
    if (config.method === 'post' && config.url.endsWith('/orders')) {
      const body = JSON.parse(config.data)
      data = { ...body, id: 'order_Test' + orders.length }
      orders.push(data)
    } else if (config.url.includes('/payments/')) data = payment
    else throw new Error('Unexpected gateway request')
    return { data, config, status: 200, headers: {}, statusText: 'OK' }
  }
  try {
    await Promise.all([Buyer.init(), CheckoutOrder.init(), PaymentAttempt.init(), WebhookDelivery.init()])
    for (const page of defaultPages.filter(page => page.type === 'condition')) {
      if (page.slug === 'men-wellness-course') await Page.deleteOne({ slug: page.slug })
      else await Page.updateOne({ slug: page.slug }, { $set: page }, { upsert: true })
      const plans = [...page.content.pricing.plans, ...page.content.pricing.starterPlans, ...(page.content.pricing.recordedPlans ?? [])]
      for (const plan of plans) {
        const customer = { name: 'Test Buyer', email: 'test@example.invalid', phone: '9000000000', state: 'Punjab' }
        const body = { page: page.slug, planId: plan.planId, intent: randomUUID(), amount: 1, customer, classTime: (plan.selfPaced || page.content.pricing.recordedPlans?.includes(plan)) ? 'Self-paced' : page.content.timings.batches[0].time }
        const visitor = '192.0.2.' + (orders.length + 1)
        const post = (url, body, headers) => call('/api/checkout/' + url, { method: 'POST', body, headers: { 'x-forwarded-for': visitor, ...headers } })
        assert.equal((await post('orders', { ...body, planId: 'missing' })).status, 400)
        assert.equal((await post('orders', { ...body, classTime: 'absent' })).status, 400)
        assert.equal((await post('orders', { ...body, customer: { ...customer, phone: '' } })).status, 400)
        const result = await post('orders', body)
        assert.equal(result.status, 200, JSON.stringify(result.json))
        const remote = orders.at(-1)
        assert.equal(result.json.amount, plan.price * 100)
        assert.deepEqual(remote.notes, { customer_name: customer.name, customer_email: customer.email, customer_phone: '+91' + customer.phone,
          customer_state: customer.state, class_time: body.classTime, page: page.slug, plan: plan.name, source: 'website' })
        assert.equal((await post('orders', body)).json.order_id, remote.id)
        assert.equal((await post('dismiss', { intent: body.intent })).status, 204)
        assert.equal((await CheckoutOrder.findOne({ intent: body.intent })).status, 'CANCELLED')
        assert.equal((await post('orders', body)).json.status, 'PENDING')
        payment = { id: 'pay_Example' + orders.length, order_id: remote.id, currency: 'INR', amount: remote.amount, method: 'upi', status: 'authorized' }
        const verification = { intent: body.intent, razorpay_order_id: remote.id, razorpay_payment_id: payment.id,
          razorpay_signature: sign(process.env.RAZORPAY_KEY_SECRET, remote.id + '|' + payment.id) }
        assert.equal((await post('verify', { ...verification, razorpay_signature: 'invalid' })).status, 400)
        assert.equal((await post('verify', verification)).json.status, 'PENDING')
        async function hook(p, valid = true) {
          const raw = Buffer.from(JSON.stringify({ event: 'payment.' + p.status, payload: { payment: { entity: p } } }))
          return post('webhook', raw, { 'x-razorpay-signature': valid ? sign(process.env.RAZORPAY_WEBHOOK_SECRET, raw) : 'bad' })
        }
        const failed = { ...payment, id: payment.id + 'Failed', status: 'failed' }
        assert.equal((await hook(failed)).status, 204)
        assert.equal((await CheckoutOrder.findOne({ intent: body.intent })).status, 'FAILED')
        payment.status = 'captured'
        assert.equal((await hook(payment, false)).status, 400)
        assert.equal((await hook({ ...payment, amount: 1 })).status, 409)
        if (orders.length % 2 === 0) assert.equal((await post('verify', verification)).json.status, 'PAID')
        assert.equal((await hook(payment)).status, 204)
        assert.equal((await hook(payment)).status, 204)
        assert.equal((await hook({ ...failed, id: failed.id + 'Late' })).status, 204)
        assert.equal((await post('verify', verification)).json.status, 'PAID')
        assert.equal((await post('verify', verification)).json.status, 'PAID')
        assert.equal((await post('verify', verification)).json.payment_id, payment.id)
        assert.equal((await post('orders', body)).json.payment_id, payment.id)
        assert.equal(await PaymentAttempt.countDocuments({ paymentId: payment.id }), 1)
      }
    }
    assert.equal(orders.length, 29)
    assert.equal(await CheckoutOrder.countDocuments({ status: 'PAID' }), 29)
    assert.equal(await Buyer.countDocuments(), 1)
  } finally { axios.defaults.adapter = adapter }
}

