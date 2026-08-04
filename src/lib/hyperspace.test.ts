import { afterEach, describe, expect, it, vi } from 'vitest'

import { getCatalogSnapshot } from '@/data/catalog'
import { projectToHyperspace } from '@/lib/hyperspace'

describe('Hyperspace projection', () => {
  afterEach(() => {
    delete process.env.HYPERSPACE_SYNC_URL
    delete process.env.HYPERSPACE_API_KEY
  })

  it('is disabled without an explicit endpoint', async () => {
    const fetcher = vi.fn<typeof fetch>()
    await expect(projectToHyperspace(getCatalogSnapshot(), fetcher)).resolves.toEqual({
      status: 'disabled',
      projected: 0
    })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('fails softly without affecting the canonical catalog', async () => {
    process.env.HYPERSPACE_SYNC_URL = 'http://hyperspace.test/sync'
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }))
    const result = await projectToHyperspace(getCatalogSnapshot(), fetcher)
    expect(result).toEqual({ status: 'unavailable', projected: 0, reason: 'HTTP 503' })
    expect(getCatalogSnapshot().products.length).toBeGreaterThan(0)
  })

  it('requires an exact adapter acknowledgment', async () => {
    process.env.HYPERSPACE_SYNC_URL = 'http://hyperspace.test/sync'
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        Response.json({
          accepted:
            getCatalogSnapshot().substances.length + getCatalogSnapshot().products.length
        })
      )
    await expect(projectToHyperspace(getCatalogSnapshot(), fetcher)).resolves.toMatchObject({
      status: 'synced'
    })
  })
})
