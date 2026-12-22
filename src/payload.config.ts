import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, type CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { collectionAccess, editorialFields, editorialHooks } from './lib/editorialAccess'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Knapps } from './collections/Knapps'
import { Quizzes } from './collections/Quizzes'
import { NewsItems } from './collections/NewsItems'
import { AppUsers } from './collections/AppUsers'
import { Bookmarks } from './collections/Bookmarks'
import { QuizAttempts } from './collections/QuizAttempts'
import { CurrentAffairs } from './collections/CurrentAffairs'
import { applyAdminFormLayout } from './collections/adminFormLayout'
import { Views360 } from './collections/Views360'
import { Stories, StoryFollows } from './collections/Stories'
import { Reads } from './collections/Reads'
import { ReadingProgress } from './collections/ReadingProgress'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const collections: CollectionConfig[] = [
  // Payload displays navigation groups and their links in registration order.
  Knapps,
  NewsItems,
  Stories,
  Views360,
  CurrentAffairs,
  Quizzes,
  Categories,
  Users,
  Media,
  StoryFollows,
  AppUsers,
  Bookmarks,
  QuizAttempts,
  Reads,
  ReadingProgress,
]

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'light',
    components: {
      views: {
        dailyChallenge: {
          path: '/daily-challenge',
          exact: true,
          Component: '@/components/admin/ChallengeDashboard',
        },
        examMode: {
          path: '/exam-mode',
          exact: true,
          Component: '@/components/admin/ExamModeDashboard',
        },
      },
      beforeLogin: ['@/components/admin/BeforeLogin'],
      beforeDashboard: ['@/components/admin/DashboardStats'],
      beforeNav: ['@/components/admin/AdminNavBrand'],
      afterNav: ['@/components/admin/AdminNavFooter'],
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: collections.map((collection) => ({
    ...collection,
    access: { ...collection.access, ...collectionAccess(collection.slug) },
    hooks: editorialHooks(collection),
    fields: [
      ...applyAdminFormLayout(collection.slug, editorialFields(collection.slug, collection.fields)),
      {
        name: 'actions',
        label: 'Action',
        type: 'ui',
        admin: {
          components: { Cell: '@/components/admin/CollectionRowActions' },
        },
      },
    ],
    admin: {
      ...collection.admin,
      // defaultColumns: [...(collection.admin?.defaultColumns ?? []), 'actions'],
      defaultColumns: [
        ...(collection.admin?.defaultColumns ??
          (collection.upload
            ? ['filename', 'updatedAt']
            : collection.admin?.useAsTitle
              ? [collection.admin.useAsTitle, 'updatedAt']
              : ['id', 'updatedAt'])),
        'actions',
      ],
      components: {
        ...collection.admin?.components,
        views: {
          ...collection.admin?.components?.views,
          list: {
            ...collection.admin?.components?.views?.list,
            Component:
              collection.slug === Users.slug
                ? '@/components/admin/AllUsersList'
                : '@/components/admin/CollectionListView',
          },
        },
        beforeListTable: [
          '@/components/admin/CollectionListCreate',
          '@/components/admin/CollectionTableSummary',
          ...(collection.admin?.components?.beforeListTable ?? []),
        ],
        edit: {
          ...collection.admin?.components?.edit,
          beforeDocumentControls: [
            '@/components/admin/CollectionCreateControls',
            ...(collection.admin?.components?.edit?.beforeDocumentControls ?? []),
          ],
        },
      },
    },
  })),
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
  plugins: [],
})
