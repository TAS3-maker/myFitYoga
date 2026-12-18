import metadata from './dist-server/metadata.js'
import mediaManifest from './dist-server/media.js'
import { render } from './dist-server/entry-server.js'
import { createApp } from './app.js'
import { assertConfig } from './config.js'
import { useBuild } from './render.js'
import { useMediaManifest } from './media.js'
import { connect, databaseReady } from './store.js'
import express from 'express'

assertConfig()
useBuild(render, metadata)
useMediaManifest(mediaManifest)
const app = await createApp(undefined, { serverless: true, adminHtml: metadata.adminHtml })
const server = express()
server.disable('x-powered-by')
let connection

server.use(async (_request, _response, next) => {
  if (!databaseReady()) {
    connection ??= connect({ retry: false }).catch(error => {
      console.error('MongoDB connection failed:', error.message)
    }).finally(() => { connection = undefined })
    await connection
  }
  next()
})
server.use(app)
export default server
