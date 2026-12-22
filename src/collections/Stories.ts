import type { CollectionConfig } from 'payload'
import { newsLanguages } from '../lib/news/language'

export const Stories: CollectionConfig = {
  slug: 'stories',
  labels: { singular: 'Story Timeline', plural: 'Story Timelines' },
  defaultSort: '-updatedAt',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'status', 'updatedAt'],
    description:
      'Connect developments across articles. Readers see published timelines in chronological order.',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'summary', type: 'textarea', required: true, label: 'How it started' },
    { name: 'whyItMatters', type: 'textarea', required: true },
    { name: 'whatNext', type: 'textarea', label: 'What to watch next' },
    {
      name: 'events',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Event', plural: 'Events' },
      fields: [
        {
          name: 'occurredAt',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        { name: 'headline', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        { name: 'news', type: 'relationship', relationTo: 'news-items' },
        {
          name: 'knapp',
          type: 'relationship',
          relationTo: 'knapps',
          filterOptions: { status: { equals: 'published' } },
        },
        {
          name: 'currentAffair',
          type: 'relationship',
          relationTo: 'current-affairs',
          filterOptions: { status: { equals: 'published' } },
        },
      ],
      admin: {
        description:
          'Event text is public when this story is published. Optional links appear only while their targets are available.',
      },
    },
    {
      name: 'language',
      type: 'select',
      options: newsLanguages,
      defaultValue: 'en',
      required: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      options: ['draft', 'in_review', 'published'],
      defaultValue: 'draft',
      required: true,
      index: true,
    },
  ],
  hooks: {
    afterDelete: [
      async ({ req, id }) => {
        await req.payload.delete({
          collection: 'story-follows',
          where: { story: { equals: id } },
          req,
        })
      },
    ],
  },
}

export const StoryFollows: CollectionConfig = {
  slug: 'story-follows',
  admin: { hidden: true },
  indexes: [{ fields: ['user', 'story'], unique: true }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'app-users', required: true, index: true },
    { name: 'story', type: 'relationship', relationTo: 'stories', required: true, index: true },
  ],
}
