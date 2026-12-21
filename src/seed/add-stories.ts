import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import type { Story } from '../payload-types'

type Sample = Pick<Story, 'title' | 'language' | 'summary' | 'whyItMatters' | 'whatNext' | 'events'>

const samples: Sample[] = [
  {
    title: '[Demo] Riverbend brings back the night bus',
    language: 'en',
    summary: 'In fictional Riverbend, hospital staff asked for a bus home after the last train.',
    whyItMatters:
      'A late service could cut taxi costs for shift workers and connect two neighbourhoods to the station.',
    whatNext:
      'The transport board will compare weekend ridership with weekday demand before extending the route.',
    events: [
      {
        occurredAt: '2026-09-03T09:00:00Z',
        headline: 'Workers map the missing connection',
        description: 'A staff survey identifies 11 pm as the busiest time for trips home.',
      },
      {
        occurredAt: '2026-10-07T12:00:00Z',
        headline: 'Council approves a trial',
        description: 'Two buses will run between the hospital, the station and Riverside Market.',
      },
      {
        occurredAt: '2026-11-01T17:30:00Z',
        headline: 'First night bus departs',
        description:
          'The first service carries 28 passengers. Riders ask for a stop near the library.',
      },
      {
        occurredAt: '2026-12-05T14:00:00Z',
        headline: 'Library stop added',
        description: 'The revised timetable adds a stop without changing the last departure.',
      },
    ],
  },
  {
    title: '[Demo] आनंदपूरच्या तलावाला नवे जीवन',
    language: 'mr',
    summary: 'काल्पनिक आनंदपूर गावातील तलावात गाळ साचल्याने उन्हाळ्यात पाण्याची टंचाई जाणवू लागली.',
    whyItMatters: 'तलावात जास्त पाणी साठल्यास जवळच्या विहिरींची पाणीपातळी टिकण्यास मदत होऊ शकते.',
    whatNext: 'ग्रामपंचायत दर महिन्याला पाणीपातळीची नोंद घेणार आहे.',
    events: [
      {
        occurredAt: '2026-03-10T05:00:00Z',
        headline: 'ग्रामसभेत प्रस्ताव मंजूर',
        description: 'ग्रामस्थांनी पावसाळ्यापूर्वी तलावातील गाळ काढण्याचा निर्णय घेतला.',
      },
      {
        occurredAt: '2026-05-18T08:00:00Z',
        headline: 'गाळ काढण्याचे काम पूर्ण',
        description: 'स्वयंसेवकांनी तलावात पाणी आणणारे दोन ओढेही स्वच्छ केले.',
      },
      {
        occurredAt: '2026-07-22T06:00:00Z',
        headline: 'तलाव पुन्हा भरला',
        description: 'पहिल्या जोरदार पावसानंतर तलावातील पाणीसाठा वाढला.',
      },
    ],
  },
  {
    title: '[Demo] નવરંગપુરમાં ફરતું પુસ્તકાલય',
    language: 'gu',
    summary: 'કાલ્પનિક નવરંગપુરની શાળાઓએ દૂર રહેતા બાળકો માટે ફરતું પુસ્તકાલય શરૂ કર્યું.',
    whyItMatters: 'બાળકો પોતાના વિસ્તારમાં જ પુસ્તકો પસંદ કરી શકે છે અને ઘરે લઈ જઈ શકે છે.',
    whatNext: 'આગામી સત્રમાં વધુ બે વિસ્તારોને આ સેવામાં જોડવાની યોજના છે.',
    events: [
      {
        occurredAt: '2026-06-12T04:30:00Z',
        headline: 'બાળકોએ પુસ્તકો પસંદ કર્યાં',
        description: 'શિક્ષકોએ વાર્તાઓ અને વિજ્ઞાનનાં પુસ્તકોની યાદી તૈયાર કરી.',
      },
      {
        occurredAt: '2026-07-15T06:00:00Z',
        headline: 'પુસ્તકાલયની પહેલી સફર',
        description: 'પાંચસો પુસ્તકો સાથેની વાન ત્રણ શાળાઓમાં પહોંચી.',
      },
      {
        occurredAt: '2026-09-02T10:00:00Z',
        headline: 'શનિવારે પણ સેવા શરૂ',
        description: 'વાલીઓની વિનંતીથી હવે દર શનિવારે વાન બગીચા પાસે ઊભી રહે છે.',
      },
    ],
  },
]

async function seedStories() {
  const payload = await getPayload({ config })
  try {
    for (const sample of samples) {
      const where = { title: { equals: sample.title } }
      const exists = await payload.count({ collection: 'stories', where })
      if (!exists.totalDocs) {
        await payload.create({ collection: 'stories', data: { ...sample, status: 'draft' } })
      }
      const { docs } = await payload.find({ collection: 'stories', where, limit: 1, depth: 0 })
      const story = docs[0]
      if (
        !story ||
        (!exists.totalDocs &&
          (story.status !== 'draft' || story.events.length !== sample.events.length))
      ) {
        throw new Error('Story verification failed')
      }
      console.log(
        exists.totalDocs ? 'Skipped existing' : 'Created',
        story.language,
        story.status,
        story.events.length,
        story.id,
      )
    }
  } finally {
    await payload.destroy()
  }
}

await seedStories().catch((error: unknown) => {
  console.error('Story seed failed', error instanceof Error ? error.name : 'Unknown error')
  process.exitCode = 1
})
