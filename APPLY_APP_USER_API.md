# Apply: app-user login, bookmarks, quiz scores

1. Copy the `src/` folder from this zip into your `web-backend/src/` (these are all NEW files, nothing is overwritten):
   - collections/AppUsers.ts, Bookmarks.ts, QuizAttempts.ts
   - lib/access.ts, auth.ts, quiz.ts, bookmarks.ts
   - app/api/mobile/auth/*, bookmarks/*, quiz-results/*

2. Edit `src/payload.config.ts` (2 small edits):
   ```ts
   import { AppUsers } from './collections/AppUsers'
   import { Bookmarks } from './collections/Bookmarks'
   import { QuizAttempts } from './collections/QuizAttempts'
   // ...
   collections: [Users, Media, Categories, Knapps, Quizzes, NewsItems, AppUsers, Bookmarks, QuizAttempts],
   ```

3. Edit `src/lib/mappers.ts`:
   - change the first import to: `import type { AppUser, Category, Knapp, NewsItem, Quiz } from '@/payload-types'`
   - add at the bottom:
   ```ts
   export const toAppUser = (u: AppUser) => ({ id: String(u.id), name: u.name ?? '', email: u.email })
   ```

4. Run `npm run generate:types` then `npm run generate:importmap`, restart `npm run dev`.
5. Import the new `knowledge-app.postman_collection.json` and run folder 3.
