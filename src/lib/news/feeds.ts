// The RSS feeds to fetch. Add more by copying the RSS link from a publisher's RSS page
// (open it in a browser first: you should see XML with <item> entries).
//
// Category choice for each story:
//   1) the first "categoryRules" entry whose text appears in the story link wins
//   2) otherwise the feed's own "category" (if you set one)
//   3) otherwise no category (the story shows only in "All")
// Category values must match a slug in your Categories collection. A slug that does not exist is ignored.
// Check each publisher's terms before using their feed in a public app.
export type CategoryRule = { contains: string; category: string }
export type Feed = { source: string; url: string; category?: string; categoryRules?: CategoryRule[] }

export const FEEDS: Feed[] = [
  {
    source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/feeder/default.rss',
    categoryRules: [
      { contains: '/news/national/', category: 'politics' },
      { contains: '/news/international/', category: 'world' },
      { contains: '/business/', category: 'business' },
      { contains: '/sci-tech/', category: 'technology' },
      { contains: '/sport/', category: 'sports' },
      { contains: '/entertainment/', category: 'entertainment' },
      { contains: '/news/cities/', category: 'society' },
    ],
  },
  {
    source: 'The Indian Express',
    url: 'https://indianexpress.com/feed/',
    categoryRules: [
      { contains: '/article/political-pulse/', category: 'politics' },
      { contains: '/article/india/', category: 'politics' },
      { contains: '/article/world/', category: 'world' },
      { contains: '/article/business/', category: 'business' },
      { contains: '/article/technology/', category: 'technology' },
      { contains: '/article/sports/', category: 'sports' },
      { contains: '/article/entertainment/', category: 'entertainment' },
    ],
  },
  // { source: 'Publisher name', url: 'https://.../business.rss', category: 'business' },
]

export const MAX_ITEMS_PER_FEED = 20 // newest items taken from each feed per run
export const MAX_AGE_DAYS = 14 // older items are ignored
