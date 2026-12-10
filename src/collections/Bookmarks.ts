import type { CollectionConfig } from 'payload'
import { isStaff } from '@/lib/access'
import { bookmarkSearchFields, exportBookmarks } from '@/lib/exportBookmarks'

const adminComponent = '@/components/admin/BookmarkAdmin'

export const Bookmarks: CollectionConfig = {
  slug: 'bookmarks',
  defaultSort: '-createdAt',
  admin: {
    group: 'App users',
    defaultColumns: ['user', 'itemType', 'itemId', 'createdAt'],
    listSearchableFields: bookmarkSearchFields,
    components: {
      Description: `${adminComponent}#BookmarkListDescription`,
      edit: {
        SaveButton: `${adminComponent}#BookmarkSaveButton`,
      },
    },
  },
  access: { create: isStaff, read: isStaff, update: isStaff, delete: isStaff },
  endpoints: [exportBookmarks],
  indexes: [{ fields: ['user', 'itemType', 'itemId'], unique: true }],
  fields: [
    {
      name: 'details',
      type: 'ui',
      admin: {
        disableListColumn: true,
        components: { Field: `${adminComponent}#BookmarkDetailsHeading` },
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'app-users',
      required: true,
      index: true,
      admin: { description: 'Choose the app user who owns this bookmark.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'itemType', type: 'select', options: ['knapp', 'news'], required: true },
        { name: 'itemId', type: 'text', required: true },
      ],
    },
  ],
}
