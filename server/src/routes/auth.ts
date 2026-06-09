import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { env } from '../config.js'
import { mePayload } from '../lib/serialize.js'
import { walletPerks } from '../lib/gating.js'
import {
  siwsMessage, newNonce, verifySignature, isValidPubkey, signSession, SESSION_COOKIE,
} from '../lib/siws.js'

const NONCE_TTL_MS = 5 * 60 * 1000

export async function authRoutes(app: FastifyInstance) {
  // 1) client asks for a nonce + the exact message to sign
  app.post('/auth/nonce', async (req, reply) => {
    const body = z.object({ wallet: z.string() }).safeParse(req.body)
    if (!body.success || !isValidPubkey(body.data.wallet)) {
      return reply.code(400).send({ error: 'bad_wallet' })
    }
    const { wallet } = body.data
    const nonce = newNonce()
    await prisma.authNonce.create({ data: { nonce, wallet } })
    return { nonce, message: siwsMessage(wallet, nonce) }
  })

  // 2) client signs the message and sends it back; we verify + set a session
  app.post('/auth/verify', async (req, reply) => {
    const body = z.object({ wallet: z.string(), nonce: z.string(), signature: z.string() }).safeParse(req.body)
    if (!body.success) return reply.code(400).send({ error: 'bad_request' })
    const { wallet, nonce, signature } = body.data

    const rec = await prisma.authNonce.findUnique({ where: { nonce } })
    if (!rec || rec.wallet !== wallet) return reply.code(401).send({ error: 'bad_nonce' })
    await prisma.authNonce.delete({ where: { nonce } }).catch(() => {})
    if (Date.now() - rec.createdAt.getTime() > NONCE_TTL_MS) return reply.code(401).send({ error: 'nonce_expired' })
    if (!verifySignature(siwsMessage(wallet, nonce), signature, wallet)) {
      return reply.code(401).send({ error: 'bad_signature' })
    }

    const token = await signSession(wallet)
    reply.setCookie(SESSION_COOKIE, token, {
      httpOnly: true, sameSite: 'lax', secure: env.COOKIE_SECURE, path: '/', maxAge: 60 * 60 * 24 * 30,
    })

    const user = await prisma.user.findUnique({ where: { wallet } })
    return user ? mePayload(user) : { authenticated: true, profile: null, ...(await walletPerks(wallet)) }
  })

  app.post('/auth/logout', async (_req, reply) => {
    reply.clearCookie(SESSION_COOKIE, { path: '/' })
    return { authenticated: false }
  })
}
