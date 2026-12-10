import type { AppUser } from '@/payload-types'
import { getClient, json } from './client'

// Reads "Authorization: Bearer <token>" and returns the logged-in app user (or null).
// Staff tokens from the admin panel are NOT accepted here.
export async function getAppUser(req: Request) {
  const payload = await getClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!user || user.collection !== 'app-users') return { payload, user: null }
  return { payload, user: user as AppUser & { collection: 'app-users' } }
}

export const unauthorized = () => json({ error: 'Login required' }, 401)

export const readBody = async (req: Request): Promise<Record<string, unknown> | null> => {
  try {
    const b = await req.json()
    return b && typeof b === 'object' ? (b as Record<string, unknown>) : null
  } catch {
    return null
  }
}
