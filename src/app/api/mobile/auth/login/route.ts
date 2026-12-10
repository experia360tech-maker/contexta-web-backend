import { getClient, json } from '@/lib/client'
import { readBody } from '@/lib/auth'
import { hasDevice, parseDevice } from '@/lib/device'
import { toAppUser } from '@/lib/mappers'

// POST /api/mobile/auth/login
// { email, password, app_version?, device_brand?, device_manufacturer?, device_os?,
//   device_model?, device_version?, device_sdk_version? }   ->  { token, expiresAt, user }
export const POST = async (req: Request) => {
  const body = await readBody(req)
  const email = String(body?.email ?? '').trim().toLowerCase()
  const password = String(body?.password ?? '')
  if (!email || !password) return json({ error: 'Email and password are required' }, 400)
  const device = parseDevice(body)

  const payload = await getClient()
  try {
    const res = await payload.login({ collection: 'app-users', data: { email, password } })
    if (!res.user || !res.token) return json({ error: 'Invalid email or password' }, 401)

    // remember when and from which device the user last logged in (never blocks the login)
    await payload
      .update({
        collection: 'app-users',
        id: res.user.id,
        data: { lastLoginAt: new Date().toISOString(), ...(hasDevice(device) ? { lastDevice: device } : {}) },
      })
      .catch(() => undefined)

    return json({ token: res.token, expiresAt: res.exp, user: toAppUser(res.user) })
  } catch (e) {
    const msg = e instanceof Error ? e.message.toLowerCase() : ''
    if (msg.includes('locked')) {
      return json({ error: 'Too many failed attempts. Try again in a few minutes.' }, 423)
    }
    return json({ error: 'Invalid email or password' }, 401)
  }
}
