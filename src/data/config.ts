// The rules of the game. Mirror of the backend src/config.ts (frontend display).

export const POST_MIN = 100_000        // min $BMAXX held to post an idea
export const MAX_IDEAS_PER_ROUND = 2   // ideas a wallet can drop per round
export const MAX_PRIZE = 500           // max prize a poster can set, USD
export const MIN_PRIZE = 5
export const SUBMITTER_CUT = 0.10       // chosen idea's poster earns 10% (paid manually)

export const ROUND_MINUTES = 30        // normal round length
export const FAST_ROUND_MINUTES = 15   // first few rounds at launch

// demo wallet balance for the offline ?demo preview
export const DEMO_BALANCE = 128_400

// usernames flagged as taken in the instant client check (backend is source of truth)
export const TAKEN_NAMES = new Set([
  'gigachad_gm', 'frogfren', 'mcnugget', 'banana_runner', 'admin',
  'bountymaxxing', 'pumpfun', 'satoshi', 'vitalik', 'maxx', 'mod',
])
