import type { Metadata } from 'next'

import { CatalogExplorer } from '@/components/catalog-explorer'
import { loadCatalog } from '@/lib/catalog-repository'

export const metadata: Metadata = { title: 'Katalog' }

export default async function CatalogPage({
  searchParams
}: {
  searchParams: Promise<{ kategoria?: string }>
}) {
  const [{ snapshot }, query] = await Promise.all([loadCatalog(), searchParams])

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="eyebrow">Substancje + formy + formuły + produkty</p>
          <h1>Katalog <span>bez skrótów.</span></h1>
          <p className="lede">
            Filtruj 21 kategorii. Otwieraj źródła. Porównuj podobne z podobnym.
          </p>
        </div>
      </header>
      <section className="section shell">
        <CatalogExplorer initialCategory={query.kategoria} snapshot={snapshot} />
      </section>
    </>
  )
}
