import type { Payload } from 'payload'
import { FEEDS, MAX_AGE_DAYS, MAX_ITEMS_PER_FEED } from './feeds'
import { parser, pickCategory, toDraft, type NewsDraft } from './parse'

export type FeedResult = {
  source: string
  found: number
  added: number
  fixed: number
  error?: string
}

// Fetches every feed in feeds.ts and saves new stories into the "news-items" collection.
// A story that is already saved (same URL) is skipped. One broken feed does not stop the others.
// With { recategorize: true }, stories already saved from these feeds get their category re-set by the rules.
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
      const have = new Map(existing.docs.map((d) => [d.url, d]))

      let added = 0
      let fixed = 0
      for (const d of drafts) {
        // const slug = pickCategory(feed, d.url)
        const slug = pickCategory(feed, d.url, d.headline, d.snippet)
        // const slug = pickCategory(feed, d.url, d.headline, d.snippet)
        const wanted = slug ? catId.get(slug) : undefined
        const current = have.get(d.url)

        if (current) {
          if (opts.recategorize) {
            const now = current.category ? String(current.category) : undefined
            if (now !== wanted) {
              await payload.update({
                collection: 'news-items',
                id: current.id,
                data: { category: wanted ?? null },
              })
              fixed += 1
            }
          }
          continue
        }
        try {
          await payload.create({
            collection: 'news-items',
            data: {
              ...d,
              category: wanted ?? null,
            },
          })
          added += 1
        } catch {
          // most likely a duplicate saved by a parallel run; skip it
        }
      }
      results.push({ source: feed.source, found: drafts.length, added, fixed })
    } catch (e) {
      results.push({
        source: feed.source,
        found: 0,
        added: 0,
        fixed: 0,
        error: e instanceof Error ? e.message : 'failed',
      })
    }
  }
  return results
}
