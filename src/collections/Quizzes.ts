import type { CollectionConfig } from 'payload'

export const Quizzes: CollectionConfig = {
  slug: 'quizzes',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'knapp', 'questions', 'createdAt', 'updatedAt'] },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'knapp', type: 'relationship', relationTo: 'knapps' },
    {
      name: 'questions',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'text', type: 'text', required: true },
        {
          name: 'options',
          type: 'array',
          required: true,
          minRows: 2,
          maxRows: 6,
          fields: [{ name: 'option', type: 'text', required: true }],
        },
        { name: 'correctIndex', type: 'number', required: true, min: 0 },
        { name: 'explanation', type: 'textarea' },
      ],
    },
  ],
}
