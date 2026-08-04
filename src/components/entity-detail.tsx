import Link from 'next/link'

import type { CatalogEntity, CatalogSnapshot } from '@/domain/types'

export const EntityDetail = ({
  entity,
  snapshot
}: {
  entity: CatalogEntity
  snapshot: CatalogSnapshot
}) => {
  const sources = snapshot.sources.filter((source) => entity.sourceIds.includes(source.id))
  const relationships = snapshot.relationships.filter(
    (item) =>
      item.status === 'published' &&
      (item.sourceId === entity.id || item.targetId === entity.id)
  )
  const formula =
    entity.entityType === 'product'
      ? snapshot.formulas.find((item) => item.id === entity.formulaId)
      : undefined
  const sourceTitle = (sourceId: string) =>
    snapshot.sources.find((source) => source.id === sourceId)?.title ?? sourceId

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="eyebrow">
            {entity.entityType === 'substance' ? `substancja / ${entity.kind}` : `produkt / ${entity.brand}`}
          </p>
          <h1>{entity.name}</h1>
          <p className="lede">{entity.description}</p>
          <div className="chips">
            {entity.classifications.filter((item) => item.status === 'published').map((item) => (
              <Link className="chip" href={`/katalog?kategoria=${item.categorySlug}`} key={item.categorySlug}>
                {item.categorySlug} · {Math.round(item.confidence * 100)}% · {sourceTitle(item.sourceId)}
              </Link>
            ))}
          </div>
        </div>
      </header>
      <section className="section shell detail-grid">
        <div>
          <div className="notice">
            <strong>Jak czytać ten rekord?</strong><br />
            Twierdzenia komercyjne pozostają oznaczone jako niezweryfikowane.
            Obecność cytowania nie jest automatycznym potwierdzeniem skuteczności.
          </div>

          {formula ? (
            <section className="panel">
              <p className="eyebrow">Formuła produktu</p>
              <h2>{formula.name}</h2>
              {formula.ingredients.length > 0 ? (
                <ul>
                  {formula.ingredients.map((ingredient, index) => (
                    <li key={`${ingredient.rawName}-${index}`}>
                      {ingredient.rawName}
                      {ingredient.amount ? ` — ${ingredient.amount} ${ingredient.unit ?? ''}` : ''}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{formula.rawIngredients || 'Brak ustrukturyzowanego składu.'}</p>
              )}
            </section>
          ) : null}

          <section className="panel">
            <p className="eyebrow">Twierdzenia i poziom dowodów</p>
            <h2>{entity.claims.filter((claim) => claim.status === 'published').length} opublikowanych twierdzeń</h2>
            {entity.claims.filter((claim) => claim.status === 'published').map((claim) => (
              <article className="claim" key={claim.id}>
                <span className="grade">{claim.evidenceGrade}</span>
                <p>{claim.text}</p>
                <p className="micro">
                  typ: {claim.kind} · źródła: {claim.sourceIds.map(sourceTitle).join(' · ')}
                </p>
              </article>
            ))}
          </section>

          {entity.entityType === 'substance' ? (
            <section className="panel">
              <p className="eyebrow">Bezpieczeństwo</p>
              <h2>Nie pomijaj ryzyka</h2>
              <h3>Działania niepożądane</h3>
              <p>{entity.safety.adverseEffects.join(' · ') || 'Brak danych w bieżącym imporcie.'}</p>
              <h3>Interakcje</h3>
              <p>{entity.safety.interactions.join(' · ') || 'Brak danych w bieżącym imporcie.'}</p>
              <h3>Przeciwwskazania</h3>
              <p>{entity.safety.contraindications.join(' · ') || 'Brak danych w bieżącym imporcie.'}</p>
              <p className="micro">źródła profilu: {entity.safety.sourceIds.map(sourceTitle).join(' · ')}</p>
              {entity.safety.regulatoryNote ? <p className="notice">{entity.safety.regulatoryNote}</p> : null}
            </section>
          ) : null}
        </div>

        <aside>
          <section className="panel">
            <p className="eyebrow">Proweniencja</p>
            <h3>{sources.length} źródeł rekordu</h3>
            <ol className="source-list">
              {sources.map((source) => (
                <li key={source.id}>
                  {source.url ? (
                    <a href={source.url} rel="noreferrer" target="_blank">{source.title} ↗</a>
                  ) : source.title}
                  <p className="micro">{source.kind} · {source.year ?? source.retrievedAt.slice(0, 10)}</p>
                </li>
              ))}
            </ol>
          </section>
          <section className="panel">
            <p className="eyebrow">Relacje</p>
            <h3>{relationships.length} jawnych krawędzi</h3>
            {relationships.slice(0, 18).map((item) => (
              <p className="micro" key={item.id}>
                <strong>{item.type}</strong><br />{item.description}
              </p>
            ))}
            <Link className="button ghost" href={`/graf?focus=${entity.id}`}>Otwórz atlas</Link>
          </section>
        </aside>
      </section>
    </>
  )
}
