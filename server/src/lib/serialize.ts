import type { User } from '@prisma/client'
import { getEntitlements } from './gating.js'
import { RULES } from '../config.js'

// The payload the frontend's useProfile() consumes.
export async function mePayload(user: User) {
  const ent = await getEntitlements(user.id, user.wallet)
  return {
    authenticated: true as const,
    profile: { wallet: user.wallet, username: user.username, avatarSeed: user.avatarSeed },
    ...ent,
  }
}

export function serializeDrop(d: any) {
  const b = d.submission
  return {
    id: d.id,
    status: d.status,
    prize: d.prize,
    goUrl: d.goUrl ?? null,
    winner: d.winner ?? null,
    proofUrl: d.proofUrl ?? null,
    submitterPaid: d.submitterPaid ?? false,
    submitterPayout: Math.round((d.prize ?? 0) * RULES.SUBMITTER_CUT), // the 10% (paid manually)
    hour: d.hour,
    createdAt: d.createdAt,
    bounty: b ? {
      id: b.id,
      text: b.text,
      category: b.category,
      author: b.author ? { username: b.author.username, avatarSeed: b.author.avatarSeed } : undefined,
    } : null,
  }
}

export function serializeSubmission(s: any) {
  return {
    id: s.id,
    text: s.text,
    category: s.category,
    prize: s.prize,
    status: s.status,
    createdAt: s.createdAt,
    votes: s._count?.votes ?? 0,
    author: s.author ? { username: s.author.username, avatarSeed: s.author.avatarSeed } : undefined,
  }
}
