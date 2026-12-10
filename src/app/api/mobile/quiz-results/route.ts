import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { isInt, summarize } from '@/lib/quiz'

// GET /api/mobile/quiz-results
// -> [{ quizId, bestScore, total, attempts, lastAttemptAt }]
export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  const res = await payload.find({
    collection: 'quiz-attempts',
    where: { user: { equals: user.id } },
    limit: 5000, pagination: false, depth: 0,
  })
  return json(summarize(res.docs))
}

// POST /api/mobile/quiz-results   { quizId, score, total }
// Saves one attempt and returns the updated summary for that quiz.
export const POST = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const quizId = String(body?.quizId ?? '').trim()
  const score = body?.score
  const total = body?.total
  if (!quizId || quizId.length > 100) return json({ error: 'quizId is required' }, 400)
  if (!isInt(score) || !isInt(total) || total < 1 || score < 0 || score > total) {
    return json({ error: 'score and total must be whole numbers, with 0 <= score <= total' }, 400)
  }

  // Normal quizzes: check the quiz exists and total matches its question count.
  // Daily quizzes (id starts with "daily-") are built on the fly, so only the range is checked.
  if (!quizId.startsWith('daily-')) {
    try {
      const quiz = await payload.findByID({ collection: 'quizzes', id: quizId, depth: 0 })
      if (quiz.questions.length !== total) return json({ error: 'total does not match the quiz' }, 400)
    } catch {
      return json({ error: 'Quiz not found' }, 404)
    }
  }

  await payload.create({ collection: 'quiz-attempts', data: { user: user.id, quizId, score, total } })

  const all = await payload.find({
    collection: 'quiz-attempts',
    where: { and: [{ user: { equals: user.id } }, { quizId: { equals: quizId } }] },
    limit: 1000, pagination: false, depth: 0,
  })
  return json(summarize(all.docs)[0], 201)
}
