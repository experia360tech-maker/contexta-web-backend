import type { CollectionConfig } from 'payload'
import { isStaff } from '@/lib/access'

// One row per quiz attempt. Best score and attempt count are calculated from these rows.
export const QuizAttempts: CollectionConfig = {
  slug: 'quiz-attempts',
  admin: {
    hidden: true,
    group: 'App users',
    defaultColumns: ['user', 'quizId', 'score', 'total', 'createdAt', 'updatedAt'],
  },
  access: { create: isStaff, read: isStaff, update: isStaff, delete: isStaff },
  indexes: [{ fields: ['user', 'quizId'] }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'app-users', required: true, index: true },
    { name: 'quizId', type: 'text', required: true, admin: { description: 'Quiz id, or daily-YYYY-MM-DD' } },
    { name: 'score', type: 'number', required: true, min: 0 },
    { name: 'total', type: 'number', required: true, min: 1 },
  ],
}
