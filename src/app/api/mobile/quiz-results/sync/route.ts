import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { isInt, summarize } from '@/lib/quiz'

// POST /api/mobile/quiz-results/sync   { results: [{ quizId, bestScore, total }] }
// Use right after login to upload scores saved on the device.
// For each quiz, if the device best is higher than the server best, one attempt is saved with that score.
// Returns the full summary list, same as GET /api/mobile/quiz-results.
export const POST = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const raw = Array.isArray(body?.results) ? (body.results as unknown[]).slice(0, 200) : []

  const mine = await payload.find({
    collection: 'quiz-attempts',
    where: { user: { equals: user.id } },
    limit: 5000, pagination: false, depth: 0,
  })
  const server = new Map(summarize(mine.docs).map((s) => [s.quizId, s]))

  for (const r of raw) {
    const o = r as { quizId?: unknown; bestScore?: unknown; total?: unknown }
    if (typeof o?.quizId !== 'string' || !o.quizId || o.quizId.length > 100) continue
    if (!isInt(o.bestScore) || !isInt(o.total) || o.total < 1 || o.bestScore < 0 || o.bestScore > o.total) continue
    if ((server.get(o.quizId)?.bestScore ?? -1) >= o.bestScore) continue

    if (!o.quizId.startsWith('daily-')) {
      try {
        const quiz = await payload.findByID({ collection: 'quizzes', id: o.quizId, depth: 0 })
        if (quiz.questions.length !== o.total) continue
      } catch {
        continue
      }
    }
    await payload.create({
      collection: 'quiz-attempts',
      data: { user: user.id, quizId: o.quizId, score: o.bestScore, total: o.total },
    })
  }

  const all = await payload.find({
    collection: 'quiz-attempts',
    where: { user: { equals: user.id } },
    limit: 5000, pagination: false, depth: 0,
  })
  return json(summarize(all.docs))
}
