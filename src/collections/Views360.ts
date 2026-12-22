import { ValidationError, type CollectionConfig, type Field } from 'payload'
import { newsLanguages } from '../lib/news/language'
import { publicationErrors, validSource } from '../lib/view360'

const citation = (): Field[] => [
  { name: 'sourceName', type: 'text', required: true, label: 'Source or publisher' },
  {
    name: 'sourceUrl',
    type: 'text',
    required: true,
    label: 'Source URL',
    validate: (value: string | null | undefined) =>
      validSource(value) || 'Enter a valid HTTPS source link.',
  },
]

export const Views360: CollectionConfig = {
  slug: 'views-360',
  typescript: { interface: 'View360' },
  labels: { singular: '360° View', plural: '360° Views' },
  defaultSort: '-updatedAt',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'status', 'updatedAt'],
    description:
      'Separate sourced facts from viewpoints. Publish with at least one fact and two distinct voices.',
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const errors = publicationErrors({ ...originalDoc, ...data })
        if (errors.length) throw new ValidationError({ collection: 'views-360', errors })
        return data
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Topic', type: 'text', required: true },
    { name: 'summary', label: 'Neutral overview', type: 'textarea', required: true },
    {
      name: 'facts',
      label: 'Verified facts',
      type: 'array',
      admin: { description: 'Check each claim against its source before publishing.' },
      fields: [{ name: 'claim', type: 'textarea', required: true }, ...citation()],
    },
    {
      name: 'perspectives',
      type: 'array',
      fields: [
        { name: 'voice', label: 'Person, group or institution', type: 'text', required: true },
        {
          name: 'role',
          type: 'select',
          required: true,
          options: ['government', 'opposition', 'expert', 'community', 'other'],
        },
        {
          name: 'stance',
          type: 'select',
          required: true,
          options: ['supporting', 'opposing', 'mixed', 'neutral'],
        },
        { name: 'argument', label: 'Viewpoint and reasoning', type: 'textarea', required: true },
        ...citation(),
      ],
    },
    {
      name: 'impacts',
      type: 'array',
      fields: [
        {
          name: 'area',
          type: 'select',
          required: true,
          options: ['economic', 'social', 'environmental', 'other'],
        },
        { name: 'analysis', type: 'textarea', required: true },
        ...citation(),
      ],
    },
    { name: 'openQuestions', type: 'textarea', label: 'What remains uncertain' },
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'en',
      options: newsLanguages,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: ['draft', 'in_review', 'published'],
      index: true,
    },
    {
      name: 'knapps',
      type: 'relationship',
      relationTo: 'knapps',
      hasMany: true,
      filterOptions: { status: { equals: 'published' } },
    },
    { name: 'news', type: 'relationship', relationTo: 'news-items', hasMany: true },
    {
      name: 'currentAffairs',
      type: 'relationship',
      relationTo: 'current-affairs',
      hasMany: true,
      filterOptions: { status: { equals: 'published' } },
    },
    {
      name: 'stories',
      type: 'relationship',
      relationTo: 'stories',
      hasMany: true,
      filterOptions: { status: { equals: 'published' } },
    },
  ],
}
