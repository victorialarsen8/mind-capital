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
| Remote database (Vercel or any serverless host) | `DATABASE_URL` and `DATABASE_AUTH_TOKEN`, or the Turso integration names `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` | Local SQLite file, which does not persist on serverless disks |
| AI mentor | `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` | Mentor shows needs configuration |
| Email | `RESEND_API_KEY` and `EMAIL_FROM`, or `SMTP_HOST` and `SMTP_FROM` | Email toggle does not send |
| Web push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Push toggle does not send |
| Phone push | `EXPO_ACCESS_TOKEN` optional | Expo still accepts the daily push; the token raises the rate limit |
| External cron | `CRON_SECRET` | `/api/cron/dispatch` refuses the call |

Generate VAPID keys with `npx web-push generate-vapid-keys`.

Vercel Hobby cron is daily, `0 4 * * *` in `vercel.json` (04:00 UTC, which is 08:00 in Asia/Dubai). Vercel invokes it as `Authorization: Bearer $CRON_SECRET`. That one run sends every reminder due for each member’s local date, including a delivery time other than 08:00, and the weekly, Wednesday, and Friday notes when that local date is the right weekday. It does not wait for a custom minute. An exact clock time needs Vercel Pro (more than one cron a day) or another scheduler. On a long-running server the in-process scheduler still matches the delivery minute. Set `SCHEDULER_ENABLED=false` on Vercel so only the cron sends.

The first boot applies the schema and, when the thoughts table is empty, loads `content/` into the database. Repeating that import updates the same rows. A serverless cold start may run it again; an empty library is the only case that writes the catalogue.

## Editorial rule

Direct quotations carry a source and a certainty flag. Uncertain lines are not stored as verified direct quotes. Original observations are labelled as Mind Capital’s, not as someone else’s words. AI-drafted daily thoughts stay unverified and are not preferred over the curated library.

## Owner

Victoria Larsen. Default time zone: Asia/Dubai. Default delivery: 08:00.

## Appearance

Card faces live in `content/appearance.json` and are read when a page or `/api/v1/appearance` is requested. A new colour theme is a new object in that file. Artwork, when a theme has any, is an SVG in `public/appearance/`. Those drawings were made for Mind Capital. See `content/APPEARANCE.md`. The choice is stored on the member profile (`cardTheme`) and is shared by the website and the phone.

## Phone app

`mobile/` is an Expo app (React Native, Expo Router) for iOS and Android. It signs in with a bearer token from `POST /api/v1/auth/login` and keeps it in the device secure store. The website remains the library, the account, and the API.

The committed default is the live site, `https://mind-capital-seven.vercel.app` (`mobile/.env`, `app.json` `extra.apiUrl`, and each EAS build profile).

```bash
cd mobile
npx expo start --tunnel
```

Scan the QR code with the iPhone camera and open it in Expo Go. A tunnel does not need the phone and the computer to share a Wi-Fi network. Widgets are not installed by Expo Go. They need an EAS build.

Store builds use EAS (`mobile/eas.json`): development, preview (internal APK), production. The bundle id is `com.mindcapital.app` and can be changed in `mobile/app.json` before the first store listing. Set `ios.appleTeamId` to the Apple team id before an iOS build.

The iOS widget is a WidgetKit target in `mobile/targets/widget` (small, medium, and a lock-screen line). The Android home-screen widget is registered with `react-native-android-widget`. Both read the thought the app last saved, in the member's appearance, and open the card. They are installed from the home screen. A real widget needs a dev build or EAS build, not Expo Go.
