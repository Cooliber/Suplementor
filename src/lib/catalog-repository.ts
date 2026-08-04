import { createHash, randomUUID } from 'node:crypto'

import { and, desc, eq } from 'drizzle-orm'

import { getCatalogSnapshot as getSeedSnapshot } from '@/data/catalog'
import { catalogSnapshotSchema } from '@/domain/schema'
import type { CatalogSnapshot } from '@/domain/types'
import { createDatabase } from '@/lib/db/client'
import {
  catalogSnapshots,
  categories,
  claimSources,
  claims,
  classifications,
  formulas,
  priceObservations,
  products,
  projectionOutbox,
  relationships,
  sources,
  substanceForms,
  substances
} from '@/lib/db/schema'

export interface CatalogRead {
  snapshot: CatalogSnapshot
  origin: 'postgres' | 'committed-seed'
  warning?: string
}

const checksumFor = (snapshot: CatalogSnapshot) =>
  createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')

export const loadCatalog = async (): Promise<CatalogRead> => {
  const database = createDatabase()
  if (!database) {
    return { snapshot: getSeedSnapshot(), origin: 'committed-seed' }
  }

  try {
    const [row] = await database
      .select({ payload: catalogSnapshots.payload })
      .from(catalogSnapshots)
      .where(eq(catalogSnapshots.status, 'published'))
      .orderBy(desc(catalogSnapshots.publishedAt))
      .limit(1)

    if (!row) {
      return {
        snapshot: getSeedSnapshot(),
        origin: 'committed-seed',
        warning: 'Brak opublikowanego snapshotu PostgreSQL.'
      }
    }

    return {
      snapshot: catalogSnapshotSchema.parse(row.payload) as CatalogSnapshot,
      origin: 'postgres'
    }
  } catch (error) {
    if (process.env.SUPLEMENTOR_REQUIRE_DATABASE === 'true') throw error
    return {
      snapshot: getSeedSnapshot(),
      origin: 'committed-seed',
      warning: 'PostgreSQL jest niedostępny; użyto wersji wbudowanej.'
    }
  }
}

export const publishCatalog = async (
  snapshot: CatalogSnapshot,
  publishedBy: string
): Promise<{ id: string; checksum: string }> => {
  const database = createDatabase()
  if (!database) {
    throw new Error('DATABASE_URL jest wymagany do publikacji.')
  }

  const payload = catalogSnapshotSchema.parse(snapshot) as CatalogSnapshot
  const checksum = checksumFor(payload)
  const id = randomUUID()
  const outboxId = randomUUID()

  await database.transaction(async (transaction) => {
    await transaction.delete(claimSources)
    await transaction.delete(classifications)
    await transaction.delete(priceObservations)
    await transaction.delete(claims)
    await transaction.delete(relationships)
    await transaction.delete(products)
    await transaction.delete(formulas)
    await transaction.delete(substanceForms)
    await transaction.delete(substances)
    await transaction.delete(categories)
    await transaction.delete(sources)

    await transaction.insert(sources).values(
      payload.sources.map((source) => ({
        id: source.id,
        title: source.title,
        kind: source.kind,
        url: source.url ?? null,
        checksum: source.checksum,
        retrievedAt: new Date(source.retrievedAt),
        metadata: {
          ...(source.authors ? { authors: source.authors } : {}),
          ...(source.year ? { year: source.year } : {})
        }
      }))
    )
    await transaction.insert(categories).values(payload.categories)
    await transaction.insert(substances).values(
      payload.substances.map((substance) => ({
        id: substance.id,
        slug: substance.slug,
        name: substance.name,
        kind: substance.kind,
        description: substance.description,
        aliases: substance.aliases,
        mechanismSystems: substance.mechanismSystems,
        safety: substance.safety,
        status: substance.status,
        updatedAt: new Date(substance.updatedAt)
      }))
    )
    await transaction.insert(substanceForms).values(
      payload.substanceForms.map((form) => ({
        id: form.id,
        slug: form.slug,
        substanceId: form.substanceId,
        name: form.name,
        formType: form.formType,
        standardization: form.standardization ?? null,
        status: form.status
      }))
    )
    await transaction.insert(formulas).values(
      payload.formulas.map((formula) => ({
        id: formula.id,
        slug: formula.slug,
        name: formula.name,
        ingredients: formula.ingredients,
        rawIngredients: formula.rawIngredients ?? null,
        status: formula.status
      }))
    )
    await transaction.insert(products).values(
      payload.products.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        formulaId: product.formulaId,
        description: product.description,
        status: product.status,
        updatedAt: new Date(product.updatedAt)
      }))
    )

    const entityClaims = [
      ...payload.substances.flatMap((entity) =>
        entity.claims.map((claim) => ({ entity, claim }))
      ),
      ...payload.products.flatMap((entity) =>
        entity.claims.map((claim) => ({ entity, claim }))
      )
    ]
    if (entityClaims.length > 0) {
      await transaction.insert(claims).values(
        entityClaims.map(({ entity, claim }) => ({
          id: claim.id,
          entityType: entity.entityType,
          entityId: entity.id,
          kind: claim.kind,
          text: claim.text,
          evidenceGrade: claim.evidenceGrade,
          status: claim.status
        }))
      )
      await transaction.insert(claimSources).values(
        entityClaims.flatMap(({ claim }) =>
          claim.sourceIds.map((sourceId) => ({ claimId: claim.id, sourceId }))
        )
      )
    }

    const entityClassifications = [
      ...payload.substances.flatMap((entity) =>
        entity.classifications.map((classification) => ({ entity, classification }))
      ),
      ...payload.products.flatMap((entity) =>
        entity.classifications.map((classification) => ({ entity, classification }))
      )
    ]
    if (entityClassifications.length > 0) {
      await transaction.insert(classifications).values(
        entityClassifications.map(({ entity, classification }) => ({
          entityType: entity.entityType,
          entityId: entity.id,
          categorySlug: classification.categorySlug,
          sourceId: classification.sourceId,
          confidenceBasisPoints: Math.round(classification.confidence * 10_000),
          status: classification.status
        }))
      )
    }
    if (payload.relationships.length > 0) {
      await transaction.insert(relationships).values(
        payload.relationships.map((relationship) => ({
          id: relationship.id,
          sourceId: relationship.sourceId,
          targetId: relationship.targetId,
          type: relationship.type,
          description: relationship.description,
          provenanceSourceIds: relationship.provenanceSourceIds,
          status: relationship.status
        }))
      )
    }
    const prices = payload.products.flatMap((product) =>
      product.prices.map((price) => ({ product, price }))
    )
    if (prices.length > 0) {
      await transaction.insert(priceObservations).values(
        prices.map(({ product, price }) => ({
          id: price.id,
          productId: product.id,
          amount: String(price.amount),
          currency: price.currency,
          vendor: price.vendor,
          url: price.url ?? null,
          sourceIds: price.sourceIds,
          observedAt: new Date(price.observedAt)
        }))
      )
    }

    await transaction
      .update(catalogSnapshots)
      .set({ status: 'archived' })
      .where(eq(catalogSnapshots.status, 'published'))

    await transaction.insert(catalogSnapshots).values({
      id,
      schemaVersion: payload.schemaVersion,
      payload,
      status: 'published',
      sourceChecksum: checksum,
      publishedAt: new Date(),
      publishedBy
    })

    await transaction.insert(projectionOutbox).values({
      id: outboxId,
      entityType: 'catalog-snapshot',
      entityId: id,
      operation: 'upsert',
      payload: { checksum }
    })
  })

  return { id, checksum }
}

export const stageCatalogReview = async (
  snapshot: CatalogSnapshot,
  stagedBy: string
): Promise<{ id: string; checksum: string }> => {
  const database = createDatabase()
  if (!database) throw new Error('DATABASE_URL jest wymagany do przeglądu.')
  const payload = catalogSnapshotSchema.parse(snapshot) as CatalogSnapshot
  const id = randomUUID()
  const checksum = checksumFor(payload)
  await database.insert(catalogSnapshots).values({
    id,
    schemaVersion: payload.schemaVersion,
    payload,
    status: 'draft',
    sourceChecksum: checksum,
    publishedBy: stagedBy
  })
  return { id, checksum }
}

export const updateCatalogReview = async (input: {
  snapshotId: string
  entityType: 'substance' | 'product'
  entityId: string
  status: 'draft' | 'published' | 'rejected'
}): Promise<{ id: string; status: string }> => {
  const database = createDatabase()
  if (!database) throw new Error('DATABASE_URL jest wymagany do przeglądu.')
  const [row] = await database
    .select({ payload: catalogSnapshots.payload })
    .from(catalogSnapshots)
    .where(
      and(
        eq(catalogSnapshots.id, input.snapshotId),
        eq(catalogSnapshots.status, 'draft')
      )
    )
    .limit(1)
  if (!row) throw new Error('Nie znaleziono roboczego snapshotu.')

  const snapshot = catalogSnapshotSchema.parse(row.payload) as CatalogSnapshot
  const collection =
    input.entityType === 'substance' ? snapshot.substances : snapshot.products
  const entity = collection.find((item) => item.id === input.entityId)
  if (!entity) throw new Error('Nie znaleziono rekordu w snapshocie.')
  entity.status = input.status

  await database
    .update(catalogSnapshots)
    .set({ payload: snapshot, sourceChecksum: checksumFor(snapshot) })
    .where(eq(catalogSnapshots.id, input.snapshotId))
  return { id: entity.id, status: entity.status }
}

export const publishCatalogReview = async (
  snapshotId: string,
  publishedBy: string
): Promise<{ id: string; checksum: string }> => {
  const database = createDatabase()
  if (!database) throw new Error('DATABASE_URL jest wymagany do publikacji.')
  const [row] = await database
    .select({ payload: catalogSnapshots.payload })
    .from(catalogSnapshots)
    .where(
      and(eq(catalogSnapshots.id, snapshotId), eq(catalogSnapshots.status, 'draft'))
    )
    .limit(1)
  if (!row) throw new Error('Nie znaleziono roboczego snapshotu.')
  return publishCatalog(catalogSnapshotSchema.parse(row.payload) as CatalogSnapshot, publishedBy)
}
