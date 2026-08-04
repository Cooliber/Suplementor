import type {
  CatalogEntity,
  CatalogSnapshot,
  ComparisonMetric,
  ComparisonResult,
  EntityType,
  Product,
  Substance
} from './types'

export const publishedEntities = (
  snapshot: CatalogSnapshot,
  entityType?: EntityType
): CatalogEntity[] => {
  const entities: CatalogEntity[] =
    entityType === 'product'
      ? snapshot.products
      : entityType === 'substance'
        ? snapshot.substances
        : [...snapshot.substances, ...snapshot.products]

  return entities.filter((entity) => entity.status === 'published')
}

export const findEntity = (
  snapshot: CatalogSnapshot,
  entityType: EntityType,
  slug: string
): CatalogEntity | undefined =>
  publishedEntities(snapshot, entityType).find((entity) => entity.slug === slug)

export const filterEntities = (
  snapshot: CatalogSnapshot,
  options: {
    entityType?: EntityType | undefined
    category?: string | undefined
    query?: string | undefined
  }
): CatalogEntity[] => {
  const normalizedQuery = options.query?.trim().toLocaleLowerCase('pl') ?? ''

  return publishedEntities(snapshot, options.entityType).filter((entity) => {
    const categoryMatches =
      options.category === undefined ||
      entity.classifications.some(
        (classification) =>
          classification.status === 'published' &&
          classification.categorySlug === options.category
      )
    const haystack =
      entity.entityType === 'substance'
        ? [entity.name, ...entity.aliases, entity.description]
        : [entity.name, entity.brand, entity.description]
    const queryMatches =
      normalizedQuery.length === 0 ||
      haystack.some((value) => value.toLocaleLowerCase('pl').includes(normalizedQuery))

    return categoryMatches && queryMatches
  })
}

const evidenceMetric = (
  entity: CatalogEntity,
  snapshot: CatalogSnapshot
): ComparisonMetric => {
  const evidenceSourceIds =
    entity.entityType === 'substance'
      ? new Set(entity.evidence.sourceIds)
      : new Set(
          entity.claims
            .filter((claim) => claim.status === 'published')
            .flatMap((claim) => claim.sourceIds)
        )
  const scientificCount = snapshot.sources.filter(
    (source) =>
      evidenceSourceIds.has(source.id) && source.kind === 'scientific-citation'
  ).length

  return {
    key: 'evidence',
    label: 'Profil dowodów',
    value: `${scientificCount} źródeł naukowych`,
    detail:
      scientificCount > 0
        ? 'Liczba zachowanych metadanych źródeł; nie jest oceną skuteczności.'
        : 'Brak zweryfikowanego źródła naukowego w bieżącym imporcie.'
  }
}

const safetyMetric = (entity: CatalogEntity): ComparisonMetric => {
  if (entity.entityType === 'product') {
    return {
      key: 'safety',
      label: 'Dane bezpieczeństwa',
      value: 'Dziedziczone ostrożnie',
      detail: 'Produkt nie dziedziczy automatycznie bezpieczeństwa składników.'
    }
  }
  const sections = [
    entity.safety.adverseEffects.length > 0,
    entity.safety.interactions.length > 0,
    entity.safety.contraindications.length > 0,
    entity.safety.regulatoryNote !== undefined
  ]
  const covered = sections.filter(Boolean).length

  return {
    key: 'safety',
    label: 'Pokrycie bezpieczeństwa',
    value: `${covered}/4 sekcje`,
    detail: 'Działania niepożądane, interakcje, przeciwwskazania i status regulacyjny.'
  }
}

const dataMetric = (entity: CatalogEntity): ComparisonMetric => {
  const claims = entity.claims.filter((claim) => claim.status === 'published')
  const claimsWithSources = claims.filter((claim) => claim.sourceIds.length > 0).length
  const coverage =
    claims.length === 0 ? 0 : Math.round((claimsWithSources / claims.length) * 100)

  return {
    key: 'data',
    label: 'Kompletność proweniencji',
    value: `${coverage}%`,
    detail: `${claimsWithSources} z ${claims.length} opublikowanych twierdzeń wskazuje źródło.`
  }
}

const relationMetric = (
  entity: CatalogEntity,
  snapshot: CatalogSnapshot
): ComparisonMetric => {
  const count = snapshot.relationships.filter(
    (relationship) =>
      relationship.status === 'published' &&
      (relationship.sourceId === entity.id || relationship.targetId === entity.id)
  ).length

  return {
    key: 'relations',
    label: 'Powiązania',
    value: String(count),
    detail: 'Opublikowane, typowane relacje bez krawędzi podobieństwa generowanych przez AI.'
  }
}

const freshnessMetric = (entity: CatalogEntity): ComparisonMetric => {
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(entity.updatedAt).getTime()) / 86_400_000)
  )

  return {
    key: 'freshness',
    label: 'Aktualność rekordu',
    value: `${days} dni`,
    detail: 'Czas od ostatniej walidacji lub importu rekordu.'
  }
}

const priceMetric = (entity: CatalogEntity): ComparisonMetric => {
  const latest =
    entity.entityType === 'product'
      ? [...entity.prices].sort((a, b) => b.observedAt.localeCompare(a.observedAt))[0]
      : undefined

  return {
    key: 'price',
    label: 'Cena obserwowana',
    value:
      latest === undefined
        ? 'Brak'
        : new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: latest.currency
          }).format(latest.amount),
    detail:
      latest === undefined
        ? 'Cena substancji nie jest porównywana bez konkretnego produktu.'
        : `${latest.vendor}, obserwacja ${latest.observedAt.slice(0, 10)}.`
  }
}

export const metricsForEntity = (
  entity: CatalogEntity,
  snapshot: CatalogSnapshot
): ComparisonMetric[] => [
  evidenceMetric(entity, snapshot),
  safetyMetric(entity),
  dataMetric(entity),
  relationMetric(entity, snapshot),
  freshnessMetric(entity),
  priceMetric(entity)
]

export const buildComparison = (
  snapshot: CatalogSnapshot,
  entityType: EntityType,
  ids: string[]
): ComparisonResult => {
  const uniqueIds = [...new Set(ids.filter(Boolean))]
  if (uniqueIds.length < 2 || uniqueIds.length > 4) {
    throw new Error('Porównanie wymaga od 2 do 4 unikalnych pozycji.')
  }

  const entities = publishedEntities(snapshot, entityType).filter((entity) =>
    uniqueIds.includes(entity.id)
  )
  if (entities.length !== uniqueIds.length) {
    throw new Error('Co najmniej jedna pozycja nie istnieje lub nie jest opublikowana.')
  }

  return {
    entityType,
    columns: entities.map((entity) => ({
      entity,
      metrics: metricsForEntity(entity, snapshot)
    }))
  }
}

export const isSubstance = (entity: CatalogEntity): entity is Substance =>
  entity.entityType === 'substance'

export const isProduct = (entity: CatalogEntity): entity is Product =>
  entity.entityType === 'product'
