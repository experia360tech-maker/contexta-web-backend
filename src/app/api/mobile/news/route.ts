import { getClient, intParam, json } from '@/lib/client'
import { toNews } from '@/lib/mappers'
import { newsLanguageFilter } from '@/lib/news/language'

// GET /api/mobile/news?categoryId=politics&page=1&limit=20  (newest first)
export const GET = async (req: Request) => {
  const sp = new URL(req.url).searchParams
  const categoryId = sp.get('categoryId')
  const language = sp.get('language')?.trim().toLowerCase() || 'en'
  if (!['en', 'mr', 'gu'].includes(language)) {
    return json({ error: 'language must be en, mr or gu' }, 400)
  }
  const payload = await getClient()

  const where = newsLanguageFilter(language)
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
    collection: 'news-items',
    where,
    sort: '-publishedAt',
    page: intParam(sp.get('page'), 1, 1000),
    limit: intParam(sp.get('limit'), 20),
    depth: 1,
  })
  return json(res.docs.map(toNews))
}
