// Run by hand:   npm run fetch-news
// Re-set categories on stories already saved:   npm run fetch-news -- --recategorize
import { getPayload } from 'payload'
import config from '../payload.config'
import { fetchAllFeeds } from '../lib/news/fetchNews'

const payload = await getPayload({ config })
const results = await fetchAllFeeds(payload, { recategorize: process.argv.includes('--recategorize') })
console.table(results)
process.exit(0)
