import { getClient, json } from '@/lib/client'
import { fetchCurrentAffairs } from '@/lib/current-affairs/fetchCurrentAffairs'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const run = async (req: Request) => {
  const secret = process.env.CRON_SECRET

  if (!secret) {
    return json({ error: 'CRON_SECRET is not set on the server' }, 500)
  }

  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const payload = await getClient()
  const results = await fetchCurrentAffairs(payload)

  return json({ ok: true, results })
}

export const GET = run
export const POST = run
