import { importStats } from './news/imports'
import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import type { Payload } from 'payload'

type Count = { _id: unknown; count: number }
type StatusMap = { draft: number; in_review: number; published: number }

const emptyStatus = (): StatusMap => ({ draft: 0, in_review: 0, published: 0 })
const DAY = 86_400_000
const TZ = 'Asia/Kolkata'

// Today's date in India as YYYY-MM-DD, and the N days before it (oldest first).
export function lastDays(n: number, now = new Date()): string[] {
  const fmt = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ })
  return Array.from({ length: n }, (_, i) => fmt(new Date(now.getTime() - (n - 1 - i) * DAY)))
}

export const toStatusMap = (rows: Count[]): StatusMap => {
  const out = emptyStatus()
  for (const r of rows) if (r._id === 'draft' || r._id === 'in_review' || r._id === 'published') out[r._id] = r.count
  return out
}

const sortDesc = <T extends { total: number }>(a: T, b: T) => b.total - a.total

export async function buildDashboard(payload: Payload) {
  const db = payload.db as unknown as MongooseAdapter
  const model = (slug: string) => db.collections[slug]
  const agg = <T>(slug: string, pipeline: Record<string, unknown>[]) => model(slug).aggregate<T>(pipeline as never).exec()

  const now = Date.now()
  const since7 = new Date(now - 7 * DAY)
  const since14 = new Date(now - 14 * DAY)
  const since24h = new Date(now - DAY)
  const since30 = new Date(now - 30 * DAY)
  const daily = (since: Date) => [
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, count: { $sum: 1 } } },
  ]
  const count = (collection: 'knapps' | 'news-items' | 'current-affairs' | 'app-users' | 'bookmarks' | 'quiz-attempts' | 'quizzes' | 'categories', where = {}) =>
    payload.count({ collection, where }).then((r) => r.totalDocs)

  const [
    categories,
    knappStatus, knappByCatStatus, knapps7, knapps30, knappDaily,
    newsByCat, newsBySource, news24h, news7, newsDaily, imports,
    caStatus, caSubject, caExam, ca7, caFullText, caDaily,
    knappsTotal, newsTotal, caTotal, quizzesTotal, appUsers, appUsers7, bookmarks, attempts,
    knappRecent, newsRecent, caRecent,
  ] = await Promise.all([
    payload.find({ collection: 'categories', limit: 200, pagination: false, depth: 0, sort: 'name' }),
    agg<Count>('knapps', [{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    agg<{ _id: { category: unknown; status: string }; count: number }>('knapps', [
      { $group: { _id: { category: '$category', status: '$status' }, count: { $sum: 1 } } },
    ]),
    count('knapps', { createdAt: { greater_than: since7.toISOString() } }),
    count('knapps', { createdAt: { greater_than: since30.toISOString() } }),
    agg<Count>('knapps', daily(since14)),

    agg<Count>('news-items', [{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    agg<Count>('news-items', [{ $group: { _id: '$source', count: { $sum: 1 } } }]),
    count('news-items', { createdAt: { greater_than: since24h.toISOString() } }),
    count('news-items', { createdAt: { greater_than: since7.toISOString() } }),
    agg<Count>('news-items', daily(since14)),
    importStats(payload, since24h),

    agg<Count>('current-affairs', [{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    agg<Count>('current-affairs', [{ $group: { _id: '$subject', count: { $sum: 1 } } }]),
    agg<Count>('current-affairs', [{ $group: { _id: '$examCategory', count: { $sum: 1 } } }]),
    count('current-affairs', { createdAt: { greater_than: since7.toISOString() } }),
    // the fullText field is optional: if it does not exist in this project the count is simply 0
    count('current-affairs', { and: [{ fullText: { exists: true } }, { fullText: { not_equals: '' } }] }).catch(() => 0),
    agg<Count>('current-affairs', daily(since14)),

    count('knapps'), count('news-items'), count('current-affairs'), count('quizzes'),
    count('app-users'), count('app-users', { createdAt: { greater_than: since7.toISOString() } }),
    count('bookmarks'), count('quiz-attempts'),
    payload.find({ collection: 'knapps', sort: '-updatedAt', limit: 5, depth: 0, pagination: false }),
    payload.find({ collection: 'news-items', sort: '-publishedAt', limit: 5, depth: 0, pagination: false }),
    payload.find({ collection: 'current-affairs', sort: '-updatedAt', limit: 5, depth: 0, pagination: false }),
  ])

  // Knapps per category, with a status split
  const perCat = new Map<string, StatusMap>()
  for (const r of knappByCatStatus) {
    const key = r._id.category ? String(r._id.category) : 'none'
    const cur = perCat.get(key) ?? emptyStatus()
    if (r._id.status === 'draft' || r._id.status === 'in_review' || r._id.status === 'published') cur[r._id.status] += r.count
    perCat.set(key, cur)
  }
  const knappByCategory = categories.docs
    .map((c) => {
      const s = perCat.get(String(c.id)) ?? emptyStatus()
      return { categoryId: c.slug, name: c.name, total: s.draft + s.in_review + s.published, ...s }
    })
    .sort(sortDesc)

  // News per category (stories without a category are listed as "Uncategorised")
  const newsMap = new Map<string, number>()
  for (const r of newsByCat) newsMap.set(r._id ? String(r._id) : 'none', r.count)
  const newsByCategory = [
    ...categories.docs.map((c) => ({ categoryId: c.slug, name: c.name, total: newsMap.get(String(c.id)) ?? 0 })),
    { categoryId: null as string | null, name: 'Uncategorised', total: newsMap.get('none') ?? 0 },
  ]
    .filter((r) => r.total > 0 || r.categoryId)
    .sort(sortDesc)

  // Articles created per day, last 14 days (India time)
  const dayCount = (rows: Count[]) => new Map(rows.map((r) => [String(r._id), r.count]))
  const kd = dayCount(knappDaily), nd = dayCount(newsDaily), cd = dayCount(caDaily)
  const timeline = lastDays(14).map((date) => ({
    date,
    knapps: kd.get(date) ?? 0,
    news: nd.get(date) ?? 0,
    currentAffairs: cd.get(date) ?? 0,
  }))

  const ks = toStatusMap(knappStatus)
  const cs = toStatusMap(caStatus)
  const pairs = <K extends string>(rows: Count[], key: K) =>
    rows
      .filter((r) => r._id)
      .map((r) => ({ [key]: String(r._id), total: r.count }) as Record<K, string> & { total: number })
      .sort(sortDesc)

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      knapps: knappsTotal,
      news: newsTotal,
      currentAffairs: caTotal,
      quizzes: quizzesTotal,
      categories: categories.docs.length,
      appUsers,
    },
    needsAttention: {
      knappsInReview: ks.in_review,
      knappsDraft: ks.draft,
      currentAffairsInReview: cs.in_review,
      currentAffairsDraft: cs.draft,
    },
    knapps: {
      total: knappsTotal,
      byStatus: ks,
      byCategory: knappByCategory,
      addedLast7Days: knapps7,
      addedLast30Days: knapps30,
      recentlyUpdated: knappRecent.docs.map((d) => ({ id: String(d.id), title: d.title, status: d.status, updatedAt: d.updatedAt })),
    },
    news: {
      total: newsTotal,
      imports,
      byCategory: newsByCategory,
      bySource: pairs(newsBySource, 'source'),
      addedLast24Hours: news24h,
      addedLast7Days: news7,
      recentlyAdded: newsRecent.docs.slice(0, 5).map((d) => ({ id: String(d.id), headline: d.headline, source: d.source, publishedAt: d.publishedAt })),
    },
    currentAffairs: {
      total: caTotal,
      byStatus: cs,
      bySubject: pairs(caSubject, 'subject'),
      byExamCategory: pairs(caExam, 'examCategory'),
      withFullText: caFullText,
      addedLast7Days: ca7,
      recentlyUpdated: caRecent.docs.map((d) => ({ id: String(d.id), title: d.title, status: d.status, updatedAt: d.updatedAt })),
    },
    users: {
      appUsers,
      newLast7Days: appUsers7,
      bookmarks,
      quizAttempts: attempts,
    },
    timeline,
    categoryList: categories.docs.map((c) => ({ categoryId: c.slug, name: c.name })),
  }
}

export type DashboardData = Awaited<ReturnType<typeof buildDashboard>>

// The statistics are kept for 60 seconds so opening or refreshing the dashboard does not hit the database every time.
let cache: { at: number; data: DashboardData } | null = null
const TTL_MS = 60_000

export async function getDashboardCached(payload: Payload, fresh = false): Promise<DashboardData> {
  if (!fresh && cache && Date.now() - cache.at < TTL_MS) return cache.data
  const data = await buildDashboard(payload)
  cache = { at: Date.now(), data }
  return data
}
