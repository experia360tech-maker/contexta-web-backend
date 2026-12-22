import type { FieldAccess, PayloadRequest } from 'payload'

export const permissions = {
  createDraft: 'Create drafts',
  editOwn: 'Edit and submit own drafts',
  editAny: 'Edit any draft and reopen submissions',
  review: 'Approve or return submitted articles',
  publish: 'Publish approved articles and unpublish to draft',
  live: 'Create and edit live news, quizzes and categories',
  upload: 'Upload media',
  editMedia: 'Edit or replace media',
  deleteContent: 'Delete articles, live content and media',
  learners: 'View learner data, reports and bookmark exports',
}

type Permission = keyof typeof permissions
type Actor = {
  collection?: string
  id: string | number
  role?: string
  status?: string
  grants?: string[] | null
  restrictions?: string[] | null
}
const defaults: Record<string, Permission[]> = {
  editor: ['createDraft', 'editOwn', 'editAny', 'publish', 'live', 'upload', 'editMedia'],
  reviewer: ['review'],
  writer: ['createDraft', 'editOwn', 'upload'],
}

export function active(user?: Actor | null): user is Actor & { collection: 'users' } {
  return user?.collection === 'users' && user.status !== 'locked' &&
    (user.role === 'admin' || Object.hasOwn(defaults, user.role ?? ''))
}

export function can(user: Actor | null | undefined, permission: Permission) {
  if (!active(user)) return false
  if (user.role === 'admin') return true
  if (user.restrictions?.includes(permission)) return false
  return Boolean(user.grants?.includes(permission) || defaults[user.role!].includes(permission))
}

type RequestArgs = { req: Pick<PayloadRequest, 'user'> }
export const isStaff = ({ req }: RequestArgs) => active(req.user)
export const isAdmin = ({ req }: RequestArgs) => active(req.user) && req.user.role === 'admin'
export const adminField: FieldAccess = isAdmin

export const articles = ['knapps', 'current-affairs', 'stories', 'views-360']

// Match the original document, never the values currently being edited in a form.
export function articleActions(user: Actor | null | undefined, doc: Record<string, unknown>) {
  const author = doc.author
  const owner = author && typeof author === 'object' && 'id' in author ? author.id : author
  const submitted = doc.status === 'in_review'
  const draft = doc.status === 'draft'
  const edit = draft && (can(user, 'editAny') || (owner === user?.id && can(user, 'editOwn')))
  return {
    edit,
    review: submitted && can(user, 'review'),
    publish: submitted && doc.reviewDecision === 'approved' && can(user, 'publish'),
    reopen: (submitted && can(user, 'editAny')) ||
      (doc.status === 'published' && can(user, 'publish')),
  }
}
