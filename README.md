# BOUNTYMAXXING

A Solana memecoin with a content engine attached. Holders submit wild bounty ideas, the community votes, and every round one idea gets funded and posted as a real bounty. Someone completes it for proof, it goes viral, trading fees refill the pot, repeat.

This repo is the open core: the web app and the API server. The private operator/admin layer (which posts funded bounties to pump.fun GO) is not included.

## How it works
- Hold the token to take part. Your balance is your power.
- **Post** an idea if you hold enough (`POST_MIN`). Set a prize up to `MAX_PRIZE`. Limited to `MAX_IDEAS_PER_ROUND`.
- **Vote** once per round, weighted by your whole balance. Switch anytime before the round closes.
- Every round (`ROUND_MINUTES`, shorter for the first `LAUNCH_FAST_ROUNDS`) the engine selects a winner, weighted by the bags behind each idea. Ideas expire after `IDEA_TTL_MINUTES`.
- The chosen idea is funded and goes live; whoever completes it claims it; the original poster earns a cut.

## Stack
- **Frontend:** Vite + React + TypeScript, Solana wallet adapter (Sign-In-With-Solana).
- **Backend:** Fastify + Prisma + PostgreSQL. Round engine + scheduler, weighted voting, token-gated submissions.
- Balance gating reads on-chain SPL balances, with a mock provider so you can run everything before a token exists.

## Setup
Requires Node 20+, and Postgres (a docker-compose is included).

```bash
# 1) backend
cd server
cp .env.example .env            # set SESSION_SECRET; TOKEN_MINT can stay blank for mock balances
docker compose up -d            # local Postgres (or point DATABASE_URL anywhere)
npm install
npm run db:push                 # create tables
npm run dev                     # http://localhost:8787

# 2) frontend (new terminal)
cd ..
cp .env.example .env            # VITE_API_URL=http://localhost:8787
npm install
npm run dev                     # http://localhost:5173
```

Open the app, connect a wallet, and in mock mode you can post and vote immediately. Set `TOKEN_MINT` to a real SPL mint to gate on real balances.

## Public API
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/nonce` `/auth/verify` `/auth/logout` | Sign-In-With-Solana |
| GET  | `/me` | session + entitlements |
| POST | `/me/profile` | create profile (unique username + avatar) |
| GET  | `/me/submissions` | your ideas |
| POST | `/submissions` | post an idea (gated) |
| POST | `/submissions/:id/vote` | one weighted vote per round |
| GET  | `/round` | current round + countdown + active users |
| GET  | `/pool` `/live` `/winners` `/stats` `/leaderboard` | public reads |
| GET  | `/config` | site config (contract address, links) |
| POST | `/presence` | active-user heartbeat |

## Config
See `server/.env.example`. Round timing, the token mint, prize caps and gating thresholds are all configurable.

## License
MIT. See `LICENSE`.
