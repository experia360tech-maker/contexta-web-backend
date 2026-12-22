import type { CollectionConfig } from 'payload'

// Where each user stopped reading. Powers the "Continue reading" card on the home screen.
export const ReadingProgress: CollectionConfig = {
  slug: 'reading-progress',
  admin: {
    hidden: true,
    group: 'App users',
    defaultColumns: ['user', 'itemType', 'itemId', 'tab', 'completed', 'updatedAt'],
  },
  indexes: [{ fields: ['user', 'itemType', 'itemId'], unique: true }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'app-users', required: true, index: true },
    { name: 'itemType', type: 'select', options: ['knapp', 'current-affair'], required: true },
    { name: 'itemId', type: 'text', required: true },
    { name: 'tab', type: 'select', options: ['what', 'why', 'when', 'where', 'who', 'how'] },
    { name: 'scrollPercent', type: 'number', min: 0, max: 100, defaultValue: 0 },
    { name: 'completed', type: 'checkbox', defaultValue: false },
  ],
}
