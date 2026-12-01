export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ items: [] }, { status: 401 })
    const items = await prisma.watchlist.findMany({
      where: { userId: (session.user as any).id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ items })
  } catch (error: any) {
    return NextResponse.json({ items: [], error: error?.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
    const body = await request.json()
    const item = await prisma.watchlist.upsert({
      where: {
        userId_tmdbId_mediaType: {
          userId: (session.user as any).id,
          tmdbId: body.tmdbId,
          mediaType: body.mediaType,
        },
      },
      create: {
        userId: (session.user as any).id,
        tmdbId: body.tmdbId,
        mediaType: body.mediaType,
        title: body.title,
        posterPath: body.posterPath,
      },
      update: {},
    })
    return NextResponse.json({ item })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
    const { tmdbId, mediaType } = await request.json()
    await prisma.watchlist.delete({
      where: {
        userId_tmdbId_mediaType: {
          userId: (session.user as any).id,
          tmdbId,
          mediaType,
        },
      },
    })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message }, { status: 500 })
  }
}
