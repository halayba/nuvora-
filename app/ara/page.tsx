import { AraContent } from './ara-content'
import { Suspense } from 'react'

export const metadata = { title: 'Ara - NUVORA' }

export default function AraPage() {
  return (
    <Suspense>
      <AraContent />
    </Suspense>
  )
}
