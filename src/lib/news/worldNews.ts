import { MAX_AGE_DAYS, MAX_ITEMS_PER_FEED } from './feeds'
import { toDraft, type NewsDraft } from './parse'

function articleDraft(article: unknown): NewsDraft | null {
  if (!article || typeof article !== 'object') return null
  const { title, url, summary, image, publish_date } = article as Record<string, unknown>
  if (typeof title !== 'string' || typeof url !== 'string' || typeof publish_date !== 'string') {
    return null
  }

  const link = URL.parse(url)
  if (!link || !['http:', 'https:'].includes(link.protocol)) return null

  // The provider returns UTC timestamps without a timezone suffix.
  const timestamp = publish_date.replace(' ', 'T')
  const date = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp) ? timestamp : timestamp + 'Z')
  if (Number.isNaN(date.getTime())) return null

  return toDraft(
    {
      title,
      link: link.href,
      contentSnippet: typeof summary === 'string' ? summary : undefined,
      mediaContent: typeof image === 'string' ? { $: { url: image } } : undefined,
      isoDate: date.toISOString(),
    },
    link.hostname.replace(/^www\./, ''),
    MAX_AGE_DAYS,
  )
}

export async function fetchWorldNews(apiKey: string): Promise<NewsDraft[]> {
  const url = new URL('https://api.worldnewsapi.com/search-news')
  url.searchParams.set('language', 'en')
  url.searchParams.set('sort', 'publish-time')
  url.searchParams.set('sort-direction', 'DESC')
  url.searchParams.set('number', String(MAX_ITEMS_PER_FEED))
  const country = process.env.WORLD_NEWS_SOURCE_COUNTRY?.trim()
  if (country) url.searchParams.set('source-country', country)

  const response = await fetch(url, {
    headers: { 'x-api-key': apiKey },
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
    redirect: 'error',
  })
  if (!response.ok) throw new Error(`World News API returned HTTP ${response.status}`)

  const data: { news?: unknown } | null = await response.json()
  if (!Array.isArray(data?.news)) throw new Error('World News API response is missing the news array')

  return data.news.map(articleDraft).filter((draft): draft is NewsDraft => draft !== null)
}
