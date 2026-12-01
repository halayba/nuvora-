export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSite } from '@/lib/sites-config'
import { findSources as findRecTVSources, RECTV_REFERER } from '@/lib/rectv'
import axios from 'axios'
import * as cheerio from 'cheerio'

async function scrapeFilmModu(baseUrl: string, query: string, type: string) {
  try {
    // Try to search and get source
    const searchUrl = `${baseUrl}/search?q=${encodeURIComponent(query)}`
    const searchRes = await axios.get(searchUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    })
    const $ = cheerio.load(searchRes.data)
    const firstResult = $('a.movie-link, a[href*="/film/"], a[href*="/dizi/"]').first().attr('href')
    if (!firstResult) return { sources: [], error: 'İçerik bulunamadı' }

    const contentUrl = firstResult.startsWith('http') ? firstResult : `${baseUrl}${firstResult}`
    // Try get-source endpoint
    try {
      const sourceRes = await axios.post(`${baseUrl}/get-source`, {
        url: contentUrl,
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Referer': baseUrl,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      })
      if (sourceRes.data?.source) {
        return {
          sources: [{ url: sourceRes.data.source, quality: 'HD', label: 'FilmModu' }],
        }
      }
    } catch {
      // fallback: parse page for iframe
    }

    const pageRes = await axios.get(contentUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    })
    const $page = cheerio.load(pageRes.data)
    const iframe = $page('iframe[src]').first().attr('src')
    if (iframe) {
      return { sources: [{ url: iframe, quality: 'HD', label: 'FilmModu' }] }
    }
    return { sources: [], error: 'Kaynak bulunamadı' }
  } catch (err: any) {
    return { sources: [], error: err?.message || 'FilmModu hatası' }
  }
}

async function scrapeGeneric(baseUrl: string, query: string, siteName: string) {
  try {
    const searchUrl = `${baseUrl}/search?q=${encodeURIComponent(query)}`
    const searchRes = await axios.get(searchUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    })
    const $ = cheerio.load(searchRes.data)
    const firstResult = $('a[href*="/film"], a[href*="/dizi"], a[href*="/izle"], .movie-post a, .film-post a').first().attr('href')
    if (!firstResult) return { sources: [], error: 'İçerik bulunamadı' }

    const contentUrl = firstResult.startsWith('http') ? firstResult : `${baseUrl}${firstResult}`
    const pageRes = await axios.get(contentUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': baseUrl,
      },
    })
    const $page = cheerio.load(pageRes.data)
    const iframes = $page('iframe[src]').map((_: any, el: any) => $page(el).attr('src')).get()
    const sources = (iframes ?? []).filter((s: string) => s && !s.includes('google') && !s.includes('facebook')).map((url: string) => ({
      url,
      quality: 'HD',
      label: siteName,
    }))
    return { sources: sources?.length ? sources : [], error: sources?.length ? undefined : 'Kaynak bulunamadı' }
  } catch (err: any) {
    return { sources: [], error: err?.message || `${siteName} hatası` }
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ siteSlug: string }> }
) {
  try {
    const { siteSlug } = await params
    const site = getSite(siteSlug)
    if (!site) {
      return NextResponse.json({ sources: [], error: 'Site bulunamadı' }, { status: 404 })
    }
    const sp = request.nextUrl.searchParams
    const query = sp.get('query') || sp.get('title') || ''
    const type = sp.get('type') || 'movie'
    const season = sp.get('season') ? parseInt(sp.get('season')!, 10) : undefined
    const episode = sp.get('episode') ? parseInt(sp.get('episode')!, 10) : undefined

    let result: any
    if (siteSlug === 'rectv') {
      const sources = await findRecTVSources(
        query,
        type === 'tv' ? 'tv' : 'movie',
        season,
        episode
      )
      result = sources.length
        ? {
            sources: sources.map((s) => ({
              url: s.url,
              quality: s.quality,
              label: 'RecTV',
              referer: RECTV_REFERER,
            })),
          }
        : { sources: [], error: 'Bu içerik RecTV kataloğunda bulunamadı' }
    } else if (siteSlug === 'filmmodu') {
      result = await scrapeFilmModu(site.baseUrl, query, type)
    } else {
      result = await scrapeGeneric(site.baseUrl, query, site.name)
    }
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ sources: [], error: error?.message }, { status: 500 })
  }
}
