import type { Payload, Where } from 'payload'
import type { Story } from '@/payload-types'
import { newsLanguages } from './news/language'

export const validStoryId = (id: string) => /^[a-f\d]{24}$/i.test(id)

export function storyFilters(
  params: URLSearchParams,
):
  | { error: string }
  | {
      where: Where
      following: boolean
      source?: { collection: 'news-items' | 'knapps' | 'current-affairs'; id: string }
    } {
  const language = params.get('language')
  const since = params.get('since')
  const following = params.get('following')
  const type = params.get('itemType')
  const id = params.get('itemId')
  const where: Where = { status: { equals: 'published' } }
  if (language !== null) {
    if (!newsLanguages.some((l) => l.value === language)) return { error: 'Use en, mr or gu' }
    where.language = { equals: language }
  }
  if (since !== null) {
    if (!/^\d{4}-\d\d-\d\dT/.test(since) || !Number.isFinite(Date.parse(since)))
      return { error: 'Use an ISO timestamp for since' }
    where.updatedAt = { greater_than: new Date(since).toISOString() }
  }
  if (following !== null && following !== 'true' && following !== 'false')
    return { error: 'following must be true or false' }
  if (type !== null || id !== null) {
    if (
      !id ||
      !validStoryId(id) ||
      (type !== 'news' && type !== 'knapp' && type !== 'current-affair')
    )
      return { error: 'Use itemType news, knapp or current-affair with itemId' }
    const field = type === 'current-affair' ? 'currentAffair' : type
    where['events.' + field] = { equals: id }
    const collection =
      type === 'news' ? 'news-items' : type === 'knapp' ? 'knapps' : 'current-affairs'
    return { where, following: following === 'true', source: { collection, id } }
  }
  return { where, following: following === 'true' }
}

export function storySummary(story: Story) {
  const { id, title, summary, language, updatedAt } = story
  const latest = story.events.reduce<Story['events'][number] | null>(
    (prev, event) =>
      !prev || Date.parse(event.occurredAt) >= Date.parse(prev.occurredAt) ? event : prev,
    null,
  )
  return {
    id,
    title,
    summary,
    language,
    updatedAt,
    eventCount: story.events.length,
    latestEvent: latest ? { headline: latest.headline, occurredAt: latest.occurredAt } : null,
  }
}

export function storyDetail(story: Story) {
  const events = story.events
    .map(({ id, occurredAt, headline, description, news, knapp, currentAffair }, i) => ({
      id: id ?? story.id + '-' + i,
      occurredAt,
      headline,
      description,
      links: [
        ...(news && typeof news === 'object'
          ? [{ itemType: 'news', itemId: news.id, title: news.headline, url: news.url }]
          : []),
        ...(knapp && typeof knapp === 'object' && knapp.status === 'published'
          ? [{ itemType: 'knapp', itemId: knapp.id, title: knapp.title }]
          : []),
        ...(currentAffair &&
        typeof currentAffair === 'object' &&
        currentAffair.status === 'published'
          ? [{ itemType: 'current-affair', itemId: currentAffair.id, title: currentAffair.title }]
          : []),
      ],
    }))
    .sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt))
  return {
    ...storySummary(story),
    whyItMatters: story.whyItMatters,
    whatNext: story.whatNext ?? '',
    events,
  }
}

export async function publishedStory(payload: Payload, id: string, depth: 0 | 1) {
  if (!validStoryId(id)) return null
  const result = await payload.find({
    collection: 'stories',
    where: { id: { equals: id }, status: { equals: 'published' } },
    limit: 1,
    depth,
  })
  return result.docs[0] ?? null
}
