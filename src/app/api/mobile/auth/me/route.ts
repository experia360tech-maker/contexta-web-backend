import { revisionStore } from '@/lib/revision'
import { json } from '@/lib/client'
import { getAppUser, unauthorized } from '@/lib/auth'
import { toAppUser } from '@/lib/mappers'

// GET /api/mobile/auth/me  ->  { user }
export const GET = async (req: Request) => {
  const { user } = await getAppUser(req)
  if (!user) return unauthorized()
  return json({ user: toAppUser(user) })
}

// DELETE /api/mobile/auth/me  ->  deletes the account and all its bookmarks and quiz attempts
export const DELETE = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  await payload.delete({ collection: 'story-follows', where: { user: { equals: user.id } } })
  await payload.delete({ collection: 'bookmarks', where: { user: { equals: user.id } } })
  await payload.delete({ collection: 'quiz-attempts', where: { user: { equals: user.id } } })
  await payload.delete({ collection: 'reads', where: { user: { equals: user.id } } })
  await payload.delete({ collection: 'reading-progress', where: { user: { equals: user.id } } })
  await (await revisionStore(payload)).deleteMany({ userId: user.id })
  await payload.delete({ collection: 'app-users', id: user.id })
  return json({ deleted: true })
}
