import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const server = fileURLToPath(new URL('../', import.meta.url))
const client = path.resolve(server, '../client')
const dist = path.join(client, 'dist')
const output = path.join(server, 'dist-server')
const manifest = JSON.parse(await fs.readFile(path.join(dist, '.vite/manifest.json'), 'utf8'))
const metadata = {
  manifest,
  css: (await Promise.all(manifest['index.html'].css.map(file => fs.readFile(path.join(dist, file), 'utf8')))).join(''),
  fonts: (await fs.readdir(path.join(dist, 'assets'))).filter(file => file.endsWith('.woff2')),
  adminHtml: await fs.readFile(path.join(dist, 'admin.html'), 'utf8'),
}
const mediaManifest = await fs.readFile(path.join(client, 'public/media/manifest.json'), 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error
  return '{}'
})
await fs.mkdir(output, { recursive: true })
await fs.cp(path.join(client, 'dist-server'), output, { recursive: true })
await fs.writeFile(path.join(output, 'metadata.js'), `export default ${JSON.stringify(metadata)}\n`)
await fs.writeFile(path.join(output, 'media.js'), `export default ${JSON.stringify(JSON.parse(mediaManifest))}\n`)
