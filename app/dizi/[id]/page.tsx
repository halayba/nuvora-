import { DiziDetailContent } from './dizi-detail-content'

export default async function DiziDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DiziDetailContent id={id} />
}
