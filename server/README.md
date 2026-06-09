# BOUNTYMAXXING — backend

Node + Fastify + Prisma (Postgres) + Sign-In-With-Solana. This slice = **data + auth + real token gating**.

## What's here
- **Auth**: Sign-In-With-Solana (wallet signs a nonce) → httpOnly session cookie.
- **Profiles**: unique username + avatar, created after wallet auth.
- **Gating** (enforced server-side from on-chain balance): vote power = held / 10K, post needs ≥100K, max 2 ideas/hour, prize ≤ $500.
- **APIs**: submit idea, vote/unvote, pool/live/winners/stats.
- Balance reads are **mocked** until `TOKEN_MINT` is set, so everything is testable pre-launch.

## Setup
```bash
cp .env.example .env
# edit SESSION_SECRET (and DATABASE_URL if not using the bundled docker)

docker compose up -d          # local Postgres  (or point DATABASE_URL at Fly/Railway)
npm run db:generate           # prisma client
npm run db:push               # create tables (use db:migrate for tracked migrations)
npm run db:seed               # optional: demo pool content
npm run dev                   # http://localhost:8787
```

## Config you still need to provide
- `SESSION_SECRET` — long random string.
- `DATABASE_URL` — Postgres (docker-compose provides one locally).
- `SOLANA_RPC_URL` — Helius/QuickNode/Triton (public RPC is rate-limited).
- `TOKEN_MINT` — the **$BMAXX mint address**. Leave blank until launch → mock balances.

## API
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/nonce` | `{wallet}` → `{nonce, message}` to sign |
| POST | `/auth/verify` | `{wallet, nonce, signature}` → sets session |
| POST | `/auth/logout` | clears session |
| GET | `/me` | session + live entitlements |
| GET | `/username-available?u=` | uniqueness + format check |
| POST | `/me/profile` | `{username, avatarSeed}` (one-time) |
| POST | `/submissions` | `{text, category, prize}` — gated |
| POST | `/submissions/:id/vote` | toggle backing — gated by vote power |
| GET | `/pool` `/live` `/winners` `/stats` | public reads |

## Not built yet (next slices)
- Moderation filter (Claude) on submit → `pending`/`rejected`.
- The hourly **drop engine** (cron + selection + veto window) and realtime countdown.
- Fee-claim job + the operator **"drop packet"** for manual GO posting.
- Staking (token-weighted selection) — currently selection input is vote count only.
