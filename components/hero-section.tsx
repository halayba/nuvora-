'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react'
import { backdropUrl, posterUrl, GENRES } from '@/lib/tmdb'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface HeroSectionProps {
  items: any[]
}

export function HeroSection({ items }: HeroSectionProps) {
  const [current, setCurrent] = useState(0)
  const safeItems = (items ?? []).slice(0, 5)

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % safeItems.length)
  }, [safeItems.length])

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + safeItems.length) % safeItems.length)
  }, [safeItems.length])

  useEffect(() => {
    if (safeItems.length <= 1) return
    const interval = setInterval(next, 7000)
    return () => clearInterval(interval)
  }, [next, safeItems.length])

  if (!safeItems.length) return null

  const item = safeItems[current]
  const title = item?.title || item?.name || ''
  const overview = item?.overview || ''
  const backdrop = backdropUrl(item?.backdrop_path, 'original')
  const mediaType = item?.media_type === 'tv' ? 'tv' : 'movie'
  const href = mediaType === 'tv' ? `/dizi/${item?.id}` : `/film/${item?.id}`
  const genreNames = (item?.genre_ids ?? []).slice(0, 3).map((id: number) => GENRES[id]).filter(Boolean)

  return (
    <section className="relative -mt-16 h-[70vh] sm:h-[75vh] md:h-[80vh] min-h-[400px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {backdrop ? (
            <Image
              src={backdrop}
              alt={title}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          ) : (
            <div className="w-full h-full bg-secondary" />
          )}
          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full flex items-end">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-16 sm:pb-20 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              {genreNames.length > 0 && (
                <div className="flex gap-2 mb-3">
                  {genreNames.map((g: string) => (
                    <span key={g} className="px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-medium">
                      {g}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight text-white mb-3 leading-tight">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-gray-300 line-clamp-3 mb-6 leading-relaxed">
                {overview}
              </p>
              <div className="flex gap-3">
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg"
                >
                  <Play className="w-5 h-5 fill-current" /> İzle
                </Link>
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 backdrop-blur-md text-white font-medium hover:bg-white/20 transition-colors border border-white/20"
                >
                  <Info className="w-5 h-5" /> Detaylar
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide controls */}
      {safeItems.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {safeItems.map((_: any, i: number) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={cn(
                  'w-2 h-2 rounded-full transition-all',
                  i === current ? 'bg-primary w-6' : 'bg-white/40 hover:bg-white/60'
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
