// RecTV kaynak istemcisi - HMAC imzalı API, doğrudan m3u8 döndürür (sunucudan çalışır).
import crypto from 'crypto'

const MAIN_URL = process.env.RECTV_URL || 'https://a.psrectv80.xyz'
const SW_KEY = process.env.RECTV_SW_KEY || '4F5A9C3D9A86FA54EACEDDD635185/c3c5bd17-e37b-4b94-a944-8a3688a30452'
const HMAC_KEY = process.env.RECTV_HMAC_KEY || '3508611138826751fdf77beaa6f93eb93fd27e6a5acb910e7aad22665513dd6e'
const APP_VERSION = '110'
const CLIENT_ID = 'rectv-android'
export const RECTV_REFERER = 'https://twitter.com/'

export interface RecSource {
  url: string
  quality: string
  type?: string
  label?: string
}

const sha256 = (d: string) => crypto.createHash('sha256').update(d, 'utf8').digest('hex')
const hmacHex = (k: string, m: string) => crypto.createHmac('sha256', k).update(m, 'utf8').digest('hex')

async function getNonce(): Promise<string | null> {
  try {
    const r = await fetch(`${MAIN_URL}/api/attest/nonce`, {
      headers: { 'User-Agent': 'googleusercontent' },
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) return null
    const j = await r.json()
    return j?.nonce || null
  } catch {
    return null
  }
}

async function signedHeaders(method: string, path: string): Promise<Record<string, string>> {
  const ts = Math.floor(Date.now() / 1000).toString()
  const nonce = crypto.randomUUID()
  const sig = hmacHex(HMAC_KEY, `${method}\n${path}\n${ts}\n${nonce}\n${sha256('')}`)
  const h: Record<string, string> = {
    'User-Agent': 'googleusercontent',
    Referer: RECTV_REFERER,
    'X-Timestamp': ts,
    'X-Nonce': nonce,
    'X-Signature': sig,
    'X-App-Version': APP_VERSION,
    'X-Client-Id': CLIENT_ID,
  }
  const n = await getNonce()
  if (n) h['Authorization'] = `Bearer ${n}`
  return h
}

async function apiGet(path: string): Promise<any> {
  try {
    const headers = await signedHeaders('GET', path)
    const r = await fetch(`${MAIN_URL}${path}`, {
      headers,
      signal: AbortSignal.timeout(12000),
    })
    if (!r.ok) return null
    const text = await r.text()
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  } catch {
    return null
  }
}

// Türkçe karakter + büyük/küçük harf normalize
function norm(s: string): string {
  return (s || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/[çğöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ö: 'o', ş: 's', ü: 'u' }[c] || c))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function titleMatches(a: string, b: string): boolean {
  const na = norm(a)
  const nb = norm(b)
  if (!na || !nb) return false
  return na === nb || na.includes(nb) || nb.includes(na)
}

function mapSources(raw: any[], label = 'RecTV'): RecSource[] {
  return (raw || [])
    .filter((s: any) => s?.url)
    .map((s: any) => ({
      url: s.url as string,
      quality: String(s.quality || 'HD'),
      type: s.type || 'm3u8',
      label,
    }))
}

async function searchRaw(query: string): Promise<{ channels: any[]; posters: any[] }> {
  const j = await apiGet(`/api/search/${encodeURIComponent(query)}/${SW_KEY}/`)
  if (!j) return { channels: [], posters: [] }
  if (Array.isArray(j)) return { channels: [], posters: j }
  return { channels: j.channels || [], posters: j.posters || [] }
}

// Film: arama ile id+tür bul, sonra o filmin tür listelerini tarayarak sources'u çek.
async function getMovieSources(title: string): Promise<RecSource[]> {
  const { posters } = await searchRaw(title)
  const movies = (posters || []).filter((p: any) => p?.type === 'movie')
  const match = movies.find((m: any) => titleMatches(m.title || '', title)) || movies[0]
  if (!match) return []

  // Arama öğesinde sources zaten doluysa kullan
  if (match.sources?.length) return mapSources(match.sources)

  const genres: number[] = (match.genres || []).map((g: any) => g?.id).filter((x: any) => typeof x === 'number')
  // Dil/koleksiyon türlerini sona at, gerçek içerik türlerini öne al
  const langLike = (g: any) => /dublaj|altyaz|türkçe|turkce|hbo|netflix|disney|amazon|exxen|blutv|şarj|sarj/i.test(g?.title || '')
  const ordered = [
    ...(match.genres || []).filter((g: any) => !langLike(g)).map((g: any) => g?.id),
    ...(match.genres || []).filter((g: any) => langLike(g)).map((g: any) => g?.id),
  ].filter((x: any) => typeof x === 'number') as number[]
  const genreList = (ordered.length ? ordered : genres.length ? genres : [0]).slice(0, 4)

  let fetches = 0
  const MAX_FETCHES = 14
  for (const gid of genreList) {
    for (let page = 0; page < 5; page++) {
      if (fetches >= MAX_FETCHES) break
      fetches++
      const arr = await apiGet(`/api/movie/by/filtres/${gid}/created/${page}/${SW_KEY}/`)
      if (!Array.isArray(arr) || arr.length === 0) break
      const hit = arr.find((x: any) => x?.id === match.id)
      if (hit?.sources?.length) return mapSources(hit.sources)
    }
    if (fetches >= MAX_FETCHES) break
  }
  return []
}

// Dizi: arama ile serie id bul, sezon endpoint'inden bölüm sources'u çek.
async function getSeriesSources(title: string, season?: number, episode?: number): Promise<RecSource[]> {
  const { posters } = await searchRaw(title)
  const series = (posters || []).filter((p: any) => p?.type === 'serie')
  const match = series.find((m: any) => titleMatches(m.title || '', title)) || series[0]
  if (!match?.id) return []

  const seasons = await apiGet(`/api/season/by/serie/${match.id}/${SW_KEY}/`)
  if (!Array.isArray(seasons) || seasons.length === 0) return []

  const numOf = (s: string) => {
    const m = String(s || '').match(/\d+/)
    return m ? parseInt(m[0], 10) : undefined
  }

  // İstenen sezon/bölümü bul
  const allEps: any[] = []
  for (const se of seasons) {
    const sNum = numOf(se.title || '')
    for (const ep of se.episodes || []) {
      allEps.push({ sNum, eNum: numOf(ep.title || ''), ep })
    }
  }
  if (allEps.length === 0) return []

  let target = allEps[0]
  if (season != null && episode != null) {
    target =
      allEps.find((x) => x.sNum === season && x.eNum === episode) ||
      allEps.find((x) => x.eNum === episode) ||
      target
  }
  return mapSources(target.ep?.sources || [])
}

export async function findSources(
  title: string,
  type: 'movie' | 'tv',
  season?: number,
  episode?: number
): Promise<RecSource[]> {
  try {
    if (type === 'tv') return await getSeriesSources(title, season, episode)
    return await getMovieSources(title)
  } catch {
    return []
  }
}
