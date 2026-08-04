import generatedCatalog from './generated/catalog.json'
import { catalogSnapshotSchema } from '@/domain/schema'
import type { CatalogSnapshot } from '@/domain/types'

const parsedCatalog = catalogSnapshotSchema.parse(generatedCatalog) as CatalogSnapshot

export const catalogSnapshot: CatalogSnapshot = parsedCatalog

export const getCatalogSnapshot = (): CatalogSnapshot => catalogSnapshot
