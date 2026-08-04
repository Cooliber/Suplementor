export type EntityType = 'substance' | 'product'
export type ReviewStatus = 'draft' | 'published' | 'rejected'
export type SourceKind =
  | 'local-dataset'
  | 'scientific-citation'
  | 'commercial'
  | 'regulatory'
export type EvidenceGrade =
  | 'systematic-review'
  | 'randomized-trial'
  | 'observational'
  | 'preclinical'
  | 'citation-only'
  | 'unverified'
export type ClaimKind = 'benefit' | 'mechanism' | 'safety' | 'interaction' | 'commercial'
export type SubstanceKind = 'supplement' | 'medicine' | 'research-compound' | 'other'

export interface Category {
  slug: string
  name: string
  description: string
  accent: string
}

export interface SourceReference {
  id: string
  title: string
  kind: SourceKind
  retrievedAt: string
  checksum: string
  url?: string
  authors?: string
  year?: number
}

export interface Classification {
  categorySlug: string
  confidence: number
  sourceId: string
  status: ReviewStatus
}

export interface Claim {
  id: string
  kind: ClaimKind
  text: string
  evidenceGrade: EvidenceGrade
  sourceIds: string[]
  status: ReviewStatus
}

export interface SafetyProfile {
  adverseEffects: string[]
  interactions: string[]
  contraindications: string[]
  sourceIds: string[]
  regulatoryNote?: string
}

export interface EvidenceSummary {
  sourceIds: string[]
  grades: EvidenceGrade[]
}

export interface Substance {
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

export interface SubstanceForm {
  id: string
  slug: string
  name: string
  substanceId: string
  formType: string
  standardization?: string
  sourceIds: string[]
  status: ReviewStatus
}

export interface FormulaIngredient {
  substanceFormId?: string
  rawName: string
  amount?: number
  unit?: string
}

export interface Formula {
  id: string
  slug: string
  name: string
  ingredients: FormulaIngredient[]
  rawIngredients?: string
  sourceIds: string[]
  status: ReviewStatus
}

export interface PriceObservation {
  id: string
  amount: number
  currency: string
  observedAt: string
  vendor: string
  sourceIds: string[]
  url?: string
}

export interface Product {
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

export interface Relationship {
  id: string
  sourceId: string
  targetId: string
  type: string
  description: string
  provenanceSourceIds: string[]
  status: ReviewStatus
}

export interface ImportStats {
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

export interface ComparisonColumn {
  entity: CatalogEntity
  metrics: ComparisonMetric[]
}

export interface ComparisonResult {
  entityType: EntityType
  columns: ComparisonColumn[]
}
