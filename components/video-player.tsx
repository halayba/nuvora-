'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Play, Pause, Maximize, Minimize, Volume2, VolumeX,
  SkipBack, SkipForward, ArrowLeft, Settings, Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface VideoPlayerProps {
  src: string
  referer?: string
  title?: string
  poster?: string
}

export function VideoPlayer({ src, referer, title, poster }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showControls, setShowControls] = useState(true)
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()

  const proxyUrl = useCallback(() => {
    if (!src) return ''
    if (src.startsWith('/api/proxy')) return src
    return `/api/proxy?url=${encodeURIComponent(src)}&referer=${encodeURIComponent(referer || '')}`
  }, [src, referer])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return

    let hls: any = null
    const initHls = async () => {
      try {
        const url = proxyUrl()
        if (url.includes('.m3u8') || src.includes('.m3u8')) {
          const Hls = (await import('hls.js')).default
          if (Hls.isSupported()) {
            hls = new Hls({
              xhrSetup: (xhr: any) => {
                xhr.withCredentials = false
              },
            })
            hls.loadSource(url)
            hls.attachMedia(video)
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              setLoading(false)
            })
            hls.on(Hls.Events.ERROR, (_: any, data: any) => {
              if (data.fatal) {
                setError('Video yüklenemedi')
                setLoading(false)
              }
            })
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url
            setLoading(false)
          }
        } else {
          video.src = url
          setLoading(false)
        }
      } catch (err: any) {
        setError('Video yüklenirken hata oluştu')
        setLoading(false)
      }
    }
    initHls()

    return () => {
      if (hls) {
        hls.destroy()
      }
    }
  }, [src, proxyUrl])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onTimeUpdate = () => setCurrentTime(video.currentTime)
    const onDuration = () => setDuration(video.duration || 0)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onWaiting = () => setLoading(true)
    const onCanPlay = () => setLoading(false)
    video.addEventListener('timeupdate', onTimeUpdate)
    video.addEventListener('loadedmetadata', onDuration)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('waiting', onWaiting)
    video.addEventListener('canplay', onCanPlay)
    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate)
      video.removeEventListener('loadedmetadata', onDuration)
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('waiting', onWaiting)
      video.removeEventListener('canplay', onCanPlay)
    }
  }, [])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (playing) video.pause()
    else video.play().catch(() => {})
  }

  const toggleFullscreen = async () => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.().catch(() => {})
      setFullscreen(true)
    } else {
      await document.exitFullscreen?.().catch(() => {})
      setFullscreen(false)
    }
  }

  const seek = (seconds: number) => {
    const video = videoRef.current
    if (video) video.currentTime = Math.max(0, Math.min(video.currentTime + seconds, duration))
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current
    const rect = e.currentTarget.getBoundingClientRect()
    if (video && rect.width > 0) {
      const pct = (e.clientX - rect.left) / rect.width
      video.currentTime = pct * duration
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const handleMouseMove = () => {
    setShowControls(true)
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current)
    controlsTimeout.current = setTimeout(() => {
      if (playing) setShowControls(false)
    }, 3000)
  }

  if (error) {
    return (
      <div className="w-full aspect-video bg-black flex flex-col items-center justify-center text-white gap-4 rounded-lg">
        <Settings className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground">{error}</p>
        <button onClick={() => router.back()} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm">
          Geri Dön
        </button>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { if (playing) setShowControls(false) }}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        poster={poster || undefined}
        onClick={togglePlay}
        playsInline
      />

      {/* Loading */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}

      {/* Controls */}
      <div
        className={cn(
          'absolute inset-0 flex flex-col justify-between transition-opacity',
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      >
        {/* Top bar */}
        <div className="flex items-center gap-3 p-4 bg-gradient-to-b from-black/60 to-transparent">
          <button onClick={() => router.back()} className="p-1 rounded hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <span className="text-white text-sm font-medium truncate">{title ?? ''}</span>
        </div>

        {/* Center play */}
        <div className="flex items-center justify-center">
          <button onClick={togglePlay} className="p-4 rounded-full bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-colors">
            {playing ? <Pause className="w-10 h-10 text-white" /> : <Play className="w-10 h-10 text-white fill-white" />}
          </button>
        </div>

        {/* Bottom bar */}
        <div className="p-4 bg-gradient-to-t from-black/60 to-transparent">
          {/* Progress */}
          <div className="h-1 bg-white/20 rounded-full cursor-pointer mb-3 group/progress" onClick={handleProgressClick}>
            <div
              className="h-full bg-primary rounded-full relative"
              style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="text-white hover:text-primary transition-colors">
                {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button onClick={() => seek(-10)} className="text-white hover:text-primary transition-colors">
                <SkipBack className="w-5 h-5" />
              </button>
              <button onClick={() => seek(10)} className="text-white hover:text-primary transition-colors">
                <SkipForward className="w-5 h-5" />
              </button>
              <button onClick={() => setMuted(!muted)} className="text-white hover:text-primary transition-colors">
                {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <span className="text-white text-xs">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <button onClick={toggleFullscreen} className="text-white hover:text-primary transition-colors">
              {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
