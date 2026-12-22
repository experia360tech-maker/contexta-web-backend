import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import test from 'node:test'
import { publicationErrors, validSource, viewDetail, viewSummary } from '../src/lib/view360.ts'

const id = '1234567890abcdef12345678'
const citation = { sourceName: 'Example', sourceUrl: 'https://example.org' }
const topic = {
  id,
  status: 'published',
  language: 'en',
  title: 'Bus routes',
  summary: 'A new route',
  facts: [{ claim: 'One route', ...citation }],
  perspectives: ['Residents', 'Transit authority'].map((voice) => ({
    voice,
    role: 'community',
    stance: 'mixed',
    argument: 'Test',
    ...citation,
  })),
  knapps: ['broken', { id: 'private', title: 'Private', status: 'draft' }],
  stories: [{ id: 'story', title: 'Timeline', status: 'published' }],
  news: [{ id: 'n', headline: 'Route map', url: 'https://example.org/news' }],
}

test('drafts can be incomplete, publication requires a fact and two distinct voices', () => {
  assert.deepEqual(publicationErrors({ status: 'draft' }), [])
  assert.equal(publicationErrors({ status: 'published' }).length, 2)
  assert.deepEqual(publicationErrors(topic), [])
  assert.equal(
    publicationErrors({ ...topic, perspectives: [{ voice: 'Group' }, { voice: ' group ' }] })
      .length,
    1,
  )
  assert.ok(validSource(citation.sourceUrl))
  for (const value of [
    '',
    'http://example.org',
    'javascript:alert(1)',
    'https://name:password@example.org',
  ])
    assert.equal(validSource(value), false)
})
test('list omits detail and linked records, detail omits drafts and stale links', () => {
  const summary = viewSummary(topic)
  assert.equal(summary.perspectiveCount, 2)
  assert.ok(!('perspectives' in summary))
  const detail = viewDetail(topic)
  assert.deepEqual(
    detail.links.map((l) => l.itemType),
    ['news', 'story'],
  )
  assert.doesNotMatch(JSON.stringify(detail), /private|broken/)
  assert.equal(detail.facts[0].sourceUrl, citation.sourceUrl)
  assert.deepEqual(detail.impacts, [])
})
const hook = registerHooks({
  resolve(name, ctx, next) {
    if (name === '@payload-config') throw Error('Unexpected database access')
    if (name === '@/lib/client')
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            'export const getClient=async()=>globalThis.view360Test,json=(v,status=200)=>Response.json(v,{status}),intParam=(s,f)=>Number(s)||f',
          ),
        shortCircuit: true,
      }
    return next(name, ctx)
  },
})
const list = await import('../src/app/api/mobile/views-360/route.ts')
const detail = await import('../src/app/api/mobile/views-360/[id]/route.ts')
hook.deregister()
test('mobile discovery validates filters and only returns published content', async () => {
  let visible = false
  globalThis.view360Test = {
    count: async ({ where, collection }) => {
      assert.equal(collection, 'stories')
      assert.equal(where.status.equals, 'published')
      return { totalDocs: Number(visible) }
    },
    find: async ({ where, collection, depth }) => {
      assert.equal(collection, 'views-360')
      assert.equal(where.status.equals, 'published')
      if (depth === 0) {
        assert.deepEqual(where.stories.in, [id])
        assert.equal(where.language.equals, 'en')
      }
      return { docs: visible ? [topic] : [], totalDocs: Number(visible) }
    },
  }
  const get = (q) => list.GET(new Request('http://localhost/?' + q))
  for (const q of [
    'language=fr',
    'itemType=knapp',
    'itemId=' + id,
    'itemType=constructor&itemId=' + id,
  ])
    assert.equal((await get(q)).status, 400)
  const query = 'language=en&itemType=story&itemId=' + id
  const ctx = { params: Promise.resolve({ id }) }
  assert.deepEqual((await (await get(query)).json()).docs, [])
  assert.equal((await detail.GET(null, ctx)).status, 404)
  visible = true
  assert.equal((await (await get(query)).json()).docs[0].id, id)
  assert.equal((await (await detail.GET(null, ctx)).json()).links.length, 2)
  delete globalThis.view360Test
})
