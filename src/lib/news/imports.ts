import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import type { Payload } from 'payload'
import { fetchAllFeeds } from './fetchNews'

type Run = {
  _id: string
  started: Date
  trigger: 'automatic' | 'cron' | 'manual'
  status: 'running' | 'complete' | 'partial' | 'failed'
  added: number
  failedSources: string[]
}

function history(payload: Payload) {
  const db = (payload.db as unknown as MongooseAdapter).collections['news-items'].db.db
  if (!db) throw new Error('News database unavailable')
  return db.collection<Run>('news-imports')
}

export const interval = 15 * 60_000

export async function importNews(payload: Payload, trigger: Run['trigger'], recategorize = false) {
  const runs = history(payload)
  const started = new Date()
  // Mongo's unique primary key lets only one server claim each automatic interval.
  const _id = trigger === 'automatic' ? String(Math.floor(+started / interval)) : crypto.randomUUID()
  try {
    await runs.insertOne({ _id, started, trigger, status: 'running', added: 0, failedSources: [] })
  } catch (err) {
    if (trigger === 'automatic' && (err as { code?: number }).code === 11000) return []
    throw err
  }
  try {
    const results = await fetchAllFeeds(payload, { recategorize })
    const failedSources = results.filter(r => r.error).map(r => r.source)
    const added = results.reduce((sum, r) => sum + r.added, 0)
    const status = !failedSources.length ? 'complete' : failedSources.length === results.length ? 'failed' : 'partial'
    await runs.updateOne({ _id }, { $set: { status, added, failedSources } })
    return results
  } catch (err) {
    await runs.updateOne({ _id }, { $set: { status: 'failed' } })
    throw err
  }
}

export async function importStats(payload: Payload, since: Date) {
  const runs = history(payload)
  const [recent, last] = await Promise.all([
    runs.find({ started: { $gte: since } }).toArray(),
    runs.findOne({}, { sort: { started: -1 } }),
  ])
  return {
    attempts: recent.length,
    withNews: recent.filter(r => r.added > 0).length,
    added: recent.reduce((sum, r) => sum + r.added, 0),
    last: last && {
      started: last.started.toISOString(), trigger: last.trigger, added: last.added,
      status: last.status === 'running' && Date.now() - +last.started > interval ? 'interrupted' : last.status,
      failedSources: last.failedSources,
    },
  }
}
