import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EntityDetail } from '@/components/entity-detail'
import { findEntity } from '@/domain/catalog'
import { loadCatalog } from '@/lib/catalog-repository'

export const generateMetadata = async ({
  params
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> => {
  const [{ snapshot }, { slug }] = await Promise.all([loadCatalog(), params])
  const entity = findEntity(snapshot, 'product', slug)
  return { title: entity?.name ?? 'Nie znaleziono produktu' }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ snapshot }, { slug }] = await Promise.all([loadCatalog(), params])
  const entity = findEntity(snapshot, 'product', slug)
  if (!entity) notFound()
  return <EntityDetail entity={entity} snapshot={snapshot} />
}
