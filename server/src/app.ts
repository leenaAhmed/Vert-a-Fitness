import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import routes from './routes/index.js'

const app = express()

// Behind Render's (or any) HTTPS proxy: trust it so secure cookies and req.secure work.
if (env.isProd) app.set('trust proxy', 1)

app.use(cors({ origin: env.clientUrl, credentials: true }))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

app.use('/api', routes)
app.use('/api', notFound)

// In production the API also serves the built client (client/dist), so the
// whole app lives on one HTTPS address. In development Vite serves the client.
const clientDist = fileURLToPath(new URL('../../client/dist/', import.meta.url))
if (existsSync(clientDist)) {
  app.use(
    express.static(clientDist, {
      index: false,
      setHeaders(res, path) {
        // Vite gives built assets hashed names, so they can be cached for good.
        if (path.includes('assets')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      },
    }),
  )
  // Any other page (e.g. /analytics) is handled by the React router.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile('index.html', { root: clientDist })
  })
}

app.use(notFound)
app.use(errorHandler)

export default app
