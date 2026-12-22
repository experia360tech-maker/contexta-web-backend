import type { Payload, Where } from 'payload'
import type { AppUser, CurrentAffair, Quiz, QuizAttempt } from '@/payload-types'
import { examGoals, examStages, examSubjects } from './examOptions'
import { toCurrentAffair, toQuiz } from './mappers'

export const options = { goals: examGoals, stages: examStages, subjects: examSubjects }
type Goal = (typeof examGoals)[number]
type Stage = (typeof examStages)[number]
type Subject = (typeof examSubjects)[number]
type Profile = { goal: Goal; stage: Stage; subjects: Subject[] }

export function parseProfile(input: Record<string, unknown> | null): Profile | null {
  const { goal, stage = 'both', subjects = [] } = input ?? {}
  if (
    !examGoals.some((g) => g === goal) ||
    !examStages.some((s) => s === stage) ||
    !Array.isArray(subjects) ||
    subjects.length > examSubjects.length ||
    !subjects.every((s) => examSubjects.includes(s))
  )
    return null
  return { goal: goal as Goal, stage: stage as Stage, subjects: [...new Set<Subject>(subjects)] }
}

export async function readProfile(payload: Payload, userId: string) {
  const user = await payload.findByID({
    collection: 'app-users',
    id: userId,
    depth: 0,
    select: { examMode: true },
  })
  return savedProfile(user.examMode)
}

export function savedProfile(mode: AppUser['examMode']): Profile | null {
  return mode?.goal
    ? { goal: mode.goal, stage: mode.stage ?? 'both', subjects: mode.subjects ?? [] }
    : null
}

export function contentFilter(profile: Profile, quiz: boolean): Where {
  const where: Where = {}
  if (!quiz) where.status = { equals: 'published' }
  if (profile.goal !== 'general') where.examCategory = { in: [profile.goal, 'both'] }
  if (quiz && profile.stage !== 'both') {
    where.or = [{ examStage: { in: [profile.stage, 'both'] } }, { examStage: { exists: false } }]
  }
  return where
}

type Result = Pick<QuizAttempt, 'quizId' | 'score' | 'total'>
export function performance(attempts: Result[], quizzes: Pick<Quiz, 'id' | 'subject'>[]) {
  const lookup = new Map(quizzes.map((q) => [q.id, q.subject]))
  const subjects = new Map<Subject, { correct: number; total: number; attempts: number }>()
  for (const row of attempts) {
    const subject = lookup.get(row.quizId)
    if (!subject || row.total < 1 || row.score < 0 || row.score > row.total) continue
    const stats = subjects.get(subject) ?? { correct: 0, total: 0, attempts: 0 }
    stats.correct += row.score
    stats.total += row.total
    stats.attempts++
    subjects.set(subject, stats)
  }
  return [...subjects]
    .map(([subject, stats]) => ({
      subject,
      ...stats,
      accuracy: Math.round((100 * stats.correct) / stats.total),
      weak: stats.total >= 5 && stats.correct * 100 < 60 * stats.total,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || a.subject.localeCompare(b.subject))
}

export function studyArticle(article: CurrentAffair, profile: Profile) {
  const { prelimsRelevance, mainsRelevance, ...base } = toCurrentAffair(article)
  return {
    ...base,
    ...(profile.stage !== 'mains' ? { prelimsRelevance } : {}),
    ...(profile.stage !== 'prelims' ? { mainsRelevance } : {}),
    previousQuestions: (article.previousQuestions ?? [])
      .filter(
        (q) =>
          (profile.goal === 'general' || q.exam === profile.goal) &&
          (profile.stage === 'both' || q.stage === profile.stage),
      )
      .map(({ exam, stage, year, question, sourceUrl }) => ({
        exam,
        stage,
        year,
        question,
        sourceUrl,
      })),
  }
}

// Fetch focused subjects first even if they have older material, then fill remaining slots.
async function recommend<T extends { id: string; subject?: string | null }>(
  fetchRows: (where: Where, limit: number) => Promise<T[]>,
  base: Where,
  focus: string[],
  limit: number,
  subject: string | null,
) {
  if (subject) return fetchRows({ ...base, subject: { equals: subject } }, limit)
  if (!focus.length) return fetchRows(base, limit)
  const preferred = await fetchRows({ ...base, subject: { in: focus } }, limit)
  if (preferred.length >= limit) return preferred
  const rest = await fetchRows(
    preferred.length ? { ...base, id: { not_in: preferred.map((row) => row.id) } } : base,
    limit - preferred.length,
  )
  return [...preferred, ...rest]
}

export async function learnerPerformance(payload: Payload, userId: string, profile: Profile) {
  const quizFilter = contentFilter(profile, true)
  const results = await payload.find({
    collection: 'quiz-attempts',
    where: { user: { equals: userId } },
    sort: '-createdAt',
    depth: 0,
    limit: 100,
    select: { quizId: true, score: true, total: true },
  })
  const ids = [
    ...new Set(results.docs.map((r) => r.quizId).filter((id) => /^[a-f0-9]{24}$/i.test(id))),
  ]
  const eligible = ids.length
    ? await payload.find({
        collection: 'quizzes',
        where: { ...quizFilter, id: { in: ids } },
        depth: 0,
        limit: ids.length,
        select: { subject: true },
      })
    : null
  return performance(results.docs, eligible?.docs ?? [])
}

export async function buildExamFeed(
  payload: Payload,
  userId: string | null,
  profile: Profile,
  limit: number,
  subject: string | null,
) {
  const quizFilter = contentFilter(profile, true)
  // A staff preview has no learner history.
  const stats = userId ? await learnerPerformance(payload, userId, profile) : []
  const weakSubjects = stats.filter((s) => s.weak).map((s) => s.subject)
  const focus = [...new Set([...weakSubjects, ...profile.subjects])]
  const [articles, practice] = await Promise.all([
    recommend(
      async (where, limit) =>
        (
          await payload.find({
            collection: 'current-affairs',
            depth: 0,
            sort: ['-publishedAt', 'id'],
            where,
            limit,
          })
        ).docs,
      contentFilter(profile, false),
      focus,
      limit,
      subject,
    ),
    recommend(
      async (where, limit) =>
        (
          await payload.find({
            collection: 'quizzes',
            depth: 0,
            sort: ['-updatedAt', 'id'],
            where,
            limit,
          })
        ).docs,
      quizFilter,
      focus,
      limit,
      subject,
    ),
  ])
  return {
    profile,
    performance: stats,
    weakSubjects,
    focusSubjects: focus,
    currentAffairs: articles.map((a) => studyArticle(a, profile)),
    quizzes: practice.map((q) => ({
      ...toQuiz(q),
      subject: q.subject ?? null,
      examCategory: q.examCategory ?? null,
      examStage: q.examStage ?? 'both',
      difficulty: q.difficulty ?? null,
    })),
  }
}
