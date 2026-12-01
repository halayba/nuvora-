const TMDB_API_KEY = process.env.TMDB_API_KEY || '8265bd1679663a7ea12ac168da84d2e8'
const BASE_URL = 'https://api.themoviedb.org/3'
export const IMG_BASE = 'https://image.tmdb.org/t/p'

export async function tmdbFetch(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', TMDB_API_KEY)
  url.searchParams.set('language', 'tr-TR')
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url.toString(), { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`)
  return res.json()
}

export function posterUrl(path: string | null | undefined, size = 'w500') {
  if (!path) return '/placeholder-poster.svg'
  return `${IMG_BASE}/${size}${path}`
}

export function backdropUrl(path: string | null | undefined, size = 'w1280') {
  if (!path) return null
  return `${IMG_BASE}/${size}${path}`
}

export const GENRES: Record<number, string> = {
  28: 'Aksiyon', 12: 'Macera', 16: 'Animasyon', 35: 'Komedi',
  80: 'Su\u00e7', 99: 'Belgesel', 18: 'Dram', 10751: 'Aile',
  14: 'Fantastik', 36: 'Tarih', 27: 'Korku', 10402: 'M\u00fczik',
  9648: 'Gizem', 10749: 'Romantik', 878: 'Bilim Kurgu',
  10770: 'TV Film', 53: 'Gerilim', 10752: 'Savaş', 37: 'Kovboy',
  10759: 'Aksiyon & Macera', 10762: 'Çocuk', 10763: 'Haber',
  10764: 'Reality', 10765: 'Bilim Kurgu & Fantazi', 10766: 'Pembe Dizi',
  10767: 'Talk', 10768: 'Savaş & Politik',
}
