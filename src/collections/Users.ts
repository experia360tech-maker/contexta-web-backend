import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'status', 'updatedAt'],
    listSearchableFields: ['email', 'name'],
    description: 'Manage workspace members, admin roles, and account access across Contexta.',
  },
  auth: true,
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'writer',
      required: true,
      options: ['admin', 'editor', 'reviewer', 'writer'],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Locked', value: 'locked' },
      ],
    },
  ],
}
