import fs from 'node:fs'
import path from 'node:path'
import { root } from './config.js'

export const mediaDir = path.join(root, 'client/public/media')
const manifestFile = path.join(mediaDir, 'manifest.json')
const remoteHosts = /^https:\/\/(files\.leadconnectorhq\.com|assets\.cdn\.filesafe\.space|content\.apisystem\.tech)\//

export const isRemoteMedia = value => typeof value === 'string' && remoteHosts.test(value)
export const isStream = url => /\.m3u8(?:[?#]|$)/i.test(url)
export const isVideo = url => /\.(mp4|mov|webm)(?:[?#]|$)/i.test(url) || isStream(url)

export function readManifest() {
  try {
    return JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
  } catch {
    return {}
  }
}

export const writeManifest = manifest => fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)

/** Display width ceiling, at 2x density, for a content field. */
export const widthFor = key => {
  if (key === 'background') return 1600
  if (key === 'backgroundMobile') return 900
  if (key === 'poster' || key === 'posterMobile') return 900
  if (/icon/i.test(key)) return 160
  return 780
}

let manifest = readManifest()
export const useMediaManifest = value => { manifest = value }

/** Local compressed copy when there is one, otherwise the original CDN's own WebP resizer. */
function resolveUrl(url, key) {
  if (!isRemoteMedia(url)) return url
  if (manifest[url]) return manifest[url]
  if (isVideo(url) || /\.svg$/i.test(url)) return url
  return `https://images.leadconnectorhq.com/image/f_webp/q_80/r_${widthFor(key)}/u_${url}`
}

export function resolveMedia(value, key = '') {
  if (typeof value === 'string') return resolveUrl(value, key)
  if (Array.isArray(value)) return value.map(item => resolveMedia(item, key))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, resolveMedia(item, name)]))
  }
  return value
}

export function collectMedia(value, key = '', found = new Map()) {
  if (isRemoteMedia(value)) found.set(value, Math.max(found.get(value) ?? 0, widthFor(key)))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([name, item]) => collectMedia(item, Array.isArray(value) ? key : name, found))
  return found
}
