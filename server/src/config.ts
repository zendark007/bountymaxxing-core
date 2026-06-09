import 'dotenv/config'

// game rules — MUST match the frontend src/data/config.ts
export const RULES = {
  POST_MIN: 100_000, // min $BMAXX held to post an idea
  MAX_IDEAS_PER_ROUND: 2, // ideas a wallet can drop per round
  MAX_PRIZE: 500,
  MIN_PRIZE: 5,
  SUBMITTER_CUT: 0.1, // chosen idea's poster earns 10% (paid manually)
} as const

// round timing — first FAST_ROUNDS run shorter to bootstrap launch hype
export const ROUNDS = {
  MINUTES: Number(process.env.ROUND_MINUTES ?? 30),
  FAST_ROUNDS: Number(process.env.LAUNCH_FAST_ROUNDS ?? 4),
  FAST_MINUTES: Number(process.env.LAUNCH_ROUND_MINUTES ?? 15),
  IDEA_TTL_MINUTES: Number(process.env.IDEA_TTL_MINUTES ?? 120), // ideas expire if not picked within this
}

export const env = {
  PORT: Number(process.env.PORT ?? 8787),
  CORS_ORIGIN: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((s) => s.trim()),
  DATABASE_URL: process.env.DATABASE_URL ?? '',
  SESSION_SECRET: process.env.SESSION_SECRET ?? 'dev-insecure-secret-change-me',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true',
  SOLANA_RPC_URL: process.env.SOLANA_RPC_URL ?? 'https://api.mainnet-beta.solana.com',
  TOKEN_MINT: process.env.TOKEN_MINT?.trim() || '',
  MOCK_BALANCE: Number(process.env.MOCK_BALANCE ?? 128_400),
  // drop engine + admin
  DROP_AUTOSTART: process.env.DROP_AUTOSTART !== 'false', // round scheduler on by default
}

export const isMockChain = env.TOKEN_MINT === ''
