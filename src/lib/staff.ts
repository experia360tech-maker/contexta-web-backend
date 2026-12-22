import { active } from './access'
import { getClient } from './client'

// Reads the token sent with the request and returns the logged-in EDITORIAL user (admin panel account), or null.
// Works with "Authorization: Bearer <token>" or the admin panel's own login cookie.
// App users (mobile) are never accepted here.
export async function getStaffUser(req: Request) {
  const payload = await getClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!active(user)) return { payload, user: null }
  return { payload, user }
}
