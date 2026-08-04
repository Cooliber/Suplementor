import type { CatalogSnapshot } from '@/domain/types'

export type ProjectionResult =
  | { status: 'disabled'; projected: 0 }
  | { status: 'synced'; projected: number }
  | { status: 'unavailable'; projected: 0; reason: string }

export const projectToHyperspace = async (
  snapshot: CatalogSnapshot,
  fetcher: typeof fetch = fetch
): Promise<ProjectionResult> => {
  const endpoint = process.env.HYPERSPACE_SYNC_URL
  if (!endpoint) return { status: 'disabled', projected: 0 }

  const records = [
    ...snapshot.substances.map((entity) => ({
      id: entity.id,
      type: entity.entityType,
      name: entity.name,
      text: entity.description,
      categories: entity.classifications.map((item) => item.categorySlug),
      sourceIds: entity.sourceIds
    })),
    ...snapshot.products.map((entity) => ({
      id: entity.id,
      type: entity.entityType,
      name: entity.name,
      text: entity.description,
      categories: entity.classifications.map((item) => item.categorySlug),
      sourceIds: entity.sourceIds
    }))
  ]

  try {
    const response = await fetcher(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(process.env.HYPERSPACE_API_KEY
          ? { authorization: `Bearer ${process.env.HYPERSPACE_API_KEY}` }
          : {})
      },
      body: JSON.stringify({ schemaVersion: 1, records }),
      signal: AbortSignal.timeout(10_000)
    })

    if (!response.ok) {
      return {
        status: 'unavailable',
        projected: 0,
        reason: `HTTP ${response.status}`
      }
    }
    const acknowledgment = (await response.json().catch(() => null)) as {
      accepted?: unknown
    } | null
    if (
      !acknowledgment ||
      typeof acknowledgment.accepted !== 'number' ||
      acknowledgment.accepted !== records.length
    ) {
      return {
        status: 'unavailable',
        projected: 0,
        reason: 'Adapter nie potwierdził liczby przyjętych rekordów.'
      }
    }
    return { status: 'synced', projected: acknowledgment.accepted }
  } catch (error) {
    return {
      status: 'unavailable',
      projected: 0,
      reason: error instanceof Error ? error.message : 'Nieznany błąd'
    }
  }
}
