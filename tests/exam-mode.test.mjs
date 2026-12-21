import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { contentFilter, parseProfile, performance, studyArticle } from '../src/lib/examMode.ts'

const profile = { goal: 'upsc', stage: 'mains', subjects: ['history'] }
test('validates choices and normalizes repeated subjects', () => {
  for (const invalid of [
    null,
    {},
    { goal: 'invalid' },
    { ...profile, stage: null },
    { ...profile, subjects: 'history' },
    { ...profile, subjects: ['fake'] },
  ]) {
    assert.equal(parseProfile(invalid), null)
  }
  assert.deepEqual(parseProfile({ goal: 'general' }), {
    goal: 'general',
    stage: 'both',
    subjects: [],
  })
  assert.deepEqual(
    parseProfile({ ...profile, subjects: ['history', 'history'], userId: 'another' }),
    profile,
  )
})
test('exam and stage filters keep shared material and publication rules', () => {
  assert.deepEqual(contentFilter(profile, false), {
    status: { equals: 'published' },
    examCategory: { in: ['upsc', 'both'] },
  })
  const quiz = contentFilter({ ...profile, goal: 'mpsc' }, true)
  assert.deepEqual(quiz.examCategory.in, ['mpsc', 'both'])
  assert.deepEqual(quiz.or, [
    { examStage: { in: ['mains', 'both'] } },
    { examStage: { exists: false } },
  ])
  assert.deepEqual(contentFilter({ goal: 'general', stage: 'both', subjects: [] }, false), {
    status: { equals: 'published' },
  })
})
test('weakness uses weighted scores, minimum sample and strict threshold', () => {
  const stats = performance(
    [
      { quizId: '1', score: 1, total: 1 },
      { quizId: '1', score: 1, total: 4 },
      { quizId: '2', score: 3, total: 5 },
      { quizId: '3', score: 0, total: 4 },
      { quizId: 'daily-x', score: 0, total: 5 },
    ],
    [
      { id: '1', subject: 'economy' },
      { id: '2', subject: 'history' },
      { id: '3', subject: 'polity' },
    ],
  )
  assert.deepEqual(
    stats.filter((s) => s.weak),
    [{ subject: 'economy', attempts: 2, correct: 2, total: 5, accuracy: 40, weak: true }],
  )
  assert.equal(stats.length, 3)
})
test('stage and exam both constrain previous papers and study notes', () => {
  const q = {
    exam: 'upsc',
    stage: 'mains',
    year: 2024,
    question: 'Example',
    sourceUrl: 'https://example.org',
  }
  const item = studyArticle(
    {
      id: '1',
      prelimsRelevance: 'p',
      mainsRelevance: 'm',
      previousQuestions: [q, { ...q, exam: 'mpsc' }, { ...q, stage: 'prelims' }],
    },
    profile,
  )
  assert.deepEqual(item.previousQuestions, [q])
  assert.equal(item.mainsRelevance, 'm')
  assert.ok(!('prelimsRelevance' in item))
})

const mock = registerHooks({
  resolve(name, ctx, next) {
    if (name === '@payload-config') throw new Error('Unexpected database access')
    if (
      name === '@/lib/client' ||
      (name === './client' && ctx.parentURL?.endsWith('/lib/auth.ts'))
    ) {
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            'export const getClient=async()=>globalThis.examTestPayload,json=(v,status=200)=>Response.json(v,{status}),intParam=(s,f,max)=>Math.min(Number(s)||f,max)',
          ),
        shortCircuit: true,
      }
    }
    return next(name, ctx)
  },
})
const mode = await import('../src/app/api/mobile/exam-mode/route.ts')
const feed = await import('../src/app/api/mobile/exam-mode/feed/route.ts')
mock.deregister()
test('profile ownership, opt-in, prioritized recommendations, subject drill-down and reset', async () => {
  const users = new Map()
  const id = '123456789012345678901234'
  globalThis.examTestPayload = {
    auth: async ({ headers }) => ({
      user: headers.has('authorization')
        ? { collection: 'app-users', id: headers.get('authorization') }
        : null,
    }),
    update: async ({ id, data }) => {
      users.set(id, data)
      return data
    },
    findByID: async ({ id }) => users.get(id) ?? {},
    find: async ({ collection, where, limit, select }) => {
      if (collection === 'quiz-attempts') {
        assert.equal(where.user.equals, 'a')
        return { docs: [{ quizId: id, score: 1, total: 5 }] }
      }
      assert.deepEqual(where.examCategory.in, ['upsc', 'both'])
      if (collection === 'current-affairs') assert.equal(where.status.equals, 'published')
      if (select?.subject) return { docs: [{ id, subject: 'economy' }] }
      const rows = ['polity', 'economy', 'history'].map((subject) => ({
        id: subject,
        subject,
        questions: [],
      }))
      return {
        docs: rows
          .filter(
            (r) =>
              (!where.subject ||
                where.subject.in?.includes(r.subject) ||
                where.subject.equals === r.subject) &&
              !where.id?.not_in?.includes(r.id),
          )
          .slice(0, limit),
      }
    },
  }
  const req = (user, body, params = '') =>
    new Request('http://localhost/' + params, {
      headers: user ? { authorization: user } : {},
      method: body ? 'PUT' : 'GET',
      body: body ? JSON.stringify(body) : undefined,
    })
  for (const handler of [mode.GET, mode.PUT, mode.DELETE, feed.GET])
    assert.equal((await handler(req())).status, 401)
  assert.equal((await feed.GET(req('a'))).status, 409)
  assert.equal((await mode.PUT(req('a', { goal: 'bad' }))).status, 400)
  assert.equal((await mode.PUT(req('a', { ...profile, userId: 'b' }))).status, 200)
  assert.equal((await (await mode.GET(req('b'))).json()).profile, null)
  const home = await (await feed.GET(req('a'))).json()
  assert.deepEqual(home.weakSubjects, ['economy'])
  assert.deepEqual(
    home.currentAffairs.map((r) => r.id),
    ['economy', 'history', 'polity'],
  )
  assert.deepEqual(
    home.quizzes.map((r) => r.id),
    ['economy', 'history', 'polity'],
  )
  const filtered = await (await feed.GET(req('a', null, '?subject=history'))).json()
  assert.deepEqual(
    filtered.quizzes.map((q) => q.id),
    ['history'],
  )
  assert.equal((await mode.DELETE(req('a'))).status, 200)
  assert.equal((await feed.GET(req('a'))).status, 409)
  delete globalThis.examTestPayload
})
