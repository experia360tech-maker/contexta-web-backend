import test from 'node:test'
import assert from 'node:assert/strict'
import type { Payload } from 'payload'
import {
  enroll,
  newCard,
  nextReview,
  resolveCards,
  retention,
  revisionDate,
  type Card,
} from '../src/lib/revision'

const now = new Date('2026-12-31T18:30:00Z')
const article = { itemType: 'knapp', itemId: 'story' } as const
const question = { itemType: 'question', itemId: 'q1', quizId: 'quiz' } as const

test('IST midnight and first enrollment cross year boundaries', () => {
  assert.equal(revisionDate(new Date(now.getTime() - 1)), '2026-12-31')
  assert.equal(revisionDate(now), '2027-01-01')
  assert.equal(newCard('a', article, now).dueDate, '2027-01-02')
  assert.equal(newCard('a', question, now).dueDate, '2027-01-01')
})
test('missed question enters the normal five intervals after immediate retry', () => {
  let stage = -1
  for (const date of ['2027-01-02', '2027-01-04', '2027-01-08', '2027-01-16', '2027-01-31', null]) {
    const next = nextReview(stage, true, now)
    assert.equal(next.dueDate, date)
    stage = next.stage
  }
  assert.deepEqual(nextReview(4, false, now), { stage: 0, priority: true, dueDate: '2027-01-02' })
  assert.equal(retention(0, 0), null)
  assert.equal(retention(2, 3), 67)
})
test('reopening preserves progress, different users and quizzes have distinct cards', async () => {
  const rows = new Map<string, Card>()
  const store = {
    createIndexes: async () => [],
    updateOne: async (
      filter: { _id: string; stage?: unknown },
      op: { $setOnInsert?: Card; $set?: Partial<Card> },
    ) => {
      const current = rows.get(filter._id)
      if (!current && op.$setOnInsert) rows.set(filter._id, op.$setOnInsert)
      if (current && op.$set && current.stage !== -1) Object.assign(current, op.$set)
    },
  }
  const payload = {
    db: { collections: { reads: { db: { db: { collection: () => store } } } } },
  } as unknown as Payload
  await enroll(payload, 'a', article)
  const card = [...rows.values()][0]
  card.stage = 3
  await enroll(payload, 'a', article)
  assert.equal(card.stage, 3)
  await enroll(payload, 'b', article)
  await enroll(payload, 'a', question)
  const missed = [...rows.values()][2]
  missed.stage = 5
  missed.dueDate = null
  missed.attempts = 6
  await enroll(payload, 'a', question)
  assert.equal(missed.stage, -1)
  assert.equal(missed.attempts, 6)
  assert.ok(missed.dueDate)
  await enroll(payload, 'a', { ...question, quizId: 'another' })
  assert.equal(rows.size, 4)
})
test('resolves published titles, skips removed content and uses the source quiz', async () => {
  const payload = {
    find: async ({
      collection,
      where,
    }: {
      collection: string
      where: { status: { equals: string } }
    }) => {
      if (collection === 'quizzes')
        return {
          docs: [
            { id: 'quiz', questions: [{ id: 'q1', text: 'Test', options: [], correctIndex: 0 }] },
          ],
        }
      assert.equal(where.status.equals, 'published')
      return { docs: [{ id: 'story', title: 'Title' }] }
    },
  } as unknown as Payload
  const result = await resolveCards(payload, [
    newCard('a', article, now),
    newCard('a', { ...article, itemId: 'missing' }, now),
    newCard('a', question, now),
  ])
  assert.deepEqual(result[0], { title: 'Title' })
  assert.equal(result[1], null)
  assert.equal(result[2]?.question?.sourceQuizId, 'quiz')
})
