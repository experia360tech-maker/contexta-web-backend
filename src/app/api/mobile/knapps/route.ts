import { getClient, intParam, json } from '@/lib/client'
import { toKnapp } from '@/lib/mappers'
import type { Where } from 'payload'

// GET /api/mobile/knapps?categoryId=business&page=1&limit=20  (newest first, published only)
export const GET = async (req: Request) => {
  const sp = new URL(req.url).searchParams
  const categoryId = sp.get('categoryId')
  const payload = await getClient()

  const where: Where = { status: { equals: 'published' } }
  if (categoryId) {
    const cat = await payload.find({
      collection: 'categories',
      where: { slug: { equals: categoryId } },
      limit: 1,
    })
    if (!cat.docs[0]) return json([])
    where.category = { equals: cat.docs[0].id }
  }

  const res = await payload.find({
    collection: 'knapps',
    where,
    sort: '-publishedAt',
    page: intParam(sp.get('page'), 1, 1000),
    limit: intParam(sp.get('limit'), 20),
    depth: 1,
  })
  return json(res.docs.map(toKnapp))
}
