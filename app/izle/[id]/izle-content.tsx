'use client'

import { useSearchParams } from 'next/navigation'
import { VideoPlayer } from '@/components/video-player'
import { Header } from '@/components/header'
import { Suspense } from 'react'

function IzleInner({ id }: { id: string }) {
  const searchParams = useSearchParams()
  const src = searchParams?.get('src') || ''
  const referer = searchParams?.get('ref') || ''
  const title = searchParams?.get('title') || ''

  if (!src) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground">
            <p>Video kaynağı bulunamadı.</p>
            <p className="text-sm mt-2">İçerik detay sayfasından bir kaynak seçin.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-[1400px] mx-auto">
        <VideoPlayer
          src={decodeURIComponent(src)}
          referer={decodeURIComponent(referer)}
          title={decodeURIComponent(title)}
        />
      </div>
    </div>
  )
}

export function IzleContent({ id }: { id: string }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <IzleInner id={id} />
    </Suspense>
  )
}
