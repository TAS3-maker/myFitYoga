import { checkoutApi } from './routes/checkout.js'
import fs from 'node:fs'
import path from 'node:path'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import express from 'express'
import helmet from 'helmet'
import { production, root, siteUrl, uploadsDir } from './config.js'
import { getDocument } from './render.js'
import { adminApi } from './routes/admin.js'
import { publicApi } from './routes/public.js'
import { databaseReady, homeSlug, publicPagePath, slugs } from './store.js'
import { Upload } from './models.js'
import { runPushCron } from './push.js'

const clientDir = path.join(root, 'client')
const distDir = path.join(clientDir, 'dist')
const year = 'public, max-age=31536000, immutable'

/** Scripts and styles are compressed once and served from memory. */
function compressedAssets() {
  const files = new Map()
  for (const name of fs.readdirSync(path.join(distDir, 'assets')).filter(file => /\.(js|css)$/.test(file))) {
    const content = fs.readFileSync(path.join(distDir, 'assets', name))
    files.set(`/assets/${name}`, { br: brotliCompressSync(content), gzip: gzipSync(content), plain: content, type: name.endsWith('.js') ? 'text/javascript' : 'text/css' })
  }
  return (request, response, next) => {
    const file = files.get(request.path)
    if (!file) return next()
    response.set('Cache-Control', year).type(file.type)
    sendBest(request, response, file)
  }
}

function sendBest(request, response, file) {
  response.vary('Accept-Encoding')
  const encoding = request.acceptsEncodings(['br', 'gzip', 'identity'])
  if (file[encoding]) return response.set('Content-Encoding', encoding).end(file[encoding])
  response.end(file.plain)
}

export async function createApp(vite, { serverless = false, adminHtml } = {}) {
  const app = express()
  app.set('trust proxy', Number(process.env.TRUST_PROXY) || 0)
  app.disable('x-powered-by')
  app.set('etag', false)

  const https = siteUrl.startsWith('https:')
  app.use(helmet({
    contentSecurityPolicy: production ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://checkout.razorpay.com', 'https://connect.facebook.net'],
        frameSrc: ["'self'", 'https://*.razorpay.com', 'https://api.leadconnectorhq.com'],
        connectSrc: ["'self'", 'https://*.razorpay.com', 'https://content.apisystem.tech', 'https://www.facebook.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        mediaSrc: ["'self'", 'https:', 'blob:'],
        fontSrc: ["'self'"],
        frameAncestors: ["'self'"],
        upgradeInsecureRequests: https ? [] : null,
      },
    } : false,
    hsts: https,
  }))

  app.use('/api/checkout', checkoutApi)
  app.use('/api/admin', adminApi)
  app.get('/api/cron/push', runPushCron)
  app.use('/api', publicApi)
  app.use('/api', (_request, response) => response.status(404).json({ error: 'Not found.' }))

  app.get('/robots.txt', (_request, response) => response.type('text').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${siteUrl}/sitemap.xml\n`))
  app.get('/sitemap.xml', (_request, response) => response.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${slugs.map(slug => `<url><loc>${siteUrl}${publicPagePath(slug)}</loc></url>`).join('')}</urlset>`,
  ))
  if (serverless) {
    app.get('/uploads/:name', async (request, response) => {
      if (!/^[a-f0-9]{20}\.webp$/.test(request.params.name)) return response.sendStatus(404)
      if (!databaseReady()) return response.sendStatus(503)
      const upload = await Upload.findById(request.params.name)
      if (!upload) return response.sendStatus(404)
      response.set('Cache-Control', year).type('image/webp').send(Buffer.from(upload.content))
    })
  } else {
    app.use('/uploads', express.static(uploadsDir, { immutable: true, maxAge: '1y', index: false }))
  }

  if (!vite && !serverless) {
    app.use(compressedAssets())
    app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y', index: false }))
    app.use('/media', express.static(path.join(distDir, 'media'), { immutable: true, maxAge: '1y', index: false }))
  }

  app.get('/' + homeSlug, (request, response) => {
    const query = request.originalUrl.match(/\?.*$/)?.[0] ?? ''
    response.redirect(301, '/' + query)
  })

  app.get('/plan', (request, response) => {
    const keyword = request.query.plan
    const query = typeof keyword === 'string' && keyword ? '?' + new URLSearchParams({ plan: keyword }) : ''
    response.redirect(302, '/pay' + query)
  })

  app.get(slugs.map(publicPagePath), async (request, response) => {
    const file = await getDocument(request.path.replace(/^\/|\/$/g, '') || homeSlug)
    response.set({ 'Cache-Control': 'no-cache', ETag: file.etag }).type('html')
    if (request.get('If-None-Match') === file.etag) return response.status(304).end()
    sendBest(request, response, file)
  })

  app.get(/^\/admin(\/.*)?$/, async (request, response) => {
    response.set({ 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' }).type('html')
    const file = path.join(vite ? clientDir : distDir, 'admin.html')
    const html = adminHtml ?? fs.readFileSync(file, 'utf8')
    response.send(vite ? await vite.transformIndexHtml(request.originalUrl, html) : html)
  })

  if (vite) app.use(vite.middlewares)
  else if (!serverless) app.use(express.static(distDir, { index: false, dotfiles: 'ignore', extensions: false }))

  app.use((_request, response) => response.status(404).type('html').send('<!doctype html><meta name="viewport" content="width=device-width"><title>Page not found</title><body style="font-family:sans-serif;text-align:center;padding:15vh 20px"><h1>Page not found</h1><p><a href="/">Go to the home page</a></p>'))

  // Express recognises an error handler by its four arguments.
  app.use((error, request, response, next) => {
    if (response.headersSent) return next(error)
    const status = error.status >= 400 && error.status < 500 ? error.status : 500
    if (status === 500) console.error(error)
    const message = status === 500 ? 'Something went wrong.' : 'The request could not be read.'
    if (request.path.startsWith('/api')) response.status(status).json({ error: message })
    else response.status(status).type('text').send(message)
  })
  return app
}
