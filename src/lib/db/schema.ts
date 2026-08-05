import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp
} from 'drizzle-orm/pg-core'

export const sources = pgTable('sources', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  kind: text('kind').notNull(),
  url: text('url'),
  checksum: text('checksum').notNull(),
  retrievedAt: timestamp('retrieved_at', { withTimezone: true }).notNull(),
  metadata: jsonb('metadata').notNull().default({})
})

export const categories = pgTable('categories', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  accent: text('accent').notNull()
})

export const substances = pgTable('substances', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  kind: text('kind').notNull(),
  description: text('description').notNull(),
  aliases: jsonb('aliases').notNull().default([]),
  mechanismSystems: jsonb('mechanism_systems').notNull().default([]),
  safety: jsonb('safety').notNull().default({}),
  status: text('status').notNull().default('draft'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull()
})

export const substanceForms = pgTable('substance_forms', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  substanceId: text('substance_id')
    .notNull()
    .references(() => substances.id),
  name: text('name').notNull(),
  formType: text('form_type').notNull(),
  standardization: text('standardization'),
  status: text('status').notNull().default('draft')
})

export const formulas = pgTable('formulas', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  ingredients: jsonb('ingredients').notNull().default([]),
  rawIngredients: text('raw_ingredients'),
  status: text('status').notNull().default('draft')
})

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  formulaId: text('formula_id')
    .notNull()
    .references(() => formulas.id),
  description: text('description').notNull(),
  status: text('status').notNull().default('draft'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull()
})

export const claims = pgTable('claims', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  kind: text('kind').notNull(),
  text: text('text').notNull(),
  evidenceGrade: text('evidence_grade').notNull(),
  status: text('status').notNull().default('draft')
})

export const claimSources = pgTable(
  'claim_sources',
  {
    claimId: text('claim_id')
      .notNull()
      .references(() => claims.id),
    sourceId: text('source_id')
      .notNull()
      .references(() => sources.id)
  },
  (table) => [primaryKey({ columns: [table.claimId, table.sourceId] })]
)

export const classifications = pgTable(
  'classifications',
  {
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => categories.slug),
    sourceId: text('source_id')
      .notNull()
      .references(() => sources.id),
    confidenceBasisPoints: integer('confidence_basis_points').notNull(),
    status: text('status').notNull().default('draft')
  },
  (table) => [
    primaryKey({
      columns: [table.entityType, table.entityId, table.categorySlug, table.sourceId]
    })
  ]
)

export const relationships = pgTable('relationships', {
  id: text('id').primaryKey(),
  sourceId: text('source_id').notNull(),
  targetId: text('target_id').notNull(),
  type: text('type').notNull(),
  description: text('description').notNull(),
  provenanceSourceIds: jsonb('provenance_source_ids').notNull().default([]),
  status: text('status').notNull().default('draft')
})

export const priceObservations = pgTable('price_observations', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull(),
  vendor: text('vendor').notNull(),
  sourceIds: jsonb('source_ids').notNull().default([]),
  url: text('url'),
  observedAt: timestamp('observed_at', { withTimezone: true }).notNull()
})

export const importRuns = pgTable('import_runs', {
  id: text('id').primaryKey(),
  sourceChecksum: text('source_checksum').notNull(),
  status: text('status').notNull(),
  summary: jsonb('summary').notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const projectionOutbox = pgTable('projection_outbox', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  operation: text('operation').notNull(),
  payload: jsonb('payload').notNull(),
  processed: boolean('processed').notNull().default(false),
  attemptCount: integer('attempt_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const catalogSnapshots = pgTable('catalog_snapshots', {
  id: text('id').primaryKey(),
  schemaVersion: integer('schema_version').notNull(),
  payload: jsonb('payload').notNull(),
  status: text('status').notNull().default('draft'),
  sourceChecksum: text('source_checksum').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  publishedBy: text('published_by')
})
