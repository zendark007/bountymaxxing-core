import type { FastifyBaseLogger } from 'fastify'
import { closeCurrentRound } from './drop.js'
import { ensureOpenRound, resetRoundTimer } from './round.js'
import { isRoundsLive, setSetting } from '../lib/settings.js'

let log: FastifyBaseLogger | null = null
let timer: ReturnType<typeof setTimeout> | null = null

async function scheduleNextClose() {
  if (timer) { clearTimeout(timer); timer = null }
  if (!(await isRoundsLive())) return // paused: don't advance rounds
  const round = await ensureOpenRound()
  const delay = Math.max(0, new Date(round.endsAt).getTime() - Date.now())
  log?.info({ round: round.number, endsAt: round.endsAt }, `round ${round.number} closes in ~${Math.round(delay / 1000)}s`)
  timer = setTimeout(async () => {
    try {
      if (await isRoundsLive()) {
        const r = await closeCurrentRound()
        if (r.ok) log?.info({ round: r.roundNumber, dropId: r.drop?.id ?? null, next: r.nextNumber }, 'round closed')
      }
    } catch (e) {
      log?.error(e, 'round close failed')
    } finally {
      scheduleNextClose()
    }
  }, delay)
}

// Start the loop. A round always exists (so the pool + voting work), but it only
// advances/selects while roundsLive is true.
export function startRounds(logger: FastifyBaseLogger) {
  log = logger
  ensureOpenRound().then(() => scheduleNextClose()).catch((e) => logger.error(e, 'round scheduler init failed'))
}

// operator launch switch: start/resume or pause the rounds
export async function setRoundsLive(live: boolean) {
  await setSetting('roundsLive', live ? 'true' : 'false')
  if (live) await resetRoundTimer() // begin/resume with a fresh full clock
  await scheduleNextClose()
}

// force-close the current round now (manual)
export async function forceCloseNow() {
  const r = await closeCurrentRound()
  await scheduleNextClose()
  return r
}
