import { getClient, json } from '@/lib/client'
import { toKnapp } from '@/lib/mappers'

export const GET = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const payload = await getClient()
  try {
    const doc = await payload.findByID({ collection: 'knapps', id, depth: 1 })
    if (doc.status !== 'published') return json(null, 404)
    return json(toKnapp(doc))
  } catch {
    return json(null, 404)
  }
}
