// The RSS feeds to fetch. Add more by copying the RSS link from a publisher's RSS page
// (open it in a browser first: you should see XML with <item> entries).
// "category" must match a category slug in your Categories collection (business, politics, world, ...).
// Leave it out for a general feed. Check each publisher's terms before using their feed in a public app.
export type Feed = { source: string; url: string; category?: string }

export const FEEDS: Feed[] = [
  { source: 'The Hindu', url: 'https://www.thehindu.com/news/national/feeder/default.rss', category: 'politics' },
  { source: 'The Indian Express', url: 'https://indianexpress.com/feed/' },
  // { source: 'Publisher name', url: 'https://.../business.rss', category: 'business' },
  // { source: 'Publisher name', url: 'https://.../technology.rss', category: 'technology' },
]

export const MAX_ITEMS_PER_FEED = 20 // newest items taken from each feed per run
export const MAX_AGE_DAYS = 14 // older items are ignored
