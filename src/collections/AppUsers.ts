import type { CollectionConfig } from 'payload'
import { isStaff } from '@/lib/access'

export const AppUsers: CollectionConfig = {
  slug: 'app-users',
  admin: { useAsTitle: 'email', group: 'App users', defaultColumns: ['email', 'name', 'createdAt', 'updatedAt'] },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30, // app login lasts 30 days
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // 10 minutes
  },
  access: { create: isStaff, read: isStaff, update: isStaff, delete: isStaff },
  fields: [{ name: 'name', type: 'text' }],
}
