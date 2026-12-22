import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calendar,
  personalChallenge,
  weeklyResults,
  publicBoard,
  masteryLevel,
} from '../src/lib/dailyChallenge.ts'

const now = new Date('2026-12-22T11:00:00Z')
const day = (d, reads = 2, quizzes = 1) => ({ date: '2026-12-' + d, reads, quizzes })
const history = (...days) => new Map(days.map((d) => [d.date, d]))

test('midnight IST rolls both day and Monday leaderboard', () => {
  const before = calendar(new Date('2026-12-20T18:29:59Z'))
  assert.equal(before.today, '2026-12-20')
  assert.equal(before.weekStart, '2026-12-14')
  const after = calendar(new Date(before.resetsAt))
  assert.equal(after.today, '2026-12-21')
  assert.equal(after.weekStart, '2026-12-21')
  assert.equal(after.weekEnd, '2026-12-27')
})
test('partial credit, capped XP and one bonus per day', () => {
  assert.equal(personalChallenge([], now).totalXP, 0)
  assert.equal(personalChallenge([day(22, 1, 0)], now).xp, 0)
  assert.equal(personalChallenge([day(22, 2, 0)], now).xp, 20)
  assert.equal(personalChallenge([day(22, 0, 20)], now).xp, 20)
  const full = personalChallenge([day(22, 30, 40)], now)
  assert.equal(full.xp, 50)
  assert.equal(full.missions[0].progress, 2)
  assert.equal(full.completedDays, 1)
  assert.equal(full.badges[0].earned, true)
})
test('streak survives incomplete today, resets after missing a day and preserves best', () => {
  const days = Array.from({ length: 7 }, (_, i) => day(15 + i))
  const current = personalChallenge([...days, day(22, 1, 0)], now)
  assert.equal(current.streak, 7)
  assert.equal(current.badges[2].earned, true)
  assert.equal(personalChallenge(days.slice(0, -1), now).streak, 0)
  const reset = personalChallenge([...days.slice(0, -1), day(22)], now)
  assert.equal(reset.bestStreak, 6)
  assert.equal(reset.streak, 1)
})
test('equal XP shares rank, private IDs omitted, previous week excluded', () => {
  const week = weeklyResults(
    new Map([
      ['privateA', history(day(20), day(21))],
      ['privateB', history(day(22))],
      ['privateC', history(day(22, 0, 1))],
      ['privateD', history(day(22, 1, 0))],
    ]),
    now,
  )
  const board = publicBoard(week, 'privateC')
  assert.equal(week.activeToday, 3)
  assert.equal(week.finishedToday, 1)
  assert.deepEqual(
    board.entries.map((e) => e.rank),
    [1, 1, 3],
  )
  assert.equal(board.myRank, 3)
  assert.equal(board.entries[2].isMe, true)
  assert.doesNotMatch(JSON.stringify(board), /private/)
  assert.equal(publicBoard(week, 'privateD').myRank, null)
})
test('mastery uses the unrounded percentage and a five-question minimum', () => {
  assert.equal(masteryLevel(4, 4), 'starting')
  assert.equal(masteryLevel(2, 5), 'developing')
  assert.equal(masteryLevel(3, 5), 'proficient')
  assert.equal(masteryLevel(4, 5), 'advanced')
})

const hook = registerHooks({
  resolve(name, ctx, next) {
    if (name === '@payload-config') throw Error('Unexpected database access')
    if (name === '@/lib/client' || (name === './client' && ctx.parentURL?.endsWith('/lib/auth.ts')))
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            'export const getClient=async()=>globalThis.challengePayload,json=(v,status=200)=>Response.json(v,{status})',
          ),
        shortCircuit: true,
      }
    return next(name, ctx)
  },
})
const challenge = await import('../src/app/api/mobile/daily-challenge/route.ts')
const board = await import('../src/app/api/mobile/daily-challenge/leaderboard/route.ts')
hook.deregister()
test('routes reject staff, scope history to learner and keep leaderboard anonymous', async () => {
  const id = 'student-private'
  const model = {
    db: {
      base: {
        Types: {
          ObjectId: class {
            constructor(value) {
              assert.equal(value, id)
            }
          },
        },
      },
    },
    aggregate: ([match]) => ({
      exec: async () => {
        const date = calendar(match.$match.createdAt.$lte).today
        return [id, 'other-private'].map((user) => ({ _id: { user, date }, count: 2 }))
      },
    }),
  }
  globalThis.challengePayload = {
    auth: async ({ headers }) => ({ user: { collection: headers.get('authorization'), id } }),
    db: { collections: { reads: model, 'quiz-attempts': model } },
    find: async ({ where }) => {
      assert.equal(where.user.equals, id)
      return { docs: [] }
    },
  }
  const request = (token) => new Request('http://localhost/', { headers: { authorization: token } })
  for (const handler of [challenge.GET, board.GET])
    assert.equal((await handler(request('users'))).status, 401)
  const mine = await (await challenge.GET(request('app-users'))).json()
  assert.equal(mine.totalXP, 50)
  assert.deepEqual(mine.mastery, [])
  const weekly = await (await board.GET(request('app-users'))).json()
  assert.equal(weekly.participants, 2)
  assert.doesNotMatch(JSON.stringify(weekly), /private/)
  delete globalThis.challengePayload
})
