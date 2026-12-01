import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NUVORA - Film ve Dizi İzle',
    short_name: 'NUVORA',
    description: 'Türkçe film ve dizi izleme platformu',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d0e14',
    theme_color: '#7C3AED',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  }
}
