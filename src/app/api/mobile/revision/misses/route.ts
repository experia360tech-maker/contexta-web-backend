import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { enroll, resolveCards, newCard } from '@/lib/revision'

export const POST = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const body = await readBody(req)
  const quizId = body?.sourceQuizId
  const itemId = body?.questionId
  const index = body?.selectedIndex
  if (
    typeof quizId !== 'string' ||
    !/^[a-f0-9]{24}$/.test(quizId) ||
    typeof itemId !== 'string' ||
    !itemId ||
    typeof index !== 'number' ||
    !Number.isInteger(index) ||
    index < 0
  )
    return json({ error: 'Send sourceQuizId, questionId and a zero-based selectedIndex' }, 400)
  const target = { itemType: 'question' as const, itemId, quizId }
  const [detail] = await resolveCards(payload, [newCard(user.id, target, new Date())])
  if (!detail?.question) return json({ error: 'Question not found' }, 404)
  if (index >= detail.question.options.length || index === detail.question.correctIndex)
    return json({ error: 'Select an incorrect option from this question' }, 400)
  await enroll(payload, user.id, target)
  return json({ queued: true })
}
