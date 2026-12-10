// import { getClient, json } from '@/lib/client'
// import { toQuiz } from '@/lib/mappers'

// // Same 5 questions all day (seeded by today's date), picked from all quizzes.
// const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

// export const GET = async () => {
//   const payload = await getClient()
//   const res = await payload.find({ collection: 'quizzes', limit: 100, depth: 0 })
//   const today = new Date().toISOString().slice(0, 10)
//   const questions = res.docs
//     .flatMap((q) => toQuiz(q).questions)
//     .sort((a, b) => hash(today + a.id) - hash(today + b.id))
//     .slice(0, 5)
//   if (questions.length === 0) return json(null, 404)
//   return json({ id: `daily-${today}`, title: 'Daily quiz', questions })
// }

import { getClient, json } from '@/lib/client'
import { toQuiz } from '@/lib/mappers'

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))

  return `${values.year}-${values.month}-${values.day}`
}

export const GET = async (req: Request) => {
  const params = new URL(req.url).searchParams
  const examCategory = params.get('examCategory')

  if (examCategory && !['upsc', 'mpsc', 'both'].includes(examCategory)) {
    return json({ error: 'Invalid examCategory. Use upsc, mpsc or both.' }, 400)
  }

  const payload = await getClient()

  const res = await payload.find({
    collection: 'quizzes',
    limit: 1000,
    pagination: false,
    depth: 0,
  })

  const eligibleQuizzes = res.docs.filter((quiz) => {
    if (quiz.isDaily === false) return false

    if (!examCategory || examCategory === 'both') {
      return true
    }

    return quiz.examCategory === examCategory || quiz.examCategory === 'both'
  })

  const today = getIndiaDate()

  const questions = eligibleQuizzes
    .flatMap((quiz) => toQuiz(quiz).questions)
    .sort((a, b) => hash(today + a.id) - hash(today + b.id))
    .slice(0, 5)

  if (questions.length === 0) {
    return json(null, 404)
  }

  const quizId = examCategory ? `daily-${examCategory}-${today}` : `daily-${today}`

  return json({
    id: quizId,
    title: 'Daily quiz',
    questions,
  })
}
