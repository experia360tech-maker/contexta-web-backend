import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: false,
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'width', 'height', 'createdAt', 'updatedAt'],
  },
  access: { read: () => true },
  upload: true, // Phase 1: local disk. Later: S3-compatible storage.
  fields: [{ name: 'alt', type: 'text' }],
}
