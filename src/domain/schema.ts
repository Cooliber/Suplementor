import { z } from 'zod'

const statusSchema = z.enum(['draft', 'published', 'rejected'])
const sourceKindSchema = z.enum([
  'local-dataset',
  'scientific-citation',
  'commercial',
  'regulatory'
])
const evidenceGradeSchema = z.enum([
  'systematic-review',
  'randomized-trial',
  'observational',
  'preclinical',
  'citation-only',
  'unverified'
])

const categorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i)
})

const sourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  kind: sourceKindSchema,
  retrievedAt: z.string().datetime(),
  checksum: z.string().min(8),
  url: z.string().url().optional(),
  authors: z.string().optional(),
  year: z.number().int().optional()
})

const classificationSchema = z.object({
  categorySlug: z.string().min(1),
  confidence: z.number().min(0).max(1),
  sourceId: z.string().min(1),
  status: statusSchema
})

const claimSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['benefit', 'mechanism', 'safety', 'interaction', 'commercial']),
  text: z.string().min(1),
  evidenceGrade: evidenceGradeSchema,
  sourceIds: z.array(z.string().min(1)).min(1),
  status: statusSchema
})

const safetySchema = z.object({
  adverseEffects: z.array(z.string()),
  interactions: z.array(z.string()),
  contraindications: z.array(z.string()),
  sourceIds: z.array(z.string().min(1)).min(1),
  regulatoryNote: z.string().optional()
})

const substanceSchema = z.object({
  entityType: z.literal('substance'),
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  kind: z.enum(['supplement', 'medicine', 'research-compound', 'other']),
  description: z.string(),
  classifications: z.array(classificationSchema),
  mechanismSystems: z.array(z.string()),
  claims: z.array(claimSchema),
  safety: safetySchema,
  evidence: z.object({
    sourceIds: z.array(z.string()),
    grades: z.array(evidenceGradeSchema)
  }),
  sourceIds: z.array(z.string()).min(1),
  status: statusSchema,
  updatedAt: z.string().datetime()
})

const productSchema = z.object({
  entityType: z.literal('product'),
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  brand: z.string().min(1),
  formulaId: z.string().min(1),
  description: z.string(),
  classifications: z.array(classificationSchema),
  claims: z.array(claimSchema),
  prices: z.array(
    z.object({
      id: z.string().min(1),
      amount: z.number().nonnegative(),
      currency: z.string().min(3).max(3),
      observedAt: z.string().datetime(),
      vendor: z.string().min(1),
      sourceIds: z.array(z.string().min(1)).min(1),
      url: z.string().url().optional()
    })
  ),
  sourceIds: z.array(z.string()).min(1),
  status: statusSchema,
  updatedAt: z.string().datetime()
})

export const catalogSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: z.string().datetime(),
  categories: z.array(categorySchema).length(21),
  sources: z.array(sourceSchema),
  substances: z.array(substanceSchema),
  substanceForms: z.array(
    z.object({
      id: z.string().min(1),
      slug: z.string().min(1),
      name: z.string().min(1),
      substanceId: z.string().min(1),
      formType: z.string().min(1),
      standardization: z.string().optional(),
      sourceIds: z.array(z.string()).min(1),
      status: statusSchema
    })
  ),
  formulas: z.array(
    z.object({
      id: z.string().min(1),
      slug: z.string().min(1),
      name: z.string().min(1),
      ingredients: z.array(
        z.object({
          substanceFormId: z.string().optional(),
          rawName: z.string().min(1),
          amount: z.number().optional(),
          unit: z.string().optional()
        })
      ),
      rawIngredients: z.string().optional(),
      sourceIds: z.array(z.string()).min(1),
      status: statusSchema
    })
  ),
  products: z.array(productSchema),
  relationships: z.array(
    z.object({
      id: z.string().min(1),
      sourceId: z.string().min(1),
      targetId: z.string().min(1),
      type: z.string().min(1),
      description: z.string(),
      provenanceSourceIds: z.array(z.string()).min(1),
      status: statusSchema
    })
  ),
  importStats: z.object({
    sourceFiles: z.number().int().nonnegative(),
    rawSubstances: z.number().int().nonnegative(),
    rawProductRows: z.number().int().nonnegative(),
    uniqueProducts: z.number().int().nonnegative(),
    relationships: z.number().int().nonnegative()
  })
})
