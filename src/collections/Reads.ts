import type { CollectionConfig } from 'payload'

// One row per (user, item) the user has opened. Used for the "Unread" tab.
export const Reads: CollectionConfig = {
  slug: 'reads',
  admin: {
    hidden: true,
    group: 'App users',
    defaultColumns: ['user', 'itemType', 'itemId', 'createdAt'],
  },
  indexes: [{ fields: ['user', 'itemType', 'itemId'], unique: true }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'app-users', required: true, index: true },
    { name: 'itemType', type: 'select', options: ['knapp', 'current-affair'], required: true },
    { name: 'itemId', type: 'text', required: true },
  ],
}
