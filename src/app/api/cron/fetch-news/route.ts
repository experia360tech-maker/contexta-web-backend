import { getClient, json } from '@/lib/client'
import { fetchAllFeeds } from '@/lib/news/fetchNews'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Called by a scheduler (for example every 15 minutes) with the header:
//   Authorization: Bearer <CRON_SECRET>
const run = async (req: Request) => {
  const secret = process.env.CRON_SECRET
  if (!secret) return json({ error: 'CRON_SECRET is not set on the server' }, 500)
  if (req.headers.get('authorization') !== `Bearer ${secret}`)
    return json({ error: 'Unauthorized' }, 401)

  const payload = await getClient()
  // const results = await fetchAllFeeds(payload)
  const results = await fetchAllFeeds(payload, { recategorize: true })
  return json({ ok: true, results })
}

export const GET = run
export const POST = run
