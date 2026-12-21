import type { Payload, Where } from 'payload'
import { buildExamFeed, parseProfile, savedProfile } from './examMode'
import { examGoals } from './examOptions'

export async function examDashboard(payload: Payload, params: URLSearchParams) {
  const q = (params.get('q') ?? '').trim().slice(0, 100)
  const goal = examGoals.find((g) => g === params.get('goal'))
  const page = Math.max(1, Math.min(10000, parseInt(params.get('page') ?? '1', 10) || 1))
  const where: Where = { 'examMode.goal': goal ? { equals: goal } : { in: [...examGoals] } }
  if (q) where.or = [{ name: { contains: q } }, { email: { contains: q } }]
  const [counts, learners] = await Promise.all([
    Promise.all(
      examGoals.map(
        async (g) =>
          (
            await payload.count({
              collection: 'app-users',
              where: { 'examMode.goal': { equals: g } },
            })
          ).totalDocs,
      ),
    ),
    payload.find({
      collection: 'app-users',
      where,
      depth: 0,
      sort: ['-updatedAt', 'id'],
      page,
      limit: 10,
      select: { email: true, name: true, examMode: true },
    }),
  ])
  const preview = parseProfile({
    goal: params.get('preview'),
    stage: params.get('stage') ?? 'both',
    subjects: params.get('focus') ? [params.get('focus')] : [],
  })
  const selected = preview
    ? undefined
    : (learners.docs.find((l) => l.id === params.get('learner')) ?? learners.docs[0])
  const profile = preview ?? savedProfile(selected?.examMode)
  const feed = profile ? await buildExamFeed(payload, selected?.id ?? null, profile, 5, null) : null
  return { q, goal, page, counts, learners, preview, selected, feed }
}
