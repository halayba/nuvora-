export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl.searchParams.get('url')
    const referer = request.nextUrl.searchParams.get('referer') || ''
    if (!url) {
      return NextResponse.json({ error: 'URL gerekli' }, { status: 400 })
    }

    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': referer || new URL(url).origin,
        'Origin': referer ? new URL(referer).origin : new URL(url).origin,
      },
    })

    const contentType = String(response.headers?.['content-type'] || 'application/octet-stream')
    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    }

    // For HLS manifests, rewrite ALL resource URLs (segments + sub-manifests) through proxy.
    // RecTV ve bazı kaynaklar .ts yerine .txt segment kullanır; bu yüzden yorum/boş olmayan
    // tüm satırları generic olarak proxy'den geçiriyoruz.
    const isManifest =
      String(contentType)?.includes('mpegurl') ||
      url.split('?')[0].endsWith('.m3u8')
    if (isManifest) {
      let manifest = Buffer.from(response.data).toString('utf-8')
      const keepRef = referer || new URL(url).origin
      const baseUrl = url.substring(0, url.lastIndexOf('/') + 1)
      const resolve = (line: string) => {
        const trimmed = line.trim()
        if (trimmed.startsWith('http')) return trimmed
        if (trimmed.startsWith('/')) return `${new URL(url).origin}${trimmed}`
        return `${baseUrl}${trimmed}`
      }
      manifest = manifest
        .split('\n')
        .map((line: string) => {
          const trimmed = line.trim()
          // Yorum/etiket veya boş satırları olduğu gibi bırak
          if (!trimmed || trimmed.startsWith('#')) {
            // EXT-X-KEY gibi URI="..." içeren etiketleri de proxy'le
            if (trimmed.includes('URI="')) {
              return line.replace(/URI="([^"]+)"/g, (_m, uri) => {
                const abs = resolve(uri)
                return `URI="/api/proxy?url=${encodeURIComponent(abs)}&referer=${encodeURIComponent(keepRef)}"`
              })
            }
            return line
          }
          const abs = resolve(trimmed)
          return `/api/proxy?url=${encodeURIComponent(abs)}&referer=${encodeURIComponent(keepRef)}`
        })
        .join('\n')
      return new NextResponse(manifest, {
        headers: { ...headers, 'Content-Type': 'application/vnd.apple.mpegurl' },
      })
    }

    return new NextResponse(response.data, { headers })
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Proxy hatası' },
      { status: error?.response?.status || 500 }
    )
  }
}
