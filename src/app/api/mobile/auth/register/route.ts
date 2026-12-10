import { getClient, json } from '@/lib/client'
import { readBody } from '@/lib/auth'
import { hasDevice, parseDevice } from '@/lib/device'
import { toAppUser } from '@/lib/mappers'

// POST /api/mobile/auth/register
// { name?, email, password, app_version?, device_brand?, ... }  ->  { token, expiresAt, user }
export const POST = async (req: Request) => {
  const body = await readBody(req)
  const email = String(body?.email ?? '').trim().toLowerCase()
  const password = String(body?.password ?? '')
  const name = String(body?.name ?? '').trim().slice(0, 80)
  const device = parseDevice(body)

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email address' }, 400)
  if (password.length < 8) return json({ error: 'Password must be at least 8 characters' }, 400)

  const payload = await getClient()
  const exists = await payload.count({ collection: 'app-users', where: { email: { equals: email } } })
  if (exists.totalDocs > 0) return json({ error: 'An account with this email already exists' }, 409)

  await payload.create({
    collection: 'app-users',
    data: {
      email,
      password,
      name,
      lastLoginAt: new Date().toISOString(),
      ...(hasDevice(device) ? { lastDevice: device } : {}),
    },
  })
  const res = await payload.login({ collection: 'app-users', data: { email, password } })
  if (!res.user || !res.token) return json({ error: 'Account created, please log in' }, 201)
  return json({ token: res.token, expiresAt: res.exp, user: toAppUser(res.user) }, 201)
}
