import { FilmDetailContent } from './film-detail-content'

export default async function FilmDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FilmDetailContent id={id} />
}
