import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import type { View360 } from '../payload-types'

function demo<T extends object>(row: T) {
  return { ...row, sourceName: 'Demo only — fictional source', sourceUrl: 'https://example.org/' }
}

const samples: Pick<
  View360,
  'title' | 'language' | 'summary' | 'facts' | 'perspectives' | 'impacts' | 'openQuestions'
>[] = [
  {
    title: '[Demo] Should Riverbend extend its night bus service?',
    language: 'en',
    summary:
      'Fictional example. Riverbend is deciding whether to extend a weekend night bus trial to weekdays.',
    facts: [
      demo({ claim: 'The pilot runs on Fridays and Saturdays.' }),
      demo({ claim: 'The proposed timetable adds two departures each weeknight.' }),
    ],
    perspectives: [
      demo({
        voice: 'Shift workers’ association',
        role: 'community',
        stance: 'supporting',
        argument: 'A later bus would give hospital staff a way home after the last train.',
      }),
      demo({
        voice: 'Council budget committee',
        role: 'government',
        stance: 'opposing',
        argument:
          'Weeknight demand is unknown. The same budget could restore two busy daytime routes.',
      }),
      demo({
        voice: 'Transit planner',
        role: 'expert',
        stance: 'mixed',
        argument:
          'Try one Wednesday departure and measure the cost per passenger before expanding.',
      }),
    ],
    impacts: [
      demo({
        area: 'economic',
        analysis:
          'Passengers could save on taxi fares, while the operator would need to cover extra driver hours.',
      }),
      demo({ area: 'social', analysis: 'More people without cars could take evening shifts.' }),
    ],
    openQuestions:
      'How many riders would use the service after midnight? Which stops would they need?',
  },
  {
    title: '[Demo] आनंदपूरच्या तलावाभोवती पायवाट हवी का?',
    language: 'mr',
    summary: 'काल्पनिक उदाहरण. आनंदपूर ग्रामपंचायतीने तलावाभोवती पायवाट बांधण्याचा प्रस्ताव मांडला आहे.',
    facts: [
      demo({ claim: 'प्रस्तावित पायवाट दोन किलोमीटर लांब आहे.' }),
      demo({ claim: 'आराखड्यात उत्तरेकडील पक्ष्यांच्या अधिवासाजवळून पायवाट जाते.' }),
    ],
    perspectives: [
      demo({
        voice: 'ग्रामपंचायत',
        role: 'government',
        stance: 'supporting',
        argument: 'पायवाटेमुळे गावकऱ्यांना सकाळी चालण्यासाठी सुरक्षित जागा मिळेल.',
      }),
      demo({
        voice: 'स्थानिक पक्षीमित्र मंडळ',
        role: 'community',
        stance: 'opposing',
        argument: 'उत्तरेकडील वर्दळीमुळे पक्ष्यांच्या घरट्यांना त्रास होऊ शकतो.',
      }),
      demo({
        voice: 'पर्यावरण अभ्यासक',
        role: 'expert',
        stance: 'mixed',
        argument: 'दक्षिणेकडील भागात पायवाट बांधून उत्तरेकडील किनारा मोकळा ठेवता येईल.',
      }),
    ],
    impacts: [
      demo({
        area: 'environmental',
        analysis: 'मार्ग बदलल्यास पक्ष्यांच्या अधिवासावरील परिणाम कमी होऊ शकतो.',
      }),
      demo({ area: 'economic', analysis: 'पायवाटेच्या देखभालीसाठी दरवर्षी निधी लागेल.' }),
    ],
    openQuestions: 'पायवाटेचा अंतिम मार्ग कोणता असेल? देखभालीचा खर्च कोण उचलेल?',
  },
  {
    title: '[Demo] નવરંગપુરનું ફરતું પુસ્તકાલય રવિવારે પણ ચાલુ રાખવું જોઈએ?',
    language: 'gu',
    summary: 'કાલ્પનિક ઉદાહરણ. નવરંગપુરમાં ફરતા પુસ્તકાલયની રવિવારની સેવા અંગે ચર્ચા ચાલી રહી છે.',
    facts: [
      demo({ claim: 'હાલમાં વાન શનિવારે ત્રણ વિસ્તારોમાં જાય છે.' }),
      demo({ claim: 'નવી યોજનામાં રવિવારે બે વધારાના વિસ્તારો આવરી લેવાશે.' }),
    ],
    perspectives: [
      demo({
        voice: 'વાલી મંડળ',
        role: 'community',
        stance: 'supporting',
        argument: 'શનિવારે કામ કરતા વાલીઓ રવિવારે બાળકો સાથે પુસ્તકો પસંદ કરી શકશે.',
      }),
      demo({
        voice: 'કર્મચારી સંઘ',
        role: 'other',
        stance: 'opposing',
        argument: 'વધારાના કર્મચારીઓ વિના રવિવારે સેવા આપવાથી હાલના કર્મચારીઓનો આરામનો સમય ઘટશે.',
      }),
      demo({
        voice: 'ગ્રંથપાલ',
        role: 'expert',
        stance: 'mixed',
        argument: 'દર મહિને બે રવિવાર સેવા આપીને વાચકોની સંખ્યા નોંધવી જોઈએ.',
      }),
    ],
    impacts: [
      demo({ area: 'social', analysis: 'દૂર રહેતાં બાળકોને પણ પુસ્તકો મેળવવાની તક મળશે.' }),
      demo({ area: 'economic', analysis: 'વાહનના ઇંધણ અને કર્મચારીઓના ભથ્થા માટે વધારાનો ખર્ચ થશે.' }),
    ],
    openQuestions: 'રવિવારે કેટલા વાચકો આવશે? વધારાનો ખર્ચ કોણ આપશે?',
  },
]

const payload = await getPayload({ config })
try {
  for (const sample of samples) {
    const collection = 'views-360'
    const existing = await payload.count({ collection, where: { title: { equals: sample.title } } })
    if (existing.totalDocs) {
      console.log('Skipped existing', sample.language)
      continue
    }
    const { id } = await payload.create({ collection, data: { ...sample, status: 'draft' } })
    const saved = await payload.findByID({ collection, id, depth: 0 })
    if (
      saved.status !== 'draft' ||
      saved.language !== sample.language ||
      saved.facts?.length !== 2 ||
      saved.perspectives?.length !== 3 ||
      saved.impacts?.length !== 2
    ) {
      throw new Error('Unexpected demo content after save')
    }
    console.log('Verified', saved.language, saved.status, id)
  }
} finally {
  await payload.destroy()
}
