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
    for (const k of [...u.searchParams.keys()])
      if (k.toLowerCase().startsWith('utm_')) u.searchParams.delete(k)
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

export function toDraft(
  item: ParsedItem,
  source: string,
  maxAgeDays: number,
  options: { useCurrentDateWhenMissing?: boolean } = {},
): NewsDraft | null {
  const headline = clean(item.title).slice(0, 300)
  const url = isHttp(item.link) ? normalizeUrl(item.link!) : ''

  if (!headline || !url) return null

  const parsedDate = item.isoDate ? new Date(item.isoDate) : null

  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null

  const when = validDate ?? new Date()

  if (when && Date.now() - when.getTime() > maxAgeDays * 86_400_000) {
    return null
  }

  return {
    headline,
    snippet: clean(item.contentSnippet ?? item.content ?? item.contentEncoded).slice(0, 240),
    source,
    url,
    imageUrl: imageOf(item),
    // ...(when ? { publishedAt: when.toISOString() } : {}),
    publishedAt: when.toISOString(),
  }
}

// Picks the category slug for a story: first matching rule, else the feed default, else undefined.
// Picks a category using URL first, then headline and snippet.

// Picks a category using the article URL, headline and snippet.

export function pickCategory(
  feed: {
    category?: string
    categoryRules?: { contains: string; category: string }[]
  },
  url: string,
  headline = '',
  snippet = '',
): string | undefined {
  const articleUrl = url.toLowerCase()

  // 1. First check the feed-specific URL rules.
  const feedHit = feed.categoryRules?.find((rule) =>
    articleUrl.includes(rule.contains.toLowerCase()),
  )

  if (feedHit) return feedHit.category

  // 2. Check common article URL patterns.
  const urlRules: { category: string; paths: string[] }[] = [
    {
      category: 'law',
      paths: ['/article/legal-news/', '/legal/'],
    },
    {
      category: 'politics',
      paths: ['/article/political-pulse/', '/article/politics/', '/article/elections/'],
    },
    {
      category: 'business',
      paths: ['/article/business/'],
    },
    {
      category: 'technology',
      paths: ['/article/technology/'],
    },
    {
      category: 'world',
      paths: ['/article/world/'],
    },
  ]

  for (const rule of urlRules) {
    if (rule.paths.some((path) => articleUrl.includes(path))) {
      return rule.category
    }
  }

  // 3. Check headline and snippet keywords.
  const text = `${headline} ${snippet}`.toLowerCase()

  const rules: { category: string; keywords: string[] }[] = [
    {
      category: 'budget',
      keywords: ['union budget', 'budget allocation', 'fiscal deficit', 'budget speech'],
    },
    {
      category: 'law',
      keywords: [
        'supreme court',
        'high court',
        'court ruling',
        'court order',
        'legal case',
        'legal probe',
        'judiciary',
        'law ministry',
        'dismissal upheld',
        'court directs',
      ],
    },
    {
      category: 'environment',
      keywords: [
        'climate change',
        'global warming',
        'pollution',
        'sewage discharge',
        'sewage into',
        'contaminated water',
        'water pollution',
        'river pollution',
        'wildlife',
        'biodiversity',
        'forest conservation',
      ],
    },
    {
      category: 'technology',
      keywords: [
        'artificial intelligence',
        'cybersecurity',
        'cyber security',
        'semiconductor',
        'space technology',
        'space ventures',
        'technology',
        'digital technology',
        'ai-discovered',
        'web servers',
      ],
    },
    {
      category: 'business',
      keywords: [
        'stock market',
        'rbi',
        'inflation',
        'gdp',
        'company earnings',
        'trade deficit',
        'economy',
        'airline',
        'airlines',
        'gulf carriers',
        'airport slots',
        'aviation',
        'corporate',
        'investment',
      ],
    },
    {
      category: 'world',
      keywords: [
        'united states',
        'china',
        'pakistan',
        'united nations',
        'international relations',
        'foreign policy',
        'global summit',
        'bilateral relations',
        'international partnership',
      ],
    },
    {
      category: 'politics',
      keywords: [
        'election',
        'assembly poll',
        'poll preparedness',
        'delimitation',
        'election commission',
        'eci',
        'parliament',
        'prime minister',
        'chief minister',
        'political party',
        'lok sabha',
        'rajya sabha',
        'government policy',
        'political meeting',
      ],
    },
    {
      category: 'society',
      keywords: [
        'drinking water',
        'water supply',
        'education',
        'school',
        'university',
        'public library',
        'public libraries',
        'farmers',
        'public transport',
        'social welfare',
        'housing project',
        'civic amenities',
        'public services',
      ],
    },
  ]

  for (const rule of rules) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.category
    }
  }

  // 4. Use the feed default, if one exists.
  return feed.category
}
