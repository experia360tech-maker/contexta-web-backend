import { json } from '@/lib/client'
import { getStaffUser } from '@/lib/staff'
import { buildDashboard } from '@/lib/dashboard'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// GET /api/admin/dashboard
// Statistics for the admin dashboard. Editorial staff only (log in with POST /api/users/login,
// then send "Authorization: Bearer <token>"; inside the admin panel the login cookie works too).
// The result is kept for 60 seconds, so refreshing the dashboard does not hit the database every time.
let cache: { at: number; data: unknown } | null = null
const TTL_MS = 60_000

export const GET = async (req: Request) => {
  const { payload, user } = await getStaffUser(req)
  if (!user) return json({ error: 'Editorial login required' }, 401)

  const fresh = new URL(req.url).searchParams.get('fresh') === '1'
  if (!fresh && cache && Date.now() - cache.at < TTL_MS) return json(cache.data)

  const data = await buildDashboard(payload)
  cache = { at: Date.now(), data }
  return json(data)
}
