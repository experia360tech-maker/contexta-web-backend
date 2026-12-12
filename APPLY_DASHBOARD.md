# Apply: admin dashboard statistics API

1. Copy `src/` over your `web-backend/src/`  (3 NEW files, nothing is replaced):
   lib/staff.ts, lib/dashboard.ts, app/api/admin/dashboard/route.ts
2. Restart `npm run dev`.
3. Log in as an editorial user:
   POST /api/users/login  { "email": "...", "password": "..." }   -> copy "token"
4. GET /api/admin/dashboard  with header  Authorization: Bearer <token>
   (add ?fresh=1 to skip the 60-second cache)

Notes
- Needs the `fullText` field on Current Affairs (added earlier). If you did not add it, the "withFullText" number is 0.
- App users (mobile) get 401. Only editorial users can read it.
