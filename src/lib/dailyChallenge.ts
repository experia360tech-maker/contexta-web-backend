import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import type { Payload } from 'payload'
import { revisionDate } from './revision'

type Day = { date: string; reads: number; quizzes: number }
type Row = { _id: { user: string; date: string }; count: number }
const dayMs = 86400000
export const rules = [
  { id: 'read', title: 'Open two new Knapps or current affairs articles', target: 2, xp: 20 },
  { id: 'quiz', title: 'Complete one quiz', target: 1, xp: 20 },
] as const
export const bonus = 10
export const maxXP = rules.reduce((sum, m) => sum + m.xp, bonus)

export function calendar(now: Date) {
  const today = revisionDate(now)
  const offset = (new Date(today).getUTCDay() + 6) % 7
  const weekStart = revisionDate(now, -offset)
  return {
    today,
    weekStart,
    weekEnd: revisionDate(now, 6 - offset),
    resetsAt: revisionDate(now, 1) + 'T00:00:00+05:30',
  }
}

function score(day: Day) {
  const missions = rules.map((rule) => {
    const progress = Math.min(rule.target, rule.id === 'read' ? day.reads : day.quizzes)
    return { ...rule, progress, completed: progress === rule.target }
  })
  const completed = missions.every((m) => m.completed)
  const xp = missions.reduce((sum, m) => sum + (m.completed ? m.xp : 0), completed ? bonus : 0)
  return { missions, completed, xp }
}

export function personalChallenge(days: Day[], now: Date) {
  const { today, resetsAt } = calendar(now)
  const history = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const current = score(
    history.find((d) => d.date === today) ?? { date: today, reads: 0, quizzes: 0 },
  )
  let completedDays = 0,
    streak = 0,
    bestStreak = 0,
    totalXP = 0
  let last = ''
  for (const day of history) {
    const result = score(day)
    totalXP += result.xp
    if (!result.completed) continue
    completedDays++
    streak = Date.parse(day.date) - Date.parse(last) === dayMs ? streak + 1 : 1
    bestStreak = Math.max(bestStreak, streak)
    last = day.date
  }
  if (last < revisionDate(now, -1)) streak = 0
  const badges = [
    { id: 'first-day', title: 'First finish', earned: completedDays > 0 },
    { id: 'three-days', title: 'Three days running', earned: bestStreak >= 3 },
    { id: 'seven-days', title: 'Perfect week', earned: bestStreak >= 7 },
    { id: 'thirty-days', title: '30 challenges completed', earned: completedDays >= 30 },
  ]
  return {
    date: today,
    resetsAt,
    ...current,
    bonusXP: bonus,
    maxXP,
    totalXP,
    completedDays,
    streak,
    bestStreak,
    badges,
  }
}

// The reads collection already enforces one row per learner and content item.
// Use server receipt dates and count participation only, never client-supplied scores.
export async function activity(payload: Payload, now: Date, userId?: string) {
  const db = payload.db as unknown as MongooseAdapter
  const since = new Date(calendar(now).weekStart + 'T00:00:00+05:30')
  const match = userId
    ? { user: new db.collections.reads.db.base.Types.ObjectId(userId), createdAt: { $lte: now } }
    : { createdAt: { $gte: since, $lte: now } }
  const rows = async (slug: 'reads' | 'quiz-attempts') =>
    db.collections[slug]
      .aggregate<Row>([
        { $match: match },
        {
          $group: {
            _id: {
              user: { $toString: '$user' },
              date: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' },
              },
            },
            count: { $sum: 1 },
          },
        },
      ])
      .exec()
  const [reads, quizzes] = await Promise.all([rows('reads'), rows('quiz-attempts')])
  const users = new Map<string, Map<string, Day>>()
  function merge(records: Row[], key: 'reads' | 'quizzes') {
    for (const {
      _id: { user, date },
      count,
    } of records) {
      if (!user || (userId && user !== userId)) continue
      const days = users.get(user) ?? new Map<string, Day>()
      const day = days.get(date) ?? { date, reads: 0, quizzes: 0 }
      day[key] = count
      days.set(date, day)
      users.set(user, days)
    }
  }
  merge(reads, 'reads')
  merge(quizzes, 'quizzes')
  return users
}

export function weeklyResults(users: Map<string, Map<string, Day>>, now: Date) {
  const { today, weekStart, weekEnd } = calendar(now)
  let activeToday = 0,
    finishedToday = 0
  const entries: { userId: string; xp: number; completedDays: number; todayXP: number }[] = []
  for (const [userId, days] of users) {
    let xp = 0,
      completedDays = 0,
      todayXP = 0
    for (const day of days.values()) {
      if (day.date < weekStart || day.date > today) continue
      const result = score(day)
      xp += result.xp
      if (result.completed) completedDays++
      if (day.date === today) {
        activeToday++
        todayXP = result.xp
        if (result.completed) finishedToday++
      }
    }
    if (xp) entries.push({ userId, xp, completedDays, todayXP })
  }
  entries.sort((a, b) => b.xp - a.xp || a.userId.localeCompare(b.userId))
  let rank = 0
  const ranked = entries.map((entry, i) => {
    if (!i || entries[i - 1].xp !== entry.xp) rank = i + 1
    return { ...entry, rank }
  })
  return { weekStart, weekEnd, today, activeToday, finishedToday, ranked }
}

export function publicBoard(results: ReturnType<typeof weeklyResults>, userId: string) {
  const { weekStart, weekEnd, ranked } = results
  const me = ranked.find((r) => r.userId === userId)
  return {
    weekStart,
    weekEnd,
    participants: ranked.length,
    myRank: me?.rank ?? null,
    myXP: me?.xp ?? 0,
    entries: ranked.slice(0, 20).map((r, i) => ({
      rank: r.rank,
      xp: r.xp,
      completedDays: r.completedDays,
      isMe: r.userId === userId,
      label: r.userId === userId ? 'You' : 'Learner ' + (i + 1),
    })),
  }
}

export function masteryLevel(correct: number, total: number) {
  if (total < 5) return 'starting'
  if (correct * 100 >= 80 * total) return 'advanced'
  if (correct * 100 >= 60 * total) return 'proficient'
  return 'developing'
}
