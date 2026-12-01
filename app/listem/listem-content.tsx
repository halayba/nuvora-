'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { MovieCard } from '@/components/movie-card'
import { Bookmark, Loader2 } from 'lucide-react'

export function ListemContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/giris')
      return
    }
    if (status === 'authenticated') {
      fetch('/api/watchlist')
        .then((res) => res.json())
        .then((data) => setItems(data?.items ?? []))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [status, router])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Bookmark className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-display font-extrabold tracking-tight">Listem</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[40vh]">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[40vh] text-muted-foreground">
            <Bookmark className="w-12 h-12 mb-3" />
            <p>Listeniz boş</p>
            <p className="text-sm mt-1">İçerilkleri detay sayfasından listeye ekleyebilirsiniz.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {items.map((item: any) => (
              <MovieCard
                key={item?.id}
                id={item?.tmdbId}
                title={item?.title || ''}
                posterPath={item?.posterPath}
                mediaType={item?.mediaType || 'movie'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
