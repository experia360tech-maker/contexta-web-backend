import { examGoals, examStages, examSubjects } from '../lib/examOptions'
import type { CollectionConfig } from 'payload'
import { isStaff } from '@/lib/access'

export const AppUsers: CollectionConfig = {
  slug: 'app-users',
  admin: {
    hidden: true,
    useAsTitle: 'email',
    group: 'App users',
    defaultColumns: ['email', 'name', 'createdAt', 'updatedAt'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30, // app login lasts 30 days
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // 10 minutes
  },
  access: { create: isStaff, read: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'examMode',
      type: 'group',
      fields: [
        { name: 'goal', type: 'select', options: [...examGoals] },
        { name: 'stage', type: 'select', options: [...examStages] },
        { name: 'subjects', type: 'select', hasMany: true, options: [...examSubjects] },
      ],
    },
    { name: 'lastLoginAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'lastDevice',
      type: 'group',
      admin: { readOnly: true, description: 'Sent by the mobile app at login / register' },
      fields: [
        { name: 'appVersion', type: 'text' },
        { name: 'deviceBrand', type: 'text' },
        { name: 'deviceManufacturer', type: 'text' },
        { name: 'deviceOs', type: 'text' },
        { name: 'deviceModel', type: 'text' },
        { name: 'deviceVersion', type: 'text' },
        { name: 'deviceSdkVersion', type: 'text' },
      ],
    },
  ],
}
