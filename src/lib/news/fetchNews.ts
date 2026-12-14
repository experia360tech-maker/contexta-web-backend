import type { Payload } from 'payload'
import { FEEDS, MAX_AGE_DAYS, MAX_ITEMS_PER_FEED, type Feed } from './feeds'
import { parser, pickCategory, toDraft, type NewsDraft } from './parse'
import { fetchWorldNews } from './worldNews'

export type FeedResult = {
  source: string
  found: number
  added: number
  fixed: number
  error?: string
}

// Fetches RSS and configured World News API articles into the "news-items" collection.
// A story that is already saved (same URL) is skipped. One broken feed does not stop the others.
// With { recategorize: true }, stories already saved from RSS feeds get their category re-set by the rules.
export async function fetchAllFeeds(
  payload: Payload,
  opts: { recategorize?: boolean } = {},
): Promise<FeedResult[]> {
  const cats = await payload.find({
    collection: 'categories',
    limit: 100,
    pagination: false,
    depth: 0,
  })
  const catId = new Map(cats.docs.map((c) => [c.slug, String(c.id)]))
  const results: FeedResult[] = []
  const sources: (Pick<Feed, 'source' | 'language' | 'category' | 'categoryRules'> & {
    recategorize?: boolean
    fetchDrafts: () => Promise<NewsDraft[]>
  })[] = FEEDS.map((feed) => ({
    ...feed,
    recategorize: opts.recategorize,
    async fetchDrafts() {
      const parsed = await parser.parseURL(feed.url)
      return parsed.items
        .slice(0, MAX_ITEMS_PER_FEED)
        .map((item) => toDraft(item, feed.source, MAX_AGE_DAYS))
        .filter((draft): draft is NewsDraft => draft !== null)
    },
  }))
  const apiKey = process.env.WORLD_NEWS_API_KEY?.trim()
  if (apiKey) {
    sources.push({
      source: 'World News API',
      fetchDrafts: () => fetchWorldNews(apiKey),
    })
  }

  for (const feed of sources) {
    const result: FeedResult = { source: feed.source, found: 0, added: 0, fixed: 0 }
    try {
      const drafts = await feed.fetchDrafts()
      result.found = drafts.length
      const uniqueDrafts = new Map(drafts.map((draft) => [draft.url, draft]))
      const urls = [...uniqueDrafts.keys()]
      const existing = urls.length
        ? await payload.find({
            collection: 'news-items',
            where: { url: { in: urls } },
            limit: urls.length,
            pagination: false,
            depth: 0,
          })
        : { docs: [] }
      const have = new Map(existing.docs.map((d) => [d.url, d]))

      for (const d of uniqueDrafts.values()) {
        const slug = pickCategory(feed, d.url, d.headline, d.snippet)
        const wanted = slug ? catId.get(slug) : undefined
        const current = have.get(d.url)

        if (current) {
          if (feed.recategorize) {
            const now = current.category ? String(current.category) : undefined
            if (now !== wanted) {
              await payload.update({
                collection: 'news-items',
                id: current.id,
                data: { category: wanted ?? null },
              })
              result.fixed += 1
            }
          }
          continue
        }
        try {
          await payload.create({
            collection: 'news-items',
            data: {
              ...d,
              language: feed.language ?? 'en',
              category: wanted ?? null,
            },
          })
          result.added += 1
        } catch (error) {
          // A concurrent import may have saved this URL after the initial lookup.
          const duplicate = await payload.find({
            collection: 'news-items',
            where: { url: { equals: d.url } },
            limit: 1,
            depth: 0,
          })
          if (!duplicate.docs.length) throw error
        }
      }
    } catch (error) {
      result.error = error instanceof Error ? error.message : 'failed'
    }
    results.push(result)
  }
  return results
}
