import { timingSafeEqual } from 'node:crypto'

export const hasAdminAccess = (request: Request): boolean => {
  const expected = process.env.SUPLEMENTOR_ADMIN_TOKEN
  const header = request.headers.get('authorization')
  if (!expected || !header?.startsWith('Bearer ')) return false

  const actual = header.slice(7)
  const expectedBytes = Buffer.from(expected)
  const actualBytes = Buffer.from(actual)
  return (
    expectedBytes.length === actualBytes.length &&
    timingSafeEqual(expectedBytes, actualBytes)
  )
}
