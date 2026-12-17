import { upgradePricing } from './checkout-catalog.js'
import mongoose from 'mongoose'
import { mongoUri } from './config.js'
import { defaultPages, defaultSettings } from './content/index.js'
import { Page, Setting } from './models.js'

mongoose.set('bufferCommands', false)

export const databaseReady = () => mongoose.connection.readyState === 1

/** Keeps trying in the background: the public site works from defaults while MongoDB is away. */
export async function connect({ retry = true } = {}) {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 })
  } catch (error) {
    if (!retry) throw error
    console.error(`MongoDB is unavailable (${error.message}). Retrying in 10 seconds.`)
    setTimeout(connect, 10_000).unref()
  }
}

const defaultPage = slug => defaultPages.find(page => page.slug === slug)

export async function getPage(slug) {
  const saved = databaseReady() ? await Page.findOne({ slug }).lean() : null
  return upgradePricing(saved ?? defaultPage(slug) ?? null)
}

export async function getSettings() {
  const saved = databaseReady() ? await Setting.findOne({ key: 'site' }).lean() : null
  return { ...defaultSettings, ...saved?.value }
}

export const slugs = defaultPages.map(page => page.slug)
