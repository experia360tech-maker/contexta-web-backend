import type { CollectionConfig } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    group: 'Management',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'icon', 'createdAt', 'updatedAt'],
  },
  access: { read: () => true },
  fields: [
    { name: 'name', type: 'text', required: true },
    // The mobile app uses this slug as the category "id", e.g. "business"
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'icon', type: 'text' },
  ],
}
