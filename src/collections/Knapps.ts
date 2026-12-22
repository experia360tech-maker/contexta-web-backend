import type { CollectionConfig } from 'payload'

export const Knapps: CollectionConfig = {
  slug: 'knapps',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: [
      'title',
      'category',
      'image',
      'imageUrl',
      'summary',
      'readTimeMin',
      'what',
      'why',
      'when',
      'where',
      'who',
      'how',
      'references',
      'related',
      'status',
      'publishedAt',
      'author',
      'reviewer',
      'createdAt',
      'updatedAt',
    ],
  },
  access: {
    // Logged-in editorial users see everything; the public only sees published Knapps.
    // read: ({ req }) => (req.user ? true : { status: { equals: 'published' } }),
    read: ({ req }) =>
      req.user?.collection === 'users' ? true : { status: { equals: 'published' } },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'imageUrl',
      type: 'text',
      admin: { description: 'External image URL (used by dummy data)' },
    },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'readTimeMin', type: 'number' },
    { name: 'what', type: 'textarea', required: true },
    { name: 'why', type: 'textarea', required: true },
    { name: 'when', type: 'textarea' },
    { name: 'where', type: 'textarea' },
    { name: 'who', type: 'textarea' },
    { name: 'how', type: 'textarea' },
    {
      name: 'references',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'related', type: 'relationship', relationTo: 'knapps', hasMany: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      required: true,
      options: ['draft', 'in_review', 'published'],
    },
    { name: 'publishedAt', type: 'date' },
    { name: 'author', type: 'relationship', relationTo: 'users' },
    { name: 'reviewer', type: 'relationship', relationTo: 'users' },
  ],
}
