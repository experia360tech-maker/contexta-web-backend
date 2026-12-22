# Backend: Next.js + Payload CMS + MongoDB (Phase 1)

Editorial admin panel + REST API for the mobile app. No LLM, no Redis, no payments, no push in Phase 1.

## Run it
```
cp .env.example .env        # set DATABASE_URL (local MongoDB or Atlas) and PAYLOAD_SECRET
npm install --legacy-peer-deps
npm run seed                # loads dummy data + creates admin user (admin@example.com / ChangeMe123!)
npm run dev                 # http://localhost:3000   admin: http://localhost:3000/admin
```
Requires Node 22+ and a running MongoDB. `npm run seed -- --reset` wipes and re-seeds.

## Collections (admin panel)

See [Staff access in Contexta](ADMIN_ACCESS.md) for the role matrix, custom permissions, review workflow and verification steps.

Categories, Knapps (draft → in review → approved → published), Quizzes, News items, Users (roles: admin, editor, reviewer, writer), Media.
The public API only returns published Knapps. Logged-in editorial users see all.

## Mobile API (shapes match mobile-app/src/types/index.ts)
Give these to the React Native developer. `categoryId` is the category slug (e.g. "business").

| Method | URL | Notes |
|---|---|---|
| GET | /api/mobile/categories | |
| GET | /api/mobile/knapps?categoryId=&page=&limit= | newest first, published only |
| GET | /api/mobile/knapps/:id | 404 if not published |
| GET | /api/mobile/news?language=en&categoryId=&page=&limit= | newest first |
| GET | /api/mobile/quizzes?knappId= | omit knappId for all |
| GET | /api/mobile/quizzes/daily | 5 questions, same all day |

Payload's own endpoints (/api/knapps, /api/categories ...) still exist for the admin/CMS.

## News languages

Use `GET /api/mobile/news?language=mr` for TV9 Marathi or
`GET /api/mobile/news?language=gu` for Indian Express Gujarati.
English (`en`) is the default and includes older untagged stories.
Each result includes `language`. Category and pagination filters still apply.
The scheduled RSS import and `npm run fetch-news` fetch all three languages.

## Import current news

Set `WORLD_NEWS_API_KEY` in the backend's `.env` or deployment environment, then run
`npm run fetch-news`. With the key configured, each run requests up to 20 recent
English-language articles from World News API alongside the RSS feeds. Set
`WORLD_NEWS_SOURCE_COUNTRY=in` to limit World News API results to India-based publishers.

Payload saves articles in the MongoDB-backed News Items collection. Both sources share
the same URL deduplication and category rules. View imported articles in the admin panel
under News Items or through `GET /api/mobile/news`.

A running Next.js Node server starts an import five seconds after startup and waits
15 minutes after each run before checking again. Automatic runs share one MongoDB
record per 15-minute window across server instances. Allow for about 96 World News API
requests per day if configured. The dashboard counts all fetch attempts, runs that
added articles and articles imported over the last 24 hours, starting with this version.
News Items defaults to newest publication first. NEW marks publication within 24 hours.

On serverless or sleeping hosts, or if you already use an external scheduler,
set NEWS_AUTO_FETCH=false and point your scheduler at `/api/cron/fetch-news` and send
`Authorization: Bearer <CRON_SECRET>` using the value configured on the backend.
Choose a schedule that fits your World News API quota.

## Folder map
```
src/
  collections/        Users, Media, Categories, Knapps, Quizzes, NewsItems
  app/api/mobile/     contract-shaped endpoints for the app
  app/(payload)/      admin panel + Payload API (generated, do not edit)
  app/(frontend)/     public website (placeholder page)
  lib/                client.ts (helpers), mappers.ts (Payload -> app shape)
  seed/               seed.ts + data/*.json (same dummy data as the mobile app)
  payload.config.ts   registers collections and MongoDB
```

## Status
- Verified: TypeScript check passes and `next build` succeeds.
- NOT yet tested against a live MongoDB: run the seed and open /api/mobile/knapps to confirm.

## Next (Phase 2)
Real login for app users, search upgrade, AI assistant, caching, push, subscriptions.
Before launch: tighten access rules per role and set a strong PAYLOAD_SECRET.
