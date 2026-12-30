import { pathToFileURL } from 'node:url'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'
import { production, root, siteUrl } from './config.js'
import { resolveMedia } from './media.js'
import { getPage, getSettings, publicPagePath } from './store.js'
import { defaultPages } from './content/index.js'
import { checkoutPage, checkoutPlans, planKeyword } from './checkout-catalog.js'

const clientDir = path.join(root, 'client')
const distDir = path.join(clientDir, 'dist')
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char => escapes[char])
const pageModules = { catalogue: 'Catalogue', quiz: 'Quiz', home: 'Home', live: 'Live', policy: 'Policy', thankYou: 'ThankYou', condition: 'Condition', payment: 'Pay' }
const pageFonts = {
  quiz: ['inter-latin', 'poppins-latin-400', 'poppins-latin-600'],
  catalogue: ['inter-latin', 'poppins-latin-400', 'poppins-latin-500'],
  home: ['poppins-latin-400', 'poppins-latin-500', 'poppins-latin-700', 'playfair'],
  live: ['inter-latin', 'poppins-latin-400', 'poppins-latin-500'],
  policy: ['montserrat-latin', 'open-sans-latin-wght'],
  thankYou: ['montserrat-latin', 'open-sans-latin-wght'],
  condition: ['montserrat-latin', 'open-sans-latin-wght'],
  payment: ['poppins-latin-400', 'poppins-latin-600'],
}

let build
let vite
const cache = new Map()

export const useVite = server => { vite = server }
export const clearCache = () => cache.clear()

export function useBuild(render, { manifest, css, fonts }) {
  build = { render, entry: manifest['index.html'].file, css, fonts, manifest,
    chunk: type => manifest[`src/site/pages/${pageModules[type]}.jsx`] }
}

async function loadBuild() {
  if (build) return build
  const manifest = JSON.parse(fs.readFileSync(path.join(distDir, '.vite/manifest.json'), 'utf8'))
  const { render } = await import(pathToFileURL(path.join(clientDir, 'dist-server/entry-server.js')).href)
  useBuild(render, {
    manifest,
    css: manifest['index.html'].css.map(file => fs.readFileSync(path.join(distDir, file), 'utf8')).join(''),
    fonts: fs.readdirSync(path.join(distDir, 'assets')).filter(file => file.endsWith('.woff2')),
  })
  return build
}

/** Renders a page to a complete document. Also used to check edits before they are saved. */
export async function renderPage(page, settings) {
  const data = {
    page: { type: page.type, content: resolveMedia(page.content) },
    settings: resolveMedia(settings),
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  const hero = data.page.content.hero ?? {}
  const canonical = `${siteUrl}${publicPagePath(page.slug)}`
  const preloads = []
  if (hero.backgroundMobile) {
    preloads.push(`<link rel="preload" as="image" href="${escapeHtml(hero.backgroundMobile)}" media="(width < 48rem)" fetchpriority="high">`)
    preloads.push(`<link rel="preload" as="image" href="${escapeHtml(hero.background)}" media="(width >= 48rem)" fetchpriority="high">`)
  } else if (hero.background) {
    preloads.push(`<link rel="preload" as="image" href="${escapeHtml(hero.background)}" fetchpriority="high">`)
  }

  let body
  let styles
  let scripts
  if (vite) {
    const { render } = await vite.ssrLoadModule('/src/site/entry-server.jsx')
    body = render(data)
    styles = '<link rel="stylesheet" href="/src/site/site.css">'
    scripts = '<script type="module" src="/src/site/entry-client.jsx"></script>'
  } else {
    const current = await loadBuild()
    body = current.render(data)
    styles = `<style>${current.css}</style>`
    const fonts = pageFonts[page.type].map(name => current.fonts.find(file => file.startsWith(name))).filter(Boolean)
    preloads.push(...fonts.map(file => `<link rel="preload" as="font" type="font/woff2" href="/assets/${file}" crossorigin>`))
    const chunk = current.chunk(page.type)
    preloads.push(...[...new Set([chunk.file, ...(chunk.imports ?? []).map(name => current.manifest[name].file)])]
      .filter(file => file !== current.entry).map(file => `<link rel="modulepreload" href="/${file}">`))
    scripts = `<script type="module" src="/${current.entry}"></script>`
  }

  const title = escapeHtml(page.seo?.title || page.name)
  const description = escapeHtml(page.seo?.description)
  const document = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="manifest" href="/site.webmanifest">
<link rel="apple-touch-icon" href="/media/favicon-192.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${escapeHtml(canonical)}">
${preloads.join('\n')}
${styles}
<script src="/assets/meta-pixel-v1.js"></script>
</head>
<body>
<noscript><img height="1" width="1" hidden alt="" src="https://www.facebook.com/tr?id=1388958032664376&amp;ev=PageView&amp;noscript=1"></noscript>
<div id="root">${body}</div>
<script type="application/json" id="page-data">${json}</script>
${scripts}
</body>
</html>`
  return vite ? vite.transformIndexHtml(`/${page.slug}`, document) : document
}

export async function getDocument(slug) {
  if (cache.has(slug)) return cache.get(slug)
  const page = await getPage(slug)
  if (!page) return null
  if (page.type === 'payment') {
    const pages = await Promise.all(defaultPages.filter(checkoutPage).map(item => getPage(item.slug)))
    const choices = pages.flatMap(item => checkoutPlans(item).map(({ plan, batches, couponEligible }) => ({
      page: item.slug,
      plan: { planId: plan.planId, name: plan.name, price: plan.price },
      keyword: planKeyword(item.slug, plan), batches: batches?.map(({ time }) => ({ time })), couponEligible,
      consultation: plan.name === '1:1 Consultation', womenConsultation: item.slug === 'womens-live-classes',
    })))
    const consultationChoices = [
      choices.find(choice => choice.consultation && !choice.womenConsultation && pages.find(item => item.slug === choice.page)?.type === 'condition'),
      choices.find(choice => choice.consultation && choice.womenConsultation && pages.find(item => item.slug === choice.page)?.type === 'condition'),
    ].filter(Boolean)
    consultationChoices.forEach(choice => {
      choice.plan.name = choice.womenConsultation ? 'Women’s Live Consultation' : 'Men’s Live Consultation'
    })
    const groups = pages.map(item => ({
      page: item.slug, name: item.name,
      choices: choices.filter(choice => choice.page === item.slug && !choice.consultation),
    })).filter(group => group.choices.length)
    groups.push({ page: '', name: 'Consultations', choices: consultationChoices })
    page.content = { ...page.content, groups }
  }
  const html = await renderPage(page, await getSettings())
  const buffer = Buffer.from(html)
  const result = {
    plain: buffer,
    br: production ? brotliCompressSync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }) : null,
    gzip: production ? gzipSync(buffer) : null,
    etag: `"${crypto.createHash('sha1').update(buffer).digest('base64url')}"`,
  }
  if (production) {
    cache.set(slug, result)
    // A short life also picks up edits made through another server process.
    setTimeout(() => cache.get(slug) === result && cache.delete(slug), 60_000).unref()
  }
  return result
}
