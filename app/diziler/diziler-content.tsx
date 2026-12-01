'use client'

import { useState, useEffect, useCallback } from 'react'
import { Header } from '@/components/header'
import { MovieCard } from '@/components/movie-card'
import { Search, Loader2, Tv } from 'lucide-react'

export function DizilerContent() {
  const [shows, setShows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchShows = useCallback(async (query?: string) => {
    setLoading(true)
    try {
      let url = '/api/tmdb/popular-tv'
      if (query) {
        url = `/api/tmdb/search?q=${encodeURIComponent(query)}`
      }
      const res = await fetch(url)
      const data = await res.json()
      let results = data?.results ?? []
      if (query) {
        results = results.filter((r: any) => r?.media_type !== 'movie' && r?.media_type !== 'person')
      }
      setShows(results)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchShows()
  }, [fetchShows])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      fetchShows(searchQuery.trim())
    } else {
      fetchShows()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Tv className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-display font-extrabold tracking-tight">Diziler</h1>
          </div>
          <form onSubmit={handleSearch} className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Dizi ara..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-secondary text-sm text-foreground placeholder:text-muted-foreground outline-none border border-border focus:border-primary/50"
            />
          </form>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[40vh]">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : shows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[40vh] text-muted-foreground">
            <Tv className="w-12 h-12 mb-3" />
            <p>Dizi bulunamadı</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {shows.map((show: any) => (
              <MovieCard
                key={show?.id}
                id={show?.id}
                title={show?.name || show?.title || ''}
                posterPath={show?.poster_path}
                voteAverage={show?.vote_average}
                releaseDate={show?.first_air_date}
                mediaType="tv"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
