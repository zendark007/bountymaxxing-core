const RESERVED = new Set([
  'admin', 'mod', 'moderator', 'bountymaxxing', 'bmaxx', 'pumpfun', 'pump',
  'official', 'support', 'team', 'system', 'null', 'undefined', 'me', 'you',
])

// Mirrors the frontend checkName() — keep messages in sync.
export function validateUsername(name: string): string | null {
  const n = name.trim().toLowerCase()
  if (n.length < 3) return 'min 3 characters ser'
  if (n.length > 15) return 'max 15, this aint an essay'
  if (!/^[a-z0-9_]+$/.test(n)) return 'letters, numbers, _ only'
  if (RESERVED.has(n)) return 'reserved. pick another'
  return null
}
