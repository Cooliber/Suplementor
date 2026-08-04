import Link from 'next/link'

export const SiteHeader = () => (
  <header className="topbar">
    <nav className="shell nav" aria-label="Główna nawigacja">
      <Link className="brand" href="/">
        <span className="brand-mark" aria-hidden="true" />
        SUPLEMENTOR
      </Link>
      <div className="nav-links">
        <Link href="/katalog">Katalog</Link>
        <Link href="/porownaj">Porównaj</Link>
        <Link href="/graf">Atlas relacji</Link>
      </div>
    </nav>
  </header>
)
