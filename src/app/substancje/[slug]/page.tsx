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
  const entity = findEntity(snapshot, 'substance', slug)
  return { title: entity?.name ?? 'Nie znaleziono substancji' }
}

export default async function SubstancePage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ snapshot }, { slug }] = await Promise.all([loadCatalog(), params])
  const entity = findEntity(snapshot, 'substance', slug)
  if (!entity) notFound()
  return <EntityDetail entity={entity} snapshot={snapshot} />
}
