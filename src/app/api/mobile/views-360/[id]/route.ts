import { getClient, json } from '@/lib/client'
import { isContentId, viewDetail } from '@/lib/view360'

export const GET = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  if (!isContentId(id)) return json(null, 404)
  const payload = await getClient()
  const { docs } = await payload.find({
    collection: 'views-360',
    where: { id: { equals: id }, status: { equals: 'published' } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ? json(viewDetail(docs[0])) : json(null, 404)
}
