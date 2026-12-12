// Run by hand:   npm run fetch-news
// Re-set categories on stories already saved:   npm run fetch-news -- --recategorize
import { getPayload } from 'payload'
import config from '../payload.config'
import { importNews } from '../lib/news/imports'

const payload = await getPayload({ config })
const results = await importNews(payload, 'manual', process.argv.includes('--recategorize'))
console.table(results)
process.exit(0)
