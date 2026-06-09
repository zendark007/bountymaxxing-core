# Security Policy

## Supported versions
This is an early-stage project. Security fixes are applied to the latest `main`.

## Reporting a vulnerability
Please **do not** open a public issue for security vulnerabilities.

Report privately by emailing **security@bountymaxxing.com** (or use GitHub's
"Report a vulnerability" under the Security tab). Include:
- a description of the issue and its impact,
- steps to reproduce,
- any relevant logs or proof of concept.

We will acknowledge your report as soon as possible and keep you updated on the fix.
Please give us a reasonable window to address the issue before any public disclosure.

## Scope and notes
- Never commit secrets. `.env` files are git-ignored; use `.env.example` as the template.
- The app reads on-chain balances to gate actions. Treat the server wallet keys, session
  secret, and admin credentials as sensitive and store them only in environment variables.
- The public repository intentionally does not include the operator/admin tooling.
