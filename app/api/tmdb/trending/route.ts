export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { tmdbFetch } from '@/lib/tmdb'

export async function GET() {
  try {
    const data = await tmdbFetch('/trending/all/week')
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ results: [], error: error?.message }, { status: 500 })
  }
}
