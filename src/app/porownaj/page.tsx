import type { Metadata } from 'next'
import Link from 'next/link'

import { buildComparison, publishedEntities } from '@/domain/catalog'
import type { EntityType } from '@/domain/types'
import { loadCatalog } from '@/lib/catalog-repository'

export const metadata: Metadata = { title: 'Porównaj' }

export default async function ComparePage({
  searchParams
}: {
  searchParams: Promise<{ type?: string; ids?: string }>
}) {
  const [{ snapshot }, query] = await Promise.all([loadCatalog(), searchParams])
  const type: EntityType = query.type === 'product' ? 'product' : 'substance'
  const ids = query.ids?.split(',').filter(Boolean) ?? []
  let comparison = null
  let error = ''
  if (ids.length > 0) {
    try {
      comparison = buildComparison(snapshot, type, ids)
    } catch (cause) {
      error = cause instanceof Error ? cause.message : 'Nie udało się utworzyć porównania.'
    }
  }
  const examples = publishedEntities(snapshot, 'substance').slice(0, 2)

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="eyebrow">2–4 pozycje / jeden typ / zero rankingu</p>
          <h1>Porównanie <span>wymiar po wymiarze.</span></h1>
          <p className="lede">
            Pokazujemy profil dowodów, bezpieczeństwo, kompletność danych, relacje,
            aktualność i cenę — bez wskazywania „zwycięzcy”.
          </p>
        </div>
      </header>
      <section className="section shell">
        {!comparison ? (
          <div className="admin-box">
            <h2>Wybierz pozycje w katalogu</h2>
            <p>{error || 'Zaznacz od dwóch do czterech substancji albo produktów.'}</p>
            <div className="actions">
              <Link className="button acid" href="/katalog">Przejdź do katalogu</Link>
              {examples.length === 2 ? (
                <Link
                  className="button ghost"
                  href={`/porownaj?type=substance&ids=${examples.map((item) => item.id).join(',')}`}
                >
                  Pokaż przykład
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <div className="notice" style={{ marginBottom: 24 }}>
              Te kolumny nie tworzą wyniku ogólnego. Brak danych oznacza brak danych,
              a nie brak ryzyka lub działania.
            </div>
            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Wymiar</th>
                    {comparison.columns.map(({ entity }) => (
                      <th key={entity.id}>
                        <span className="micro">{entity.entityType}</span><br />
                        <strong>{entity.name}</strong>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(comparison.columns.at(0)?.metrics ?? []).map((metric, index) => (
                    <tr key={metric.key}>
                      <th>{metric.label}</th>
                      {comparison.columns.map((column) => {
                        const value = column.metrics[index]
                        return value ? (
                          <td key={column.entity.id}>
                            <strong>{value.value}</strong>
                            <p className="micro" style={{ marginTop: 10 }}>
                              {value.detail}
                            </p>
                          </td>
                        ) : null
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  )
}
