import type { FastifyInstance } from 'fastify'
import { prisma } from '../db.js'
import { serializeDrop } from '../lib/serialize.js'
import { ensureOpenRound } from '../engine/round.js'
import { ping, activeUsers } from '../lib/presence.js'
import { getSettings, publicConfig } from '../lib/settings.js'

export async function publicRoutes(app: FastifyInstance) {
  // admin-editable site config (contract address, links, live toggle)
  app.get('/config', async () => publicConfig(await getSettings()))

  // current round timing + headline numbers
  app.get('/round', async () => {
    const [round, poolCount, settings] = await Promise.all([
      ensureOpenRound(),
      prisma.submission.count({ where: { status: 'eligible' } }),
      getSettings(),
    ])
    const live = settings.roundsLive === 'true'
    return {
      number: round.number,
      startsAt: round.startsAt,
      endsAt: round.endsAt,
      secondsLeft: live ? Math.max(0, Math.round((new Date(round.endsAt).getTime() - Date.now()) / 1000)) : 0,
      poolCount,
      activeUsers: activeUsers(),
      live,
    }
  })

  // heartbeat → live "active users" count (anonymous id from the client)
  app.post('/presence', async (req) => {
    const id = String((req.body as any)?.id ?? req.ip)
    ping(id)
    return { activeUsers: activeUsers() }
  })

  // the pool of ideas competing in the CURRENT round (weighted by $BMAXX)
  app.get('/pool', async (req) => {
    const round = await ensureOpenRound()
    const subs = await prisma.submission.findMany({
      where: { status: 'eligible' },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    const ids = subs.map((s) => s.id)
    const tally = ids.length
      ? await prisma.vote.groupBy({ by: ['submissionId'], where: { roundId: round.id, submissionId: { in: ids } }, _sum: { weight: true }, _count: true })
      : []
    const tmap = new Map(tally.map((t) => [t.submissionId, { weight: t._sum.weight ?? 0, count: t._count }]))

    let mine: string | null = null
    if (req.user) {
      const v = await prisma.vote.findUnique({ where: { userId_roundId: { userId: req.user.id, roundId: round.id } } })
      mine = v?.submissionId ?? null
    }

    const pool = subs.map((s) => ({
      id: s.id,
      text: s.text,
      category: s.category,
      prize: s.prize,
      status: s.status,
      createdAt: s.createdAt,
      votes: tmap.get(s.id)?.count ?? 0,
      weight: tmap.get(s.id)?.weight ?? 0,
      votedByMe: mine === s.id,
      author: s.author ? { username: s.author.username, avatarSeed: s.author.avatarSeed } : undefined,
    })).sort((a, b) => b.weight - a.weight || b.votes - a.votes)

    return { pool }
  })

  // the bounty live on go.fun right now (a 'posted' drop carries the GO listing URL)
  app.get('/live', async () => {
    const drop = await prisma.drop.findFirst({
      where: { status: 'posted' },
      include: { submission: { include: { author: true, _count: { select: { votes: true } } } } },
      orderBy: { hour: 'desc' },
    })
    const s = drop?.submission
    return {
      live: s
        ? {
            id: s.id,
            text: s.text,
            category: s.category,
            prize: drop!.prize ?? s.prize,
            votes: s._count.votes,
            goUrl: drop!.goUrl ?? null,
            author: s.author ? { username: s.author.username, avatarSeed: s.author.avatarSeed } : undefined,
          }
        : null,
    }
  })

  app.get('/winners', async () => {
    const drops = await prisma.drop.findMany({
      where: { status: 'claimed' },
      include: { submission: { include: { author: true } } },
      orderBy: { hour: 'desc' },
      take: 50,
    })
    return { winners: drops.map(serializeDrop) }
  })

  // top idea-droppers — for the leaderboard
  app.get('/leaderboard', async () => {
    const subs = await prisma.submission.findMany({
      include: { author: true, _count: { select: { votes: true } }, drops: { select: { status: true } } },
    })
    const map = new Map<string, { username: string; avatarSeed: string; ideas: number; votes: number; wins: number }>()
    for (const s of subs) {
      if (!s.author) continue
      const e = map.get(s.authorId) ?? { username: s.author.username, avatarSeed: s.author.avatarSeed, ideas: 0, votes: 0, wins: 0 }
      e.ideas++
      e.votes += s._count.votes
      if (s.drops.some((d) => ['selected', 'posted', 'claimed'].includes(d.status))) e.wins++
      map.set(s.authorId, e)
    }
    const leaderboard = [...map.values()]
      .sort((a, b) => b.wins - a.wins || b.votes - a.votes || b.ideas - a.ideas)
      .slice(0, 20)
    return { leaderboard }
  })

  app.get('/stats', async () => {
    const [holders, ideas, fundedDrops] = await Promise.all([
      prisma.user.count(),
      prisma.submission.count(),
      prisma.drop.findMany({ where: { status: { in: ['posted', 'claimed'] } }, select: { prize: true } }),
    ])
    const paidOut = fundedDrops.reduce((s, d) => s + (d.prize ?? 0), 0)
    return { holders, ideas, bountiesFunded: fundedDrops.length, paidOut, activeUsers: activeUsers(), treasury: null, volume24h: null }
  })
}
