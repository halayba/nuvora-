'use client'

import { useState } from 'react'
import { SITES } from '@/lib/sites-config'
import { Play, Loader2, AlertCircle, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiteSelectorProps {
  title: string
  tmdbId: number
  mediaType: 'movie' | 'tv'
  season?: number
  episode?: number
  onSourceSelect?: (url: string, referer: string) => void
}

export function SiteSelector({ title, tmdbId, mediaType, season, episode, onSourceSelect }: SiteSelectorProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [sources, setSources] = useState<Record<string, any[]>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  const fetchSources = async (siteSlug: string, siteName: string) => {
    setLoading(siteSlug)
    setErrors((prev) => ({ ...(prev ?? {}), [siteSlug]: '' }))
    try {
      const params = new URLSearchParams({
        query: title,
        type: mediaType,
        ...(season ? { season: String(season) } : {}),
        ...(episode ? { episode: String(episode) } : {}),
      })
      const res = await fetch(`/api/sources/${siteSlug}?${params}`)
      const data = await res.json()
      if (data?.sources?.length > 0) {
        setSources((prev) => ({ ...(prev ?? {}), [siteSlug]: data.sources }))
      } else {
        setErrors((prev) => ({ ...(prev ?? {}), [siteSlug]: data?.error || 'Kaynak bulunamadı' }))
      }
    } catch (err: any) {
      setErrors((prev) => ({ ...(prev ?? {}), [siteSlug]: 'Bağlantı hatası' }))
    } finally {
      setLoading(null)
    }
  }

  const handlePlay = (url: string, referer: string) => {
    if (onSourceSelect) {
      onSourceSelect(url, referer)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-display font-bold">Kaynak Seç</h3>
      <div className="grid gap-2">
        {(SITES ?? []).filter((s) => s.enabled).map((site) => (
          <div
            key={site.slug}
            className={cn(
              'rounded-lg bg-card border p-3',
              site.slug === 'rectv' ? 'border-primary/60 ring-1 ring-primary/30' : 'border-border'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ExternalLink className={cn('w-4 h-4', site.slug === 'rectv' ? 'text-primary' : 'text-muted-foreground')} />
                <span className="font-medium text-sm">{site.name}</span>
                {site.slug === 'rectv' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">Çalışıyor</span>
                )}
              </div>
              <button
                onClick={() => fetchSources(site.slug, site.name)}
                disabled={loading === site.slug}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                  'bg-primary/10 text-primary hover:bg-primary/20',
                  loading === site.slug && 'opacity-50 cursor-not-allowed'
                )}
              >
                {loading === site.slug ? (
                  <><Loader2 className="w-3 h-3 animate-spin" /> Aranıyor...</>
                ) : (
                  <><Play className="w-3 h-3" /> Kaynak Bul</>
                )}
              </button>
            </div>

            {/* Sources */}
            {sources[site.slug]?.length > 0 && (
              <div className="mt-2 space-y-1">
                {(sources[site.slug] ?? []).map((src: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => handlePlay(src.url, src.referer || site.baseUrl)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md bg-secondary/50 hover:bg-secondary text-sm transition-colors text-left"
                  >
                    <Play className="w-4 h-4 text-primary" />
                    <span>{src.label} - {src.quality}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Error */}
            {errors[site.slug] && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <AlertCircle className="w-3 h-3" />
                {errors[site.slug]}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
