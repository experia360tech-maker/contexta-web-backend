import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

const sampleKnapps = [
  {
    title: 'Understanding the RBI Repo Rate',
    categorySlug: 'business',
    summary: 'Learn how the RBI repo rate influences borrowing costs, loans and the wider economy.',
    what: 'The repo rate is the interest rate at which the Reserve Bank of India lends short-term funds to commercial banks against eligible securities.',
    why: 'It is an important monetary policy tool. Changes in the repo rate can influence borrowing costs, spending, investment and inflation.',
    when: 'The RBI reviews its monetary policy at scheduled meetings and may change the rate depending on economic conditions.',
    where: 'It applies across India through the banking and financial system.',
    who: 'The Reserve Bank of India sets the repo rate. Banks and borrowers are affected by changes.',
    how: 'When the repo rate rises, borrowing from the RBI generally becomes more expensive for banks. This can influence the interest rates banks offer customers.',
    readTimeMin: 3,
    imageUrl: 'https://picsum.photos/seed/knapp-rbi/600/400',
    references: [{ title: 'Reserve Bank of India', url: 'https://www.rbi.org.in/' }],
  },
  {
    title: 'What Is Inflation?',
    categorySlug: 'business',
    summary: 'Understand why prices rise and how inflation affects the purchasing power of money.',
    what: 'Inflation is a sustained increase in the general price level of goods and services over time.',
    why: 'It matters because rising prices reduce the amount of goods and services people can buy with the same amount of money.',
    when: 'Inflation is measured regularly using price indices such as the Consumer Price Index.',
    where:
      'It can affect the entire economy, including households, businesses and government services.',
    who: 'Consumers, workers, businesses, investors and policymakers are all affected by inflation.',
    how: 'Inflation can be influenced by demand, production costs, supply disruptions, fuel prices and monetary conditions.',
    readTimeMin: 4,
    imageUrl: 'https://picsum.photos/seed/knapp-inflation/600/400',
    references: [
      {
        title: 'Ministry of Statistics and Programme Implementation',
        url: 'https://www.mospi.gov.in/',
      },
    ],
  },
  {
    title: 'How UPI Payments Work',
    categorySlug: 'technology',
    summary:
      'Discover how Unified Payments Interface makes instant digital payments possible in India.',
    what: 'Unified Payments Interface (UPI) is a system that enables instant bank-to-bank payments using mobile applications.',
    why: 'It makes digital payments convenient and supports a wider shift towards cashless transactions.',
    when: 'UPI was launched in India in 2016 and is now widely used for everyday payments.',
    where: 'UPI is used across India by individuals, merchants and organisations.',
    who: 'The National Payments Corporation of India operates UPI, while banks and payment apps provide services to users.',
    how: 'A user chooses a payment recipient, enters the amount and authorises the transaction using the required secure authentication.',
    readTimeMin: 3,
    imageUrl: 'https://picsum.photos/seed/knapp-upi/600/400',
    references: [
      { title: 'NPCI UPI', url: 'https://www.npci.org.in/what-we-do/upi/product-overview' },
    ],
  },
  {
    title: 'India’s Digital Public Infrastructure',
    categorySlug: 'technology',
    summary:
      'Learn how digital identity, payments and data platforms support access to public and private services.',
    what: 'Digital Public Infrastructure refers to shared digital systems that enable people, businesses and governments to access services.',
    why: 'It can improve service delivery, reduce friction in transactions and expand access to digital services.',
    when: 'India has developed and expanded several digital public platforms over the past decade.',
    where:
      'These systems are used throughout India across financial services and public service delivery.',
    who: 'Government agencies, technology organisations, banks, businesses and citizens participate in the ecosystem.',
    how: 'Shared digital platforms and interoperable systems allow different services to communicate and work together.',
    readTimeMin: 4,
    imageUrl: 'https://picsum.photos/seed/knapp-dpi/600/400',
    references: [{ title: 'India Stack', url: 'https://indiastack.org/' }],
  },
  {
    title: 'Fundamental Rights in the Indian Constitution',
    categorySlug: 'law',
    summary: 'An introduction to the fundamental rights guaranteed by the Constitution of India.',
    what: 'Fundamental Rights are constitutional protections that safeguard important freedoms and equality.',
    why: 'They protect individual liberty, promote equality and limit arbitrary exercise of state power.',
    when: 'They became part of the Constitution when it came into effect on 26 January 1950.',
    where: 'They are primarily contained in Part III of the Constitution of India.',
    who: 'People in India can claim applicable fundamental rights, with certain rights specifically available to citizens.',
    how: 'Individuals can approach the Supreme Court or relevant High Courts to seek enforcement of fundamental rights.',
    readTimeMin: 5,
    imageUrl: 'https://picsum.photos/seed/knapp-rights/600/400',
    references: [
      {
        title: 'Legislative Department, Government of India',
        url: 'https://legislative.gov.in/constitution-of-india/',
      },
    ],
  },
  {
    title: 'How a Bill Becomes an Act in India',
    categorySlug: 'politics',
    summary:
      'Follow the main stages through which a proposed law becomes legislation in Parliament.',
    what: 'A Bill is a proposal for a new law or a change to an existing law.',
    why: 'The legislative process allows proposed laws to be discussed, examined and approved through constitutional procedures.',
    when: 'A Bill goes through the legislative process when it is introduced for consideration.',
    where: 'Most central laws are considered in the two Houses of Parliament in New Delhi.',
    who: 'Members of Parliament, ministers and the President have roles at different stages of the process.',
    how: 'Depending on the type of Bill, it is introduced, considered and passed by the required House or Houses before being presented for presidential assent.',
    readTimeMin: 5,
    imageUrl: 'https://picsum.photos/seed/knapp-parliament/600/400',
    references: [{ title: 'Digital Sansad', url: 'https://sansad.in/' }],
  },
  {
    title: 'Climate Change and the Indian Monsoon',
    categorySlug: 'environment',
    summary:
      'Explore how a changing climate can influence rainfall patterns and water security in India.',
    what: 'Climate change refers to long-term changes in temperatures and weather patterns.',
    why: 'Changes in rainfall patterns can affect agriculture, water availability, ecosystems and livelihoods.',
    when: 'Climate change is a long-term process, while monsoon conditions vary from year to year.',
    where:
      'Its effects are relevant across India, including regions dependent on seasonal rainfall.',
    who: 'Farmers, communities, governments, researchers and ecosystems can all be affected.',
    how: 'Scientists study temperature, rainfall and other climate indicators to understand changing patterns and possible impacts.',
    readTimeMin: 4,
    imageUrl: 'https://picsum.photos/seed/knapp-monsoon/600/400',
    references: [{ title: 'India Meteorological Department', url: 'https://mausam.imd.gov.in/' }],
  },
  {
    title: 'India’s Space Programme',
    categorySlug: 'technology',
    summary: 'An introduction to ISRO and the role of space technology in national development.',
    what: 'India’s space programme develops and uses space technology for scientific research and practical applications.',
    why: 'Space technology supports communication, weather forecasting, navigation, disaster management and scientific research.',
    when: 'India’s organised space programme began in the 1960s, with ISRO established in 1969.',
    where: 'ISRO operates through facilities and centres across India.',
    who: 'The Indian Space Research Organisation leads the country’s civilian space programme.',
    how: 'The programme uses satellites, launch vehicles, ground stations and scientific missions to achieve its objectives.',
    readTimeMin: 4,
    imageUrl: 'https://picsum.photos/seed/knapp-isro/600/400',
    references: [{ title: 'Indian Space Research Organisation', url: 'https://www.isro.gov.in/' }],
  },
  {
    title: 'Financial Inclusion in India',
    categorySlug: 'business',
    summary:
      'Understand how access to banking and financial services can support economic participation.',
    what: 'Financial inclusion means ensuring that individuals and businesses can access useful and affordable financial services.',
    why: 'Access to savings, payments, credit and insurance can help people manage money and participate in economic activity.',
    when: 'Financial inclusion has been a continuing policy priority in India, supported by several banking and digital initiatives.',
    where: 'It is relevant in both rural and urban communities throughout India.',
    who: 'Individuals, small businesses, banks, government agencies and financial service providers are involved.',
    how: 'Bank accounts, digital payments, financial literacy and accessible financial products can help expand inclusion.',
    readTimeMin: 4,
    imageUrl: 'https://picsum.photos/seed/knapp-finance/600/400',
    references: [{ title: 'Pradhan Mantri Jan-Dhan Yojana', url: 'https://pmjdy.gov.in/' }],
  },
  {
    title: 'Urban Waste Management',
    categorySlug: 'society',
    summary: 'Learn how cities collect, separate, process and reduce the waste they generate.',
    what: 'Urban waste management is the organised handling of waste produced by households, businesses and institutions in cities.',
    why: 'Good waste management helps protect public health, reduce pollution and keep neighbourhoods clean.',
    when: 'Waste management is a continuous responsibility that requires daily collection and long-term planning.',
    where:
      'It takes place in homes, markets, public spaces, collection centres and processing facilities.',
    who: 'Municipal authorities, residents, waste workers, businesses and recycling organisations all have important roles.',
    how: 'Waste can be separated at source, collected, transported, recycled, composted or safely disposed of.',
    readTimeMin: 3,
    imageUrl: 'https://picsum.photos/seed/knapp-waste/600/400',
    references: [
      { title: 'Swachh Bharat Mission', url: 'https://swachhbharatmission.ddws.gov.in/' },
    ],
  },
]

async function addKnapps() {
  const payload = await getPayload({ config })

  let added = 0
  let skipped = 0

  for (const item of sampleKnapps) {
    const existing = await payload.find({
      collection: 'knapps',
      where: { title: { equals: item.title } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      console.log(`Skipped existing: ${item.title}`)
      skipped++
      continue
    }

    const categoryResult = await payload.find({
      collection: 'categories',
      where: { slug: { equals: item.categorySlug } },
      limit: 1,
    })

    const category = categoryResult.docs[0]

    if (!category) {
      console.error(`Category not found: ${item.categorySlug}`)
      continue
    }

    await payload.create({
      collection: 'knapps',
      data: {
        title: item.title,
        category: category.id,
        imageUrl: item.imageUrl,
        summary: item.summary,
        readTimeMin: item.readTimeMin,
        what: item.what,
        why: item.why,
        when: item.when,
        where: item.where,
        who: item.who,
        how: item.how,
        references: item.references,
        status: 'published',
        publishedAt: new Date().toISOString(),
      },
    })

    console.log(`Added: ${item.title}`)
    added++
  }

  console.log(`Finished. Added: ${added}, skipped: ${skipped}`)
  process.exit(0)
}

addKnapps().catch((error) => {
  console.error('Failed to add Knapps:', error)
  process.exit(1)
})
