import { NextResponse } from 'next/server'

import { loadCatalog } from '@/lib/catalog-repository'
import { publishedEntities } from '@/domain/catalog'

export async function GET(request: Request) {
  const focus = new URL(request.url).searchParams.get('focus')
  const { snapshot, origin } = await loadCatalog()
  const allEntityIds = new Set(
    [...snapshot.substances, ...snapshot.products].map((entity) => entity.id)
  )
  const publicEntityIds = new Set(publishedEntities(snapshot).map((entity) => entity.id))
  const published = snapshot.relationships.filter(
    (item) =>
      item.status === 'published' &&
      (!allEntityIds.has(item.sourceId) || publicEntityIds.has(item.sourceId)) &&
      (!allEntityIds.has(item.targetId) || publicEntityIds.has(item.targetId))
  )
  const relationships = focus
    ? published.filter((item) => item.sourceId === focus || item.targetId === focus)
    : published
  const sourceIds = new Set(relationships.flatMap((item) => item.provenanceSourceIds))

  return NextResponse.json({
    origin,
    relationships,
    sources: snapshot.sources.filter((source) => sourceIds.has(source.id))
  })
}
