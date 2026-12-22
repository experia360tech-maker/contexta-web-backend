import type { CollectionConfig } from 'payload'

export const Quizzes: CollectionConfig = {
  slug: 'quizzes',
  admin: {
    group: 'Exam preparation',
    useAsTitle: 'title',
    defaultColumns: ['title', 'knapp', 'questions', 'createdAt', 'updatedAt'],
  },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'knapp', type: 'relationship', relationTo: 'knapps' },

    {
      name: 'examCategory',
      type: 'select',
      options: [
        { label: 'UPSC', value: 'upsc' },
        { label: 'MPSC', value: 'mpsc' },
        { label: 'Both', value: 'both' },
      ],
    },
    {
      name: 'subject',
      type: 'select',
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
        { label: 'Current Affairs', value: 'current-affairs' },
        { label: 'General Studies', value: 'general-studies' },
      ],
    },
    {
      name: 'examStage',
      type: 'select',
      options: ['prelims', 'mains', 'both'],
      defaultValue: 'both',
    },
    {
      name: 'difficulty',
      type: 'select',
      options: [
        { label: 'Easy', value: 'easy' },
        { label: 'Medium', value: 'medium' },
        { label: 'Hard', value: 'hard' },
      ],
    },
    { name: 'source', type: 'text' },
    {
      name: 'isDaily',
      type: 'checkbox',
      defaultValue: true,
    },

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
