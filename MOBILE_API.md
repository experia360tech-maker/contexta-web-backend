# Contexta mobile API

[Import the Postman collection](./Contexta-Mobile.postman_collection.json) · 26 mobile requests · Examples use test data.

## Start here

1. Set the server origin, for example `http://localhost:3000` during development. On a phone use a reachable server address. Append **/api/mobile** to the origin before every path below. For example, `GET http://localhost:3000/api/mobile/categories`.
2. Browse without signing in. Use actual IDs from lists in place of path parameters and REPLACE_WITH_ID. Category IDs are slugs. Other IDs are opaque strings.
3. Register or log in with JSON. For Bearer requests set `Authorization: Bearer <token>`. Use `Content-Type: application/json` for JSON bodies. Store the token in secure device storage. On logout clear local session data. On a protected 401 ask the user to sign in again.
4. After login merge offline bookmarks, reads and best scores in batches. Keep pending data separate per account. Refresh the unread count after marking an item opened or saving progress.

### Postman setup

Use a test server and disposable account. Running all folders creates and changes records, including removing the sample bookmark.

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
  questions: { id: string, text: string, options: string[], correctIndex: number, explanation: string }[]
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
