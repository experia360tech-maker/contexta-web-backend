import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'light',
    components: {
      beforeLogin: ['@/components/admin/BeforeLogin'],
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [
    Users,
    Media,
    Categories,
    Knapps,
    CurrentAffairs,
    Quizzes,
    NewsItems,
    AppUsers,
    Bookmarks,
    QuizAttempts,
  ],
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
