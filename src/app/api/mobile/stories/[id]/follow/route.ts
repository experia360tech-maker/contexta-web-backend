import { getAppUser, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { publishedStory, validStoryId } from '@/lib/stories'

type Context = { params: Promise<{ id: string }> }

async function follow(req: Request, { params }: Context, action: 'get' | 'put' | 'delete') {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  const { id } = await params
  if (!validStoryId(id)) return json(null, 404)
  const where = { user: { equals: user.id }, story: { equals: id } }
  if (action === 'delete') {
    await payload.delete({ collection: 'story-follows', where })
    return json({ storyId: id, following: false })
  }
  if (!(await publishedStory(payload, id, 0))) return json(null, 404)
  const exists = async () =>
    (await payload.count({ collection: 'story-follows', where })).totalDocs > 0
  const following = await exists()
  if (action === 'get') return json({ storyId: id, following })
  if (!following) {
    try {
      await payload.create({ collection: 'story-follows', data: { user: user.id, story: id } })
    } catch (error) {
      // A concurrent request may have inserted the same unique pair.
      if (!(await exists())) throw error
    }
  }
  return json({ storyId: id, following: true })
}

export const GET = (req: Request, ctx: Context) => follow(req, ctx, 'get')
export const PUT = (req: Request, ctx: Context) => follow(req, ctx, 'put')
export const DELETE = (req: Request, ctx: Context) => follow(req, ctx, 'delete')
