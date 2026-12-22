import type { View360 } from '@/payload-types'

export function validSource(value: unknown): boolean {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password
}

export function publicationErrors(view: Partial<View360>) {
  const errors: { path: string; message: string }[] = []
  if (view.status !== 'published') return errors
  if (!view.facts?.length)
    errors.push({ path: 'facts', message: 'Add at least one sourced fact before publishing.' })
  const voices = new Set(
    view.perspectives?.map((p) => p.voice?.trim().toLowerCase()).filter(Boolean),
  )
  if (voices.size < 2)
    errors.push({
      path: 'perspectives',
      message: 'Include at least two different voices before publishing.',
    })
  return errors
}

export const relatedTypes = {
  knapp: { field: 'knapps', collection: 'knapps' },
  news: { field: 'news', collection: 'news-items' },
  'current-affair': { field: 'currentAffairs', collection: 'current-affairs' },
  story: { field: 'stories', collection: 'stories' },
} as const

export const isContentId = (id: string) => /^[a-f0-9]{24}$/i.test(id)

export function viewSummary(view: View360) {
  const { id, title, summary, language, updatedAt } = view
  return {
    id,
    title,
    summary,
    language,
    updatedAt,
    factCount: view.facts?.length ?? 0,
    perspectiveCount: view.perspectives?.length ?? 0,
  }
}

export function viewDetail(view: View360) {
  const links: {
    itemType: keyof typeof relatedTypes
    itemId: string
    title: string
    url?: string
  }[] = []
  for (const itemType of Object.keys(relatedTypes) as (keyof typeof relatedTypes)[]) {
    for (const item of view[relatedTypes[itemType].field] ?? []) {
      if (!item || typeof item !== 'object') continue
      if ('headline' in item) {
        if (itemType === 'news')
          links.push({ itemType, itemId: item.id, title: item.headline, url: item.url })
      } else if (item.status === 'published') {
        links.push({ itemType, itemId: item.id, title: item.title })
      }
    }
  }
  return {
    ...viewSummary(view),
    facts: (view.facts ?? []).map(({ claim, sourceName, sourceUrl }) => ({
      claim,
      sourceName,
      sourceUrl,
    })),
    perspectives: (view.perspectives ?? []).map(
      ({ voice, role, stance, argument, sourceName, sourceUrl }) => ({
        voice,
        role,
        stance,
        argument,
        sourceName,
        sourceUrl,
      }),
    ),
    impacts: (view.impacts ?? []).map(({ area, analysis, sourceName, sourceUrl }) => ({
      area,
      analysis,
      sourceName,
      sourceUrl,
    })),
    openQuestions: view.openQuestions ?? '',
    links,
  }
}
