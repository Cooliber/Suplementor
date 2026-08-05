import { NextResponse } from 'next/server'
import { z } from 'zod'

import { getCatalogSnapshot } from '@/data/catalog'
import { hasAdminAccess } from '@/lib/admin-auth'
import { stageCatalogReview, updateCatalogReview } from '@/lib/catalog-repository'

const reviewSchema = z.object({
  snapshotId: z.string().uuid(),
  entityType: z.enum(['substance', 'product']),
  entityId: z.string().min(1),
  status: z.enum(['draft', 'published', 'rejected'])
})

export async function POST(request: Request) {
  if (!hasAdminAccess(request)) {
    return NextResponse.json({ error: 'Brak uprawnień.' }, { status: 401 })
  }
  try {
    return NextResponse.json(
      await stageCatalogReview(getCatalogSnapshot(), 'admin-api'),
      { status: 201 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Nie udało się utworzyć draftu.' },
      { status: 503 }
    )
  }
}

export async function PATCH(request: Request) {
  if (!hasAdminAccess(request)) {
    return NextResponse.json({ error: 'Brak uprawnień.' }, { status: 401 })
  }
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nieprawidłowa zmiana statusu.' }, { status: 400 })
  }
  try {
    return NextResponse.json(await updateCatalogReview(parsed.data))
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Zmiana statusu nie powiodła się.' },
      { status: 503 }
    )
  }
}
