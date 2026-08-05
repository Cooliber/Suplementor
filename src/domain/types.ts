export type EntityType = 'substance' | 'product'
type ReviewStatus = 'draft' | 'published' | 'rejected'
type SourceKind =
  | 'local-dataset'
  | 'scientific-citation'
  | 'commercial'
  | 'regulatory'
type EvidenceGrade =
  | 'systematic-review'
  | 'randomized-trial'
  | 'observational'
  | 'preclinical'
  | 'citation-only'
  | 'unverified'
type ClaimKind = 'benefit' | 'mechanism' | 'safety' | 'interaction' | 'commercial'
type SubstanceKind = 'supplement' | 'medicine' | 'research-compound' | 'other'

interface Category {
  slug: string
  name: string
  description: string
  accent: string
}

interface SourceReference {
  id: string
  title: string
  kind: SourceKind
  retrievedAt: string
  checksum: string
  url?: string
  authors?: string
  year?: number
}

interface Classification {
  categorySlug: string
  confidence: number
  sourceId: string
  status: ReviewStatus
}

interface Claim {
  id: string
  kind: ClaimKind
  text: string
  evidenceGrade: EvidenceGrade
  sourceIds: string[]
  status: ReviewStatus
}

interface SafetyProfile {
  adverseEffects: string[]
  interactions: string[]
  contraindications: string[]
  sourceIds: string[]
  regulatoryNote?: string
}

interface EvidenceSummary {
  sourceIds: string[]
  grades: EvidenceGrade[]
}

interface Substance {
  entityType: 'substance'
  id: string
  slug: string
  name: string
  aliases: string[]
  kind: SubstanceKind
  description: string
  classifications: Classification[]
  mechanismSystems: string[]
  claims: Claim[]
  safety: SafetyProfile
  evidence: EvidenceSummary
  sourceIds: string[]
  status: ReviewStatus
  updatedAt: string
}

interface SubstanceForm {
  id: string
  slug: string
  name: string
  substanceId: string
  formType: string
  standardization?: string
  sourceIds: string[]
  status: ReviewStatus
}

interface FormulaIngredient {
  substanceFormId?: string
  rawName: string
  amount?: number
  unit?: string
}

interface Formula {
  id: string
  slug: string
  name: string
  ingredients: FormulaIngredient[]
  rawIngredients?: string
  sourceIds: string[]
  status: ReviewStatus
}

interface PriceObservation {
  id: string
  amount: number
  currency: string
  observedAt: string
  vendor: string
  sourceIds: string[]
  url?: string
}

interface Product {
  entityType: 'product'
  id: string
  slug: string
  name: string
  brand: string
  formulaId: string
  description: string
  classifications: Classification[]
  claims: Claim[]
  prices: PriceObservation[]
  sourceIds: string[]
  status: ReviewStatus
  updatedAt: string
}

interface Relationship {
  id: string
  sourceId: string
  targetId: string
  type: string
  description: string
  provenanceSourceIds: string[]
  status: ReviewStatus
}

interface ImportStats {
  sourceFiles: number
  rawSubstances: number
  rawProductRows: number
  uniqueProducts: number
  relationships: number
}

export interface CatalogSnapshot {
  schemaVersion: 1
  generatedAt: string
  categories: Category[]
  sources: SourceReference[]
  substances: Substance[]
  substanceForms: SubstanceForm[]
  formulas: Formula[]
  products: Product[]
  relationships: Relationship[]
  importStats: ImportStats
}

export type CatalogEntity = Substance | Product

export interface ComparisonMetric {
  key: 'evidence' | 'safety' | 'data' | 'relations' | 'freshness' | 'price'
  label: string
  value: string
  detail: string
}

interface ComparisonColumn {
  entity: CatalogEntity
  metrics: ComparisonMetric[]
}

export interface ComparisonResult {
  entityType: EntityType
  columns: ComparisonColumn[]
}
