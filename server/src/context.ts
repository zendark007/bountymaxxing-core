import type { FastifyInstance } from 'fastify'
import { prisma } from './db.js'
import { readSession, SESSION_COOKIE } from './lib/siws.js'

// Populates req.wallet (authenticated pubkey) and req.user (profile, if created)
// on every request from the session cookie. Routes enforce auth themselves.
export function registerContext(app: FastifyInstance) {
  app.decorateRequest('wallet', null)
  app.decorateRequest('user', null)

  app.addHook('onRequest', async (req) => {
    const token = req.cookies[SESSION_COOKIE]
    if (!token) return
    const sess = await readSession(token)
    if (!sess) return
    req.wallet = sess.wallet
    req.user = await prisma.user.findUnique({ where: { wallet: sess.wallet } })
  })
}
