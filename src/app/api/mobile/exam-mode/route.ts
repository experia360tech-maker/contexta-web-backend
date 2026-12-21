import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { options, parseProfile, readProfile, savedProfile } from '@/lib/examMode'

export const GET = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  return json({ profile: await readProfile(payload, user.id), options })
}

export const PUT = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const profile = parseProfile(await readBody(req))
  if (!profile)
    return json({ error: 'Choose a valid goal, stage and subjects from options', options }, 400)
  const updated = await payload.update({
    collection: 'app-users',
    id: user.id,
    data: { examMode: profile },
    depth: 0,
  })
  return json({ profile: savedProfile(updated.examMode) })
}

export const DELETE = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  await payload.update({
    collection: 'app-users',
    id: user.id,
    data: { examMode: { goal: null, stage: null, subjects: [] } },
    depth: 0,
  })
  return json({ profile: null })
}
