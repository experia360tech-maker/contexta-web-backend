import assert from 'node:assert/strict'
import test from 'node:test'
import { examDashboard } from '../src/lib/examDashboard.ts'

function database(learners) {
  const calls = []
  return {
    calls,
    async count({ where }) {
      return {
        totalDocs: learners.filter((l) => l.examMode.goal === where['examMode.goal'].equals).length,
      }
    },
    async find(query) {
      calls.push(query)
      if (query.collection === 'app-users') return { docs: learners }
      if (query.collection === 'quiz-attempts')
        return { docs: [{ quizId: 'a'.repeat(24), score: 2, total: 5 }] }
      if (query.collection === 'quizzes' && query.select)
        return { docs: [{ id: 'a'.repeat(24), subject: 'economy' }] }
      return { docs: [] }
    },
  }
}

test('empty dashboard and preview do not require an enrolled user or access quiz history', async () => {
  const payload = database([])
  const result = await examDashboard(payload, new URLSearchParams())
  assert.equal(result.feed, null)
  const plan = await examDashboard(
    payload,
    new URLSearchParams('preview=mpsc&stage=mains&focus=polity'),
  )
  assert.deepEqual(plan.feed.profile, { goal: 'mpsc', stage: 'mains', subjects: ['polity'] })
  assert.equal(
    payload.calls.some((c) => c.collection === 'quiz-attempts'),
    false,
  )
  const articles = payload.calls.find((c) => c.collection === 'current-affairs')
  assert.deepEqual(articles.where.subject.in, ['polity'])
  assert.deepEqual(articles.where.examCategory.in, ['mpsc', 'both'])
  assert.equal(articles.where.status.equals, 'published')
})

test('counts, search, learner selection and subject analytics', async () => {
  const payload = database([
    { id: 'a', examMode: { goal: 'upsc' } },
    { id: 'b', examMode: { goal: 'mpsc' } },
  ])
  const result = await examDashboard(payload, new URLSearchParams('learner=b&q=reader'))
  assert.deepEqual(result.counts, [1, 1, 0])
  assert.equal(result.selected.id, 'b')
  assert.equal(payload.calls[0].where.or[1].email.contains, 'reader')
  assert.equal(payload.calls.find((c) => c.collection === 'quiz-attempts').where.user.equals, 'b')
  assert.deepEqual(result.feed.weakSubjects, ['economy'])
  assert.equal(result.feed.performance[0].accuracy, 40)
})
