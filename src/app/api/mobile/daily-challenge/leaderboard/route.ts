import { getAppUser, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { activity, publicBoard, weeklyResults } from '@/lib/dailyChallenge'

export const GET = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const now = new Date()
  return json(publicBoard(weeklyResults(await activity(payload, now), now), user.id))
}
