import path from 'node:path'
import { assertConfig, port, production, root } from './config.js'
import { createApp } from './app.js'
import { useVite } from './render.js'
import { connect } from './store.js'
import { drainPush } from './push.js'
import { drainGhlPayments } from './ghl-payments.js'

assertConfig()
connect()

let vite
if (!production) {
  const { createServer } = await import('vite')
  vite = await createServer({ root: path.join(root, 'client'), server: { middlewareMode: true }, appType: 'custom', configLoader: 'runner' })
  useVite(vite)
}

const app = await createApp(vite)
setInterval(() => drainPush().catch(error => console.error('Push queue:', error.message)), 5000).unref()
setInterval(() => drainGhlPayments().catch(() => console.error('GHL payment queue failed.')), 5000).unref()
app.listen(port, () => console.log(`MyFitYoga: http://localhost:${port}  |  Dashboard: http://localhost:${port}/admin`))
