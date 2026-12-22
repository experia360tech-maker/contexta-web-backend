# Contexta backend and admin guide

Source snapshot at 884646a, reviewed 2026-12-21. Start here, then open the relevant handler, helper and collection. Update this guide when behavior changes. Code takes precedence over older rollout notes. README's Phase 2 list predates mobile auth and search.

## What exists

One TypeScript Next.js 16 App Router project with React 19, Payload 3.95, MongoDB via Mongoose, Lexical and Sharp. It contains the editorial CMS, mobile backend and import jobs. The root page in `src/app/(frontend)/page.tsx` redirects to /admin, where Payload handles login. The mobile client lives outside this tree.

- Implemented in source — 15 collections, custom admin views, 39 Next route files with 49 method/path pairs, one Payload CSV endpoint, generated Payload REST and GraphQL. Mobile flows include content discovery, account management, offline sync, reading state and quizzes.
- Verification — static review and TypeScript check only. No live database, browser, feed or end-to-end checks in this review. No test script in package.json. A completion percentage needs an agreed feature checklist and acceptance tests.
- No dedicated implementation found for AI assistance, push notifications, subscriptions or payments. Search uses database queries and ranking. Dashboard caching is process-local.

## Where to work

Paths below are relative to `src/` unless stated otherwise.

- `payload.config.ts` registers collections and applies access defaults, admin views, columns and row actions. Schemas, indexes, access overrides and field settings live in `collections/*.ts`. Edit these sources before regenerating `payload-types.ts` and `app/(payload)/admin/importMap.js`. Keep generated route wrappers separate from custom logic.
- `app/api/<path>/route.ts` implements each custom Next API. Replace :id and :type with [id] and [type] in file paths. `lib/client.ts` initializes Payload and provides no-store JSON and numeric query parsing. `lib/mappers.ts` defines mobile response fields and relationship conversions. Preserve response shapes when changing schemas.
- `app/(payload)` mounts /admin, /api/[...slug], /api/graphql and /api/graphql-playground. Payload exposes collection routes such as /api/knapps and /api/knapps/:id. These have their own permissions and response shapes. Mobile routes use Payload's local API and must explicitly enforce ownership and publication.

## Admin panel and data model

Staff login uses BeforeLogin.tsx and custom.scss. Above 800px the animated editorial illustration sits beside Payload’s native sign-in form. Smaller screens show the brand above the form. Reduced motion disables the illustration animation.

See [ADMIN_ACCESS.md](ADMIN_ACCESS.md) for the default role matrix and admin instructions. Keep it in sync with lib/access.ts and lib/editorialAccess.ts.

- The Users collection is hidden from non-admin navigation. AdminNavFooter links to /admin/account for self-service. DashboardStats passes user-specific flags to DashboardView separately from the cached statistics. AdminNavBrand checks learner read access for report links.
- CollectionRowActions uses articleActions with the saved author and status. CollectionSaveButton respects Payload document permissions. Article field access and status choices come from editorialFields. Only admins have article bulk editing. Staff may read their own overrides for permission-aware UI, but only admins see the grant and restriction form controls or can change them.

Dashboard, Exam Mode and Daily Challenge appear first via AdminNavBrand. Payload uses collection registration order and admin.group for Content (Knapps, News Items, Story Timelines, 360° Views), Exam preparation (Current Affairs, Quizzes) and Management (Categories, Users). Media uses admin.group false to hide its navigation entry while keeping uploads available.

- Staff log in through /admin or POST /api/users/login. Users.ts blocks login, session refresh and password reset completion for manually locked staff. Updating a role, status, grant or restriction clears sessions and reset links in the same write. Reactivation requires fresh authentication. Admins cannot change their own access or delete themselves. Payload’s failed-login lockout is separate from manual status. The first staff account created during initial setup becomes an active admin. Mobile identities remain separate.
- **users** allows admins to manage staff, roles, status and per-account permissions. Other staff may read and update their own profile. Under Management → Users, edit a non-admin staff account and select Grant access or Restrict access. Empty lists preserve role defaults. A restriction overrides a grant for the same capability. Overrides persist across role changes and have no effect on admins.
- **Access rules** live in lib/access.ts and lib/editorialAccess.ts and are registered in payload.config.ts. Active staff can read editorial content and aggregate dashboard data. Writers upload media, create articles and edit or submit their own drafts. Reviewers can approve submitted articles or return them to draft. Approval leaves the item in review for publication. Editors may publish approved submissions, edit drafts, reopen articles, manage media and change live News, Quizzes and Categories. Only admins delete by default. Knapps, Current Affairs, Stories and 360° Views share the article policy. Assign an author as admin before a writer can edit a legacy unowned draft.
- **Approval workflow** uses status in_review plus reviewDecision approved for the private publication queue. guardArticle allows staff publication only from that saved state, including for admins. Decisions record reviewer and reviewedAt. Returns require reviewNotes and move the item to draft. Resubmission clears the last review. Editing published content requires unpublishing to draft first. No separate live copy or decision history is stored. Trusted local imports and seeds without a user bypass the staff hook. CollectionListCreate provides the queue filters.
- **app-users** and activity writes through Payload collection access require admin. The learners permission grants read access to app users, activity, bookmark exports, Exam Mode and Daily Challenge reports. Mobile routes still use their own identity checks. Run `node --import tsx --test tests/rbac.test.mjs` to check permissions.
- **categories** uses unique slugs. **media** stores uploads. **news-items** uses unique URLs, language, category and publication time. **quizzes** stores questions, options, correct answers, Knapp links and daily/exam settings. All four allow public reads.
- **knapps** contains categorized explainers with summary, image, reading time, what/why, optional when/where/who/how, references and related stories. **current-affairs** contains exam and subject metadata, sources, analysis, keywords and prelims/mains relevance. Both have author, reviewer, publication date and draft/in_review/published status. Staff can see all states. Nonstaff reads require published status.
- **bookmarks**, **reads** and **reading-progress** each enforce uniqueness on (user, itemType, itemId). **quiz-attempts** stores individual scores, summarized by `lib/quiz.ts`.
- Admin components live in `components/admin/`. BeforeLogin, AdminNavBrand and AdminNavFooter customize the shell. DashboardStats loads cached server data into DashboardView. AllUsersList combines staff and mobile accounts with cursor pagination (25 per page). Other lists use CollectionListView. Knapp rows open KnappReader via the staff session and Payload REST. The pencil still edits. Check CollectionRowActions, CollectionTableSummary, CollectionListCreate and CollectionCreateControls for shared controls. Form grouping comes from `collections/adminFormLayout.ts`. Styling is in `app/(payload)/custom.scss`. Its _dashboard.scss partial shares the indigo dashboard layout across admin home, Exam Mode and Daily Challenge. custom.scss shares the indigo shell across all .template-default views and styles staff login and Account / Profile (.payload-settings) separately. The main admin gutter is 24px above 1024px and 20px from 769px through 1024px. At 768px and below, the admin sidebar overlays the page at 82vw, capped at 280px. DashboardActivity.tsx connects the 14-day content chart to the calendar. The dashboard hides Payload’s collection cards while keeping all sidebar groups. The News by source card shows up to five sources by article count without rank labels. Dashboard search covers shortcuts and recent content. BookmarkAdmin calls the CSV export below.

## Public mobile API

Prefix every path in the next two tables with `/api/mobile`. Paged feeds default to page 1 and limit 20, capped at 1000 and 100 respectively. categoryId is the category slug. Unknown category slugs return [].

| Method and path | Behavior |
| --- | --- |
| GET /categories | Up to 100 sorted by name. Each id is the slug. |
| GET /knapps | Published, newest first, optional categoryId, page, limit. Returns an array. |
| GET /knapps/:id | Published detail or 404. |
| GET /news | Array sorted by publishedAt descending. Optional categoryId, page, limit, language. en includes legacy missing language. mr and gu match exactly. Invalid language gives 400. |
| GET /current-affairs | Published, newest first. Optional subject, examCategory, page, limit. Returns docs, totalDocs, page, totalPages, hasNextPage. Subject allowlist is in the handler. |
| GET /current-affairs/:id | Published detail or 404. |
| GET /search | Trimmed q needs 2 characters, truncated at 100. Optional type is knapp, news or current-affairs. Ranks up to 50 candidates per group. limit defaults to 10, max 20 per group. Returns knapps, news, currentAffairs. |
| GET /quizzes | Optional knappId. Up to 100 quizzes. Mapper includes correctIndex. |
| GET /quizzes/daily | Optional examCategory. Excludes isDaily=false. Orders questions by India date and question ID, takes up to five, 404 if empty. ID is daily-YYYY-MM-DD or daily-<examCategory>-YYYY-MM-DD. |
| POST /auth/register | JSON email, password (8+ characters), optional name. Duplicate email gives 409. Normally returns 201 with token, expiresAt, user. If auto-login fails the account can still exist. |
| POST /auth/login | Email and password. Returns token, expiresAt, user. Both auth forms accept optional snake_case or camelCase device fields via lib/device.ts. |

For current affairs and daily quizzes, upsc or mpsc includes records marked both. Omitted examCategory or both allows all exams. Daily selection is stable while the eligible pool remains unchanged.

### 360° Views

- From the root, `node --import tsx src/seed/add-views-360.ts` adds three fictional [Demo] drafts, skipping matching titles. Check the target database first. Citations use example.org placeholders for testing.

- Staff edit /admin/collections/views-360. collections/Views360.ts requires HTTPS citations on facts, perspectives and impacts. Publishing requires a fact and two distinct named voices. Editors verify source accuracy. Draft and review states remain private.
- Public GET /views-360 accepts page, limit, language and paired itemType/itemId (knapp, news, current-affair or story). GET /views-360/:id returns sourced sections, open questions and available public links. See lib/view360.ts and tests/view360.test.mjs.

## Signed-in mobile API

Send Authorization with Bearer and the app token. `lib/auth.ts` accepts only app-users and returns 401 for missing or wrong identity on protected routes. Scope queries to the authenticated user. Item references use {itemType, itemId}. Bookmark types are **knapp or news**. Reading types are **knapp or current-affair** (singular). See `lib/bookmarks.ts` and `lib/items.ts`.

| Method and path | Behavior |
| --- | --- |
| GET /auth/me | Returns {user} with id, name, email. |
| DELETE /auth/me | Deletes bookmarks, quiz attempts, reads, progress, then the app account in separate operations. |
| GET /bookmarks | Optional type. Resolves saved items, with null for unavailable content. Query requests 500. |
| PUT /bookmarks/:type/:id | Validate target and save if absent. |
| DELETE /bookmarks/:type/:id | Remove the caller's bookmark. |
| POST /bookmarks/sync | Merge first 500 entries in items, skip duplicates and invalid targets, return {added, items}. Omission does not remove server entries. |
| POST /reads | Mark a published item opened. Repeated opens are safe. |
| POST /reads/sync | Merge first 500 entries in items, checking publication. Returns {added}. |
| GET /unread | Optional type defaults to knapp. Exclude read IDs and return paged published items newest first. |
| GET /unread/count | Same exclusion and type rules. Returns {type, count}. |
| PUT /reading-progress | Save item reference with optional tab, scrollPercent (0–100), completed (boolean). Knapp tabs are what, why, when, where, who, how. Also marks read. |
| GET /reading-progress | Check five recent unfinished records for a published item to resume. Returns progress with item or null. |
| POST /quiz-results | Submit quizId, score, total. Integers with 0 ≤ score ≤ total and total ≥ 1. Ordinary quiz totals must match question count. daily- IDs bypass that lookup. Stores an attempt and returns summary with 201. |
| GET /quiz-results | Per quizId returns bestScore, total, attempts and lastAttemptAt. |
| POST /quiz-results/sync | First 200 results with quizId, bestScore, total. Saves improvements over the starting server best and returns summaries. |

### Smart Revision

- GET /revision returns due items and lifetime review success percentage. POST /revision/misses accepts sourceQuizId, questionId and selectedIndex. POST /revision/review consumes one reviewId with remembered or selectedIndex. All require app auth. See MOBILE_API.md for examples.
- lib/items.ts enrolls opened or synced articles. lib/revision.ts uses the native smart-revisions MongoDB collection with automatic indexes, scoped by userId. India calendar intervals are 1, 3, 7, 15 and 30 days. Mobile account deletion clears these records. Run `node --import tsx --test tests/revision.test.ts` from the root.

### Story Timeline

- `collections/Stories.ts` registers stories and hidden story-follows. Editors use /admin/collections/stories to enter background, why it matters, outlook and dated events with optional links. Publication applies to the entire timeline, including all event text. Staff collection access is separate from the public mobile API.
- GET /stories and GET /stories/:id show published timelines. `lib/stories.ts` sorts events oldest first and suppresses unavailable or unpublished links. Search by itemType and itemId, language or since. following=true requires an app user.
- GET, PUT and DELETE /stories/:id/follow use the authenticated user. A unique index prevents duplicate follows. Story deletion and mobile account deletion remove follows. Updates arrive via feed refresh. Test with `node --import tsx --test tests/stories.test.mjs`.

### Personalized Exam Mode

- Staff dashboard at /admin/exam-mode uses ExamModeDashboard.tsx and lib/examDashboard.ts. Counts cover enrolled app users. Search by name or email and select a learner for subject performance and recommendations. Plan previews use the same feed with no learner history or writes.

- GET, PUT and DELETE /exam-mode read, replace and clear app-users.examMode for the signed-in user. GET /exam-mode/feed combines eligible published current affairs, quizzes and subject performance. No new collection. Preferences do not alter the public feeds.
- lib/examOptions.ts defines goal, stage and subject choices. lib/examMode.ts prioritizes chosen subjects and weak subjects (under 60% across at least five scored questions from the last 100 attempts). Daily quizzes lack subject scores. Staff can tag quizzes by examStage and attach sourced previousQuestions to Current Affairs.
- Run `node --import tsx --test tests/exam-mode.test.mjs` from the root. See MOBILE_API.md for setup and filtering.

### Daily Learning Challenge

- Staff view /admin/daily-challenge shows activity, completion and weekly leaders. GET /api/mobile/daily-challenge and GET /api/mobile/daily-challenge/leaderboard require an app token. No additional collection or scheduled job. See lib/dailyChallenge.ts and tests/daily-challenge.test.mjs.
- Server creation dates of reads and quiz attempts determine XP, including historical and synced records. Two first opens and one quiz earn 20 XP each mission plus 10 XP for both. Midnight IST reset, Monday week start. Anonymous mobile leaderboard. Subject mastery reuses learnerPerformance across all exam goals. Quiz completion uses client-reported activity and is unsuitable for prize verification.

## Operations and imports

| Method and full path | Behavior |
| --- | --- |
| GET /api/health | Public categories query. 200 connected or 503 unavailable. |
| GET /api/admin/dashboard | Staff only. Shares getDashboardCached with admin home. |
| GET /api/dashboard | Staff only. Calls the same builder with a separate cache. |
| POST /api/bookmarks/export-csv | Admin or learners permission. Payload endpoint in collections/Bookmarks.ts and lib/exportBookmarks.ts. Applies search, sort and where to export user, type, item ID and creation date. |
| GET or POST /api/cron/fetch-news | Starts a news import with recategorization enabled. |
| GET or POST /api/cron/fetch-current-affairs | Imports current affairs for editorial review. |

`lib/dashboard.ts` aggregates MongoDB counts, editorial statuses, categories, sources, user activity, quizzes and import statistics. Day boundaries use Asia/Kolkata. Both dashboard routes cache for 60 seconds and accept ?fresh=1.

Both cron routes write data, including on GET. Send Authorization with Bearer and CRON_SECRET. Inspect per-source results even for HTTP success.

- News starts via `instrumentation.ts` in Node unless NEWS_AUTO_FETCH=false. `lib/news/scheduler.ts` waits five seconds, then schedules another run 15 minutes after each finishes. `lib/news/imports.ts` records runs in MongoDB and deduplicates automatic starts by 15-minute window. Cron and manual runs use independent IDs. Disable automatic fetching when relying on external scheduling.
- `lib/news/` contains feeds, parsing, language filters, fetchNews and optional World News integration (WORLD_NEWS_API_KEY, WORLD_NEWS_SOURCE_COUNTRY). RSS settings are 20 items per feed and 14 days. News is publicly readable on insertion.
- `lib/current-affairs/` has separate feeds and fetchCurrentAffairs. Settings are 30 items per feed and seven days. Deduplicate by sourceUrl and create drafts. Staff must publish them. The news timer does not run this job.

## Development and verification

Use package.json engines (^22.23.5, ^24.22.3 or >=26.13.1). Install with npm install --legacy-peer-deps. Configure DATABASE_URL and PAYLOAD_SECRET locally from .env.example. Keep credentials out of documentation and logs. Use an isolated MongoDB and NEWS_AUTO_FETCH=false for local checks without scheduled writes.

- npm run dev starts port 3000. npm run build and npm start build and serve production. npm run lint and npx tsc --noEmit --incremental false check source.
- npm run generate:types follows schema changes. npm run generate:importmap follows admin component registration changes.
- npm run seed writes sample content and a development admin. The --reset option wipes data. npm run fetch-news writes live imports. Check the target database before running either script.
- Smoke test health, staff login and dashboard, create a draft, submit it, approve it, publish it and compare mobile visibility. Register two disposable app users and verify isolation, repeat sync, progress, unread counts and quiz summaries. Check all three news languages and daily filters. Test deletion only with disposable data.

## Review before launch

1. Smoke test staff login, lockout, self-service profile changes, grant revocation, draft ownership, review and publishing with disposable accounts. Confirm at least one active admin before rollout.
2. Quiz scores are client supplied and correct answers are public. Decide whether scores need server grading before using them for rewards.
3. Check large histories, duplicate sync entries and concurrent writes. Several queries specify limits with pagination disabled. Verify actual adapter behavior. Account deletion is sequential and markRead catches all create errors.
4. Verify feeds, cron configuration, data persistence and browser workflows in a test environment. Existing README and APPLY_* notes are historical context, not evidence of a live deployment.

On screens up to 768px wide, custom.scss stacks Categories list fields and places toolbar actions below search. Keep mobile labels in sync with Categories.ts.
