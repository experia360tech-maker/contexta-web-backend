import { getAppUser, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { learnerPerformance } from '@/lib/examMode'
import { activity, personalChallenge, masteryLevel } from '@/lib/dailyChallenge'

export const GET = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const now = new Date()
  const [users, stats] = await Promise.all([
    activity(payload, now, user.id),
    learnerPerformance(payload, user.id, { goal: 'general', stage: 'both', subjects: [] }),
  ])
  const mastery = stats.map(({ subject, correct, total, accuracy }) => ({
    subject,
    correct,
    total,
    accuracy,
    level: masteryLevel(correct, total),
  }))
  return json({
    ...personalChallenge(Array.from(users.get(user.id)?.values() ?? []), now),
    mastery,
  })
}
