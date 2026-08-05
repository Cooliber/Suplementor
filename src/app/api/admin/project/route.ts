import { NextResponse } from 'next/server'

import { hasAdminAccess } from '@/lib/admin-auth'
import { loadCatalog } from '@/lib/catalog-repository'
import { projectToHyperspace } from '@/lib/hyperspace'

export async function POST(request: Request) {
  if (!hasAdminAccess(request)) {
    return NextResponse.json({ error: 'Brak uprawnień.' }, { status: 401 })
  }

  const { snapshot } = await loadCatalog()
  const result = await projectToHyperspace(snapshot)
  return NextResponse.json(result, { status: result.status === 'unavailable' ? 503 : 200 })
}
