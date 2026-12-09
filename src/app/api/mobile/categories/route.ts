import { getClient, json } from '@/lib/client'
import { toCategory } from '@/lib/mappers'

export const GET = async () => {
  const payload = await getClient()
  const res = await payload.find({ collection: 'categories', limit: 100, sort: 'name' })
  return json(res.docs.map(toCategory))
}
