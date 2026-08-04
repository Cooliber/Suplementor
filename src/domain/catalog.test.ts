import { describe, expect, it } from 'vitest'

import { getCatalogSnapshot } from '@/data/catalog'
import { buildComparison, filterEntities, publishedEntities } from '@/domain/catalog'

describe('canonical catalog', () => {
  const snapshot = getCatalogSnapshot()

  it('validates the approved taxonomy and four-level records', () => {
    expect(snapshot.categories).toHaveLength(21)
    expect(new Set(snapshot.categories.map((item) => item.slug)).size).toBe(21)
    expect(snapshot.substances.length).toBeGreaterThan(0)
    expect(snapshot.substanceForms.length).toBeGreaterThan(0)
    expect(snapshot.formulas).toHaveLength(snapshot.products.length)
    expect(
      snapshot.formulas
        .flatMap((formula) => formula.ingredients)
        .every((ingredient) => Boolean(ingredient.substanceFormId))
    ).toBe(true)
    expect(
      snapshot.relationships.filter((relationship) =>
        relationship.id.startsWith('rel_source_')
      )
    ).toHaveLength(snapshot.importStats.relationships)
    expect(snapshot.sources.every((source) => source.checksum.length === 64)).toBe(true)
  })

  it('does not publish promotional labels as product names', () => {
    const invalid = /^(wyprzedaż|promocja|nowość)$/i
    expect(snapshot.products.some((product) => invalid.test(product.name))).toBe(false)
  })

  it('preserves provenance and separates commercial claims from evidence', () => {
    const published = publishedEntities(snapshot)
    expect(
      published.every(
        (entity) =>
          entity.classifications.every((item) => item.sourceId.length > 0) &&
          entity.claims.every((claim) => claim.sourceIds.length > 0) &&
          (entity.entityType === 'product' ||
            entity.safety.sourceIds.length > 0)
      )
    ).toBe(true)
    expect(
      snapshot.products
        .flatMap((product) => product.claims)
        .filter((claim) => claim.kind === 'commercial')
        .every((claim) => claim.evidenceGrade === 'unverified')
    ).toBe(true)
  })

  it('filters published entities by query and category', () => {
    const entity = publishedEntities(snapshot)[0]
    expect(entity).toBeDefined()
    const category = entity?.classifications[0]?.categorySlug
    expect(
      filterEntities(snapshot, { query: entity?.name, category }).map((item) => item.id)
    ).toContain(entity?.id)
  })

  it('compares only 2–4 published entities of a declared type', () => {
    const substances = publishedEntities(snapshot, 'substance').slice(0, 4)
    const comparison = buildComparison(
      snapshot,
      'substance',
      substances.slice(0, 2).map((item) => item.id)
    )
    expect(comparison.columns).toHaveLength(2)
    expect(comparison.columns[0]?.metrics.map((item) => item.key)).toEqual([
      'evidence',
      'safety',
      'data',
      'relations',
      'freshness',
      'price'
    ])
    expect(() => buildComparison(snapshot, 'substance', [substances[0]?.id ?? ''])).toThrow()
    expect(() =>
      buildComparison(snapshot, 'substance', substances.map((item) => item.id).concat('extra'))
    ).toThrow()
    expect(Object.keys(comparison)).not.toContain('score')
  })
})
