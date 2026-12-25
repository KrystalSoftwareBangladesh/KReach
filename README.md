# KReach

Web app for KReach, SMS and email marketing for several brands.
Start with [AGENTS.md](AGENTS.md) and [docs/plan.md](docs/plan.md).

## Requirements

Node 24.15 or newer in the 24 line (`.nvmrc`) and pnpm (`corepack enable`).

## Setup

```bash
nvm use
pnpm install
cp .env.example .env   # API address
pnpm dev
```

The app runs on `http://localhost:3000`. For another port:
`pnpm dev --port 3100`. Use `localhost` for both the app and the API.

Sign in with an account created in the API (`python manage.py
createsuperuser`). The API must list this app's address in `FRONTEND_ORIGINS`,
for example `http://localhost:3100` when using that port.

## Checks

```bash
pnpm lint    # type check
pnpm test
pnpm build
```
