import type { Metadata } from 'next'

import { RelationshipGraph } from '@/components/relationship-graph'
import { publishedEntities } from '@/domain/catalog'
import { loadCatalog } from '@/lib/catalog-repository'

export const metadata: Metadata = { title: 'Atlas relacji' }

export default async function GraphPage({
  searchParams
}: {
  searchParams: Promise<{ focus?: string }>
}) {
  const [{ snapshot }, query] = await Promise.all([loadCatalog(), searchParams])
  const focused = publishedEntities(snapshot).find(
    (item) => item.id === query.focus
  )

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="eyebrow">Jawne krawędzie + proweniencja</p>
          <h1>Atlas <span>relacji.</span></h1>
          <p className="lede">
            {focused ? `Najbliższe powiązania: ${focused.name}.` : 'Punkt startowy i jego najbliższe, typowane powiązania.'}
          </p>
        </div>
      </header>
      <section className="section shell">
        <RelationshipGraph focus={query.focus} snapshot={snapshot} />
        <p className="micro" style={{ marginTop: 14 }}>
          Każda linia pochodzi z jawnego rekordu relacji. Projekcja Hyperspace może
          później rozszerzać odkrywanie, ale nie publikuje automatycznie nowych faktów.
        </p>
      </section>
    </>
  )
}
