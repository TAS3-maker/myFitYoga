import { Router, json } from 'express'
import { rateLimit } from 'express-rate-limit'
import { Event, Lead } from '../models.js'
import { databaseReady, slugs } from '../store.js'
import { pushConfig, subscribePush, unsubscribePush } from '../push.js'

export const publicApi = Router()
publicApi.use(json({ limit: '10kb' }))

const pushLimit = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false })
publicApi.get('/push/config', pushConfig)
publicApi.post('/push/subscriptions', pushLimit, subscribePush)
publicApi.delete('/push/subscriptions', pushLimit, unsubscribePush)

publicApi.get('/health', (_request, response) => {
  response.status(databaseReady() ? 200 : 503).json({ status: databaseReady() ? 'ok' : 'degraded', database: databaseReady() })
})

const cleanPage = value => {
  const slug = String(value ?? '').replace(/^\/|\/$/g, '')
  return slugs.includes(slug) ? slug : slugs[0]
}

const leadLimit = rateLimit({ windowMs: 10 * 60_000, limit: 8, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Please try again in a few minutes.' } })

publicApi.post('/leads', leadLimit, async (request, response) => {
  const { phone = '', city = '', page, website } = request.body ?? {}
  // Hidden field that only bots fill in.
  if (website) return response.status(201).json({ ok: true })
  const number = String(phone).replace(/[\s().-]/g, '')
  if (!/^\+?\d{10,15}$/.test(number)) return response.status(400).json({ error: 'Please enter a valid phone number.' })
  if (!String(city).trim()) return response.status(400).json({ error: 'Please enter your city.' })
  if (!databaseReady()) return response.status(503).json({ error: 'We could not save your request. Please call us instead.' })
  await Lead.create({ phone: number, city: String(city).trim().slice(0, 80), page: cleanPage(page) })
  response.status(201).json({ ok: true })
})

const eventLimit = rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: false, legacyHeaders: false })
const eventTypes = ['view', 'call', 'whatsapp', 'pay']
export const today = (date = new Date()) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

publicApi.post('/events', eventLimit, async (request, response) => {
  const { type, label = '', page } = request.body ?? {}
  if (!eventTypes.includes(type)) return response.status(400).json({ error: 'Unknown event.' })
  if (databaseReady()) {
    const key = { day: today(), page: cleanPage(page), type, label: String(label).slice(0, 60) }
    await Event.updateOne(key, { $inc: { count: 1 } }, { upsert: true })
  }
  response.status(204).end()
})
