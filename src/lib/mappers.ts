// Converts Payload documents into the exact shapes the mobile app expects
// (see mobile-app/src/types/index.ts). Keep these in sync with that contract.
// import type { Category, Knapp, NewsItem, Quiz } from '@/payload-types'
import type { AppUser, Category, Knapp, NewsItem, Quiz } from '@/payload-types'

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

export const toNews = (n: NewsItem) => ({
  id: String(n.id),
  headline: n.headline,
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
    text: qq.text,
    options: (qq.options ?? []).map((o) => o.option),
    correctIndex: qq.correctIndex,
    explanation: qq.explanation ?? '',
  })),
})

export const toAppUser = (u: AppUser) => ({ id: String(u.id), name: u.name ?? '', email: u.email })
