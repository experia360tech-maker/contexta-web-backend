import type { AppUser, Category, CurrentAffair, Knapp, NewsItem, Quiz } from '@/payload-types'

const idOf = (v: unknown): string | undefined =>
  v && typeof v === 'object' ? String((v as { id: string }).id) : v ? String(v) : undefined

const slugOf = (v: unknown): string =>
  v && typeof v === 'object' ? ((v as Category).slug ?? '') : ''

export const toCategory = (c: Category) => ({ id: c.slug, name: c.name, icon: c.icon ?? '' })

export const toKnapp = (k: Knapp) => ({
  id: String(k.id),
  title: k.title,
  categoryId: slugOf(k.category),
  imageUrl: k.imageUrl ?? (k.image && typeof k.image === 'object' ? (k.image.url ?? '') : ''),
  summary: k.summary,
  readTimeMin: k.readTimeMin ?? 0,
  publishedAt: k.publishedAt ?? k.createdAt,
  what: k.what,
  why: k.why,
  when: k.when ?? '',
  where: k.where ?? '',
  who: k.who ?? '',
  how: k.how ?? '',
  references: (k.references ?? []).map((r) => ({ title: r.title, url: r.url })),
  relatedIds: (k.related ?? []).map((r) => idOf(r)).filter(Boolean) as string[],
})

export const toCurrentAffair = (a: CurrentAffair) => ({
  id: String(a.id),
  title: a.title,
  summary: a.summary,
  sourceName: a.sourceName,
  sourceUrl: a.sourceUrl,
  examCategory: a.examCategory,
  subject: a.subject,
  introduction: a.introduction,
  background: a.background ?? '',
  importantFacts: (a.importantFacts ?? []).map((item) => item.fact),
  governmentDecisions: a.governmentDecisions ?? '',
  impact: a.impact ?? '',
  challenges: a.challenges ?? '',
  wayForward: a.wayForward ?? '',
  prelimsRelevance: a.prelimsRelevance ?? '',
  mainsRelevance: a.mainsRelevance ?? '',
  keywords: (a.keywords ?? []).map((item) => item.keyword),
  references: (a.references ?? []).map((ref) => ({
    title: ref.title,
    url: ref.url,
  })),
  publishedAt: a.publishedAt ?? a.createdAt,
})

export const toNews = (n: NewsItem) => ({
  id: String(n.id),
  headline: n.headline,
  language: n.language ?? 'en',
  snippet: n.snippet ?? '',
  source: n.source,
  url: n.url,
  imageUrl: n.imageUrl ?? '',
  categoryId: slugOf(n.category),
  publishedAt: n.publishedAt,
})

export const toQuiz = (q: Quiz) => ({
  id: String(q.id),
  knappId: idOf(q.knapp),
  title: q.title,
  questions: q.questions.map((qq, i) => ({
    id: qq.id ?? `${q.id}-${i + 1}`,
    sourceQuizId: String(q.id),
    text: qq.text,
    options: (qq.options ?? []).map((o) => o.option),
    correctIndex: qq.correctIndex,
    explanation: qq.explanation ?? '',
  })),
})

export const toAppUser = (u: AppUser) => ({ id: String(u.id), name: u.name ?? '', email: u.email })
