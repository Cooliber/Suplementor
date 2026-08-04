import Link from 'next/link'

import { loadCatalog } from '@/lib/catalog-repository'

export default async function HomePage() {
  const { snapshot, origin } = await loadCatalog()

  return (
    <>
      <section className="hero">
        <div className="shell">
          <p className="eyebrow">Otwarty atlas danych / wersja 0.2</p>
          <div className="hero-grid">
            <div>
              <h1>
                Czytaj.
                <span>Porównuj.</span>
                Sprawdzaj.
              </h1>
            </div>
            <div>
              <p className="lede">
                Substancje, produkty, źródła i relacje — pokazane bez magicznego
                wyniku i bez udawania porady medycznej.
              </p>
              <div className="actions">
                <Link className="button acid" href="/katalog">Otwórz katalog →</Link>
                <Link className="button ghost" href="/graf">Zobacz relacje</Link>
              </div>
              <p className="micro mono" style={{ marginTop: 20 }}>
                źródło odczytu: {origin}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section shell">
        <div className="stats" aria-label="Stan katalogu">
          <div className="stat"><strong>{snapshot.substances.length}</strong><span>substancji</span></div>
          <div className="stat"><strong>{snapshot.products.length}</strong><span>produktów</span></div>
          <div className="stat"><strong>{snapshot.categories.length}</strong><span>kategorii</span></div>
          <div className="stat"><strong>{snapshot.relationships.length}</strong><span>relacji</span></div>
        </div>
      </section>

      <section className="section shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">21 perspektyw</p>
            <h2>Mapa kategorii</h2>
          </div>
          <p className="muted">Jedna pozycja może należeć do wielu obszarów.</p>
        </div>
        <div className="category-grid">
          {snapshot.categories.map((category, index) => (
            <Link
              className="category-card"
              href={`/katalog?kategoria=${category.slug}`}
              key={category.slug}
              style={{ '--category-accent': category.accent } as React.CSSProperties}
            >
              <span className="category-index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{category.name}</h3>
              <p className="micro">{category.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
