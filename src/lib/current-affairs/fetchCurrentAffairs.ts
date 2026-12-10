import type { Payload } from 'payload'
import { parser, toDraft } from '@/lib/news/parse'
import {
  CURRENT_AFFAIRS_FEEDS,
  CURRENT_AFFAIRS_MAX_AGE_DAYS,
  CURRENT_AFFAIRS_MAX_ITEMS_PER_FEED,
} from './feeds'

type Subject =
  | 'history'
  | 'geography'
  | 'polity'
  | 'economy'
  | 'science-tech'
  | 'environment'
  | 'international-relations'
  | 'social-issues'
  | 'governance'
  | 'other'

export type CurrentAffairsFeedResult = {
  source: string
  found: number
  added: number
  skipped: number
  error?: string
}

function classifySubject(text: string): Subject {
  const value = text.toLowerCase()

  const rules: [Subject, string[]][] = [
    [
      'economy',
      [
        'rbi',
        'repo rate',
        'inflation',
        'gdp',
        'economy',
        'banking',
        'monetary policy',
        'fiscal',
        'budget',
        'taxation',
        'exports',
        'imports',
      ],
    ],
    [
      'environment',
      [
        'climate',
        'environment',
        'biodiversity',
        'wildlife',
        'forest',
        'pollution',
        'renewable energy',
        'emissions',
        'conservation',
      ],
    ],
    [
      'science-tech',
      [
        'isro',
        'space',
        'satellite',
        'artificial intelligence',
        'semiconductor',
        'technology',
        'cybersecurity',
        'quantum',
        'research and development',
      ],
    ],
    [
      'international-relations',
      [
        'bilateral',
        'international',
        'united nations',
        'g20',
        'brics',
        'treaty',
        'foreign affairs',
        'diplomatic',
      ],
    ],
    [
      'social-issues',
      [
        'public health',
        'education',
        'women empowerment',
        'child welfare',
        'poverty',
        'social justice',
        'nutrition',
      ],
    ],
    [
      'polity',
      [
        'constitution',
        'parliament',
        'supreme court',
        'high court',
        'election commission',
        'fundamental rights',
        'legislation',
      ],
    ],
    [
      'governance',
      [
        'government scheme',
        'ministry',
        'cabinet',
        'governance',
        'public administration',
        'digital india',
        'panchayat',
        'policy',
      ],
    ],
    ['history', ['heritage', 'archaeology', 'historical monument', 'freedom movement']],
    ['geography', ['geographical', 'river basin', 'earthquake', 'monsoon', 'geospatial']],
  ]

  for (const [subject, keywords] of rules) {
    if (keywords.some((keyword) => value.includes(keyword))) {
      return subject
    }
  }

  return 'other'
}

export async function fetchCurrentAffairs(payload: Payload) {
  const results: CurrentAffairsFeedResult[] = []

  for (const feed of CURRENT_AFFAIRS_FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url)

      const drafts = parsed.items
        .slice(0, CURRENT_AFFAIRS_MAX_ITEMS_PER_FEED)
        .map((item) =>
          toDraft(item, feed.source, CURRENT_AFFAIRS_MAX_AGE_DAYS, {
            useCurrentDateWhenMissing: false,
          }),
        )
        .filter((item) => item !== null)

      const urls = drafts.map((item) => item.url)

      const existing = urls.length
        ? await payload.find({
            collection: 'current-affairs',
            where: {
              sourceUrl: { in: urls },
            },
            limit: urls.length,
            pagination: false,
            depth: 0,
          })
        : { docs: [] }

      const existingUrls = new Set(existing.docs.map((doc) => doc.sourceUrl))

      let added = 0
      let skipped = 0

      for (const item of drafts) {
        if (existingUrls.has(item.url)) {
          skipped += 1
          continue
        }

        const subject = classifySubject(`${item.headline} ${item.snippet}`)

        try {
          await payload.create({
            collection: 'current-affairs',
            data: {
              title: item.headline,
              summary: item.snippet || item.headline,
              introduction: item.snippet || item.headline,
              examCategory: 'both',
              subject,
              sourceName: feed.source,
              sourceUrl: item.url,
              status: 'draft',
              publishedAt: item.publishedAt,
            },
          })

          added += 1
          existingUrls.add(item.url)
        } catch {
          skipped += 1
        }
      }

      results.push({
        source: feed.source,
        found: drafts.length,
        added,
        skipped,
      })
    } catch (error) {
      results.push({
        source: feed.source,
        found: 0,
        added: 0,
        skipped: 0,
        error: error instanceof Error ? error.message : 'Feed fetch failed',
      })
    }
  }

  return results
}
