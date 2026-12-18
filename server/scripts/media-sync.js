/**
 * Copies every remote image into client/public/media as compressed WebP, so the site no
 * longer depends on the old CDN. Add --videos to copy the videos too.
 * Safe to run again: files that are already there are skipped.
 */
import crypto from 'node:crypto'
import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import mongoose from 'mongoose'
import sharp from 'sharp'
import { defaultPages, defaultSettings } from '../content/index.js'
import { collectMedia, isStream, isVideo, mediaDir, readManifest, writeManifest } from '../media.js'
import { Page, Setting } from '../models.js'
import { connect } from '../store.js'

const withVideos = process.argv.includes('--videos')
const run = promisify(execFile)
const media = collectMedia([defaultPages, defaultSettings])
try {
  await connect({ retry: false })
  collectMedia([await Page.find().lean(), await Setting.find().lean()].map(rows => JSON.parse(JSON.stringify(rows))), '', media)
} catch {
  console.log('MongoDB is not reachable: using the built-in content only.')
}

await fs.mkdir(mediaDir, { recursive: true })
const manifest = readManifest()
const failures = []
let copied = 0
let before = 0
let after = 0

async function copy([url, width]) {
  if (isVideo(url) && !withVideos) return
  if (manifest[url]) {
    try {
      await fs.access(path.join(mediaDir, path.basename(manifest[url])))
      return
    } catch {
      delete manifest[url]
    }
  }
  let temporary
  try {
    const source = process.env.MEDIA_MIRROR ? url.replace(/^https:\/\/[^/]+/, process.env.MEDIA_MIRROR) : url
    if (isStream(url)) {
      const id = crypto.createHash('sha256').update(url).digest('hex').slice(0, 12)
      const name = `stream-${id}.mp4`
      temporary = path.join(mediaDir, `.part-${crypto.randomUUID()}.mp4`)
      await run('ffmpeg', ['-nostdin', '-v', 'error', '-i', source, '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy',
        '-movflags', '+faststart', temporary], { timeout: 600_000, windowsHide: true })
      const { size } = await fs.stat(temporary)
      await fs.rename(temporary, path.join(mediaDir, name))
      temporary = undefined
      manifest[url] = `/media/${name}`
      copied += 1
      before += size
      after += size
      return
    }
    const response = await fetch(source, { signal: AbortSignal.timeout(isVideo(url) ? 300_000 : 60_000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const input = Buffer.from(await response.arrayBuffer())
    const extension = path.extname(new URL(url).pathname).toLowerCase()
    const keep = extension === '.svg' || isVideo(url)
    const output = keep ? input : await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toBuffer()
    const label = path.basename(new URL(url).pathname, extension).slice(0, 40)
    const name = `${label}-${crypto.createHash('sha256').update(output).digest('hex').slice(0, 10)}${keep ? extension : '.webp'}`
    await fs.writeFile(path.join(mediaDir, name), output)
    manifest[url] = `/media/${name}`
    copied += 1
    before += input.length
    after += output.length
  } catch (error) {
    failures.push(`${url}: ${error.cause?.message ?? error.message}`)
  } finally {
    if (temporary) await fs.rm(temporary, { force: true })
  }
}

const queue = [...media]
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await copy(queue.shift()) }))
writeManifest(Object.fromEntries(Object.entries(manifest).sort()))
await mongoose.disconnect()

const size = bytes => `${(bytes / 1024 / 1024).toFixed(2)} MB`
console.log(`Copied ${copied} files: ${size(before)} down to ${size(after)}.`)
if (failures.length) {
  console.error(`${failures.length} failed. The site keeps using the original address for these:\n${failures.join('\n')}`)
  process.exitCode = 1
}
console.log('Run `npm run build` to publish the new files.')
