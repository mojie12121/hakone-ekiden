export type SiteUpdate = {
  date: string
  isNew: boolean
  href: string
}

/** 新着情報。表示文言は messages.ts の hero.topics と順番で対応する。 */
export const SITE_UPDATES: SiteUpdate[] = [
  { date: '2026.12.11', isNew: true, href: '#entry' },
  { date: '2026.12.10', isNew: true, href: '#entry' },
  { date: '2026.12.01', isNew: true, href: '#course' },
  { date: '2026.11.20', isNew: false, href: '#pace' },
  { date: '2026.11.02', isNew: false, href: '#teams' },
]

export const SITE_UPDATED_AT = SITE_UPDATES[0]?.date ?? ''
