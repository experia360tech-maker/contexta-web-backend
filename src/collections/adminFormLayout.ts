import type { Field } from 'payload'

const layouts: Record<string, { primary: string; secondary: string; sidebar: string[] }> = {
  'app-users': {
    primary: 'Account Credentials',
    secondary: 'Profile',
    sidebar: ['name'],
  },
  bookmarks: {
    primary: 'Bookmark Owner',
    secondary: 'Saved Item',
    sidebar: ['itemType', 'itemId'],
  },
  categories: {
    primary: 'Category Details',
    secondary: 'URL & Icon',
    sidebar: ['slug', 'icon'],
  },
  'views-360': {
    primary: 'Facts, perspectives & impact',
    secondary: 'Publishing & related content',
    sidebar: ['language', 'status', 'knapps', 'news', 'currentAffairs', 'stories'],
  },
  stories: {
    primary: 'Story & Events',
    secondary: 'Publishing',
    sidebar: ['language', 'status'],
  },
  knapps: {
    primary: 'Content & References',
    secondary: 'Publishing & Ownership',
    sidebar: ['category', 'status', 'publishedAt', 'author', 'reviewer', 'readTimeMin'],
  },
  media: {
    primary: 'Media File',
    secondary: 'Accessibility',
    sidebar: ['alt'],
  },
  'news-items': {
    primary: 'Article Content',
    secondary: 'Source & Publishing',
    sidebar: ['source', 'url', 'category', 'publishedAt'],
  },
  'quiz-attempts': {
    primary: 'Attempt Details',
    secondary: 'Score',
    sidebar: ['score', 'total'],
  },
  quizzes: {
    primary: 'Quiz & Questions',
    secondary: 'Linked Knapp',
    sidebar: ['knapp'],
  },
}

function cardHeading(name: string, title: string, position?: 'sidebar'): Field {
  return {
    name,
    type: 'ui',
    admin: {
      position,
      disableListColumn: true,
      components: {
        Field: {
          path: '@/components/admin/CollectionFormHeading',
          clientProps: { title, primary: position !== 'sidebar' },
        },
      },
    },
  }
}

export function applyAdminFormLayout(slug: string, fields: Field[]): Field[] {
  const layout = layouts[slug]
  if (!layout) return fields

  return [
    cardHeading('formPrimaryHeading', layout.primary),
    cardHeading('formSecondaryHeading', layout.secondary, 'sidebar'),
    ...fields.map((field): Field => {
      if (!('name' in field) || !layout.sidebar.includes(field.name)) return field
      return { ...field, admin: { ...field.admin, position: 'sidebar' } } as Field
    }),
  ]
}
