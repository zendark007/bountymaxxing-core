// In-memory presence: counts visitors (connected or not) seen in the last minute.
// Resets on restart — fine for a hype number.
const seen = new Map<string, number>()
const WINDOW_MS = 60_000

export function ping(id: string) {
  seen.set(id, Date.now())
}

export function activeUsers(): number {
  const cutoff = Date.now() - WINDOW_MS
  let n = 0
  for (const [id, ts] of seen) {
    if (ts >= cutoff) n++
    else seen.delete(id)
  }
  return n
}
