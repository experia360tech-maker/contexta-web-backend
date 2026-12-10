import type { Payload } from 'payload'
import { FEEDS, MAX_AGE_DAYS, MAX_ITEMS_PER_FEED } from './feeds'
import { parser, toDraft, type NewsDraft } from './parse'

export type FeedResult = { source: string; found: number; added: number; error?: string }

// Fetches every feed in feeds.ts and saves new stories into the "news-items" collection.
// A story that is already saved (same URL) is skipped. One broken feed does not stop the others.
export async function fetchAllFeeds(payload: Payload): Promise<FeedResult[]> {
  const cats = await payload.find({ collection: 'categories', limit: 100, pagination: false, depth: 0 })
  const catId = new Map(cats.docs.map((c) => [c.slug, String(c.id)]))
  const results: FeedResult[] = []

  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url)
      const drafts = parsed.items
        .slice(0, MAX_ITEMS_PER_FEED)
        .map((i) => toDraft(i, feed.source, MAX_AGE_DAYS))
        .filter((d): d is NewsDraft => d !== null)

      const urls = drafts.map((d) => d.url)
      const existing = urls.length
        ? await payload.find({
            collection: 'news-items',
            where: { url: { in: urls } },
            limit: urls.length,
            pagination: false,
            depth: 0,
          })
        : { docs: [] }
      const have = new Set(existing.docs.map((d) => d.url))

      let added = 0
      for (const d of drafts) {
        if (have.has(d.url)) continue
        try {
          await payload.create({
            collection: 'news-items',
            data: { ...d, category: feed.category ? catId.get(feed.category) : undefined },
          })
          added += 1
        } catch {
          // most likely a duplicate saved by a parallel run; skip it
        }
      }
      results.push({ source: feed.source, found: drafts.length, added })
    } catch (e) {
      results.push({ source: feed.source, found: 0, added: 0, error: e instanceof Error ? e.message : 'failed' })
    }
  }
  return results
}
