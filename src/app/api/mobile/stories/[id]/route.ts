import { getClient, json } from '@/lib/client'
import { publishedStory, storyDetail } from '@/lib/stories'

export const GET = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const story = await publishedStory(await getClient(), id, 1)
  return story ? json(storyDetail(story)) : json(null, 404)
}
