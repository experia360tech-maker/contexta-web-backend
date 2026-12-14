// Loads the dummy data into MongoDB.
//   npm run seed            (skips if data already exists)
//   npm run seed -- --reset (wipes categories, knapps, quizzes, news first)
import { getPayload } from 'payload'
import config from '../payload.config'
import categories from './data/categories.json'
import knapps from './data/knapps.json'
import news from './data/news.json'
import quizzes from './data/quizzes.json'

async function seed() {
  const payload = await getPayload({ config })
  const reset = process.argv.includes('--reset')

  // 1) Admin user: create it, or reset its password to the value in .env
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
  })
  if (found.docs[0]) {
    await payload.update({
      collection: 'users',
      id: found.docs[0].id,
      data: { password: adminPassword, role: 'admin', status: 'active' },
    })
    console.log(`Admin password reset for ${adminEmail}`)
  } else {
    await payload.create({
      collection: 'users',
      draft: false,
      data: { email: adminEmail, password: adminPassword, name: 'Admin', role: 'admin', status: 'active' },
    })
    console.log(`Admin created: ${adminEmail}`)
  }

  // 2) Dummy data
  const existing = await payload.count({ collection: 'categories' })
  if (existing.totalDocs > 0 && !reset) {
    console.log('Dummy data already exists. Use --reset to wipe and re-seed.')
    process.exit(0)
  }
  if (reset) {
    for (const collection of ['quizzes', 'knapps', 'news-items', 'categories'] as const) {
      await payload.delete({ collection, where: { id: { exists: true } } })
    }
  }

  // Admin user (change the password after first login)
  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      draft: false,
      data: {
        email: process.env.ADMIN_EMAIL || 'admin@example.com',
        password: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
        name: 'Admin',
        role: 'admin',
        status: 'active',
      },
    })
  }

  const catId: Record<string, string> = {}
  for (const c of categories) {
    const doc = await payload.create({
      collection: 'categories',
      data: { name: c.name, slug: c.id, icon: c.icon },
    })
    catId[c.id] = String(doc.id)
  }

  const knappId: Record<string, string> = {}
  for (const k of knapps) {
    const doc = await payload.create({
      collection: 'knapps',
      data: {
        title: k.title,
        category: catId[k.categoryId],
        imageUrl: k.imageUrl,
        summary: k.summary,
        readTimeMin: k.readTimeMin,
        what: k.what,
        why: k.why,
        when: k.when,
        where: k.where,
        who: k.who,
        how: k.how,
        references: k.references,
        status: 'published',
        publishedAt: k.publishedAt,
      },
    })
    knappId[k.id] = String(doc.id)
  }
  // second pass: related links (needs all Knapps to exist)
  for (const k of knapps) {
    if (!k.relatedIds.length) continue
    await payload.update({
      collection: 'knapps',
      id: knappId[k.id],
      data: { related: k.relatedIds.map((r) => knappId[r]).filter(Boolean) },
    })
  }

  for (const q of quizzes) {
    await payload.create({
      collection: 'quizzes',
      data: {
        title: q.title,
        knapp: q.knappId ? knappId[q.knappId] : undefined,
        questions: q.questions.map((qq) => ({
          text: qq.text,
          options: qq.options.map((option) => ({ option })),
          correctIndex: qq.correctIndex,
          explanation: qq.explanation,
        })),
      },
    })
  }

  for (const n of news) {
    await payload.create({
      collection: 'news-items',
      data: {
        language: 'en',
        headline: n.headline,
        snippet: n.snippet,
        source: n.source,
        url: n.url,
        imageUrl: n.imageUrl,
        category: catId[n.categoryId],
        publishedAt: n.publishedAt,
      },
    })
  }

  payload.logger.info('Seed complete.')
  process.exit(0)
}

try {
  await seed()
} catch (e) {
  console.error(e)
  process.exit(1)
}
