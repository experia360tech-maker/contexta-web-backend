import { json } from '@/lib/client'
import { getStaffUser } from '@/lib/staff'
import { getDashboardCached } from '@/lib/dashboard'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// GET /api/admin/dashboard
// Statistics for the admin dashboard. Editorial staff only (log in with POST /api/users/login,
// then send "Authorization: Bearer <token>"; inside the admin panel the login cookie works too).
// Add ?fresh=1 to skip the 60-second cache.
export const GET = async (req: Request) => {
  const { payload, user } = await getStaffUser(req)
  if (!user) return json({ error: 'Editorial login required' }, 401)

  const fresh = new URL(req.url).searchParams.get('fresh') === '1'
  return json(await getDashboardCached(payload, fresh))
}
