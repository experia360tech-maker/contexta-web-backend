import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff } from '@/lib/access'

const userCreateForm = '@/components/admin/UserCreateForm'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Management',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'status', 'updatedAt'],
    listSearchableFields: ['email', 'name'],
    description: 'Manage workspace members, admin roles, and account access across Contexta.',
  },
  auth: true,
  access: { read: isStaff, create: isAdmin, delete: isAdmin, update: isStaff },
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
      type: 'select',
      defaultValue: 'writer',
      admin: { className: 'user-create-role' },
      required: true,
      options: ['admin', 'editor', 'reviewer', 'writer'],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      admin: { components: { Field: `${userCreateForm}#UserStatusField` } },
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Locked', value: 'locked' },
      ],
    },
  ],
}
