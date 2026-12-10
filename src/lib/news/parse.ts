import Parser from 'rss-parser'

type CustomItem = {
  mediaContent?: { $?: { url?: string } }
  mediaThumbnail?: { $?: { url?: string } }
  contentEncoded?: string
}

export const parser = new Parser<Record<string, never>, CustomItem>({
  timeout: 10000,
  headers: { 'User-Agent': 'KnowledgeAppNewsBot/1.0' },
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
    ],
  },
})

export type ParsedItem = Parser.Item & CustomItem

export type NewsDraft = {
  headline: string
  snippet: string
  source: string
  url: string
  imageUrl: string
  publishedAt: string
}

const isHttp = (u?: string) => !!u && /^https?:\/\//i.test(u)

const clean = (s?: string) =>
  (s ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

// Removes #fragments and utm_* tracking params so the same story is not saved twice.
export function normalizeUrl(link: string): string {
  try {
    const u = new URL(link)
    u.hash = ''
    for (const k of [...u.searchParams.keys()]) if (k.toLowerCase().startsWith('utm_')) u.searchParams.delete(k)
    return u.toString()
  } catch {
    return link
  }
}

function imageOf(item: ParsedItem): string {
  if (isHttp(item.enclosure?.url) && (item.enclosure?.type ?? 'image').startsWith('image')) {
    return item.enclosure!.url
  }
  const media = item.mediaContent?.$?.url ?? item.mediaThumbnail?.$?.url
  if (isHttp(media)) return media!
  const html = item.contentEncoded ?? item.content ?? ''
  const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html)?.[1]
  return isHttp(m) ? m! : ''
}

// Turns one RSS item into a News item. Returns null if it has no usable title or link.
export function toDraft(item: ParsedItem, source: string, maxAgeDays: number): NewsDraft | null {
  const headline = clean(item.title).slice(0, 300)
  const url = isHttp(item.link) ? normalizeUrl(item.link!) : ''
  if (!headline || !url) return null

  const date = item.isoDate ? new Date(item.isoDate) : new Date()
  const when = Number.isNaN(date.getTime()) ? new Date() : date
  if (Date.now() - when.getTime() > maxAgeDays * 86_400_000) return null

  return {
    headline,
    snippet: clean(item.contentSnippet ?? item.content ?? item.contentEncoded).slice(0, 240),
    source,
    url,
    imageUrl: imageOf(item),
    publishedAt: when.toISOString(),
  }
}

// Picks the category slug for a story: first matching rule, else the feed default, else undefined.
export function pickCategory(
  feed: { category?: string; categoryRules?: { contains: string; category: string }[] },
  url: string,
): string | undefined {
  const hit = feed.categoryRules?.find((r) => url.includes(r.contains))
  return hit?.category ?? feed.category
}
