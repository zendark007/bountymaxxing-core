# Architecture

## The loop
Holders submit bounty ideas. Each round, the community casts one balance-weighted
vote. When the round closes, the engine selects a winner (weighted by the bags
behind each idea). The chosen idea is funded and goes live; whoever completes it
claims it; the original poster earns a cut. Ideas that are not picked expire after
a TTL so the pool stays fresh.

## Repository layout
```
.
├── src/            # frontend (Vite + React + TypeScript)
├── public/         # static assets
├── index.html
├── server/
│   ├── src/        # API (Fastify + Prisma)
│   │   ├── routes/     # auth, me, submissions, public reads
│   │   ├── engine/     # round scheduler + selection
│   │   └── lib/        # balance provider, gating, settings, presence
│   └── prisma/     # schema.prisma
└── ...
```

## Frontend
- Single-page app with a tabbed shell (Drop, Pool, Wins, You, How).
- A shared round clock counts down to the current round's end and polls light
  endpoints for live data and presence.
- Wallet connection + Sign-In-With-Solana via the Solana wallet adapter.
- Talks to the API through a small fetch client; the base URL is configurable
  with `VITE_API_URL`.

## Backend
- **Fastify** HTTP server, **Prisma** ORM over **PostgreSQL**.
- **Auth:** Sign-In-With-Solana. The client signs a nonce; the server verifies the
  ed25519 signature and issues an httpOnly session cookie.
- **Gating:** a swappable balance provider reads the wallet's on-chain SPL balance
  of the configured mint (with a mock provider for local development). Posting and
  vote weight are derived from that balance server-side.
- **Round engine:** a self-rescheduling scheduler opens a round, and on close it
  tallies the round's weighted votes, selects a winner, expires stale ideas, and
  opens the next round. Selection weight is the total balance voted onto an idea.
- **Public API:** read endpoints for the round, pool, live bounty, winners, stats,
  leaderboard, and site config; plus auth, profile, submission, and vote routes.

## Data model (high level)
- `User` — wallet, unique username, avatar.
- `Submission` — an idea, its author, prize, and status.
- `Round` — a competition window with start/end times.
- `Vote` — one per user per round, weighted by balance.
- `Drop` — a round's selection and its lifecycle.
- `Setting` — runtime, editable site config (e.g. contract address).

## Configuration
All tunables (round timing, gating thresholds, the token mint, the RPC URL) are
environment variables. See `server/.env.example`.
