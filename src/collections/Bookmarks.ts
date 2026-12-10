import type { CollectionConfig } from 'payload'
import { isStaff } from '@/lib/access'

export const Bookmarks: CollectionConfig = {
  slug: 'bookmarks',
  admin: { group: 'App users', defaultColumns: ['user', 'itemType', 'itemId', 'createdAt'] },
  access: { create: isStaff, read: isStaff, update: isStaff, delete: isStaff },
  indexes: [{ fields: ['user', 'itemType', 'itemId'], unique: true }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'app-users', required: true, index: true },
    { name: 'itemType', type: 'select', options: ['knapp', 'news'], required: true },
    { name: 'itemId', type: 'text', required: true },
  ],
}
