import type { Where } from 'payload'

export const newsLanguages = [
  { label: 'English', value: 'en' },
  { label: 'Marathi', value: 'mr' },
  { label: 'Gujarati', value: 'gu' },
]

export function newsLanguageFilter(language: unknown): Where {
  if (language === 'mr' || language === 'gu') return { language: { equals: language } }
  // Stories imported before language support were English.
  return { or: [{ language: { equals: 'en' } }, { language: { exists: false } }] }
}
