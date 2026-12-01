export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { tmdbFetch } from '@/lib/tmdb'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await tmdbFetch(`/movie/${id}`, { append_to_response: 'credits,videos' })
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ error: error?.message }, { status: 500 })
  }
}
