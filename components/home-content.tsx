'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/header'
import { HeroSection } from '@/components/hero-section'
import { ContentCarousel } from '@/components/content-carousel'
import { GENRES } from '@/lib/tmdb'
import { Loader2 } from 'lucide-react'

const GENRE_FILTERS = [
  { id: 0, name: 'Tümü' },
  { id: 28, name: 'Aksiyon' },
  { id: 35, name: 'Komedi' },
  { id: 18, name: 'Dram' },
  { id: 27, name: 'Korku' },
  { id: 878, name: 'Bilim Kurgu' },
  { id: 16, name: 'Animasyon' },
  { id: 53, name: 'Gerilim' },
  { id: 10749, name: 'Romantik' },
  { id: 99, name: 'Belgesel' },
]

export function HomeContent() {
  const [trending, setTrending] = useState<any[]>([])
  const [popularMovies, setPopularMovies] = useState<any[]>([])
  const [popularTv, setPopularTv] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [genreFilter, setGenreFilter] = useState(0)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendRes, movieRes, tvRes] = await Promise.all([
          fetch('/api/tmdb/trending'),
          fetch('/api/tmdb/popular-movies'),
          fetch('/api/tmdb/popular-tv'),
        ])
        const [trendData, movieData, tvData] = await Promise.all([
          trendRes.json(),
          movieRes.json(),
          tvRes.json(),
        ])
        setTrending(trendData?.results ?? [])
        setPopularMovies(movieData?.results ?? [])
        setPopularTv(tvData?.results ?? [])
      } catch (err) {
        console.error('Veri yüklenemedi:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const filteredMovies = genreFilter === 0
    ? popularMovies
    : (popularMovies ?? []).filter((m: any) => m?.genre_ids?.includes(genreFilter))

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection items={trending} />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-10 py-8">
        {/* Genre Filters */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
          {GENRE_FILTERS.map((g) => (
            <button
              key={g.id}
              onClick={() => setGenreFilter(g.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                genreFilter === g.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Trend */}
        <ContentCarousel title="🔥 Trend İçerikler" items={trending} />

        {/* Popular Movies */}
        <ContentCarousel
          title="🎬 Popüler Filmler"
          items={filteredMovies}
          mediaType="movie"
        />

        {/* Popular TV */}
        <ContentCarousel title="📺 Popüler Diziler" items={popularTv} mediaType="tv" />
      </div>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-2xl font-display font-extrabold tracking-tight bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
            NUVORA
          </span>
          <p className="text-sm text-muted-foreground">
            © 2026 NUVORA. Film ve dizi izleme platformu.
          </p>
        </div>
      </footer>
    </div>
  )
}
