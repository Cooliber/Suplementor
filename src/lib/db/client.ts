import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from './schema'

const instantiateDatabase = () => {
  const url = process.env.DATABASE_URL
  if (!url) return null

  const client = postgres(url, {
    max: 4,
    prepare: false,
    idle_timeout: 20
  })

  return drizzle(client, { schema })
}

export type Database = NonNullable<ReturnType<typeof instantiateDatabase>>

const databaseCache = globalThis as typeof globalThis & {
  suplementorDatabase?: Database
}

export const createDatabase = (): Database | null => {
  if (!process.env.DATABASE_URL) return null
  if (!databaseCache.suplementorDatabase) {
    const database = instantiateDatabase()
    if (database) databaseCache.suplementorDatabase = database
  }
  return databaseCache.suplementorDatabase ?? null
}
