export interface SiteConfig {
  slug: string
  name: string
  baseUrl: string
  enabled: boolean
}

export const SITES: SiteConfig[] = [
  {
    slug: 'rectv',
    name: 'RecTV (Önerilen)',
    baseUrl: process.env.RECTV_URL || 'https://a.psrectv80.xyz',
    enabled: true,
  },
  {
    slug: 'filmmodu',
    name: 'FilmModu',
    baseUrl: process.env.FILMMODU_URL || 'https://www.filmmodu.one',
    enabled: true,
  },
  {
    slug: 'dizibox',
    name: 'DiziBox',
    baseUrl: process.env.DIZIBOX_URL || 'https://www.dizibox.one',
    enabled: true,
  },
  {
    slug: 'sezonlukdizi',
    name: 'SezonlukDizi',
    baseUrl: process.env.SEZONLUKDIZI_URL || 'https://www.sezonlukdizi.net',
    enabled: true,
  },
  {
    slug: 'fullhdfilm',
    name: 'FullHDFilm',
    baseUrl: process.env.FULLHDFILM_URL || 'https://www.fullhdfilm.one',
    enabled: true,
  },
]

export function getSite(slug: string): SiteConfig | undefined {
  return SITES.find((s) => s.slug === slug && s.enabled)
}
