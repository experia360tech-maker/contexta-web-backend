// Run once by hand to test:  npm run fetch-news
import { getPayload } from 'payload'
import config from '../payload.config'
import { fetchAllFeeds } from '../lib/news/fetchNews'

const payload = await getPayload({ config })
const results = await fetchAllFeeds(payload)
console.table(results)
process.exit(0)
