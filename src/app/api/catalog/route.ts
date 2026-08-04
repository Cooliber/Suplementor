import { NextResponse } from 'next/server'

import { filterEntities } from '@/domain/catalog'
import type { EntityType } from '@/domain/types'
import { loadCatalog } from '@/lib/catalog-repository'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const rawType = url.searchParams.get('type')
  const entityType: EntityType | undefined =
    rawType === 'substance' || rawType === 'product' ? rawType : undefined
  const { snapshot, origin, warning } = await loadCatalog()
  const entities = filterEntities(snapshot, {
    entityType,
    category: url.searchParams.get('category') || undefined,
    query: url.searchParams.get('q') || undefined
  })

  return NextResponse.json({
    schemaVersion: snapshot.schemaVersion,
    origin,
    warning,
    count: entities.length,
    entities
  })
}
