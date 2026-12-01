import { IzleContent } from './izle-content'

export default async function IzlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <IzleContent id={id} />
}
