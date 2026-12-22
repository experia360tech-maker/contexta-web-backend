# Contexta mobile API

[Import the Postman collection](./Contexta-Mobile.postman_collection.json) · 42 mobile method/path pairs · Examples use test data.

## Start here

1. Set the server origin, for example `http://localhost:3000` during development. On a phone use a reachable server address. Append **/api/mobile** to the origin before every path below. For example, `GET http://localhost:3000/api/mobile/categories`.
2. Browse without signing in. Use actual IDs from lists in place of path parameters and REPLACE_WITH_ID. Category IDs are slugs. Other IDs are opaque strings.
3. Register or log in with JSON. For Bearer requests set `Authorization: Bearer <token>`. Use `Content-Type: application/json` for JSON bodies. Store the token in secure device storage. On logout clear local session data. On a protected 401 ask the user to sign in again.
4. After login merge offline bookmarks, reads and best scores in batches. Keep pending data separate per account. Refresh the unread count after marking an item opened or saving progress.

### Postman setup

Use a test server and disposable account. Running all folders creates and changes records, including removing the sample bookmark and unfollowing the sample story, and changing and clearing exam preferences.

- Import the JSON as a collection. Set local collection variables baseUrl (origin without trailing slash), email and password. Keep credentials and tokens private. No separate environment is needed.
- Run Browse first. Successful list requests capture the first knappId, affairId, quizId and quizTotal. Empty lists leave corresponding variables blank. Choose populated feeds before running dependent requests.
- Run Register once or Login for an existing user. Both store token. Skip Register on subsequent runs. Run the remaining folders as needed.
- bookmarkType and readType default to knapp. Both IDs default to {{knappId}}. For news set bookmarkType to news and bookmarkId to a news ID. For current affairs set readType to current-affair and readId to {{affairId}}. For a daily quiz set quizId and quizTotal manually from its response.
- Account deletion is guarded by a pre-request script in Postman clients supporting pm.execution.skipRequest(). Only for deliberate deletion, verify the active account with My profile, set confirmDelete to `DELETE MY TEST ACCOUNT` and send that request alone. Leave it blank otherwise. The guard is client-side only.

## Shared rules

- Successful calls return JSON with HTTP 200 unless marked 201. Errors usually return `{"error":"message"}`. Handle 400 invalid input, 401 missing/invalid login, 404 unavailable content (sometimes JSON null), 409 duplicate email, 423 temporary login lock and unexpected server errors.
- Paged lists default to page 1 and limit 20. Maximum page 1000 and limit 100. For arrays stop after a short page. Current affairs uses hasNextPage. Example query values are optional except search q.
- examCategory accepts upsc, mpsc or both. A specific exam includes shared content. Omit it or use both to include all. Subjects are history, geography, polity, economy, science-tech, environment, international-relations, social-issues, governance and other.
- Bookmark types are knapp and news. Reading types are knapp and **current-affair**. Search uses **current-affairs** (plural).
- Register and Login also accept optional strings app_version, device_brand, device_manufacturer, device_os, device_model, device_version and device_sdk_version, or camelCase equivalents. Values are trimmed to 100 characters.
- The quiz client compares the selected option index with correctIndex. Submit the number correct and the actual questions.length. The example total of 5 is illustrative.

## Browse

### `GET /categories` · Public

Category[] sorted by name, up to 100. Use id as categoryId.

### `GET /knapps` · Public

Knapp[] newest first. Unknown category returns [].

Example query `?page=1&limit=20&categoryId=business`

### `GET /knapps/:knappId` · Public

Knapp or 404 with null.

### `GET /news` · Public

News[] newest first. language defaults to en. Use mr for Marathi or gu for Gujarati. Open url for the full story. Unknown category returns [].

Example query `?language=en&page=1&limit=20&categoryId=business`

### `GET /current-affairs` · Public

AffairsPage. Only docs contains articles. Use hasNextPage for pagination.

Example query `?page=1&limit=20&examCategory=upsc&subject=polity`

### `GET /current-affairs/:affairId` · Public

Affair or 404 with null.

### `GET /search` · Public

{knapps: Knapp[], news: News[], currentAffairs: Affair[]}. Required q trimmed to 2–100 characters (longer input truncated). Optional type is knapp, news or current-affairs. Limit per group defaults to 10, max 20.

Example query `?q=India&limit=10&type=knapp`

### `GET /quizzes` · Public

Quiz[] up to 100. Omit knappId for all. Pass the saved Knapp ID to filter.

Example query `?knappId=REPLACE_WITH_ID`

### `GET /quizzes/daily` · Public

Quiz with up to five questions, selected by date in India. Empty pool returns null with 404. Submit the exact returned ID including any exam and date.

Example query `?examCategory=upsc`

## 360° Views

### `GET /views-360` · Public

Published topics sorted by latest edit. Use page and limit. Optional language is en, mr or gu. Omit it for all languages. To show a related topic on a content screen, send both itemType (knapp, news, current-affair or story) and itemId. Example query `?itemType=story&itemId=REPLACE_WITH_STORY_ID`. Invalid filters return 400. Missing or unpublished targets give an empty list.

Returns {docs: View360Summary[], totalDocs, page, totalPages, hasNextPage}. Hide the related section when docs is empty.

### `GET /views-360/:id` · Public

Use the id from the list. Returns View360Detail or 404 with null. Display the overview, facts, attributed perspectives and impact analysis separately. Keep each source link with its claim. Hide empty optional sections. For news links open url. Other links use their respective detail endpoints.

```ts
type Citation = { sourceName: string, sourceUrl: string }
type View360Summary = {
  id: string, title: string, summary: string, language: 'en' | 'mr' | 'gu',
  updatedAt: string, factCount: number, perspectiveCount: number
}
type View360Detail = View360Summary & {
  facts: Array<Citation & { claim: string }>
  perspectives: Array<Citation & {
    voice: string, argument: string,
    role: 'government' | 'opposition' | 'expert' | 'community' | 'other',
    stance: 'supporting' | 'opposing' | 'mixed' | 'neutral'
  }>
  impacts: Array<Citation & { area: 'economic' | 'social' | 'environmental' | 'other', analysis: string }>
  openQuestions: string
  links: Array<{ itemType: 'knapp' | 'news' | 'current-affair' | 'story', itemId: string, title: string, url?: string }>
}
```

In Postman run Browse 360° Views to capture view360Id, then 360° View detail. At least one published topic is needed.

## Account

### `POST /auth/register` · Public

201 Session. Optional name (max 80 characters). Valid email and password of at least 8 characters required. Duplicate returns 409. A 201 with error and no token means the account exists but login is needed.

```json
{
  "email": "reader@example.com",
  "password": "example-only-123",
  "name": "Test Reader"
}
```

### `POST /auth/login` · Public

Session. Required email and password. 401 invalid credentials, 423 temporarily locked after failed attempts.

```json
{
  "email": "reader@example.com",
  "password": "example-only-123"
}
```

### `GET /auth/me` · Bearer

{user: User}.

## Bookmarks

### `PUT /bookmarks/:bookmarkType/:bookmarkId` · Bearer

{bookmarked: true, itemType, itemId}. No body. Repeating a save keeps one bookmark.

### `GET /bookmarks` · Bearer

Bookmark[] newest saved first. Optional type is knapp or news. Handle null item if unavailable.

Example query `?type=knapp`

### `POST /bookmarks/sync` · Bearer

{added: number, items: BookmarkRef[]}. Merges up to 500 references. Omitted entries remain saved. Use DELETE for removals.

```json
{
  "items": [
    {
      "itemType": "knapp",
      "itemId": "REPLACE_WITH_ID"
    }
  ]
}
```

### `DELETE /bookmarks/:bookmarkType/:bookmarkId` · Bearer

{bookmarked: false, itemType, itemId}. No body.

## Reading

### `POST /reads` · Bearer

{read: true, itemType, itemId}. Repeatable. Only published items.

```json
{
  "itemType": "knapp",
  "itemId": "REPLACE_WITH_ID"
}
```

### `POST /reads/sync` · Bearer

{added: number}. Send up to 500 reading references. Invalid or unavailable items are skipped.

```json
{
  "items": [
    {
      "itemType": "knapp",
      "itemId": "REPLACE_WITH_ID"
    }
  ]
}
```

### `GET /unread` · Bearer

Knapp[] or Affair[] newest first. Optional type defaults to knapp.

Example query `?type=knapp&page=1&limit=20`

### `GET /unread/count` · Bearer

{type, count: number}. Same type as unread feed.

Example query `?type=knapp`

### `PUT /reading-progress` · Bearer

{saved: true, itemType, itemId, completed}. Also marks read. Optional scrollPercent is 0–100. Optional Knapp tab is what, why, when, where, who or how. Set completed to true to finish. Omitting completed reopens the item.

```json
{
  "itemType": "knapp",
  "itemId": "REPLACE_WITH_ID",
  "scrollPercent": 35,
  "completed": false
}
```

### `GET /reading-progress` · Bearer

Progress or null. Searches the five most recent unfinished records for a published item.

## Quiz results

### `POST /quiz-results` · Bearer

201 Summary for one quiz. Each submission adds an attempt. Avoid automatic retries. Send integer score from 0 to total. Positive integer total must equal the question count for ordinary quizzes.

```json
{
  "quizId": "REPLACE_WITH_ID",
  "score": 0,
  "total": 5
}
```

### `GET /quiz-results` · Bearer

Summary[] grouped by quizId.

### `POST /quiz-results/sync` · Bearer

Summary[] for all quizzes. Send up to 200 results with one best per quiz. Improvements over the server best add attempts. Invalid entries are skipped.

```json
{
  "results": [
    {
      "quizId": "REPLACE_WITH_ID",
      "bestScore": 1,
      "total": 5
    }
  ]
}
```

## Smart Revision

Open a Knapp or current affair via the existing reads, reads/sync or reading-progress calls to enroll it. Sync uses the server receipt date. Reopening preserves the schedule. Older reads enroll when opened or synced again.

### `POST /revision/misses` · Bearer

For each wrong quiz answer send the question's sourceQuizId (even in a daily quiz), its id as questionId and the selected zero-based option. Keep sending overall results separately. A summary score cannot identify individual misses.

```json
{"sourceQuizId":"REPLACE_WITH_SOURCE_QUIZ_ID","questionId":"REPLACE_WITH_QUESTION_ID","selectedIndex":1}
```

Returns `{"queued":true}` for an incorrect option and schedules immediate practice. A correct or invalid option returns 400. Unknown questions return 404. A new miss restarts that question.

### `GET /revision` · Bearer

Optional limit defaults to 10, maximum 50. Fetch again after submitting reviews. Pending repeats and missed questions come first, oldest due date first within each group. Skip the practice UI when items is empty.

```ts
type RevisionQueue = {
  today: string, hasMore: boolean, attempts: number, successes: number,
  retentionScore: number | null,
  items: Array<{ reviewId: string, itemId: string, priority: boolean, dueDate: string } & (
    { itemType: 'knapp' | 'current-affair', title: string } |
    { itemType: 'question', question: Quiz['questions'][number] }
  )>
}
```

Open the matching article detail endpoint with itemId. For questions show the supplied options. Score is rounded lifetime successful reviews / attempts × 100, null before the first review. It includes self-assessed articles. Dates use YYYY-MM-DD in India.

### `POST /revision/review` · Bearer

Send one of the following bodies using the current reviewId.

```json
{"reviewId":"ARTICLE_REVIEW_ID","remembered":true}
```

```json
{"reviewId":"QUESTION_REVIEW_ID","selectedIndex":0}
```

Example response `{"remembered":true,"nextDueDate":"2027-01-04","completed":false}`. Questions are graded on the server. Refresh the queue on 409 (already used or stale) or 404 (unavailable). Intervals are 1, 3, 7, 15, 30 days from each preceding step. A failed review resets to tomorrow with priority. A successful final review returns completed true and null nextDueDate.

**Postman check** — sign in with a test user, run Browse → Quizzes with a populated quiz, then the Smart Revision folder in order. Refresh Daily queue to verify the score and removal of the reviewed item. Repeating the same review without refreshing should give 409.

## Story Timeline

### `GET /stories` · Public, Bearer required for following=true

Published stories sorted by most recently edited. Use page and limit. Optional language is en, mr or gu. Omit for all languages. Pass itemType (news, knapp or current-affair) and itemId together to show related timelines on an article screen. Invalid filters return 400.

- Browse with `/api/mobile/stories?language=en&page=1&limit=20`.
- For the in-app updates feed use `/api/mobile/stories?following=true`. Add since with a URL-encoded ISO timestamp to request stories edited strictly after that time. After fetching all pages, save the newest updatedAt for the next refresh. Merge by story ID. Refresh the complete list after following or unfollowing and periodically to remove unpublished stories. This feed requires the app to fetch changes.
- Response fields are docs (StorySummary[]), page, totalDocs, totalPages and hasNextPage.

### `GET /stories/:id` · Public

Returns StoryDetail or 404 with null for a missing or unpublished story. Render summary as the origin, events oldest first, whyItMatters as context and whatNext when present. Use url for news and itemId with the corresponding detail API for other links. An event can have no links.

```ts
type StorySummary = {
  id: string, title: string, summary: string, language: 'en' | 'mr' | 'gu',
  updatedAt: string, eventCount: number,
  latestEvent: { headline: string, occurredAt: string } | null
}
type StoryDetail = StorySummary & {
  whyItMatters: string, whatNext: string,
  events: Array<{
    id: string, occurredAt: string, headline: string, description: string,
    links: Array<{ itemType: 'news' | 'knapp' | 'current-affair', itemId: string, title: string, url?: string }>
  }>
}
```

### `GET /stories/:id/follow` · Bearer

Returns the current user's state as `{"storyId":"STORY_ID","following":false}`. Missing or unpublished stories return 404 for GET and PUT.

### `PUT /stories/:id/follow` · Bearer

No body. Returns storyId and following true. Repeated requests keep one follow.

### `DELETE /stories/:id/follow` · Bearer

No body. Returns storyId and following false, including when already removed.

**Postman check** — run Browse timelines to capture storyId, then Timeline details. Sign in with a disposable account. Run Follow story and Follow status. Save the story's updatedAt, add a new event in the CMS, then enable since with the saved timestamp in Followed updates. Verify the changed story appears. Run Unfollow story and check the full followed feed again.

## Personalized Exam Mode

All four requests require an app token. Keep the regular home screen available when profile is null. These preferences only affect the exam feed.

### `GET /exam-mode` · Bearer

Returns {profile, options}. Use options.goals, options.stages and options.subjects to build the setup form. Profile is null before setup and after reset.

### `PUT /exam-mode` · Bearer

Replace the signed-in learner's preferences. Returns {profile}. Goal is required. Choose upsc, mpsc or general (general knowledge). Stage accepts prelims, mains or both (default). Subjects is an optional list of codes from options.subjects. Omitting it clears the selected subjects. Invalid choices return 400.

```json
{"goal":"upsc","stage":"prelims","subjects":["polity","economy"]}
```

### `GET /exam-mode/feed` · Bearer

Call after setup and after saving quiz results. Optional limit defaults to 5 per list, maximum 20. Add subject for a single syllabus topic, e.g. `?subject=polity&limit=3`. Unknown subjects give 400. A missing profile gives 409 with options for setup.

- UPSC and MPSC each include shared material. General includes all categories. Stage selects matching or shared quizzes and controls which relevance notes and previous questions appear on published articles. Articles without stage notes remain available. Only quizzes use general-studies and current-affairs as subject codes.
- Selected and weak subjects appear first, then other eligible content fills remaining slots. Explicit subject filtering disables fallback. Empty lists are valid.
- Performance uses the most recent 100 quiz attempts for this user. Only matching regular quizzes with a subject contribute. Daily scores cannot be attributed to individual subjects. Accuracy is rounded correct / total × 100. A weak subject has at least five scored questions and an unrounded score below 60%. Repeat attempts count. Scores are client-reported.
- Submit quiz attempts through POST /quiz-results. Use the article id for reading progress. For the separate daily quiz use the existing examCategory parameter with upsc or mpsc, or omit it for general.

```ts
type ExamProfile = {
  goal: 'upsc' | 'mpsc' | 'general', stage: 'prelims' | 'mains' | 'both', subjects: string[]
}
type ExamFeed = {
  profile: ExamProfile, weakSubjects: string[], focusSubjects: string[],
  performance: Array<{ subject: string, correct: number, total: number, attempts: number, accuracy: number, weak: boolean }>,
  currentAffairs: Array<Omit<Affair, 'prelimsRelevance' | 'mainsRelevance'> & {
    prelimsRelevance?: string, mainsRelevance?: string,
    previousQuestions: Array<{ exam: 'upsc' | 'mpsc', stage: 'prelims' | 'mains', year: number, question: string, sourceUrl: string }>
  }>,
  quizzes: Array<Quiz & { subject: string | null, examCategory: string | null, examStage: string, difficulty: string | null }>
}
```

### `DELETE /exam-mode` · Bearer

No body. Clears only exam preferences and returns `{"profile":null}`. Quiz attempts, reading history and revision schedules remain intact.

**Postman check** — sign in with a test account. Run Preferences and options, Save preferences, then Personalized feed. Try another goal or subject. Run Reset preferences last, then confirm the profile is null.

## Daily Learning Challenge

### `GET /daily-challenge` · Bearer

Refresh after recording reads, reading progress or quiz results. No enrollment, XP submission or separate claim request is needed. All history counts, including existing records. Show missions using the returned title, target and progress. The daily reset is midnight Asia/Kolkata.

- Open two previously unread Knapps or current affairs articles for 20 XP. Any combination counts. Reading progress also marks an item opened. A repeat open on any day does not produce a second read record.
- Submit one quiz attempt for 20 XP, including daily quizzes. Extra attempts and higher scores do not increase XP. Completing both missions adds 10 XP once, for 50 XP maximum daily. Offline records count on the day they are first saved by the server.
- Today can be unfinished without losing yesterday’s streak. A missed full day breaks it. Badges unlock after the first finish, three and seven consecutive finishes and 30 total finishes.
- Subject mastery uses the latest 100 attempts, across all goals, considering regular quizzes with subject tags. Under five scored questions means starting. Otherwise accuracy below 60% means developing, 60% to under 80% proficient, and at least 80% advanced. Daily scores do not contribute to mastery.

```ts
type DailyChallenge = {
  date: string, resetsAt: string, completed: boolean, xp: number, maxXP: number,
  bonusXP: number, totalXP: number, completedDays: number, streak: number, bestStreak: number,
  missions: Array<{ id: 'read' | 'quiz', title: string, target: number, progress: number, xp: number, completed: boolean }>,
  badges: Array<{ id: string, title: string, earned: boolean }>,
  mastery: Array<{ subject: string, total: number, correct: number, accuracy: number, level: 'starting' | 'developing' | 'proficient' | 'advanced' }>
}
```

bonusXP describes the available bonus. The returned xp already includes it on completion. totalXP is lifetime XP.

### `GET /daily-challenge/leaderboard` · Bearer

Monday to Sunday in India. Shows up to 20 anonymous entries with positive weekly XP. Equal totals share a rank. Labels describe positions, not persistent identities. Use isMe to highlight the signed-in learner. myRank is null until the learner earns points this week and is returned even outside the top 20.

```ts
type WeeklyLeaderboard = {
  weekStart: string, weekEnd: string, participants: number, myXP: number, myRank: number | null,
  entries: Array<{ label: string, rank: number, xp: number, completedDays: number, isMe: boolean }>
}
```

**Postman check** — sign in with a fresh test account. Run My daily challenge, mark two different unread articles opened via POST /reads, then POST /quiz-results with a valid quiz. Refresh both challenge requests. Expect 50 XP and a one-day streak. Repeat the same read and check that XP stays at 50.

## Delete account — manual only

### `DELETE /auth/me` · Bearer

{deleted: true}. Removes the signed-in account, bookmarks, attempts, reads and progress. No body. Never use for logout.

## Response models

TypeScript notation for JSON. Dates are strings except expiresAt (Unix seconds). Resolve relative image paths against the server origin and allow empty image strings.

```ts
type User = { id: string, name: string, email: string }
type Session = { token: string, expiresAt: number, user: User }
type Category = { id: string, name: string, icon: string }
type Reference = { title: string, url: string }
type Knapp = {
  id: string, title: string, categoryId: string, imageUrl: string,
  summary: string, readTimeMin: number, publishedAt: string,
  what: string, why: string, when: string, where: string, who: string, how: string,
  references: Reference[], relatedIds: string[]
}
type News = {
  id: string, headline: string, language: 'en' | 'mr' | 'gu', snippet: string,
  source: string, url: string, imageUrl: string, categoryId: string, publishedAt: string
}
type Affair = {
  id: string, title: string, summary: string, sourceName: string, sourceUrl: string,
  examCategory: 'upsc' | 'mpsc' | 'both', subject: string, introduction: string,
  background: string, importantFacts: string[], governmentDecisions: string,
  impact: string, challenges: string, wayForward: string, prelimsRelevance: string,
  mainsRelevance: string, keywords: string[], references: Reference[], publishedAt: string
}
type AffairsPage = {
  docs: Affair[], totalDocs: number, page: number, totalPages: number, hasNextPage: boolean
}
type Quiz = {
  id: string, knappId?: string, title: string,
  questions: { id: string, sourceQuizId: string, text: string, options: string[], correctIndex: number, explanation: string }[]
}
type Summary = {
  quizId: string, bestScore: number, total: number, attempts: number, lastAttemptAt: string
}
type BookmarkRef = { itemType: 'knapp' | 'news', itemId: string }
type Bookmark = BookmarkRef & { savedAt: string, item: Knapp | News | null }
type Progress = {
  itemType: 'knapp' | 'current-affair', itemId: string, tab: string | null,
  scrollPercent: number, updatedAt: string, item: Knapp | Affair
}
```
