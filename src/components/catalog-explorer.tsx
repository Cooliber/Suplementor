'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { filterEntities } from '@/domain/catalog'
import type { CatalogSnapshot, EntityType } from '@/domain/types'

interface CatalogExplorerProps {
  snapshot: CatalogSnapshot
  initialCategory?: string | undefined
}

export const CatalogExplorer = ({
  snapshot,
  initialCategory = ''
}: CatalogExplorerProps) => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [entityType, setEntityType] = useState<EntityType | ''>('')
  const [selected, setSelected] = useState<string[]>([])

  const entities = useMemo(
    () =>
      filterEntities(snapshot, {
        entityType: entityType || undefined,
        category: category || undefined,
        query
      }),
    [snapshot, entityType, category, query]
  )
  const selectedEntities = [...snapshot.substances, ...snapshot.products].filter((entity) =>
    selected.includes(entity.id)
  )
  const comparisonType = selectedEntities[0]?.entityType

  const toggle = (id: string, type: EntityType) => {
    if (selected.includes(id)) {
      setSelected((items) => items.filter((item) => item !== id))
      return
    }
    setSelected((items) => {
      const sameType = selectedEntities.every((entity) => entity.entityType === type)
      return sameType ? [...items, id].slice(-4) : [id]
    })
  }

  return (
    <>
      <div className="filters">
        <label>
          <span className="micro">Szukaj</span>
          <input
            className="field"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="np. magnez, pamięć, SwissHerbal"
            type="search"
            value={query}
          />
        </label>
        <label>
          <span className="micro">Typ</span>
          <select
            className="field"
            onChange={(event) => {
              setEntityType(event.target.value as EntityType | '')
              setSelected([])
            }}
            value={entityType}
          >
            <option value="">Wszystkie</option>
            <option value="substance">Substancje</option>
            <option value="product">Produkty</option>
          </select>
        </label>
        <label>
          <span className="micro">Kategoria</span>
          <select className="field" onChange={(event) => setCategory(event.target.value)} value={category}>
            <option value="">21 kategorii</option>
            {snapshot.categories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="catalog-layout">
        <div>
          <p className="eyebrow">{entities.length} wyników</p>
          <div className="entity-grid">
            {entities.map((entity) => {
              const href =
                entity.entityType === 'substance'
                  ? `/substancje/${entity.slug}`
                  : `/produkty/${entity.slug}`
              return (
                <article className="card" key={entity.id}>
                  <div className="card-kicker">
                    <span>{entity.entityType === 'substance' ? 'substancja' : 'produkt'}</span>
                    <span>{entity.entityType === 'substance' ? entity.kind : entity.brand}</span>
                  </div>
                  <Link href={href}>
                    <h3>{entity.name}</h3>
                    <p className="micro">{entity.description.slice(0, 180)}{entity.description.length > 180 ? '…' : ''}</p>
                  </Link>
                  <div className="chips">
                    {entity.classifications.filter((item) => item.status === 'published').slice(0, 4).map((item) => (
                      <span className="chip" key={item.categorySlug}>{item.categorySlug}</span>
                    ))}
                  </div>
                  <label className="check">
                    <input
                      checked={selected.includes(entity.id)}
                      disabled={!selected.includes(entity.id) && selected.length >= 4}
                      onChange={() => toggle(entity.id, entity.entityType)}
                      type="checkbox"
                    />
                    wybierz do porównania
                  </label>
                </article>
              )
            })}
          </div>
        </div>
        <aside className="compare-dock">
          <p className="eyebrow">Porównywarka 2–4</p>
          <ol>
            {selectedEntities.map((entity) => <li key={entity.id}>{entity.name}</li>)}
          </ol>
          <p className="micro" style={{ color: 'inherit' }}>
            Porównujemy wyłącznie pozycje tego samego typu, bez wyniku ogólnego.
          </p>
          {selected.length >= 2 && comparisonType ? (
            <Link
              className="button acid"
              href={`/porownaj?type=${comparisonType}&ids=${selected.join(',')}`}
            >
              Porównaj teraz →
            </Link>
          ) : (
            <span className="micro">Wybierz jeszcze {Math.max(0, 2 - selected.length)}.</span>
          )}
        </aside>
      </div>
    </>
  )
}
