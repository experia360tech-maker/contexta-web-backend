import { getClient, json } from '@/lib/client'
import { toQuiz } from '@/lib/mappers'

// Same 5 questions all day (seeded by today's date), picked from all quizzes.
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export const GET = async () => {
  const payload = await getClient()
  const res = await payload.find({ collection: 'quizzes', limit: 100, depth: 0 })
  const today = new Date().toISOString().slice(0, 10)
  const questions = res.docs
    .flatMap((q) => toQuiz(q).questions)
    .sort((a, b) => hash(today + a.id) - hash(today + b.id))
    .slice(0, 5)
  if (questions.length === 0) return json(null, 404)
  return json({ id: `daily-${today}`, title: 'Daily quiz', questions })
}
