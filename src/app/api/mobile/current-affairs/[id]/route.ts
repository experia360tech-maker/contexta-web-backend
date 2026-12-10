import { getClient, json } from '@/lib/client'
import { toCurrentAffair } from '@/lib/mappers'

export const GET = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const payload = await getClient()

  try {
    const doc = await payload.findByID({
      collection: 'current-affairs',
      id,
      depth: 0,
    })

    if (doc.status !== 'published') {
      return json(null, 404)
    }

    return json(toCurrentAffair(doc))
  } catch {
    return json(null, 404)
  }
}
