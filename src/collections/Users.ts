import { APIError, type CollectionBeforeChangeHook, type CollectionConfig, type Condition, type FieldAccess } from 'payload'
import { adminField, isAdmin, isStaff, permissions } from '@/lib/access'

const userCreateForm = '@/components/admin/UserCreateForm'

const manageOther: FieldAccess = ({ req, id, doc }) =>
  isAdmin({ req }) && req.user?.id !== (id ?? doc?.id)

function requireUnlocked(status: unknown) {
  if (status === 'locked') throw new APIError('Account locked. Contact an administrator.', 403)
}

function sameOptions(left: unknown, right: unknown) {
  const a = new Set(Array.isArray(left) ? left : [])
  const b = new Set(Array.isArray(right) ? right : [])
  return a.size === b.size && [...a].every((value) => b.has(value))
}

const protectStaffAccess: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update') return data
  const changed = ['role', 'status', 'grants', 'restrictions'].some((field) => {
    if (data[field] === undefined) return false
    return field === 'role' || field === 'status'
      ? data[field] !== originalDoc[field]
      : !sameOptions(data[field], originalDoc[field])
  })

  // Service jobs without a signed-in user retain Payload's trusted local API access.
  if (changed && req.user && (!isAdmin({ req }) || req.user.id === originalDoc.id)) {
    throw new APIError('Only another active administrator can change staff access.', 403)
  }
  if (changed || originalDoc.status === 'locked') {
    // Store revocation with the account change so unlocking cannot revive old sessions.
    data.sessions = []
    data.resetPasswordToken = null
    data.resetPasswordExpiration = null
  }
  return data
}

const readOwnAccess: FieldAccess = ({ req, id }) =>
  isAdmin({ req }) || (isStaff({ req }) && req.user?.id === id)
const showOverrides: Condition = (data, _, { user }) =>
  user?.collection === 'users' && user.role === 'admin' && data.role !== 'admin'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Management',
    hidden: ({ user }) => user?.role !== 'admin',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'status', 'updatedAt'],
    listSearchableFields: ['email', 'name'],
    description: 'Manage workspace members, admin roles, and account access across Contexta.',
  },
  auth: { useSessions: true },
  access: {
    admin: isStaff,
    read: ({ req }) => isAdmin({ req }) || (isStaff({ req }) && { id: { equals: req.user!.id } }),
    update: ({ req }) => isAdmin({ req }) || (isStaff({ req }) && { id: { equals: req.user!.id } }),
    create: isAdmin,
    delete: ({ req, id }) => {
      if (!isAdmin({ req }) || !req.user) return false
      if (id != null) return id !== req.user.id
      return { id: { not_equals: req.user.id } }
    },
    unlock: isAdmin,
  },
  hooks: {
    beforeOperation: [({ operation, req }) => {
      if (operation === 'refresh' && req.user?.collection === 'users') requireUnlocked(req.user.status)
    }],
    beforeChange: [protectStaffAccess],
    beforeLogin: [({ user }) => {
      requireUnlocked(user.status)
      return user
    }],
    beforeValidate: [async ({ data, operation, originalDoc, req }) => {
      // Payload's password-reset operation validates the stored user without an originalDoc.
      if (operation === 'update' && !originalDoc) requireUnlocked(data?.status)
      if (data && operation === 'create' && !req.user &&
          !(await req.payload.count({ collection: 'users', req })).totalDocs) {
        data.role = 'admin'
        data.status = 'active'
      }
      return data
    }],
  },
  fields: [
    {
      name: 'profileHeading',
      type: 'ui',
      admin: {
        disableListColumn: true,
        components: { Field: `${userCreateForm}#UserProfileHeading` },
      },
    },
    { name: 'name', type: 'text', label: 'Full Name', admin: { className: 'user-create-name' } },
    {
      name: 'role',
      access: { update: manageOther },
      type: 'select',
      defaultValue: 'writer',
      admin: { className: 'user-create-role' },
      required: true,
      options: ['admin', 'editor', 'reviewer', 'writer'],
    },
    {
      name: 'status',
      access: { update: manageOther },
      type: 'select',
      defaultValue: 'active',
      admin: { components: { Field: `${userCreateForm}#UserStatusField` } },
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Locked', value: 'locked' },
      ],
    },
    ...(['grants', 'restrictions'] as const).map((name) => ({
      name,
      type: 'select' as const,
      hasMany: true as const,
      label: name === 'grants' ? 'Grant access' : 'Restrict access',
      options: Object.entries(permissions).map(([value, label]) => ({ label, value })),
      access: {
        read: readOwnAccess,
        create: adminField,
        update: manageOther,
      },
      admin: {
        className: 'user-permissions',
        condition: showOverrides,
        description: name === 'grants'
          ? 'Add permissions to this role. Leave empty to use role defaults.'
          : 'Remove permissions from this account. Restrictions take priority over grants.',
      },
    })),
  ],
}
