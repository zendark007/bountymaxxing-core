import { prisma } from '../db.js'
import { RULES, ROUNDS } from '../config.js'
import { getOpenRound, ensureOpenRound } from './round.js'

// weighted random pick — weight is total $BMAXX voted onto an idea this round
function pickWeighted<T>(items: T[], weight: (t: T) => number): T {
  const total = items.reduce((a, t) => a + weight(t), 0)
  let r = Math.random() * total
  for (const it of items) {
    r -= weight(it)
    if (r <= 0) return it
  }
  return items[items.length - 1]
}

export type CloseResult =
  | { ok: true; drop: any | null; roundNumber: number; nextNumber: number }
  | { ok: false; reason: 'no_open_round' }

// End the current round: tally this round's weighted votes, pick a winner into the
// operator queue, expire stale ideas, then open the next round.
export async function closeCurrentRound(): Promise<CloseResult> {
  const round = await getOpenRound()
  if (!round) { await ensureOpenRound(); return { ok: false, reason: 'no_open_round' } }

  // sum of voter balances behind each idea THIS round
  const tally = await prisma.vote.groupBy({
    by: ['submissionId'],
    where: { roundId: round.id },
    _sum: { weight: true },
  })
  const weightOf = new Map(tally.map((t) => [t.submissionId, t._sum.weight ?? 0]))

  const eligible = await prisma.submission.findMany({ where: { status: 'eligible' } })

  let drop: any = null
  if (eligible.length > 0) {
    const winner = pickWeighted(eligible, (s) => (weightOf.get(s.id) ?? 0) + 1)
    drop = await prisma.drop.create({
      data: { submissionId: winner.id, roundId: round.id, prize: winner.prize, status: 'selected' },
      include: { submission: { include: { author: true } } },
    })
    await prisma.submission.update({ where: { id: winner.id }, data: { status: 'selected' } })
    await prisma.round.update({ where: { id: round.id }, data: { winningSubmissionId: winner.id } })
  }

  // expire ideas that have sat in the pool too long without being picked
  const cutoff = new Date(Date.now() - ROUNDS.IDEA_TTL_MINUTES * 60_000)
  await prisma.submission.updateMany({
    where: { status: 'eligible', createdAt: { lt: cutoff } },
    data: { status: 'expired' },
  })

  await prisma.round.update({ where: { id: round.id }, data: { status: 'closed' } })
  const next = await ensureOpenRound()

  return { ok: true, drop, roundNumber: round.number, nextNumber: next.number }
}

// GO-ready text the operator pastes when creating the bounty on pump.fun GO
export function dropPacket(drop: any): string {
  const b = drop.submission
  const cut = Math.round(RULES.SUBMITTER_CUT * 100)
  const payout = Math.round((drop.prize ?? 0) * RULES.SUBMITTER_CUT)
  return [
    'BOUNTYMAXXING — bounty drop',
    '',
    `"${b?.text ?? ''}"`,
    '',
    `Prize: $${drop.prize}`,
    'Deliverable: post a video proving completion and tag @bountymaxxing.',
    `Idea by @${b?.author?.username ?? 'anon'} — pay them $${payout} (${cut}%) on completion.`,
  ].join('\n')
}
