import { catalogProblem, keywordPrefix, upgradePricing } from '../checkout-catalog.js'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import cookieParser from 'cookie-parser'
import { Router, json, raw } from 'express'
import { rateLimit } from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import sharp from 'sharp'
import { jwtSecret, production, uploadsDir } from '../config.js'
import { defaultPages, defaultSettings, landingPricingPlans } from '../content/index.js'
import { resolveMedia } from '../media.js'
import { Admin, Event, Lead, Page, Setting, Upload, leadStatuses } from '../models.js'
import { CheckoutOrder } from '../payment-models.js'
import { clearCache, renderPage } from '../render.js'
import { publicPagePath, databaseReady, getPage, getSettings, slugs } from '../store.js'
import { findProblem } from '../validate.js'
import { couponProblem, getCoupons } from '../coupons.js'
import { today } from './public.js'
import { archivePushHistory, archivePushHistoryEntry, cancelPush, createPush, editPush, listPush, sendScheduledPush } from '../push.js'

const COOKIE = 'mfy_admin'
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: production && process.env.COOKIE_SECURE !== 'false', path: '/api/admin' }
// Compared against when the email is unknown, so both cases take the same time.
const decoyHash = bcrypt.hashSync(crypto.randomUUID(), 12)

export const adminApi = Router()
adminApi.use((_request, response, next) => {
  response.set('Cache-Control', 'no-store')
  if (!databaseReady()) return response.status(503).json({ error: 'The database is not connected.' })
  next()
})
adminApi.use(cookieParser(), json({ limit: '1mb' }))

const loginLimit = rateLimit({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in 15 minutes.' } })

function startSession(response, admin) {
  const token = jwt.sign({ sub: String(admin._id), v: admin.tokenVersion }, jwtSecret, { expiresIn: '12h', algorithm: 'HS256' })
  response.cookie(COOKIE, token, { ...cookieOptions, maxAge: 12 * 3_600_000 })
}

adminApi.post('/login', loginLimit, async (request, response) => {
  const { email = '', password = '' } = request.body ?? {}
  const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() })
  const valid = await bcrypt.compare(String(password), admin?.passwordHash ?? decoyHash)
  if (!admin || !valid) return response.status(401).json({ error: 'Wrong email or password.' })
  startSession(response, admin)
  response.json({ email: admin.email })
})

adminApi.post('/logout', (_request, response) => {
  response.clearCookie(COOKIE, cookieOptions)
  response.json({ ok: true })
})

adminApi.use(async (request, response, next) => {
  try {
    const token = jwt.verify(request.cookies[COOKIE] ?? '', jwtSecret, { algorithms: ['HS256'] })
    const admin = await Admin.findById(token.sub)
    if (!admin || admin.tokenVersion !== token.v) throw new Error('expired')
    request.admin = admin
    next()
  } catch {
    response.status(401).json({ error: 'Please sign in.' })
  }
})

adminApi.get('/me', (request, response) => response.json({ email: request.admin.email }))
adminApi.get('/push', listPush)
adminApi.post('/push', createPush)
adminApi.patch('/push/:id', editPush)
adminApi.post('/push/:id/send-now', sendScheduledPush)
adminApi.delete('/push/history', async (_request, response) => {
  response.json({ cleared: await archivePushHistory() })
})
adminApi.delete('/push/history/:id', archivePushHistoryEntry)
adminApi.delete('/push/:id', cancelPush)

adminApi.put('/password', async (request, response) => {
  const { current = '', next = '' } = request.body ?? {}
  if (!await bcrypt.compare(String(current), request.admin.passwordHash)) return response.status(400).json({ error: 'The current password is wrong.' })
  if (String(next).length < 10 || Buffer.byteLength(String(next)) > 72) return response.status(400).json({ error: 'Use 10 to 72 characters for the new password.' })
  request.admin.passwordHash = await bcrypt.hash(String(next), 12)
  request.admin.tokenVersion += 1
  await request.admin.save()
  startSession(response, request.admin)
  response.json({ ok: true })
})

adminApi.get('/stats', async (request, response) => {
  const days = Math.min(90, Math.max(7, Number(request.query.days) || 14))
  const range = Array.from({ length: days }, (_, index) => today(new Date(Date.now() - (days - 1 - index) * 86_400_000)))
  const since = new Date(`${range[0]}T00:00:00+05:30`)
  const [events, leads, newLeads, byStatus] = await Promise.all([
    Event.find({ day: { $gte: range[0] } }).lean(),
    Lead.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { day: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: 'Asia/Kolkata' } }, page: '$page' }, count: { $sum: 1 } } },
    ]),
    Lead.countDocuments({ status: 'new' }),
    Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ])
  const total = type => events.filter(event => event.type === type).reduce((sum, event) => sum + event.count, 0)
  const sumBy = (rows, test) => rows.filter(test).reduce((sum, row) => sum + row.count, 0)
  response.json({
    days: range.map(day => ({
      day,
      views: sumBy(events, event => event.day === day && event.type === 'view'),
      leads: sumBy(leads, row => row._id.day === day),
    })),
    pages: defaultPages.map(({ slug, name }) => ({
      slug, name,
      views: sumBy(events, event => event.page === slug && event.type === 'view'),
      pay: sumBy(events, event => event.page === slug && event.type === 'pay'),
      leads: sumBy(leads, row => row._id.page === slug),
    })),
    totals: { views: total('view'), pay: total('pay'), calls: total('call') + total('whatsapp'), leads: leads.reduce((sum, row) => sum + row.count, 0), newLeads },
    statuses: Object.fromEntries(byStatus.map(row => [row._id, row.count])),
  })
})

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function leadFilter({ status, page, search }) {
  const filter = {}
  if (leadStatuses.includes(status)) filter.status = status
  if (slugs.includes(page)) filter.page = page
  if (typeof search === 'string' && search.trim()) {
    const text = new RegExp(escapeRegex(search.trim().slice(0, 60)), 'i')
    filter.$or = [{ phone: text }, { city: text }, { notes: text }]
  }
  return filter
}

adminApi.get('/orders', async (request, response) => {
  const size = 25
  const filter = {}
  const statuses = ['CREATED', 'PENDING', 'PAID', 'FAILED', 'CANCELLED']
  if (statuses.includes(request.query.status)) filter.status = request.query.status
  if (typeof request.query.search === 'string' && request.query.search.trim()) {
    const term = new RegExp(escapeRegex(request.query.search.trim().slice(0, 80)), 'i')
    filter.$or = [
      { gatewayOrder: term }, { paymentId: term }, { 'customerSnapshot.name': term },
      { 'customerSnapshot.email': term }, { 'customerSnapshot.phone': term }, { planName: term },
    ]
  }
  const total = await CheckoutOrder.countDocuments(filter)
  const pages = Math.max(1, Math.ceil(total / size))
  const page = Math.min(pages, Math.max(1, Number.parseInt(request.query.p, 10) || 1))
  const orders = await CheckoutOrder.find(filter)
    .select('createdAt paidAt gatewayOrder paymentId status amount currency method page planName classTime customerSnapshot buyer')
    .populate('buyer', 'name email phone')
    .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * size).limit(size).lean()
  const items = orders.map(({ buyer, customerSnapshot, ...order }) => ({
    ...order,
    customer: {
      name: customerSnapshot?.name || buyer?.name || '',
      email: customerSnapshot?.email || buyer?.email || '',
      phone: customerSnapshot?.phone || buyer?.phone || '',
    },
  }))
  response.json({ items, total, page, pages })
})

adminApi.get('/leads', async (request, response) => {
  const size = 25
  const page = Math.max(1, Number.parseInt(request.query.p, 10) || 1)
  const filter = leadFilter(request.query)
  const [items, total] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean(),
    Lead.countDocuments(filter),
  ])
  response.json({ items, total, page, pages: Math.max(1, Math.ceil(total / size)) })
})

// A leading = + - @ would run as a formula when the file is opened in Excel.
const csvCell = value => {
  const text = String(value ?? '')
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}

adminApi.get('/leads.csv', async (request, response) => {
  const leads = await Lead.find(leadFilter(request.query)).sort({ createdAt: -1 }).lean()
  const rows = leads.map(lead => [lead.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), lead.phone, lead.city, lead.page, lead.status, lead.notes])
  response.type('text/csv').attachment(`myfityoga-leads-${today()}.csv`)
  response.send(`﻿${[['Date (IST)', 'Phone', 'City', 'Page', 'Status', 'Notes'], ...rows].map(row => row.map(csvCell).join(',')).join('\r\n')}`)
})

adminApi.param('id', (request, response, next, id) => (
  mongoose.isValidObjectId(id) ? next() : response.status(404).json({ error: 'Not found.' })
))

adminApi.patch('/leads/:id', async (request, response) => {
  const changes = {}
  const { status, notes } = request.body ?? {}
  if (leadStatuses.includes(status)) changes.status = status
  if (typeof notes === 'string') changes.notes = notes.slice(0, 2000)
  const lead = await Lead.findByIdAndUpdate(request.params.id, changes, { returnDocument: 'after' }).lean()
  return lead ? response.json(lead) : response.status(404).json({ error: 'Not found.' })
})

adminApi.delete('/leads/:id', async (request, response) => {
  await Lead.findByIdAndDelete(request.params.id)
  response.json({ ok: true })
})

adminApi.get('/pages', async (_request, response) => {
  const pages = await Promise.all(slugs.map(getPage))
  response.json(pages.map(({ slug, name, type, updatedAt }) => ({ slug, path: publicPagePath(slug), name, type, updatedAt })))
})

adminApi.get('/consultations', async (_request, response) => {
  const saved = await Setting.find({ key: { $in: ['shared-consultation-men', 'shared-consultation-women'] } }).lean()
  const shared = Object.fromEntries(saved.map(item => [item.key.endsWith('-women') ? 'women' : 'men', item.value]))
  const pages = await Page.find({ type: 'condition' }).lean()
  const findConsultation = page => [...(page.content.pricing?.plans ?? []), ...(page.content.pricing?.starterPlans ?? [])].find(plan => plan.name === '1:1 Consultation')
  const men = pages.find(page => page.slug === 'men-wellness-course')
  const women = pages.find(page => page.slug === 'womens-live-classes')
  response.json({ men: shared.men ?? findConsultation(men), women: shared.women ?? findConsultation(women) })
})

adminApi.put('/consultations/:group', async (request, response) => {
  const women = request.params.group === 'women'
  if (!women && request.params.group !== 'men') return response.status(404).json({ error: 'Not found.' })
  const plan = request.body
  if (!plan || plan.name !== '1:1 Consultation' || !Number.isFinite(plan.price) || plan.price < 1 || !Array.isArray(plan.features))
    return response.status(400).json({ error: 'Enter valid consultation details.' })
  await Setting.findOneAndUpdate({ key: `shared-consultation-${request.params.group}` }, { value: plan }, { upsert: true })
  const pages = await Page.find({ type: 'condition', slug: women ? 'womens-live-classes' : { $nin: ['womens-live-classes'] } })
  for (const page of pages) {
    let changed = false
    for (const group of ['plans', 'starterPlans']) {
      for (const item of page.content.pricing?.[group] ?? []) {
        if (item.name !== '1:1 Consultation') continue
        for (const field of ['name', 'price', 'originalPrice', 'badge', 'description', 'features', 'button', 'featured']) item[field] = structuredClone(plan[field])
        item.keyword = 'consultation'
        changed = true
      }
    }
    if (changed) await Page.updateOne({ _id: page._id }, { $set: { 'content.pricing': page.content.pricing } })
  }
  clearCache()
  response.json({ ok: true })
})

adminApi.get('/pages/:slug', async (request, response) => {
  const page = await getPage(request.params.slug)
  if (!page) return response.status(404).json({ error: 'Not found.' })
  const { slug, name, seo, content, updatedAt } = page
  response.json({ slug, path: publicPagePath(slug), name, seo, content, updatedAt: updatedAt ?? null,
    ...((content.pricing || content.consultationPlan) && { keywordPrefix: keywordPrefix(slug) }) })
})

adminApi.put('/pages/:slug', async (request, response) => {
  const template = upgradePricing(structuredClone(defaultPages.find(page => page.slug === request.params.slug)))
  if (!template) return response.status(404).json({ error: 'Not found.' })
  const { seo, content, updatedAt } = request.body ?? {}
  const problem = findProblem(template.content, content) || findProblem(template.seo, seo, 'SEO')
    || ((template.type === 'condition' || template.type === 'quiz') && catalogProblem(content))
  if (problem) return response.status(400).json({ error: problem })
  const page = { slug: template.slug, type: template.type, name: template.name, seo, content }
  if (page.type === 'condition') content.pricing.plans = landingPricingPlans(content.pricing.plans)
  try {
    await renderPage(page, await getSettings())
  } catch {
    return response.status(400).json({ error: 'The page could not be built with these changes, so nothing was saved.' })
  }
  const filter = { slug: template.slug }
  if (updatedAt !== undefined) {
    if (updatedAt !== null && (typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))))
      return response.status(400).json({ error: 'Invalid page version.' })
    filter.updatedAt = updatedAt === null ? null : new Date(updatedAt)
  }
  const conflict = () => response.status(409).json({ error: 'This page changed after you opened it. Reload before saving.' })
  let saved
  try {
    saved = await Page.findOneAndUpdate(filter, page, { upsert: updatedAt == null, returnDocument: 'after' }).lean()
  } catch (error) {
    if (error.code === 11000 && updatedAt === null) return conflict()
    throw error
  }
  if (!saved) return conflict()
  const sharedConsultation = [...(content.pricing?.plans ?? []), ...(content.pricing?.starterPlans ?? [])]
    .find(plan => plan.name === '1:1 Consultation')
  if (sharedConsultation && template.slug !== 'womens-live-classes') {
    const sharedFields = ['name', 'price', 'originalPrice', 'badge', 'description', 'features', 'button', 'featured', 'keyword']
    const pages = await Page.find({ type: 'condition', slug: { $nin: ['womens-live-classes'] } })
    for (const otherPage of pages) {
      let changed = false
      for (const group of ['plans', 'starterPlans']) {
        for (const plan of otherPage.content.pricing?.[group] ?? []) {
          if (plan.name !== '1:1 Consultation') continue
          for (const field of sharedFields) plan[field] = structuredClone(sharedConsultation[field])
          changed = true
        }
      }
      if (changed) await Page.updateOne({ _id: otherPage._id }, { $set: { 'content.pricing': otherPage.content.pricing } })
    }
  }
  clearCache()
  response.json({ updatedAt: saved.updatedAt })
})

adminApi.get('/pages/:slug/original', (request, response) => {
  const page = upgradePricing(structuredClone(defaultPages.find(item => item.slug === request.params.slug)))
  return page ? response.json({ seo: page.seo, content: page.content }) : response.status(404).json({ error: 'Not found.' })
})

adminApi.get('/settings', async (_request, response) => response.json(await getSettings()))

adminApi.get('/coupons', async (_request, response) => response.json({ coupons: await getCoupons() }))

adminApi.put('/coupons', async (request, response) => {
  const coupons = request.body?.coupons
  const problem = couponProblem(coupons)
  if (problem) return response.status(400).json({ error: problem })
  await Setting.findOneAndUpdate({ key: 'coupons' }, { value: coupons }, { upsert: true })
  response.json({ ok: true })
})

adminApi.put('/settings', async (request, response) => {
  const problem = findProblem(defaultSettings, request.body ?? {}, 'Settings')
  if (problem) return response.status(400).json({ error: problem })
  await Setting.findOneAndUpdate({ key: 'site' }, { value: request.body }, { upsert: true })
  clearCache()
  response.json({ ok: true })
})

/** Small preview address for an image field. */
adminApi.get('/preview', (request, response) => {
  const url = resolveMedia(String(request.query.url ?? ''), 'icon')
  if (!/^(https:\/\/|\/(?!\/))/.test(url)) return response.status(400).end()
  response.redirect(url)
})

adminApi.post('/media', raw({ type: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'], limit: process.env.VERCEL === '1' ? '4mb' : '12mb' }), async (request, response) => {
  if (!Buffer.isBuffer(request.body) || !request.body.length) return response.status(400).json({ error: 'Choose a PNG, JPG, WebP or AVIF image.' })
  try {
    const output = await sharp(request.body, { limitInputPixels: 50_000_000 }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
    const name = `${crypto.createHash('sha256').update(output).digest('hex').slice(0, 20)}.webp`
    if (process.env.VERCEL === '1') {
      await Upload.updateOne({ _id: name }, { $set: { content: output } }, { upsert: true })
    } else {
      await fs.mkdir(uploadsDir, { recursive: true })
      await fs.writeFile(path.join(uploadsDir, name), output)
    }
    response.status(201).json({ url: `/uploads/${name}`, bytes: output.length })
  } catch {
    response.status(400).json({ error: 'That file could not be read as an image.' })
  }
})
