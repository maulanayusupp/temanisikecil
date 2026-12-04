# Temanisikecil API (`apps/api`)

NestJS 12 backend for accounts, materials, the scan-to-questions pipeline and
reports. Design and decisions: [`docs/backend-plan.md`](../../docs/backend-plan.md).
Progress: the **TODO** list in that file.

## Run locally

Needs Node 24, Docker (or your own Postgres 16 + Redis 7) and `poppler-utils`
(`brew install poppler` on macOS) for PDF uploads.

```bash
docker compose up -d            # from the repo root: Postgres + Redis
cd apps/api
cp .env.example .env            # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
npm install
npm run db:migrate              # apply SQL migrations
npm run dev                     # API on http://localhost:3001/api
npm run dev:worker              # in a second terminal: queue worker (scans)
```

Emails are printed to the terminal (`MAIL_DRIVER=log`) and scans use a fake
extractor (`OCR_PROVIDER=fake`) until you set real keys.

## Commands

| Command | What |
| --- | --- |
| `npm run dev` / `npm run dev:worker` | API / worker with reload |
| `npm run build` | Compile to `dist/` (copies migrations) |
| `npm start` / `npm run start:worker` | Run the compiled API / worker |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit + e2e tests (needs Postgres `tsk_test` and Redis; see `test/setup-env.ts`) |
| `npm run db:generate -- --name <change>` | New SQL migration from `src/db/schema` |
| `npm run db:migrate` | Apply migrations (dev). In production: `npm run db:migrate:prod` once per deploy |

## Layout

```
src/
  main.ts, worker.ts      two entry points: HTTP server and queue worker
  app.module.ts           HTTP app; worker.module.ts = worker
  bootstrap.ts            global prefix /api, helmet, trust proxy
  config/env.ts           every env var, validated with Zod at boot
  db/                     Drizzle client, schema/, migrations/, migrate.ts
  auth/                   Better Auth instance (auth.ts), roles & quotas (roles.ts)
  common/                 error shape + filter, Zod pipe, per-user throttler
  mail/                   log / Resend mailer and email texts
  storage/                local or S3-compatible file storage
  ocr/                    page extractor: Claude (vision + structured output) or fake
  scans/                  upload API, worker pipeline, helpers (file type, PDF, image, crop, answer key)
  me/, health/            small controllers
test/                     e2e tests (supertest) + helpers
```

Rules for adding code: AGENTS.md section 12.
