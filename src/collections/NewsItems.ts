import { newsLanguageFilter, newsLanguages } from '@/lib/news/language'
import type { CollectionConfig } from 'payload'

export const NewsItems: CollectionConfig = {
  defaultSort: '-publishedAt',
  slug: 'news-items',
  admin: {
    group: 'Content',
    baseListFilter: ({ req }) => newsLanguageFilter(req.query.newsLanguage),
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'language', 'snippet', 'source', 'url', 'imageUrl', 'category', 'publishedAt', 'createdAt', 'updatedAt'],
  },
  access: { read: () => true },
  indexes: [{ fields: ['url'], unique: true }], // the same story is never saved twice
  fields: [
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'en',
      index: true,
      options: newsLanguages,
    },
    { name: 'headline', admin: { components: { Cell: '@/components/admin/NewsHeadline' } }, type: 'text', required: true },
    { name: 'snippet', type: 'textarea' },
    { name: 'source', type: 'text', required: true },
    { name: 'url', type: 'text', required: true },
    { name: 'imageUrl', type: 'text' },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
    { name: 'publishedAt', type: 'date', required: true },
  ],
}
