# Contributing to BOUNTYMAXXING

Thanks for your interest in contributing. This document explains how to propose changes.

## Getting started
1. Fork the repository and clone your fork.
2. Follow the setup in the [README](./README.md) to run the app and the server locally.
3. Create a branch off `main`: `git checkout -b feat/your-change`.

## Development
- **Frontend:** Vite + React + TypeScript (project root).
- **Backend:** Fastify + Prisma + PostgreSQL (`server/`).
- Keep changes focused. One logical change per pull request.
- Match the existing code style (the repo has no heavy linter config; follow the surrounding code).

Before opening a PR, make sure both still build/typecheck:

```bash
# frontend
npm run build
# backend
cd server && npm run typecheck
```

## Commit messages
Use short, imperative messages, e.g. `add round pause switch` or `fix duplicate open rounds`.

## Pull requests
- Describe what changed and why.
- Reference any related issue (`Closes #123`).
- Keep the diff minimal and easy to review.

## Reporting bugs and requesting features
Open an issue using the provided templates. For security issues, please follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.

## Code of conduct
By participating you agree to abide by the [Code of Conduct](./CODE_OF_CONDUCT.md).
