/* Needs a running MongoDB and a finished `npm run build`. Uses its own database, which it deletes. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.NODE_ENV = 'production'
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/myfityoga_test'
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-tests'
process.env.TRUST_PROXY = '1'
process.env.COOKIE_SECURE = 'false'
process.env.UPLOADS_DIR = 'server/uploads/test'

const { default: mongoose } = await import('mongoose')
const { default: bcrypt } = await import('bcryptjs')
const { default: sharp } = await import('sharp')
const { rm } = await import('node:fs/promises')
const { createApp } = await import('../app.js')
const { uploadsDir } = await import('../config.js')
const { Admin, Lead } = await import('../models.js')
const { CheckoutOrder } = await import('../payment-models.js')
const { connect, slugs } = await import('../store.js')

let server
let base
let cookie

const call = async (path, { method = 'GET', body, auth = true, headers = {} } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(auth && cookie && { Cookie: cookie }), ...headers },
    body: Buffer.isBuffer(body) ? body : body && JSON.stringify(body),
  })
  const text = await response.text()
  let json
  try { json = JSON.parse(text) } catch { json = null }
  return { status: response.status, headers: response.headers, text, json }
}

before(async () => {
  await connect({ retry: false })
  await mongoose.connection.dropDatabase()
  await Admin.create({ email: 'admin@example.com', passwordHash: await bcrypt.hash('first-password', 4) })
  server = (await createApp()).listen(0)
  base = `http://localhost:${server.address().port}`
})

after(async () => {
  server.close()
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
  await rm(uploadsDir, { recursive: true, force: true })
})

test('every page is sent as finished HTML', async () => {
  for (const slug of slugs) {
    const page = await call(`/${slug}`)
    assert.equal(page.status, 200, slug)
    assert.match(page.text, /<h1[ >]/, slug)
    assert.match(page.text, /id="page-data"/)
    const again = await call(`/${slug}`, { headers: { 'If-None-Match': page.headers.get('etag') } })
    assert.equal(again.status, 304)
  }
  assert.equal((await call('/nothing-here')).status, 404)
})

test('the dashboard API is closed to visitors', async () => {
  for (const path of ['/stats', '/leads', '/leads.csv', '/orders', '/pages', '/settings', '/me']) {
    assert.equal((await call(`/api/admin${path}`)).status, 401, path)
  }
  assert.equal((await call('/api/admin/settings', { method: 'PUT', body: {} })).status, 401)
  assert.equal((await call('/api/admin/login', { method: 'POST', body: { email: 'admin@example.com', password: 'wrong' } })).status, 401)
  assert.equal((await call('/api/admin/login', { method: 'POST', body: { email: { $gt: '' }, password: { $gt: '' } } })).status, 401)
})

test('signing in works', async () => {
  const result = await call('/api/admin/login', { method: 'POST', body: { email: 'Admin@example.com', password: 'first-password' } })
  assert.equal(result.status, 200)
  assert.match(result.headers.get('set-cookie'), /HttpOnly.*SameSite=Strict/)
  cookie = result.headers.get('set-cookie').split(';')[0]
  assert.equal((await call('/api/admin/me')).json.email, 'admin@example.com')
})

test('orders are paginated and can be filtered by status and search', async () => {
  const buyer = new mongoose.Types.ObjectId()
  await CheckoutOrder.insertMany(Array.from({ length: 27 }, (_, index) => ({
    intent: 'test-order-' + index, buyer, gatewayOrder: 'order_test_' + index,
    customerSnapshot: { name: 'Customer ' + index, email: 'customer' + index + '@example.com' },
    amount: 39900, currency: 'INR', status: index === 0 ? 'PAID' : 'PENDING',
    ...(index === 0 && { paymentId: 'pay_test_paid' }),
  })))
  const first = (await call('/api/admin/orders')).json
  const second = (await call('/api/admin/orders?p=2')).json
  assert.equal(first.total, 27)
  assert.equal(first.pages, 2)
  assert.equal(first.items.length, 25)
  assert.equal(second.items.length, 2)
  assert.equal(new Set([...first.items, ...second.items].map(order => order._id)).size, 27)
  const paid = (await call('/api/admin/orders?status=PAID&search=pay_test_paid')).json
  assert.equal(paid.total, 1)
  assert.equal(paid.items[0].customer.name, 'Customer 0')
  assert.equal((await call('/api/admin/orders?p=999')).json.page, 2)
  await CheckoutOrder.deleteMany({ buyer })
})

test('both catalogue pages publish dashboard edits', async () => {
  const listing = (await call('/api/admin/pages')).json
  for (const slug of ['recorded-courses', 'consultation']) {
    assert.ok(listing.some(page => page.slug === slug))
    const path = '/api/admin/pages/' + slug
    const { content, seo } = (await call(path)).json
    content.men.cards[0].title = 'Edited catalogue card'
    assert.equal((await call(path, { method: 'PUT', body: { content, seo } })).status, 200)
    assert.match((await call('/' + slug)).text, /<h3[^>]*>Edited catalogue card<\/h3>/)
  }
})

test('leads are checked, saved, searched, updated and exported', async () => {
  const send = body => call('/api/leads', { method: 'POST', body, auth: false })
  assert.equal((await send({ phone: '12', city: 'Delhi' })).status, 400)
  assert.equal((await send({ phone: '9876543210', city: '' })).status, 400)
  assert.equal((await send({ phone: '9876543210', city: 'Bot', website: 'x' })).status, 201)
  assert.equal(await Lead.countDocuments(), 0)
  assert.equal((await send({ phone: '+91 98765-43210', city: '=HYPERLINK("x")', page: '/stamina-yoga' })).status, 201)

  const list = await call('/api/admin/leads?search=98765&status=new&page=stamina-yoga')
  assert.equal(list.json.total, 1)
  const [lead] = list.json.items
  assert.equal(lead.phone, '+919876543210')
  const changed = await call(`/api/admin/leads/${lead._id}`, { method: 'PATCH', body: { status: 'contacted', notes: 'Call again' } })
  assert.equal(changed.json.status, 'contacted')
  const file = await call('/api/admin/leads.csv')
  assert.match(file.text, /"'=HYPERLINK/)
  assert.equal((await call('/api/admin/leads/not-an-id', { method: 'DELETE' })).status, 404)
  assert.equal((await call(`/api/admin/leads/${lead._id}`, { method: 'DELETE' })).status, 200)
})

test('visits and payment clicks are counted', async () => {
  for (const type of ['view', 'view', 'pay']) await call('/api/events', { method: 'POST', body: { type, page: '/live-classes' } })
  const { totals, pages } = (await call('/api/admin/stats')).json
  assert.equal(totals.views, 2)
  assert.equal(pages.find(page => page.slug === 'live-classes').pay, 1)
})

test('an edit goes live at once and a broken one is refused', async () => {
  const address = '/api/admin/pages/stamina-yoga'
  const { seo, content } = (await call(address)).json
  content.pricing.plans[0].price = 1234
  content.hero.title = 'New </script><b>title'
  assert.equal((await call(address, { method: 'PUT', body: { seo, content } })).status, 200)
  const page = (await call('/stamina-yoga')).text
  assert.match(page, /₹(<!-- -->)?1,234/)
  assert.doesNotMatch(page, /New <\/script>/)

  const pay = (await call('/pay')).text
  const paymentData = JSON.parse(pay.match(/id="page-data">([^<]+)<\/script>/)[1])
  const staminaPlans = paymentData.page.content.groups.find(group => group.page === 'stamina-yoga').choices
  const paymentPlan = staminaPlans.find(({ plan }) => plan.planId === content.pricing.plans[0].planId)
  assert.equal(paymentPlan.plan.price, 1234)
  assert.equal(paymentPlan.keyword, 'men-stamina-1')
  assert.ok(paymentPlan.batches.length)

  const bad = structuredClone(content)
  bad.pricing.plans = 'none'
  assert.equal((await call(address, { method: 'PUT', body: { seo, content: bad } })).status, 400)
  const script = structuredClone(content)
  script.pricing.plans[0].paymentUrl = 'javascript:alert(1)'
  assert.equal((await call(address, { method: 'PUT', body: { seo, content: script } })).status, 400)
  assert.equal((await call('/stamina-yoga')).status, 200)
})

test('shared settings change every page', async () => {
  const settings = (await call('/api/admin/settings')).json
  settings.phone = '9000000001'
  assert.equal((await call('/api/admin/settings', { method: 'PUT', body: settings })).status, 200)
  assert.match((await call('/erectile-dysfunction')).text, /tel:9000000001/)
})

test('uploads become WebP and other files are refused', async () => {
  const image = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#b90164' } }).png().toBuffer()
  const result = await call('/api/admin/media', { method: 'POST', body: image, headers: { 'Content-Type': 'image/png' } })
  assert.equal(result.status, 201)
  assert.equal((await call(result.json.url)).headers.get('content-type'), 'image/webp')
  assert.equal((await call('/api/admin/media', { method: 'POST', body: Buffer.from('<script>'), headers: { 'Content-Type': 'image/png' } })).status, 400)
})

test('changing the password signs out older sessions', async () => {
  const old = cookie
  const result = await call('/api/admin/password', { method: 'PUT', body: { current: 'first-password', next: 'second-password' } })
  assert.equal(result.status, 200)
  assert.equal((await call('/api/admin/me', { headers: { Cookie: old }, auth: false })).status, 401)
  cookie = result.headers.get('set-cookie').split(';')[0]
})

import { exerciseCheckout } from './checkout-cases.js'
test('CMS-priced checkout, Razorpay notes, verification and webhook replays', () => exerciseCheckout(call))
