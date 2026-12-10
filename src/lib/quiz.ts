export type Attempt = { quizId: string; score: number; total: number; createdAt: string }

export type QuizSummary = {
  quizId: string
  bestScore: number
  total: number
  attempts: number
  lastAttemptAt: string
}

// Groups attempts by quiz and returns best score, attempt count and last attempt time.
export function summarize(attempts: Attempt[]): QuizSummary[] {
  const map = new Map<string, QuizSummary>()
  for (const a of attempts) {
    const cur = map.get(a.quizId)
    if (!cur) {
      map.set(a.quizId, { quizId: a.quizId, bestScore: a.score, total: a.total, attempts: 1, lastAttemptAt: a.createdAt })
      continue
    }
    cur.attempts += 1
    if (a.score > cur.bestScore) { cur.bestScore = a.score; cur.total = a.total }
    if (a.createdAt > cur.lastAttemptAt) cur.lastAttemptAt = a.createdAt
  }
  return [...map.values()]
}

export const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)
