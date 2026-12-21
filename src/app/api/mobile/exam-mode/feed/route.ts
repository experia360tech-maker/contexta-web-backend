import { getAppUser, unauthorized } from '@/lib/auth'
import { json, intParam } from '@/lib/client'
import { buildExamFeed, options, readProfile } from '@/lib/examMode'

export const GET = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const params = new URL(req.url).searchParams
  const subject = params.get('subject')
  if (subject !== null && !options.subjects.some((s) => s === subject))
    return json({ error: 'Unknown exam subject' }, 400)
  const profile = await readProfile(payload, user.id)
  if (!profile) return json({ error: 'Choose an exam goal first', options }, 409)
  return json(
    await buildExamFeed(
      payload,
      user.id,
      profile,
      Math.max(1, intParam(params.get('limit'), 5, 20)),
      subject,
    ),
  )
}
