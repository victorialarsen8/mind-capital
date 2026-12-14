# Mind Capital

Think deeper. Lead better. See differently.

Mind Capital is a private intellectual studio for Victoria Larsen. The daily feature is the **Thought of the Day**: a sourced line or a clearly labelled original observation, a short perspective, and one question. The whole daily message stays under 100 words. Longer context opens only from **Go deeper**.

It is not a motivational-quote app. Accounts, the journal, bookmarks, reading progress, and reviews are stored in a real database. Email, web push, and the AI mentor run only when their environment variables are set. Until then the app says what is missing. It does not invent a reply, a message, or a send.

## Stack

- Next.js (App Router) and TypeScript
- SQLite via libSQL (`@libsql/client`), file `data/app.db` by default, or a remote libSQL database when `DATABASE_URL` is set
- Email and password sessions (scrypt hashes, httpOnly cookie)
- Content JSON in `content/`, read from disk at runtime and upserted into the database
- Optional OpenAI-compatible chat completions (xAI, OpenAI, or another compatible host)
- Optional email (Resend or SMTP) and Web Push (VAPID)
- In-process scheduler for a long-running Node server, plus `GET /api/cron/dispatch` for an external cron

## Run locally

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Open http://localhost:3000. Create an account. Delivery defaults to 08:00, Asia/Dubai. The first boot imports `content/` if the library tables are empty. An editor (see `ADMIN_EMAILS`) can re-import from **Library** at `/admin` without a rebuild. New files in `content/` or `content/extra/` are picked up on that import.

```bash
pnpm test
pnpm lint
pnpm build
pnpm start
```

`pnpm start` keeps the minute scheduler alive. Set `SCHEDULER_ENABLED=false` if an external cron is the only dispatcher.

## Environment

See `.env.example`. Nothing paid is required to use the journal, library, archive, or reviews.

| Need | Variables | If unset |
| --- | --- | --- |
| Remote database (Vercel or any serverless host) | `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | Local SQLite file, which does not persist on serverless disks |
| AI mentor | `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` | Mentor shows needs configuration |
| Email | `RESEND_API_KEY` and `EMAIL_FROM`, or `SMTP_HOST` and `SMTP_FROM` | Email toggle does not send |
| Web push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Push toggle does not send |
| External cron | `CRON_SECRET` | `/api/cron/dispatch` refuses the call |

Generate VAPID keys with `npx web-push generate-vapid-keys`.

Hourly cron is in `vercel.json` (`0 * * * *`). Vercel invokes it as `Authorization: Bearer $CRON_SECRET`. On a long-running server the in-process scheduler matches the delivery minute. On hourly cron, delivery is honored to the hour.

## Editorial rule

Direct quotations carry a source and a certainty flag. Uncertain lines are not stored as verified direct quotes. Original observations are labelled as Mind Capital’s, not as someone else’s words. AI-drafted daily thoughts stay unverified and are not preferred over the curated library.

## Owner

Victoria Larsen. Default time zone: Asia/Dubai. Default delivery: 08:00.
