export async function register() {
  // Keep Payload and its filesystem dependencies out of the Edge bundle.
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.NEWS_AUTO_FETCH === 'false') return
    const { startNewsScheduler } = await import('./lib/news/scheduler')
    startNewsScheduler()
  }
}
