import { APIError, type CollectionBeforeChangeHook, type CollectionConfig, type Field, type FieldAccess, type Where } from 'payload'
import { active, articleActions, articles, can, isAdmin, isStaff } from './access'

const live = ['news-items', 'quizzes', 'categories']

export function collectionAccess(slug: string): NonNullable<CollectionConfig['access']> {
  if (slug === 'users') return {}
  if (articles.includes(slug)) {
    return {
      read: slug === 'knapps' || slug === 'current-affairs'
        ? ({ req }) => active(req.user) || { status: { equals: 'published' } }
        : isStaff,
      create: ({ req }) => can(req.user, 'createDraft'),
      update: ({ req: { user } }) => {
        if (!active(user)) return false
        if (user.role === 'admin') return true
        const or: Where[] = []
        if (can(user, 'editAny')) or.push({ status: { in: ['draft', 'in_review'] } })
        if (can(user, 'editOwn')) or.push({ and: [
          { author: { equals: user.id } }, { status: { equals: 'draft' } },
        ] })
        if (can(user, 'review')) or.push({ status: { equals: 'in_review' } })
        if (can(user, 'publish')) or.push(
          { status: { equals: 'published' } },
          { and: [{ status: { equals: 'in_review' } }, { reviewDecision: { equals: 'approved' } }] },
        )
        return or.length ? { or } : false
      },
      delete: ({ req }) => can(req.user, 'deleteContent'),
    }
  }
  if (live.includes(slug) || slug === 'media') {
    return {
      read: () => true,
      create: ({ req }) => can(req.user, slug === 'media' ? 'upload' : 'live'),
      update: ({ req }) => can(req.user, slug === 'media' ? 'editMedia' : 'live'),
      delete: ({ req }) => can(req.user, 'deleteContent'),
    }
  }
  return {
    create: isAdmin, update: isAdmin, delete: isAdmin,
    read: ['app-users', 'bookmarks', 'reads', 'reading-progress', 'quiz-attempts', 'story-follows'].includes(slug)
      ? ({ req }) => can(req.user, 'learners')
      : isAdmin,
  }
}

export function editorialFields(slug: string, fields: Field[]): Field[] {
  if (!articles.includes(slug)) return fields
  const result: Field[] = fields.map((field) => ({ ...field }))
  if (!fields.some((field) => 'name' in field && field.name === 'author')) {
    result.push({ name: 'author', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } })
  }
  if (!fields.some((field) => 'name' in field && field.name === 'reviewer')) {
    result.push({ name: 'reviewer', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } })
  }
  const edit: FieldAccess = ({ req, doc }) => doc
    ? articleActions(req.user, doc).edit
    : can(req.user, 'editOwn') || can(req.user, 'editAny')
  const review: FieldAccess = ({ req, doc }) =>
    can(req.user, 'review') && (!doc || doc.status === 'in_review')
  for (const field of result) {
    if (!('name' in field) || field.type === 'ui') continue
    if (field.name === 'author') {
      field.access = { create: isAdmin, update: ({ req, doc }) => isAdmin({ req }) && (!doc || doc.status === 'draft') }
    } else if (field.name === 'reviewer') {
      field.access = { create: () => false, update: () => false }
      field.admin = { ...field.admin, readOnly: true }
    } else if (field.name === 'status' && field.type === 'select') {
      field.access = {
        ...field.access,
        update: ({ req, doc }) => {
          if (!doc) return can(req.user, 'editAny') || can(req.user, 'editOwn') || can(req.user, 'publish')
          const actions = articleActions(req.user, doc)
          return actions.edit || actions.reopen || actions.publish
        },
      }
      field.admin = {
        ...field.admin,
        description: 'Submit a draft for review. Only approved submissions can be published. Moving a live article to draft removes it from the public feed.',
      }
      field.filterOptions = ({ req, options, data }) => {
        if (!req.user) return options
        return options.filter((option) => {
          const value = typeof option === 'string' ? option : option.value
          if (value === data.status) return true
          if (value === 'published') return articleActions(req.user, data).publish
          if (value === 'in_review') return data.status !== 'published' &&
            (can(req.user, 'editOwn') || can(req.user, 'editAny'))
          return data.status !== 'in_review' || can(req.user, 'editAny')
        })
      }
    } else {
      field.access = { ...field.access, update: edit }
    }
  }
  const decisionAccess = { read: isStaff, create: () => false, update: review }
  result.push(
    {
      name: 'reviewDecision', type: 'select', label: 'Review decision',
      options: [{ label: 'Approved', value: 'approved' }, { label: 'Returned for changes', value: 'returned' }],
      admin: {
        position: 'sidebar',
        condition: (data, _, { operation }) => operation === 'update' &&
          (data.status === 'in_review' || Boolean(data.reviewDecision)),
        description: 'Save a decision separately from publishing. Returning an article sends it back to draft.',
      },
      access: decisionAccess,
    },
    {
      name: 'reviewNotes', type: 'textarea', label: 'Reviewer feedback', maxLength: 2000,
      admin: {
        position: 'sidebar',
        condition: (data) => data.status === 'in_review' || Boolean(data.reviewNotes),
        description: 'Explain any changes the author should make. Visible only to staff.',
      },
      access: decisionAccess,
    },
    {
      name: 'reviewedAt', type: 'date', label: 'Reviewed at',
      admin: { position: 'sidebar', readOnly: true, condition: (data) => Boolean(data.reviewedAt) },
      access: { read: isStaff, create: () => false, update: () => false },
    },
  )
  return result
}

function deny(): never {
  throw new APIError('You do not have permission for this editorial action.', 403)
}

function invalid(message: string): never {
  throw new APIError(message, 400)
}

const clearReview = { reviewDecision: null, reviewer: null, reviewNotes: null, reviewedAt: null }

export const guardArticle: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req, collection }) => {
  const user = req.user
  // Trusted imports and seeds use Payload's local API without a staff identity.
  if (!user) return data
  if (!active(user)) deny()

  const creating = operation === 'create'
  const previous = creating ? undefined : originalDoc.status
  const status = data.status ?? previous ?? 'draft'
  const decision = data.reviewDecision
  const actions = articleActions(user, originalDoc ?? {})

  if (previous === 'in_review' && decision && decision !== originalDoc.reviewDecision) {
    if (!actions.review || !['approved', 'returned'].includes(decision)) deny()
    if (status !== 'in_review') invalid('Save the review decision before changing publication status.')
    const notes = typeof data.reviewNotes === 'string' ? data.reviewNotes.trim() : ''
    if (decision === 'returned' && !notes) invalid('Add feedback before returning this article.')
    return {
      ...originalDoc,
      reviewDecision: decision, reviewer: user.id, reviewNotes: notes || null,
      reviewedAt: new Date().toISOString(),
      status: decision === 'returned' ? 'draft' : 'in_review',
    }
  }

  // Publish only the saved, approved version. Never merge content from a transition request.
  if (status === 'published' && previous !== 'published') {
    if (!can(user, 'publish')) deny()
    if (!actions.publish) invalid('Submit this draft and obtain approval before publishing.')
    return {
      ...originalDoc,
      status: 'published',
      ...(['knapps', 'current-affairs'].includes(collection.slug) && !originalDoc.publishedAt
        ? { publishedAt: new Date().toISOString() } : {}),
    }
  }
  if (previous === 'published' || previous === 'in_review') {
    if (status === 'draft' && actions.reopen) return { ...originalDoc, status: 'draft', ...clearReview }
    invalid(previous === 'published'
      ? 'Move this article to draft before editing. This will unpublish it.'
      : 'Choose a review decision or return the submission to draft before editing.')
  }

  if (creating ? !can(user, 'createDraft') : !actions.edit) deny()
  if (status !== 'draft' && status !== 'in_review') invalid('Choose Draft or In Review.')
  if (status === 'in_review' && !can(user, 'editOwn') && !can(user, 'editAny')) deny()
  if (creating) data.author = (user.role === 'admin' && data.author) || user.id
  else if (user.role !== 'admin') delete data.author
  for (const key of Object.keys(clearReview)) delete data[key]
  // Keep return feedback visible while the writer revises the draft.
  if (creating || status === 'in_review') Object.assign(data, clearReview)
  return { ...originalDoc, ...data, status }
}

export function editorialHooks(collection: CollectionConfig) {
  if (!articles.includes(collection.slug)) return collection.hooks
  return { ...collection.hooks, beforeChange: [guardArticle, ...(collection.hooks?.beforeChange ?? [])] }
}
