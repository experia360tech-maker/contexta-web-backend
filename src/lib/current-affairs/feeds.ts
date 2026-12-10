export type CurrentAffairsFeed = {
  source: string
  url: string
}

export const CURRENT_AFFAIRS_FEEDS: CurrentAffairsFeed[] = [
  {
    source: 'PIB',
    url: 'https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3&reg=3',
  },
  {
    source: 'RBI Press Releases',
    url: 'https://rbi.org.in/pressreleases_rss.xml',
  },
  {
    source: 'RBI Notifications',
    url: 'https://rbi.org.in/notifications_rss.xml',
  },
]

export const CURRENT_AFFAIRS_MAX_ITEMS_PER_FEED = 30
export const CURRENT_AFFAIRS_MAX_AGE_DAYS = 7
