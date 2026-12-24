import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Admin = model('Admin', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  // Raised on every password change, which signs out all earlier sessions.
  tokenVersion: { type: Number, default: 0 },
}, { timestamps: true }))

export const Page = model('Page', new Schema({
  slug: { type: String, required: true, unique: true },
  type: { type: String, enum: ['home', 'programme', 'quiz', 'live', 'catalogue', 'condition', 'payment', 'thankYou', 'policy'], required: true },
  name: { type: String, required: true },
  seo: { title: String, description: String },
  content: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true, minimize: false }))

export const Setting = model('Setting', new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true, minimize: false }))

export const leadStatuses = ['new', 'contacted', 'joined', 'closed']

const leadSchema = new Schema({
  phone: { type: String, required: true },
  city: { type: String, default: '' },
  page: { type: String, default: '' },
  status: { type: String, enum: leadStatuses, default: 'new' },
  notes: { type: String, default: '' },
}, { timestamps: true })
leadSchema.index({ createdAt: -1 })
export const Lead = model('Lead', leadSchema)

/** One counter per day, page, action and label. No visitor data is stored. */
const eventSchema = new Schema({
  day: { type: String, required: true },
  page: String,
  type: { type: String, enum: ['view', 'call', 'whatsapp', 'pay'], required: true },
  label: String,
  count: { type: Number, default: 0 },
})
eventSchema.index({ day: 1, page: 1, type: 1, label: 1 }, { unique: true })
export const Event = model('Event', eventSchema)

export const Upload = model('Upload', new Schema({
  _id: String,
  content: { type: Buffer, required: true },
}))
