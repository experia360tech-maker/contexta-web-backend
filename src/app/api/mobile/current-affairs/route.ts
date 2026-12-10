import { getClient, intParam, json } from '@/lib/client'
import { toCurrentAffair } from '@/lib/mappers'
import type { Where } from 'payload'

// GET /api/mobile/current-affairs?examCategory=upsc&subject=polity&page=1&limit=20

export const GET = async (req: Request) => {
  const sp = new URL(req.url).searchParams

  const examCategory = sp.get('examCategory')
  const subject = sp.get('subject')

  const validExamCategories = ['upsc', 'mpsc', 'both']
  const validSubjects = [
    'history',
    'geography',
    'polity',
    'economy',
    'science-tech',
    'environment',
    'international-relations',
    'social-issues',
    'governance',
    'other',
  ]

  if (examCategory && !validExamCategories.includes(examCategory)) {
    return json({ error: 'Invalid examCategory. Use upsc, mpsc or both.' }, 400)
  }

  if (subject && !validSubjects.includes(subject)) {
    return json({ error: 'Invalid subject.' }, 400)
  }

  const payload = await getClient()

  const where: Where = {
    status: { equals: 'published' },
  }

  if (examCategory && examCategory !== 'both') {
    where.or = [{ examCategory: { equals: examCategory } }, { examCategory: { equals: 'both' } }]
  }

  if (subject) {
    where.subject = { equals: subject }
  }

  const res = await payload.find({
    collection: 'current-affairs',
    where,
    sort: '-publishedAt',
    page: intParam(sp.get('page'), 1, 1000),
    limit: intParam(sp.get('limit'), 20),
    depth: 0,
  })

  return json({
    docs: res.docs.map(toCurrentAffair),
    totalDocs: res.totalDocs,
    page: res.page,
    totalPages: res.totalPages,
    hasNextPage: res.hasNextPage,
  })
}
