import Fastify from 'fastify'
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'
import { env, isMockChain } from './config.js'
import { registerContext } from './context.js'
import { authRoutes } from './routes/auth.js'
import { meRoutes } from './routes/me.js'
import { submissionRoutes } from './routes/submissions.js'
import { publicRoutes } from './routes/public.js'
import { startRounds } from './engine/scheduler.js'

const app = Fastify({ logger: true })

// tolerate body-less POSTs (e.g. /vote) that still send a JSON content-type
app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
  if (!body || (body as string).length === 0) return done(null, {})
  try {
    done(null, JSON.parse(body as string))
  } catch {
    done(Object.assign(new Error('invalid json'), { statusCode: 400 }), undefined)
  }
})

await app.register(cors, {
  credentials: true,
  // allow any localhost port (Vite hops 5173→5174…), ngrok tunnels, + configured origins
  origin: (origin, cb) => {
    if (!origin) return cb(null, true) // same-origin / curl / server-to-server
    try {
      const host = new URL(origin).hostname
      const isNgrok = /\.ngrok(-free)?\.(app|io|dev)$/.test(host)
      if (host === 'localhost' || host === '127.0.0.1' || isNgrok || env.CORS_ORIGIN.includes(origin)) return cb(null, true)
    } catch { /* malformed origin */ }
    cb(null, false)
  },
})
await app.register(cookie)
registerContext(app)

app.get('/health', async () => ({ ok: true, mockChain: isMockChain }))

await app.register(authRoutes)
await app.register(meRoutes)
await app.register(submissionRoutes)
await app.register(publicRoutes)

try {
  await app.listen({ port: env.PORT, host: '0.0.0.0' })
  if (isMockChain) app.log.warn('TOKEN_MINT not set — using MOCK balances (every wallet has MOCK_BALANCE)')
  if (env.DROP_AUTOSTART) startRounds(app.log)
  else app.log.warn('DROP_AUTOSTART=false — round scheduler disabled (rounds will not auto-advance)')
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
