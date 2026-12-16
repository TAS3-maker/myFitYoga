import path from 'node:path'
import { assertConfig, port, production, root } from './config.js'
import { createApp } from './app.js'
import { useVite } from './render.js'
import { connect } from './store.js'

assertConfig()
connect()

let vite
if (!production) {
  const { createServer } = await import('vite')
  vite = await createServer({ root: path.join(root, 'client'), server: { middlewareMode: true }, appType: 'custom', configLoader: 'runner' })
  useVite(vite)
}

const app = await createApp(vite)
app.listen(port, () => console.log(`MyFitYoga: http://localhost:${port}  |  Dashboard: http://localhost:${port}/admin`))
