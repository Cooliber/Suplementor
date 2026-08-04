import { afterEach, describe, expect, it } from 'vitest'

import { hasAdminAccess } from '@/lib/admin-auth'

describe('administrator authorization', () => {
  afterEach(() => {
    delete process.env.SUPLEMENTOR_ADMIN_TOKEN
  })

  it('fails closed when the server token is absent', () => {
    const request = new Request('http://localhost', {
      headers: { authorization: 'Bearer anything' }
    })
    expect(hasAdminAccess(request)).toBe(false)
  })

  it('accepts only the exact bearer token', () => {
    process.env.SUPLEMENTOR_ADMIN_TOKEN = 'correct-secret'
    expect(
      hasAdminAccess(
        new Request('http://localhost', {
          headers: { authorization: 'Bearer correct-secret' }
        })
      )
    ).toBe(true)
    expect(
      hasAdminAccess(
        new Request('http://localhost', {
          headers: { authorization: 'Bearer wrong-secret' }
        })
      )
    ).toBe(false)
  })
})
