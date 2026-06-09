import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { RULES } from '../config.js'
import { getEntitlements } from '../lib/gating.js'
import { getBalance } from '../lib/balance.js'
import { serializeSubmission } from '../lib/serialize.js'
import { ensureOpenRound } from '../engine/round.js'

const CATEGORIES = ['STUNT', 'IRL', 'CREATIVE', 'ENDURANCE', 'SOCIAL', 'CHAOS'] as const

export async function submissionRoutes(app: FastifyInstance) {
  // POST a new bounty idea — fully gated server-side
  app.post('/submissions', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'not_authenticated' })

    const body = z.object({
      text: z.string().min(4).max(140),
      category: z.enum(CATEGORIES),
      prize: z.number().int(),
    }).safeParse(req.body)
    if (!body.success) return reply.code(400).send({ error: 'bad_request', detail: body.error.flatten() })

    const { text, category, prize } = body.data
    if (prize < RULES.MIN_PRIZE || prize > RULES.MAX_PRIZE) {
      return reply.code(400).send({ error: 'bad_prize', min: RULES.MIN_PRIZE, max: RULES.MAX_PRIZE })
    }

    const ent = await getEntitlements(req.user.id, req.user.wallet)
    if (!ent.canPost) return reply.code(403).send({ error: 'need_bigger_bag', need: RULES.POST_MIN })
    if (ent.ideasLeft <= 0) return reply.code(429).send({ error: 'round_cap', max: RULES.MAX_IDEAS_PER_ROUND })

    // TODO: moderation filter (Claude) here → status 'pending' | 'rejected'
    const sub = await prisma.submission.create({
      data: { authorId: req.user.id, text, category, prize, status: 'eligible' },
    })

    const entitlements = await getEntitlements(req.user.id, req.user.wallet)
    return {
      submission: serializeSubmission({ ...sub, _count: { votes: 0 }, author: req.user }),
      entitlements,
    }
  })

  // cast / move / clear this round's single vote (weighted by balance)
  app.post('/submissions/:id/vote', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'not_authenticated' })
    const id = String((req.params as any).id)

    const sub = await prisma.submission.findUnique({ where: { id } })
    if (!sub || sub.status !== 'eligible') return reply.code(404).send({ error: 'not_votable' })

    const round = await ensureOpenRound()
    const balance = await getBalance(req.user.wallet)
    if (balance <= 0) return reply.code(403).send({ error: 'no_balance' })

    const existing = await prisma.vote.findUnique({
      where: { userId_roundId: { userId: req.user.id, roundId: round.id } },
    })

    let votedSubmissionId: string | null
    if (existing && existing.submissionId === id) {
      await prisma.vote.delete({ where: { id: existing.id } }) // toggle off
      votedSubmissionId = null
    } else if (existing) {
      await prisma.vote.update({ where: { id: existing.id }, data: { submissionId: id, weight: balance } }) // move vote
      votedSubmissionId = id
    } else {
      await prisma.vote.create({ data: { userId: req.user.id, submissionId: id, roundId: round.id, weight: balance } })
      votedSubmissionId = id
    }

    const [agg, entitlements] = await Promise.all([
      prisma.vote.aggregate({ where: { submissionId: id, roundId: round.id }, _sum: { weight: true }, _count: true }),
      getEntitlements(req.user.id, req.user.wallet),
    ])
    return { votedSubmissionId, votes: agg._count, weight: agg._sum.weight ?? 0, entitlements }
  })
}
