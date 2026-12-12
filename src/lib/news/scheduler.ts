import { getClient } from '../client'
import { importNews, interval } from './imports'

export function startNewsScheduler() {
  const state = globalThis as typeof globalThis & { newsTimer?: NodeJS.Timeout }
  if (state.newsTimer) return

  async function tick() {
    try {
      const payload = await getClient()
      const results = await importNews(payload, 'automatic')
      for (const result of results) {
        if (result.error) payload.logger.warn(`News import failed for ${result.source}: ${result.error}`)
      }
    } catch (err) {
      console.error('Automatic news import failed', err)
    } finally {
      state.newsTimer = setTimeout(tick, interval).unref()
    }
  }

  state.newsTimer = setTimeout(tick, 5000).unref()
}
