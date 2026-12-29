import assert from 'node:assert/strict'
import { randomUUID, createHmac } from 'node:crypto'
import { createRequire } from 'node:module'
const axios = createRequire(import.meta.url)('axios').default
import { defaultPages } from '../content/index.js'
import { allPlans, planKeyword, upgradePricing } from '../checkout-catalog.js'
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
    const conditionPages = defaultPages.filter(page => page.type === 'condition')
    for (const page of conditionPages) {
      if (page.slug === 'men-wellness-course') await Page.deleteOne({ slug: page.slug })
      else await Page.updateOne({ slug: page.slug }, { $set: page }, { upsert: true })
      const plans = allPlans(page.content.pricing)
      const upgraded = upgradePricing(structuredClone(page))
      const keywords = new Map(allPlans(upgraded.content.pricing).map(plan => [plan.planId, planKeyword(page.slug, plan)]))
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
        assert.deepEqual(result.json.notes, remote.notes)
        assert.equal(remote.notes.customer_name, customer.name)
        assert.equal(remote.notes.customer_email, customer.email)
        assert.equal(remote.notes.customer_phone, '+91' + customer.phone)
        assert.equal(remote.notes.customer_state, customer.state)
        assert.equal(remote.notes.coupon_applied, 'no')
        assert.equal(remote.notes.coupon_code, undefined)
        assert.equal(remote.notes.discount_inr, undefined)
        if (body.classTime === 'Self-paced') assert.equal(remote.notes.class_time, 'Self-paced')
        else {
          const [start, end, meridiem] = body.classTime.split(' ').filter(part => part !== '-')
          assert.equal(remote.notes.class_time, start + meridiem + ' - ' + end + meridiem)
        }
        assert.equal(remote.notes.plan, plan.name)
        assert.equal(remote.notes.plan_id, plan.planId)
        assert.equal(remote.notes.plan_keyword, keywords.get(plan.planId))
        assert.equal(remote.notes.plan_price_inr, String(plan.price))
        if (plan.months > 0 && !plan.selfPaced) assert.equal(remote.notes.duration_months, String(plan.months))
        const retry = (await post('orders', body)).json
        assert.equal(retry.order_id, remote.id)
        assert.deepEqual(retry.notes, remote.notes)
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
    const planCount = conditionPages.flatMap(page => allPlans(page.content.pricing)).length
    assert.equal(orders.length, planCount)
    assert.equal(await CheckoutOrder.countDocuments({ status: 'PAID' }), planCount)
    assert.equal(await Buyer.countDocuments(), 1)

    const quizPath = '/api/admin/pages/quiz'
    const { content, seo, updatedAt } = (await call(quizPath)).json
    content.consultationPlan.price = 79
    content.consultationPlan.keyword = 'december-consultation'
    const edit = { content, seo, updatedAt }
    assert.equal((await call(quizPath, { method: 'PUT', body: edit })).status, 200)
    assert.equal((await call(quizPath, { method: 'PUT', body: edit })).status, 409)
    const consultation = await call('/api/checkout/orders', { method: 'POST', body: {
      page: 'quiz', planId: content.consultationPlan.planId, classTime: 'Self-paced', intent: randomUUID(), expectedAmount: 7900,
      customer: { name: 'Test Buyer', email: 'test@example.invalid', phone: '9000000000', state: 'Punjab' },
    } })
    assert.equal(consultation.status, 200, JSON.stringify(consultation.json))
    assert.equal(orders.at(-1).notes.plan_keyword, 'men-quiz-december-consultation')
    assert.equal(orders.at(-1).amount, 7900)
  } finally { axios.defaults.adapter = adapter }
}

