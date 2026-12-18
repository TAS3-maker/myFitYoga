import { fileURLToPath } from 'node:url'
import path from 'node:path'
import dotenv from 'dotenv'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
dotenv.config({ path: path.join(root, '.env'), quiet: true })

export const production = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
export const port = Number(process.env.PORT ?? 3000)
export const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/myfityoga'
export const siteUrl = (process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://localhost:${port}`)).replace(/\/$/, '')
export const uploadsDir = path.resolve(root, process.env.UPLOADS_DIR || 'server/uploads')
export const jwtSecret = process.env.JWT_SECRET || ''

export function assertConfig() {
  if (jwtSecret.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters. See .env.example.')
}
