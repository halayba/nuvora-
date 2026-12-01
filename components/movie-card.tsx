'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Star } from 'lucide-react'
import { posterUrl } from '@/lib/tmdb'
import { motion } from 'framer-motion'
import { useState } from 'react'

interface MovieCardProps {
  id: number
  title: string
  posterPath: string | null
  voteAverage?: number
  releaseDate?: string
  mediaType?: string
}

export function MovieCard({ id, title, posterPath, voteAverage, releaseDate, mediaType = 'movie' }: MovieCardProps) {
  const [imgError, setImgError] = useState(false)
  const href = mediaType === 'tv' ? `/dizi/${id}` : `/film/${id}`
  const year = releaseDate ? new Date(releaseDate).getFullYear() : null
  const rating = voteAverage ? voteAverage.toFixed(1) : null

  return (
    <Link href={href} className="group block">
      <motion.div
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="relative rounded-lg overflow-hidden bg-card shadow-md"
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] bg-secondary">
          {!imgError ? (
            <Image
              src={posterUrl(posterPath)}
              alt={title || 'İçerik'}
              fill
              className="object-cover transition-opacity group-hover:opacity-80"
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 185px"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
              Görsel Yok
            </div>
          )}

          {/* Rating badge */}
          {rating && (
            <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md bg-black/70 backdrop-blur-sm text-xs font-medium">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-white">{rating}</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
            <span className="text-white text-sm font-medium leading-tight">İzle</span>
          </div>
        </div>

        {/* Info */}
        <div className="p-2">
          <h3 className="text-sm font-medium text-foreground truncate" title={title ?? ''}>
            {title || 'Bilinmeyen'}
          </h3>
          {year && (
            <p className="text-xs text-muted-foreground mt-0.5">{year}</p>
          )}
        </div>
      </motion.div>
    </Link>
  )
}
