import { prisma } from '../db.js'
import { ROUNDS } from '../config.js'

// round #1..FAST_ROUNDS are short (15m) for a fast launch, then full length (30m)
export function roundMinutes(number: number): number {
  return number <= ROUNDS.FAST_ROUNDS ? ROUNDS.FAST_MINUTES : ROUNDS.MINUTES
}

export async function getOpenRound() {
  const open = await prisma.round.findMany({ where: { status: 'open' }, orderBy: { number: 'asc' } })
  if (open.length === 0) return null
  // self-heal: if a race ever left several rounds open, keep the earliest and close the rest
  if (open.length > 1) {
    await prisma.round.updateMany({ where: { status: 'open', id: { not: open[0].id } }, data: { status: 'closed' } })
  }
  return open[0]
}

// returns the current open round, creating round #1 (or the next one) if needed
export async function ensureOpenRound() {
  const open = await getOpenRound()
  if (open) return open

  const last = await prisma.round.findFirst({ orderBy: { number: 'desc' } })
  const number = (last?.number ?? 0) + 1
  const startsAt = new Date()
  const endsAt = new Date(startsAt.getTime() + roundMinutes(number) * 60_000)
  return prisma.round.create({ data: { number, startsAt, endsAt, status: 'open' } })
}

// restart the open round's clock from now (used when the operator starts/resumes rounds)
export async function resetRoundTimer() {
  const r = await ensureOpenRound()
  const startsAt = new Date()
  const endsAt = new Date(startsAt.getTime() + roundMinutes(r.number) * 60_000)
  return prisma.round.update({ where: { id: r.id }, data: { startsAt, endsAt } })
}
