import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'
import { storyDetail, storyFilters, storySummary } from '../src/lib/stories.ts'

const id = '1234567890abcdef12345678'
const story = {
  id,
  title: 'Timeline',
  language: 'en',
  summary: 'Start',
  whyItMatters: 'Context',
  status: 'published',
  updatedAt: '2026-12-20T11:00:00Z',
  events: [
    {
      headline: 'Last',
      occurredAt: '2026-12-20T09:00:00Z',
      description: 'Result',
      knapp: { id: 'private', status: 'draft', title: 'Secret' },
      currentAffair: 'unresolved',
      news: { id: 'n', headline: 'News', url: 'https://example.com' },
    },
    {
      headline: 'First',
      occurredAt: '2026-12-19T09:00:00Z',
      description: 'Beginning',
      knapp: { id: 'k', title: 'Article', status: 'published' },
    },
  ],
}
test('timeline is chronological without modifying the editor order or exposing drafts', () => {
  const detail = storyDetail(story)
  assert.deepEqual(
    detail.events.map((e) => e.headline),
    ['First', 'Last'],
  )
  assert.equal(detail.events[0].links[0].itemId, 'k')
  assert.deepEqual(
    detail.events[1].links.map((l) => l.itemType),
    ['news'],
  )
  assert.doesNotMatch(JSON.stringify(detail), /private|Secret|unresolved/)
  assert.equal(story.events[0].headline, 'Last')
  assert.equal(storySummary(story).latestEvent.headline, 'Last')
})
test('rejects partial or invalid filters and retains publication constraints', () => {
  for (const query of [
    'itemType=news',
    'itemId=' + id,
    'language=fr',
    'since=yesterday',
    'following=1',
    'itemType=other&itemId=' + id,
  ]) {
    assert.ok(storyFilters(new URLSearchParams(query)).error)
  }
  const f = storyFilters(
    new URLSearchParams(
      'itemType=current-affair&itemId=' +
        id +
        '&language=mr&following=true&since=2026-01-01T00:00:00Z',
    ),
  )
  assert.equal(f.where.status.equals, 'published')
  assert.equal(f.where['events.currentAffair'].equals, id)
  assert.equal(f.where.language.equals, 'mr')
  assert.equal(f.following, true)
  assert.equal(f.where.updatedAt.greater_than, '2026-01-01T00:00:00.000Z')
})

// Substitute the Payload client only for these route imports. Exercise real request parsing.
const mock = registerHooks({
  resolve(name, ctx, next) {
    if (name === '@payload-config') throw new Error('Unexpected real Payload import')
    if (name === '@/lib/client' || (name === './client' && ctx.parentURL?.endsWith('/lib/auth.ts'))) {
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            'export const getClient=async()=>globalThis.storyTestPayload,json=(v,status=200)=>Response.json(v,{status}),intParam=(s,f)=>Number(s)||f',
          ),
        shortCircuit: true,
      }
    }
    return next(name, ctx)
  },
})
const feed = await import('../src/app/api/mobile/stories/route.ts')
const detail = await import('../src/app/api/mobile/stories/[id]/route.ts')
const follow = await import('../src/app/api/mobile/stories/[id]/follow/route.ts')
mock.deregister()

test('follow is idempotent, private and limited to published stories', async () => {
  const follows = []
  let published = true
  globalThis.storyTestPayload = {
    auth: async ({ headers }) => ({
      user: headers.has('authorization')
        ? { collection: 'app-users', id: headers.get('authorization') }
        : null,
    }),
    find: async ({ collection, where }) => {
      if (collection === 'story-follows')
        return { docs: follows.filter((f) => f.user === where.user.equals) }
      assert.equal(where.status.equals, 'published')
      return { docs: published ? [story] : [] }
    },
    count: async ({ where }) => ({
      totalDocs: follows.filter(
        (f) => f.user === where.user.equals && f.story === where.story.equals,
      ).length,
    }),
    create: async ({ data }) => follows.push(data),
    delete: async ({ where }) => {
      const index = follows.findIndex(
        (f) => f.user === where.user.equals && f.story === where.story.equals,
      )
      if (index >= 0) follows.splice(index, 1)
    },
  }
  const ctx = { params: Promise.resolve({ id }) }
  const request = (user) =>
    new Request('http://localhost/api/mobile/stories?following=true', {
      headers: user ? { authorization: user } : {},
    })
  const a = request('a'),
    b = request('b')
  assert.equal((await feed.GET(request())).status, 401)
  assert.equal((await follow.PUT(request(), ctx)).status, 401)
  await follow.PUT(a, ctx)
  await follow.PUT(a, ctx)
  assert.equal(follows.length, 1)
  assert.equal((await (await follow.GET(b, ctx)).json()).following, false)
  assert.equal((await (await feed.GET(b)).json()).docs.length, 0)
  await follow.DELETE(b, ctx)
  assert.equal((await (await feed.GET(a)).json()).docs.length, 1)
  published = false
  assert.equal((await detail.GET(a, ctx)).status, 404)
  assert.equal((await follow.PUT(b, ctx)).status, 404)
  assert.equal((await (await feed.GET(a)).json()).docs.length, 0)
  await follow.DELETE(a, ctx)
  assert.equal(follows.length, 0)
  delete globalThis.storyTestPayload
})
