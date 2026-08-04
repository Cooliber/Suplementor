import { NextResponse } from 'next/server'

import { hasAdminAccess } from '@/lib/admin-auth'
import { publishCatalogReview } from '@/lib/catalog-repository'

export async function POST(request: Request) {
  if (!hasAdminAccess(request)) {
    return NextResponse.json({ error: 'Brak uprawnień.' }, { status: 401 })
  }

  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body.snapshotId !== 'string') {
      return NextResponse.json({ error: 'Wymagany jest snapshotId po przeglądzie.' }, { status: 400 })
    }
    const result = await publishCatalogReview(body.snapshotId, 'admin-api')
    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Publikacja nie powiodła się.' },
      { status: 503 }
    )
  }
}
