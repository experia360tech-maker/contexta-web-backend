import { getClient } from '@/lib/client'

export const dynamic = 'force-dynamic'

export const GET = async () => {
  try {
    const payload = await getClient()

    await payload.find({
      collection: 'categories',
      limit: 1,
      depth: 0,
    })

    return Response.json(
      {
        status: 'ok',
        service: 'contexta-web-backend',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      },
    )
  } catch {
    return Response.json(
      {
        status: 'error',
        service: 'contexta-web-backend',
        database: 'unavailable',
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      },
    )
  }
}
