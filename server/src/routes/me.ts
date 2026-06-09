import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { mePayload, serializeSubmission } from '../lib/serialize.js'
import { walletPerks } from '../lib/gating.js'
import { validateUsername } from '../lib/username.js'

export async function meRoutes(app: FastifyInstance) {
  app.get('/me', async (req) => {
    if (!req.wallet) return { authenticated: false }
    if (!req.user) return { authenticated: true, profile: null, ...(await walletPerks(req.wallet)) }
    return mePayload(req.user)
  })

  app.get('/me/submissions', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'not_authenticated' })
    const subs = await prisma.submission.findMany({
      where: { authorId: req.user.id },
      include: { _count: { select: { votes: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return { submissions: subs.map(serializeSubmission) }
  })

  app.get('/username-available', async (req) => {
    const u = String((req.query as any)?.u ?? '').toLowerCase()
    const reason = validateUsername(u)
    if (reason) return { available: false, reason }
    const taken = await prisma.user.findUnique({ where: { username: u } })
    return taken ? { available: false, reason: 'taken. someone beat you to it' } : { available: true }
  })

  // create the profile after wallet is authenticated (one-time)
  app.post('/me/profile', async (req, reply) => {
    if (!req.wallet) return reply.code(401).send({ error: 'not_authenticated' })
    if (req.user) return reply.code(409).send({ error: 'profile_exists' })

    const body = z.object({ username: z.string(), avatarSeed: z.string().min(1).max(40) }).safeParse(req.body)
    if (!body.success) return reply.code(400).send({ error: 'bad_request' })

    const username = body.data.username.trim().toLowerCase()
    const reason = validateUsername(username)
    if (reason) return reply.code(400).send({ error: 'bad_username', reason })

    const exists = await prisma.user.findUnique({ where: { username } })
    if (exists) return reply.code(409).send({ error: 'username_taken' })

    const user = await prisma.user.create({
      data: { wallet: req.wallet, username, avatarSeed: body.data.avatarSeed },
    })
    return mePayload(user)
  })
}
