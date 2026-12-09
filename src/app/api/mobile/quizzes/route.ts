import { getClient, json } from '@/lib/client'
import { toQuiz } from '@/lib/mappers'

// GET /api/mobile/quizzes?knappId=<id>   (omit knappId for all quizzes)
export const GET = async (req: Request) => {
  const knappId = new URL(req.url).searchParams.get('knappId')
  const payload = await getClient()
  const res = await payload.find({
    collection: 'quizzes',
    where: knappId ? { knapp: { equals: knappId } } : {},
    limit: 100,
    depth: 0,
  })
  return json(res.docs.map(toQuiz))
}
