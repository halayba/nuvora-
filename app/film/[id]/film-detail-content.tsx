'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Header } from '@/components/header'
import { SiteSelector } from '@/components/site-selector'
import { ContentCarousel } from '@/components/content-carousel'
import { posterUrl, backdropUrl, GENRES } from '@/lib/tmdb'
import {
  Play, Star, Clock, Calendar, Bookmark, BookmarkCheck,
  Loader2, Users, ArrowLeft
} from 'lucide-react'
import { motion } from 'framer-motion'

export function FilmDetailContent({ id }: { id: string }) {
  const [movie, setMovie] = useState<any>(null)
  const [similar, setSimilar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [showSources, setShowSources] = useState(false)
  const { data: session } = useSession()
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieRes, similarRes] = await Promise.all([
          fetch(`/api/tmdb/movie/${id}`),
          fetch(`/api/tmdb/movie/${id}/similar`),
        ])
        const movieData = await movieRes.json()
        const similarData = await similarRes.json()
        setMovie(movieData)
        setSimilar(similarData?.results ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const toggleWatchlist = async () => {
    if (!session?.user) {
      router.push('/giris')
      return
    }
    try {
      if (inWatchlist) {
        await fetch('/api/watchlist', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tmdbId: Number(id), mediaType: 'movie' }),
        })
        setInWatchlist(false)
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tmdbId: Number(id),
            mediaType: 'movie',
            title: movie?.title || '',
            posterPath: movie?.poster_path || '',
          }),
        })
        setInWatchlist(true)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleSourceSelect = (url: string, referer: string) => {
    const encodedUrl = encodeURIComponent(url)
    const encodedRef = encodeURIComponent(referer)
    router.push(`/izle/${id}?src=${encodedUrl}&ref=${encodedRef}&type=movie&title=${encodeURIComponent(movie?.title || '')}`)
  }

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

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground">
          <p>Film bulunamadı</p>
          <Link href="/filmler" className="mt-4 text-primary hover:underline">Filmlere Dön</Link>
        </div>
      </div>
    )
  }

  const backdrop = backdropUrl(movie?.backdrop_path, 'original')
  const genres = (movie?.genres ?? []).map((g: any) => g?.name).filter(Boolean)
  const runtime = movie?.runtime ? `${Math.floor(movie.runtime / 60)}sa ${movie.runtime % 60}dk` : null
  const cast = (movie?.credits?.cast ?? []).slice(0, 10)

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Backdrop */}
      <div className="relative -mt-16 h-[50vh] sm:h-[60vh] overflow-hidden">
        {backdrop ? (
          <Image src={backdrop} alt={movie?.title ?? ''} fill className="object-cover" sizes="100vw" />
        ) : (
          <div className="w-full h-full bg-secondary" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="relative z-10 bg-background -mt-40 pt-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row gap-8"
        >
          {/* Poster */}
          <div className="shrink-0 w-48 sm:w-56 mx-auto md:mx-0">
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
              <Image
                src={posterUrl(movie?.poster_path)}
                alt={movie?.title ?? ''}
                fill
                className="object-cover"
                sizes="224px"
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 bg-[#1a1b2e] rounded-xl p-6 shadow-lg">
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight mb-3">
              {movie?.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300 mb-4">
              {movie?.vote_average > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  {movie.vote_average.toFixed(1)}
                </span>
              )}
              {movie?.release_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(movie.release_date).getFullYear()}
                </span>
              )}
              {runtime && (
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {runtime}
                </span>
              )}
            </div>

            {genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {genres.map((g: string) => (
                  <span key={g} className="px-3 py-1 rounded-full bg-primary/20 text-purple-300 text-xs font-medium">
                    {g}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-6">
              {movie?.overview || 'Açıklama mevcut değil.'}
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              <button
                onClick={() => setShowSources(!showSources)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg"
              >
                <Play className="w-5 h-5 fill-current" /> İzle
              </button>
              <button
                onClick={toggleWatchlist}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-secondary text-gray-200 font-medium hover:bg-secondary/80 transition-colors"
              >
                {inWatchlist ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                {inWatchlist ? 'Listede' : 'Listeye Ekle'}
              </button>
            </div>

            {/* Source selector */}
            {showSources && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-8"
              >
                <SiteSelector
                  title={movie?.title || ''}
                  tmdbId={Number(id)}
                  mediaType="movie"
                  onSourceSelect={handleSourceSelect}
                />
              </motion.div>
            )}

            {/* Cast */}
            {cast.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-display font-bold mb-3 flex items-center gap-2 text-white">
                  <Users className="w-5 h-5" /> Oyuncular
                </h3>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {cast.map((actor: any) => (
                    <div key={actor?.id} className="shrink-0 text-center w-20">
                      <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden bg-secondary mb-1">
                        {actor?.profile_path ? (
                          <Image
                            src={posterUrl(actor.profile_path, 'w185')}
                            alt={actor?.name ?? ''}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            <Users className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-white truncate font-medium">{actor?.name}</p>
                      <p className="text-xs text-gray-300 truncate">{actor?.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Similar */}
        {similar.length > 0 && (
          <div className="mt-12">
            <ContentCarousel title="Benzer Filmler" items={similar} mediaType="movie" />
          </div>
        )}
      </div>
      </div>

      {/* Footer spacer */}
      <div className="h-16" />
    </div>
  )
}
