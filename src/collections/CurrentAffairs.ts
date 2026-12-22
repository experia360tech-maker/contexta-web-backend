import type { CollectionConfig } from 'payload'

export const CurrentAffairs: CollectionConfig = {
  slug: 'current-affairs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'examCategory', 'subject', 'status', 'publishedAt'],
    group: 'Exam preparation',
  },
  access: {
    // read: ({ req }) => (req.user ? true : { status: { equals: 'published' } }),
    read: ({ req }) =>
      req.user?.collection === 'users' ? true : { status: { equals: 'published' } },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
    },
    {
      name: 'sourceName',
      type: 'text',
      required: true,
    },
    {
      name: 'sourceUrl',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'examCategory',
      type: 'select',
      required: true,
      defaultValue: 'both',
      options: [
        { label: 'UPSC', value: 'upsc' },
        { label: 'MPSC', value: 'mpsc' },
        { label: 'Both', value: 'both' },
      ],
    },
    {
      name: 'subject',
      type: 'select',
      required: true,
      options: [
        { label: 'History', value: 'history' },
        { label: 'Geography', value: 'geography' },
        { label: 'Polity', value: 'polity' },
        { label: 'Economy', value: 'economy' },
        { label: 'Science and Technology', value: 'science-tech' },
        { label: 'Environment', value: 'environment' },
        { label: 'International Relations', value: 'international-relations' },
        { label: 'Social Issues', value: 'social-issues' },
        { label: 'Governance', value: 'governance' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'introduction',
      type: 'textarea',
      required: true,
    },
    {
      name: 'background',
      type: 'textarea',
    },
    {
      name: 'importantFacts',
      type: 'array',
      fields: [{ name: 'fact', type: 'textarea', required: true }],
    },
    {
      name: 'governmentDecisions',
      type: 'textarea',
    },
    {
      name: 'impact',
      type: 'textarea',
    },
    {
      name: 'challenges',
      type: 'textarea',
    },
    {
      name: 'wayForward',
      type: 'textarea',
    },
    {
      name: 'prelimsRelevance',
      type: 'textarea',
    },
    {
      name: 'mainsRelevance',
      type: 'textarea',
    },
    {
      name: 'previousQuestions',
      type: 'array',
      label: 'Previous-year exam questions',
      admin: { description: 'Link a verified past paper to this topic. Include the official source URL.' },
      fields: [
        { name: 'exam', type: 'select', required: true, options: ['upsc', 'mpsc'] },
        { name: 'stage', type: 'select', required: true, options: ['prelims', 'mains'] },
        {
          name: 'year', type: 'number', required: true, min: 1900,
          validate: (value: number | null | undefined) =>
            typeof value === 'number' && Number.isInteger(value) && value >= 1900 && value <= new Date().getFullYear()
              ? true : 'Enter a valid past paper year.',
        },
        { name: 'question', type: 'textarea', required: true },
        {
          name: 'sourceUrl', type: 'text', required: true,
          validate: (value: string | null | undefined) =>
            value && URL.canParse(value) && new URL(value).protocol === 'https:' ? true : 'Enter an HTTPS source URL.',
        },
      ],
    },
    {
      name: 'keywords',
      type: 'array',
      fields: [{ name: 'keyword', type: 'text', required: true }],
    },
    {
      name: 'references',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In Review', value: 'in_review' },
        { label: 'Published', value: 'published' },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'reviewer',
      type: 'relationship',
      relationTo: 'users',
    },
  ],
}
