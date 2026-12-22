import { test } from 'node:test'
import assert from 'node:assert/strict'
import { can, permissions } from '../src/lib/access.ts'
import { collectionAccess, guardArticle } from '../src/lib/editorialAccess.ts'
import { Users } from '../src/collections/Users.ts'

const staff = (role, extras = {}) => ({ id: 'me', collection: 'users', role, status: 'active', ...extras })
const args = (user) => ({ req: { user } })
const change = (user, data, originalDoc) => guardArticle({
  ...args(user), collection: { slug: 'knapps' }, operation: originalDoc ? 'update' : 'create',
  originalDoc, data,
})
const writer = staff('writer')
const reviewer = staff('reviewer')
const editor = staff('editor')
const admin = staff('admin')
const own = { author: 'me', status: 'draft' }
const submitted = { ...own, status: 'in_review' }

test('locked, unknown, mobile and anonymous identities cannot use grants', () => {
  for (const user of [null, staff('unknown'), staff('admin', { status: 'locked' }), staff('admin', { collection: 'app-users' })]) {
    for (const key of Object.keys(permissions)) assert.equal(can(user, key), false)
    assert.equal(collectionAccess('knapps').update(args(user)), false)
    assert.equal(Users.access.admin(args(user)), false)
  }
  assert.throws(() => Users.hooks.beforeLogin[0]({ user: staff('writer', { status: 'locked' }) }))
})
test('account and role controls are protected', () => {
  assert.deepEqual(Users.access.update(args(writer)), { id: { equals: 'me' } })
  for (const name of ['role', 'status', 'grants', 'restrictions']) {
    const field = Users.fields.find(f => f.name === name)
    assert.equal(field.access.update(args(writer)), false)
    assert.equal(field.access.update(args(admin)), true)
  }
  assert.equal(Users.access.create(args(editor)), false)
  assert.equal(Users.access.delete({ ...args(admin), id: 'other' }), true)
  assert.equal(Users.access.delete({ ...args(admin), id: 'me' }), false)
  assert.deepEqual(Users.access.delete(args(admin)), { id: { not_equals: 'me' } })
})
test('writer ownership and submission limits apply to every article type', () => {
  for (const slug of ['knapps', 'stories', 'views-360', 'current-affairs']) {
    const access = collectionAccess(slug)
    assert.equal(access.create(args(writer)), true)
    assert.deepEqual(access.update(args(writer)), { or: [{ and: [
      { author: { equals: 'me' } }, { status: { equals: 'draft' } },
    ] }] })
    assert.equal(access.delete(args(writer)), false)
  }
  assert.equal(change(writer, { author: 'other' }).author, 'me')
  assert.equal(change(writer, { status: 'in_review' }, own).status, 'in_review')
  assert.throws(() => change(writer, {}, { ...own, author: 'other' }))
  assert.throws(() => change(writer, {}, submitted))
  assert.throws(() => change(writer, { status: 'published' }, own))
  assert.throws(() => change(writer, { status: 'published' }))
})
test('review decisions never apply simultaneous content or publication changes', () => {
  const submission = { ...submitted, title: 'Saved text' }
  const approved = change(reviewer, { reviewDecision: 'approved', title: 'edit' }, submission)
  assert.equal(approved.title, submission.title)
  assert.equal(approved.reviewer, reviewer.id)
  assert.ok(Date.parse(approved.reviewedAt))
  assert.equal(approved.status, 'in_review')
  assert.throws(() => change(reviewer, { reviewDecision: 'approved', status: 'published' }, submitted))
  assert.throws(() => change(reviewer, { title: 'edit' }, submitted))
  assert.throws(() => change(reviewer, { reviewDecision: 'approved' }, own))
  const published = change(editor, { status: 'published', title: 'changed' }, approved)
  assert.equal(published.status, 'published')
  assert.equal(published.title, submission.title)
  assert.ok(Date.parse(published.publishedAt))
  assert.throws(() => change(editor, { title: 'edit' }, published))
  const reopened = change(editor, { status: 'draft' }, published)
  assert.equal(reopened.reviewDecision, null)
  assert.throws(() => change(editor, { status: 'published' }, reopened))
})
test('all four collections require saved approval, including for admins', () => {
  for (const slug of ['knapps', 'current-affairs', 'stories', 'views-360']) {
    for (const user of [editor, admin]) {
      for (const originalDoc of [undefined, own, submitted]) {
        assert.throws(() => guardArticle({
          ...args(user), originalDoc, collection: { slug }, operation: originalDoc ? 'update' : 'create',
          data: { status: 'published', reviewDecision: 'approved' },
        }))
      }
    }
  }
})
test('return feedback remains on drafts and is cleared on resubmission', () => {
  assert.throws(() => change(reviewer, { reviewDecision: 'returned', reviewNotes: '  ' }, submitted))
  const returned = change(reviewer, { reviewDecision: 'returned', reviewNotes: 'Add sources' }, submitted)
  assert.equal(returned.status, 'draft')
  const revised = change(writer, { title: 'Updated', reviewDecision: 'approved', reviewNotes: 'forged' }, returned)
  assert.equal(revised.reviewNotes, 'Add sources')
  assert.equal(revised.reviewDecision, 'returned')
  const resubmitted = change(writer, { status: 'in_review' }, revised)
  for (const key of ['reviewDecision', 'reviewNotes', 'reviewedAt', 'reviewer']) assert.equal(resubmitted[key], null)
  assert.throws(() => change(editor, { status: 'published' }, resubmitted))
})
test('custom grants, restrictions and admin defaults', () => {
  const limited = staff('editor', { grants: ['publish'], restrictions: ['publish'] })
  assert.throws(() => change(limited, { status: 'published' }, submitted))
  assert.throws(() => change(limited, {}, { status: 'published' }))
  for (const slug of ['news-items', 'categories', 'quizzes']) {
    assert.equal(collectionAccess(slug).create(args(writer)), false)
    assert.equal(collectionAccess(slug).update(args(staff('writer', { grants: ['live'] }))), true)
    assert.equal(collectionAccess(slug).update(args(editor)), true)
  }
  for (const key of Object.keys(permissions)) assert.equal(can(admin, key), true)
  assert.equal(collectionAccess('media').create(args(writer)), true)
  assert.equal(collectionAccess('media').update(args(writer)), false)
  assert.equal(collectionAccess('app-users').read(args(writer)), false)
  assert.equal(collectionAccess('app-users').read(args(staff('writer', { grants: ['learners'] }))), true)
  assert.equal(collectionAccess('app-users').update(args(editor)), false)
  assert.deepEqual(collectionAccess('knapps').read(args(null)), { status: { equals: 'published' } })
})

test('registered Payload collections enforce the policy and retain publication validation', async () => {
  const { default: config } = await import('../src/payload.config.ts')
  const { collections } = await config
  const lookup = slug => collections.find(c => c.slug === slug)
  for (const slug of ['knapps', 'stories', 'views-360', 'current-affairs']) {
    const article = lookup(slug)
    assert.ok(article.fields.some(f => f.name === 'author'))
    assert.ok(article.fields.some(f => f.name === 'reviewDecision'))
    assert.ok(article.hooks.beforeChange.includes(guardArticle))
    assert.equal(article.access.create(args(reviewer)), false)
  }
  assert.ok(lookup('views-360').hooks.beforeChange.length >= 2)
  for (const slug of ['app-users', 'bookmarks', 'story-follows', 'reads', 'reading-progress', 'quiz-attempts']) {
    assert.equal(lookup(slug).access.read(args(editor)), false)
    assert.equal(lookup(slug).access.update(args(writer)), false)
    assert.equal(lookup(slug).access.delete(args(admin)), true)
  }
  assert.equal(lookup('users').access.create(args(writer)), false)
})

test('admin visibility and override controls match the signed-in account', () => {
  assert.equal(Users.admin.hidden({ user: writer }), true)
  assert.equal(Users.admin.hidden({ user: admin }), false)
  for (const field of Users.fields.filter(f => ['grants', 'restrictions'].includes(f.name))) {
    assert.equal(field.admin.condition(writer, {}, { user: admin }), true)
    assert.equal(field.admin.condition(writer, {}, { user: writer }), false)
    assert.equal(field.admin.condition(admin, {}, { user: admin }), false)
    assert.equal(field.access.read({ ...args(writer), id: 'other' }), false)
    assert.equal(field.access.read({ ...args(writer), id: 'me' }), true)
  }
})

test('article forms and list actions use ownership, status and custom access', async () => {
  const { articleActions } = await import('../src/lib/access.ts')
  const { editorialFields } = await import('../src/lib/editorialAccess.ts')
  const fields = editorialFields('knapps', [
    { name: 'title', type: 'text' },
    { name: 'status', type: 'select', options: ['draft', 'in_review', 'published'] },
  ])
  const [title, status, author] = fields
  const decision = fields.find(field => field.name === 'reviewDecision')
  const options = user => status.filterOptions({ ...args(user), options: status.options, data: own })
  assert.deepEqual(options(writer), ['draft', 'in_review'])
  assert.deepEqual(options(editor), options(writer))
  const approved = { ...submitted, reviewDecision: 'approved' }
  assert.equal(articleActions(editor, submitted).publish, false)
  assert.equal(articleActions(editor, approved).publish, true)
  assert.deepEqual(status.filterOptions({ ...args(editor), options: status.options, data: approved }), status.options)
  assert.deepEqual(options(staff('editor', { restrictions: ['publish'] })), options(writer))
  assert.equal(author.access.update(args(writer)), false)
  assert.equal(decision.access.update(args(reviewer)), true)
  assert.equal(decision.access.update(args(writer)), false)
  assert.equal(status.access.update({ ...args(reviewer), doc: submitted }), false)
  assert.equal(articleActions(reviewer, submitted).review, true)
  assert.equal(articleActions(reviewer, own).review, false)
  for (const [user, doc, expected] of [
    [writer, own, true], [writer, { ...own, author: { id: 'other' } }, false],
    [writer, submitted, false], [reviewer, submitted, false], [editor, submitted, false],
    [staff('writer', { grants: ['editAny'] }), submitted, false],
    [staff('editor', { restrictions: ['publish'] }), { status: 'published' }, false],
  ]) {
    assert.equal(articleActions(user, doc).edit, expected)
    assert.equal(title.access.update({ ...args(user), doc }), expected)
  }
})

test('locked staff cannot refresh, sign in, or complete password resets', async () => {
  const locked = staff('admin', { status: 'locked' })
  const hooks = Users.hooks
  assert.equal(Users.auth.useSessions, true)
  assert.throws(() => hooks.beforeLogin[0]({ user: locked }), { status: 403 })
  assert.throws(() => hooks.beforeOperation[0]({ ...args(locked), operation: 'refresh' }), { status: 403 })
  await assert.rejects(hooks.beforeValidate[0]({
    ...args(null), operation: 'update', data: locked,
  }), { status: 403 })
  assert.equal(hooks.beforeLogin[0]({ user: writer }), writer)
})

test('access changes revoke every session and outstanding reset link in the same write', () => {
  const save = Users.hooks.beforeChange[0]
  const originalDoc = staff('writer', { id: 'other', grants: ['live', 'review'] })
  for (const data of [
    { role: 'reviewer' }, { status: 'locked' }, { grants: [] }, { restrictions: ['upload'] },
  ]) {
    const next = save({ ...args(admin), originalDoc, operation: 'update', data: {
      ...data, sessions: [{ id: 'old' }], resetPasswordToken: 'old', resetPasswordExpiration: 'old',
    } })
    assert.deepEqual(next.sessions, [])
    assert.equal(next.resetPasswordToken, null)
    assert.equal(next.resetPasswordExpiration, null)
  }
  const locked = { ...originalDoc, status: 'locked' }
  const unlocked = save({ ...args(admin), originalDoc: locked, operation: 'update', data: { status: 'active' } })
  assert.deepEqual(unlocked.sessions, [])
  const profile = { name: 'Updated', grants: ['review', 'live'], sessions: [{ id: 'current' }] }
  assert.deepEqual(save({ ...args(admin), originalDoc, operation: 'update', data: profile }).sessions, [{ id: 'current' }])
})

test('self-service cannot change protected fields, even for an admin', () => {
  for (const field of Users.fields.filter(f => ['role', 'status', 'grants', 'restrictions'].includes(f.name))) {
    assert.equal(field.access.update({ ...args(admin), id: admin.id }), false)
    assert.equal(field.access.update({ ...args(admin), id: 'other' }), true)
  }
  for (const user of [writer, admin, staff('admin', { status: 'locked' })]) {
    assert.throws(() => Users.hooks.beforeChange[0]({
      ...args(user), operation: 'update', originalDoc: user, data: { role: 'editor' },
    }), { status: 403 })
  }
})
