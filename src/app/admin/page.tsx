import type { Metadata } from 'next'

import { AdminConsole } from '@/components/admin-console'
import { loadCatalog } from '@/lib/catalog-repository'

export const metadata: Metadata = { title: 'Administracja' }

export default async function AdminPage() {
  const { snapshot, origin, warning } = await loadCatalog()

  return (
    <>
      <header className="page-head">
        <div className="shell">
          <p className="eyebrow">Operacje chronione / fail closed</p>
          <h1>Publikacja <span>danych.</span></h1>
          <p className="lede">
            Publiczny odczyt jest anonimowy. Zapisy wymagają tokenu serwerowego i
            działają tylko przy skonfigurowanym PostgreSQL.
          </p>
        </div>
      </header>
      <section className="section shell">
        <div className="stats" style={{ marginBottom: 28 }}>
          <div className="stat"><strong>{snapshot.sources.length}</strong><span>źródeł</span></div>
          <div className="stat"><strong>{snapshot.substances.length}</strong><span>substancji</span></div>
          <div className="stat"><strong>{snapshot.products.length}</strong><span>produktów</span></div>
          <div className="stat"><strong>{origin}</strong><span>{warning ?? 'aktywny odczyt'}</span></div>
        </div>
        <AdminConsole />
      </section>
    </>
  )
}
