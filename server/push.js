import { timingSafeEqual } from 'node:crypto'
import { Temporal } from '@js-temporal/polyfill'
import mongoose from 'mongoose'
import { sendNotification } from 'web-push'
import { databaseReady } from './store.js'
import { drainGhlPayments } from './ghl-payments.js'

const { Schema } = mongoose
const Subscription = mongoose.model('PushSubscription', new Schema({
  endpoint: { type: String, required: true, unique: true },
  keys: { p256dh: String, auth: String },
}, { timestamps: true }))

const campaignSchema = new Schema({
  title: String,
  body: String,
  url: String,
  scheduledAt: Date,
  startedAt: Date,
  finishedAt: Date,
  status: { type: String, default: 'scheduled' },
  leaseUntil: Date,
  cursor: Schema.Types.ObjectId,
  accepted: { type: Number, default: 0 },
  expired: { type: Number, default: 0 },
  failed: { type: Number, default: 0 },
  daily: { timeZone: String, time: String },
  repeatStoppedAt: Date,
  historyClearedAt: Date,
  lastRun: {
    finishedAt: Date,
    accepted: Number,
    expired: Number,
    failed: Number,
  },
}, { timestamps: true })
campaignSchema.index({ status: 1, scheduledAt: 1 })
campaignSchema.index({ status: 1, historyClearedAt: 1, createdAt: -1, _id: -1 })
const Campaign = mongoose.model('PushCampaign', campaignSchema)

const providers = [
  /^https:\/\/fcm\.googleapis\.com\/fcm\/send\/[\w:-]+$/,
  /^https:\/\/updates\.push\.services\.mozilla\.com\/wpush\/v2\/[\w-]+$/,
  /^https:\/\/[a-z0-9-]+\.notify\.windows\.com\/w\/\?.+$/,
  /^https:\/\/web\.push\.apple\.com\/Q[A-Za-z0-9_-]+$/,
]
const batchSize = 25

function details() {
  const { PUSH_SUBJECT: subject, PUSH_PUBLIC_KEY: publicKey, PUSH_PRIVATE_KEY: privateKey } = process.env
  return subject && publicKey && privateKey ? { subject, publicKey, privateKey } : undefined
}

function parseSubscription(value) {
  const { endpoint, keys } = value ?? {}
  if (typeof endpoint !== 'string' || endpoint.length > 2048 || !providers.some(pattern => pattern.test(endpoint))) return
  if (typeof keys?.p256dh !== 'string' || !/^B[A-Za-z0-9_-]{86}$/.test(keys.p256dh) ||
      typeof keys.auth !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(keys.auth)) return
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } }
}

export function pushConfig(_request, response) {
  response.set('Cache-Control', 'no-store').json({ publicKey: details()?.publicKey ?? null })
}

export async function subscribePush(request, response) {
  const subscription = parseSubscription(request.body)
  if (!subscription) return response.status(400).json({ error: 'Invalid or unsupported browser subscription.' })
  if (!details() || !databaseReady()) return response.status(503).json({ error: 'Notifications are unavailable.' })
  await Subscription.updateOne({ endpoint: subscription.endpoint }, { $set: { keys: subscription.keys } }, { upsert: true })
  response.status(204).end()
}

export async function unsubscribePush(request, response) {
  const subscription = parseSubscription(request.body)
  if (!subscription) return response.status(400).json({ error: 'Invalid subscription.' })
  if (!databaseReady()) return response.status(503).json({ error: 'Notifications are unavailable.' })
  await Subscription.deleteOne({ endpoint: subscription.endpoint, 'keys.auth': subscription.keys.auth })
  response.status(204).end()
}

const historyFilter = { status: { $in: ['finished', 'cancelled'] }, historyClearedAt: null }
const historyPageSize = 10

export async function listPush(request, response) {
  const requestedPage = Number(request.query.page)
  const [subscribers, active, total] = await Promise.all([
    Subscription.countDocuments(),
    Campaign.find({ status: { $in: ['scheduled', 'sending'] } }).select('-cursor -leaseUntil').sort({ scheduledAt: 1, _id: 1 }).lean(),
    Campaign.countDocuments(historyFilter),
  ])
  const pages = Math.max(1, Math.ceil(total / historyPageSize))
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, pages)) : 1
  const history = await Campaign.find(historyFilter).select('-cursor -leaseUntil').sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * historyPageSize).limit(historyPageSize).lean()
  response.json({ configured: Boolean(details()), subscribers, active, history, page, pages, total })
}

export async function archivePushHistory() {
  const result = await Campaign.updateMany(historyFilter, { $set: { historyClearedAt: new Date() } })
  return result.modifiedCount
}

export async function archivePushHistoryEntry(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(404).json({ error: 'History entry not found.' })
  const result = await Campaign.updateOne({ ...historyFilter, _id: request.params.id }, { $set: { historyClearedAt: new Date() } })
  if (!result.modifiedCount) return response.status(404).json({ error: 'History entry not found.' })
  response.status(204).end()
}

function isSitePath(value) {
  // Reject ambiguous paths that URL parsers could turn into a cross-origin link.
  // eslint-disable-next-line no-control-regex
  return typeof value === 'string' && value.length <= 500 && /^\/(?!\/)[^\\\x00-\x20]*$/.test(value)
}

function parseCampaign(input, { requireSchedule = false } = {}) {
  const { title, body, url = '/', scheduledAt, daily } = input ?? {}
  const now = new Date()
  if (requireSchedule && !scheduledAt && daily === undefined) return { error: 'Choose a future send time.' }
  let time = scheduledAt ? new Date(scheduledAt) : now
  let recurrence
  if (daily !== undefined) {
    try {
      const { firstAt, timeZone } = daily ?? {}
      if (scheduledAt || typeof firstAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(firstAt) ||
          typeof timeZone !== 'string' || timeZone.length > 100) throw new RangeError()
      const localStart = Temporal.PlainDateTime.from(firstAt)
      time = new Date(localStart.toZonedDateTime(timeZone).epochMilliseconds)
      if (time <= now) throw new RangeError()
      recurrence = { timeZone, time: localStart.toPlainTime().toString({ smallestUnit: 'minute' }) }
    } catch {
      return { error: 'Choose a future start date and time for the daily schedule.' }
    }
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 80 ||
      typeof body !== 'string' || !body.trim() || body.length > 240 ||
      !isSitePath(url) ||
      (scheduledAt && (typeof scheduledAt !== 'string' || !Number.isFinite(+time) || time <= now))) {
    return { error: 'Enter a title, message, site path and a future time if scheduling.' }
  }
  return { fields: { title: title.trim(), body: body.trim(), url, scheduledAt: time }, recurrence }
}

export async function createPush(request, response) {
  if (!details()) return response.status(503).json({ error: 'Configure Web Push before sending.' })
  const { fields, recurrence, error } = parseCampaign(request.body)
  if (error) return response.status(400).json({ error })
  const campaign = await Campaign.create({ ...fields, daily: recurrence })
  let delivery
  if (!request.body?.scheduledAt && !recurrence) {
    try {
      delivery = await drainPush(campaign._id)
    } catch (error) {
      console.error('Immediate push attempt:', error.name)
    }
  }
  response.status(201).json({ id: campaign.id, delivery })
}

export async function editPush(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(404).json({ error: 'Notification not found.' })
  const revision = request.body?.updatedAt
  if (typeof revision !== 'string' || !Number.isFinite(Date.parse(revision))) {
    return response.status(400).json({ error: 'Refresh the notification before editing.' })
  }
  const { fields, recurrence, error } = parseCampaign(request.body, { requireSchedule: true })
  if (error) return response.status(400).json({ error })
  const result = await Campaign.updateOne({
    _id: request.params.id, status: 'scheduled', updatedAt: new Date(revision),
  }, recurrence
    ? { $set: { ...fields, daily: recurrence } }
    : { $set: fields, $unset: { daily: '' } })
  if (!result.matchedCount) {
    return response.status(409).json({ error: 'This notification changed or started sending. Close the editor and refresh its details.' })
  }
  response.status(204).end()
}

export async function cancelPush(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) return response.sendStatus(404)
  const result = await Campaign.updateOne({
    _id: request.params.id,
    $or: [{ status: 'scheduled' }, {
      status: 'sending', 'daily.timeZone': { $exists: true }, repeatStoppedAt: { $exists: false },
    }],
  }, [{ $set: {
    status: { $cond: [{ $eq: ['$status', 'scheduled'] }, 'cancelled', '$status'] },
    repeatStoppedAt: new Date(),
  } }], { updatePipeline: true })
  if (!result.modifiedCount) return response.status(409).json({ error: 'This notification can no longer be cancelled.' })
  response.status(204).end()
}

export async function sendScheduledPush(request, response) {
  const { id } = request.params
  if (!mongoose.isValidObjectId(id)) return response.status(404).json({ error: 'Notification not found.' })
  if (!details()) return response.status(503).json({ error: 'Configure Web Push before sending.' })
  const delivery = await drainPush(new mongoose.Types.ObjectId(id), { sendNow: true })
  if (!delivery) return response.status(409).json({ error: 'This notification is already being processed or is no longer queued.' })
  response.json({ delivery })
}

async function deliver(subscription, campaign, vapidDetails) {
  const id = `${campaign._id}-${campaign.scheduledAt.getTime()}`
  const payload = JSON.stringify({ title: campaign.title, body: campaign.body, url: campaign.url, id })
  try {
    await sendNotification(subscription, payload, { vapidDetails, TTL: 3600, timeout: 8000 })
    return 'accepted'
  } catch (error) {
    if (error.statusCode !== 404 && error.statusCode !== 410) return 'failed'
    await Subscription.deleteOne({ _id: subscription._id, updatedAt: subscription.updatedAt })
    return 'expired'
  }
}

function nextDailySend(campaign, now) {
  const { timeZone, time } = campaign.daily
  const lastDate = Temporal.Instant.fromEpochMilliseconds(campaign.startedAt.getTime()).toZonedDateTimeISO(timeZone).toPlainDate()
  const localNow = Temporal.Instant.fromEpochMilliseconds(now.getTime()).toZonedDateTimeISO(timeZone)
  let date = localNow.toPlainDate()
  if (Temporal.PlainDate.compare(date, lastDate) <= 0) date = lastDate.add({ days: 1 })
  let next = date.toZonedDateTime({ timeZone, plainTime: time })
  if (next.epochMilliseconds <= now.getTime()) next = date.add({ days: 1 }).toZonedDateTime({ timeZone, plainTime: time })
  return new Date(next.epochMilliseconds)
}

export async function drainPush(campaignId, { sendNow = false } = {}) {
  const vapidDetails = details()
  if (!vapidDetails || !databaseReady()) return
  const now = new Date()
  const leaseUntil = new Date(+now + 45_000)
  const expedite = Boolean(campaignId && sendNow)
  const campaign = await Campaign.findOneAndUpdate({
    ...(campaignId && { _id: campaignId }),
    ...(!expedite && { scheduledAt: { $lte: now } }),
    $or: [{ status: 'scheduled' }, { status: 'sending', leaseUntil: { $lte: now } }],
  }, [{ $set: {
    status: 'sending', leaseUntil, startedAt: { $ifNull: ['$startedAt', now] },
    ...(expedite && { scheduledAt: { $min: ['$scheduledAt', now] } }),
  } }],
  { sort: { scheduledAt: 1, _id: 1 }, returnDocument: 'after', updatePipeline: true }).lean()
  if (!campaign) return

  const recipients = await Subscription.find({
    createdAt: { $lte: campaign.startedAt },
    ...(campaign.cursor && { _id: { $gt: campaign.cursor } }),
  }).sort({ _id: 1 }).limit(batchSize).lean()
  const results = await Promise.all(recipients.map(subscription => deliver(subscription, campaign, vapidDetails)))
  const counts = {
    accepted: results.filter(result => result === 'accepted').length,
    expired: results.filter(result => result === 'expired').length,
    failed: results.filter(result => result === 'failed').length,
  }
  const claim = { _id: campaign._id, leaseUntil }
  if (recipients.length === batchSize) {
    const result = await Campaign.updateOne(claim, {
      $set: { cursor: recipients.at(-1)._id, leaseUntil: new Date(0) },
      $inc: counts,
    })
    return result.matchedCount ? 'sending' : undefined
  }
  const finishedAt = new Date()
  if (campaign.daily?.timeZone && !campaign.repeatStoppedAt) {
    const result = await Campaign.updateOne({ ...claim, repeatStoppedAt: { $exists: false } }, {
      $set: {
        status: 'scheduled',
        scheduledAt: nextDailySend(campaign, finishedAt),
        lastRun: {
          finishedAt,
          accepted: campaign.accepted + counts.accepted,
          expired: campaign.expired + counts.expired,
          failed: campaign.failed + counts.failed,
        },
        accepted: 0, expired: 0, failed: 0,
      },
      $unset: { startedAt: '', leaseUntil: '', cursor: '' },
    })
    if (result.modifiedCount) return 'finished'
  }
  const result = await Campaign.updateOne(claim, {
    $set: { status: 'finished', finishedAt },
    $inc: counts,
  })
  return result.matchedCount ? 'finished' : undefined
}

export async function runPushCron(request, response) {
  const secret = process.env.CRON_SECRET
  if (!secret) return response.sendStatus(404)
  const actual = Buffer.from(request.get('Authorization') ?? '')
  const expected = Buffer.from('Bearer ' + secret)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return response.sendStatus(401)
  if (!databaseReady()) return response.sendStatus(503)
  await Promise.all([drainPush(), drainGhlPayments()])
  response.status(204).end()
}
