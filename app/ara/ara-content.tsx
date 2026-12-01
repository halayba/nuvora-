'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { MovieCard } from '@/components/movie-card'
import { Search, Loader2 } from 'lucide-react'

export function AraContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams?.get('q') || ''
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState(q)

  useEffect(() => {
    if (!q) return
    setLoading(true)
    fetch(`/api/tmdb/search?q=${encodeURIComponent(q)}`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = (data?.results ?? []).filter((r: any) => r?.media_type !== 'person')
        setResults(filtered)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [q])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/ara?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <form onSubmit={handleSearch} className="relative max-w-xl mx-auto mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Film veya dizi ara..."
            className="w-full h-12 pl-12 pr-4 rounded-xl bg-secondary text-foreground placeholder:text-muted-foreground outline-none border border-border focus:border-primary/50 text-base"
            autoFocus
          />
        </form>

        {q && (
          <p className="text-muted-foreground mb-6">
            <span className="font-medium text-foreground">&quot;{q}&quot;</span> için {results.length} sonuç
          </p>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-[40vh]">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {results.map((item: any) => (
              <MovieCard
                key={item?.id}
                id={item?.id}
                title={item?.title || item?.name || ''}
                posterPath={item?.poster_path}
                voteAverage={item?.vote_average}
                releaseDate={item?.release_date || item?.first_air_date}
                mediaType={item?.media_type || 'movie'}
              />
            ))}
          </div>
        ) : q ? (
          <div className="flex flex-col items-center justify-center h-[40vh] text-muted-foreground">
            <Search className="w-12 h-12 mb-3" />
            <p>Sonuç bulunamadı</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
