import { prisma } from '../db.js'
import { getBalance } from './balance.js'
import { RULES } from '../config.js'
import { ensureOpenRound } from '../engine/round.js'

export function canPost(balance: number): boolean {
  return balance >= RULES.POST_MIN
}

// perks for an authenticated wallet that may not have a profile yet
export async function walletPerks(wallet: string) {
  const balance = await getBalance(wallet)
  return { balance, canPost: canPost(balance) }
}

// Everything the UI needs about a user's standing THIS round — computed
// server-side from the real (or mock) on-chain balance. One vote per round,
// weighted by balance.
export async function getEntitlements(userId: string, wallet: string) {
  const balance = await getBalance(wallet)
  const round = await ensureOpenRound()

  const [vote, ideasThisRound] = await Promise.all([
    prisma.vote.findUnique({ where: { userId_roundId: { userId, roundId: round.id } } }),
    prisma.submission.count({ where: { authorId: userId, createdAt: { gte: round.startsAt } } }),
  ])

  return {
    balance,
    voteWeight: balance, // your single vote carries your whole bag
    hasVoted: !!vote,
    votedSubmissionId: vote?.submissionId ?? null,
    canPost: canPost(balance),
    ideasLeft: Math.max(0, RULES.MAX_IDEAS_PER_ROUND - ideasThisRound),
  }
}

export type Entitlements = Awaited<ReturnType<typeof getEntitlements>>
