'use client'

import { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MovieCard } from './movie-card'
import { cn } from '@/lib/utils'

interface ContentCarouselProps {
  title: string
  items: any[]
  mediaType?: string
}

export function ContentCarousel({ title, items, mediaType }: ContentCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 10)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  useEffect(() => {
    checkScroll()
    const el = scrollRef.current
    el?.addEventListener('scroll', checkScroll)
    return () => el?.removeEventListener('scroll', checkScroll)
  }, [items])

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const amount = el.clientWidth * 0.8
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  if (!items?.length) return null

  return (
    <section className="relative">
      <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight mb-4 px-1">
        {title}
      </h2>
      <div className="relative group">
        {/* Scroll buttons */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-0 z-10 w-10 bg-gradient-to-r from-background to-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-0 z-10 w-10 bg-gradient-to-l from-background to-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide pb-2"
        >
          {(items ?? []).map((item: any) => (
            <div key={item?.id} className="shrink-0 w-[140px] sm:w-[160px] md:w-[185px]">
              <MovieCard
                id={item?.id}
                title={item?.title || item?.name || ''}
                posterPath={item?.poster_path}
                voteAverage={item?.vote_average}
                releaseDate={item?.release_date || item?.first_air_date}
                mediaType={mediaType || item?.media_type || 'movie'}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
