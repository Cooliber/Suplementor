import type { Metadata } from 'next'

import { SiteHeader } from '@/components/site-header'

import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'SUPLEMENTOR — atlas suplementów',
    template: '%s — SUPLEMENTOR'
  },
  description:
    'Publiczny atlas substancji i produktów: klasyfikacja, źródła, bezpieczeństwo i porównania bez ukrytego rankingu.'
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="footer">
          <div className="shell footer-grid">
            <div>
              <strong>SUPLEMENTOR</strong>
              <p className="micro">Atlas danych, nie recepta.</p>
            </div>
            <p className="micro">
              Treści mają charakter edukacyjny. Nie zastępują diagnozy, konsultacji
              medycznej ani informacji zawartych w ulotce produktu.
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
