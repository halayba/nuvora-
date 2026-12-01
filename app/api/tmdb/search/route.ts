export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { tmdbFetch } from '@/lib/tmdb'

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get('q')
    if (!q) return NextResponse.json({ results: [] })
    const data = await tmdbFetch('/search/multi', { query: q })
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ results: [], error: error?.message }, { status: 500 })
  }
}
