import { createHash } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argumentsList = process.argv.slice(2)
const reviewedSeed = argumentsList.includes('--reviewed-seed')
const datasetArgument = argumentsList.find((argument) => !argument.startsWith('--'))
const importedStatus = reviewedSeed ? 'published' : 'draft'
const sourceRoot = path.resolve(
  datasetArgument ?? process.env.SUPLEMENTOR_DATASET_DIR ?? 'F:/code/datasets/neurology'
)
const outputPath = path.join(projectRoot, 'src/data/generated/catalog.json')
const categoryPath = path.join(projectRoot, 'config/categories.json')

const sourceFiles = [
  'Pobierz-szczegóły-z-swissherbal.eu-2025-12-19.json',
  'Pobierz-szczegóły-z-swissherbal.pl-2025-12-19.json',
  'swissherbal-2025-12-19.json',
  'ultradeep-neurology-dataset-pl.json',
  'ultradeep-neurology-dataset-v2.json',
  'ultradeep-neurology-dataset.json'
]

const categoryRules = {
  energia: ['energia', 'energy', 'wydolność', 'zmęczenie', 'fatigue'],
  koncentracja: ['koncentr', 'focus', 'uwag', 'attention', 'czujność'],
  pamiec: ['pamię', 'pamie', 'memory', 'uczeni'],
  nastroj: ['nastrój', 'nastroj', 'mood', 'depres', 'dopamin', 'serotonin'],
  dieta: ['odchudz', 'apetyt', 'masa ciała', 'fat loss', 'dieta'],
  sen: ['sen', 'sleep', 'zasyp'],
  relaks: ['relaks', 'stres', 'lęk', 'lek', 'anxiety', 'wycisz'],
  sila: ['siła', 'sila', 'mięś', 'mies', 'muscle', 'sport'],
  libido: ['libido', 'potenc', 'sexual'],
  detoks: ['detoks', 'detox', 'oczyszcz'],
  odpornosc: ['odporno', 'immune', 'immun'],
  witalnosc: ['wital', 'regener', 'vital'],
  'serce-krazenie': ['serce', 'krąż', 'kraz', 'cardio', 'ciśnienie', 'cisnienie'],
  'trawienie-mikrobiom': ['traw', 'jelit', 'microbi', 'żołąd', 'zolad'],
  'stawy-kosci': ['staw', 'kości', 'kosci', 'mobil', 'kolagen'],
  'skora-wlosy-paznokcie': ['skóra', 'skora', 'włos', 'wlos', 'paznok'],
  'hormony-plodnosc': ['hormon', 'płodno', 'plodno', 'testoster', 'estrogen'],
  'glukoza-insulina': ['glukoz', 'insulin', 'glycemic'],
  'oczy-wzrok': ['wzrok', 'oczy', 'vision', 'retina'],
  watroba: ['wątro', 'watro', 'liver'],
  'nerki-uklad-moczowy': ['nerk', 'mocz', 'kidney', 'urinary']
}

const medicineNames = new Set([
  'modafinil',
  'methylphenidate_ritalin',
  'amphetamine_adderall',
  'lithium',
  'valproic_acid',
  'lamotrigine',
  'quetiapine',
  'clonazepam',
  'diazepam'
])
const researchNames = new Set([
  'noopept',
  'picamilon',
  'phenibut',
  'aniracetam',
  'piracetam',
  'oxiracetam',
  'pramiracetam',
  'coluracetam',
  'fasoracetam',
  'sunifiram',
  'nsi-189'
])

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const slugify = (value) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const compact = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
const list = (value) => (Array.isArray(value) ? value.map(compact).filter(Boolean) : [])
const idFor = (prefix, value) => `${prefix}_${slugify(value)}`

const readJson = async (fileName) => {
  const fullPath = path.join(sourceRoot, fileName)
  const raw = await readFile(fullPath, 'utf8')
  const fileStat = await stat(fullPath)
  return { fileName, fullPath, raw, data: JSON.parse(raw), mtime: fileStat.mtime }
}

const classify = (text, sourceId) => {
  const normalized = compact(text).toLocaleLowerCase('pl')
  return Object.entries(categoryRules)
    .filter(([, keywords]) => keywords.some((keyword) => normalized.includes(keyword)))
    .map(([categorySlug]) => ({
      categorySlug,
      confidence: 0.55,
      sourceId,
      status: importedStatus
    }))
}

const inferKind = (name) => {
  const normalized = slugify(name).replace(/-/g, '_')
  if (medicineNames.has(normalized)) return 'medicine'
  if (researchNames.has(normalized)) return 'research-compound'
  return 'supplement'
}

const parsePrice = (row) => {
  const raw = compact(row['woocommerce-Price-amount'] ?? row['product-box__price'])
  const match = raw.match(/([0-9]+(?:[.,][0-9]{1,2})?)/)
  if (!match) return undefined
  const amount = Number(match[1].replace(',', '.'))
  if (!Number.isFinite(amount)) return undefined
  return { amount, currency: raw.includes('zł') ? 'PLN' : 'EUR' }
}

const productSlug = (row) => {
  const url = compact(row['product-box-img-no-hover href'])
  if (!url) return ''
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    return slugify(parts.at(-1) ?? '')
  } catch {
    return ''
  }
}

const detailName = (row, fallback) => {
  const ignored = /^(receptury|surowce|synergy|wyprzedaż|promocja|nowość|oceniony|zobacz opinie|\([0-9]+\)|[0-9]+)$/i
  const candidate = String(row.product__rightTop ?? '')
    .split(/\r?\n/)
    .map(compact)
    .find((line) => line.length > 2 && !ignored.test(line))
  return candidate ?? fallback
}

const parseIngredientLines = (rawIngredients) =>
  String(rawIngredients ?? '')
    .split(/\r?\n|;/)
    .map(compact)
    .filter(
      (line) =>
        line.length > 1 &&
        line.length < 180 &&
        !/^składniki (formuły|aktywne)|^receptura zastrzeżona/i.test(line)
    )
    .slice(0, 40)

const ingredientName = (line) =>
  compact(String(line).split('|')[0])
    .replace(/^[-•]\s*/, '')
    .replace(/\s*\([^)]*\)\s*$/, '')

const main = async () => {
  const files = await Promise.all(sourceFiles.map(readJson))
  const fileByName = new Map(files.map((file) => [file.fileName, file]))
  const categories = JSON.parse(await readFile(categoryPath, 'utf8'))
  const generatedAt = new Date(
    Math.max(...files.map((file) => file.mtime.getTime()))
  ).toISOString()

  const sources = files.map((file) => ({
    id: idFor('src', file.fileName),
    title: file.fileName,
    kind: file.fileName.includes('swissherbal') ? 'commercial' : 'local-dataset',
    retrievedAt: file.mtime.toISOString(),
    checksum: sha256(file.raw)
  }))

  const deepFile = fileByName.get('ultradeep-neurology-dataset-pl.json')
  if (!deepFile || Array.isArray(deepFile.data)) {
    throw new Error('Missing ultradeep-neurology-dataset-pl.json object.')
  }
  const deepSourceId = idFor('src', deepFile.fileName)
  const substanceEntries = Object.entries(deepFile.data.supplements ?? {})
  const substances = []
  const substanceForms = []

  for (const [name, rawValue] of substanceEntries) {
    const raw = rawValue && typeof rawValue === 'object' ? rawValue : {}
    const substanceId = idFor('sub', name)
    const formId = idFor('form', name)
    const mechanisms = list(raw.mechanisms_of_action)
    const benefits = list(raw.benefits)
    const adverseEffects = list(raw.side_effects ?? raw.side_effecty)
    const interactions = list(raw.interactions)
    const evidenceRows = Array.isArray(raw.scientific_evidence)
      ? raw.scientific_evidence
      : []
    const evidenceSourceIds = []

    for (const [index, evidence] of evidenceRows.entries()) {
      const evidenceId = `evidence_${slugify(name)}_${index + 1}`
      evidenceSourceIds.push(evidenceId)
      sources.push({
        id: evidenceId,
        title: compact(evidence.title) || `Cytowanie dla ${name}`,
        kind: 'scientific-citation',
        retrievedAt: deepFile.mtime.toISOString(),
        checksum: sha256(JSON.stringify(evidence)),
        ...(compact(evidence.authors) ? { authors: compact(evidence.authors) } : {}),
        ...(Number.isInteger(evidence.year) ? { year: evidence.year } : {})
      })
    }

    const claims = [
      ...mechanisms.map((text, index) => ({
        id: `claim_${slugify(name)}_mechanism_${index + 1}`,
        kind: 'mechanism',
        text,
        evidenceGrade: 'unverified',
        sourceIds: [deepSourceId],
        status: importedStatus
      })),
      ...benefits.map((text, index) => ({
        id: `claim_${slugify(name)}_benefit_${index + 1}`,
        kind: 'benefit',
        text,
        evidenceGrade: 'unverified',
        sourceIds: [deepSourceId],
        status: importedStatus
      }))
    ]
    const classificationText = [name, ...mechanisms, ...benefits].join(' ')

    substances.push({
      entityType: 'substance',
      id: substanceId,
      slug: slugify(name),
      name: name.replaceAll('_', ' '),
      aliases: [],
      kind: inferKind(name),
      description:
        'Znormalizowany rekord z lokalnego datasetu neurologicznego. Twierdzenia zachowują status i źródło z importu.',
      classifications: classify(classificationText, deepSourceId),
      mechanismSystems: ['DOPA', 'ACH', 'SERO', 'GABA'].filter((system) =>
        classificationText.toUpperCase().includes(system)
      ),
      claims,
      safety: {
        adverseEffects,
        interactions,
        contraindications: [],
        sourceIds: [deepSourceId],
        regulatoryNote:
          inferKind(name) === 'supplement'
            ? 'Status prawny wymaga walidacji dla konkretnego kraju i postaci.'
            : 'Rekord nie jest traktowany jako zwykły suplement; wymaga weryfikacji regulacyjnej.'
      },
      evidence: {
        sourceIds: evidenceSourceIds,
        grades: evidenceSourceIds.map(() => 'citation-only')
      },
      sourceIds: [deepSourceId, ...evidenceSourceIds],
      status: importedStatus,
      updatedAt: deepFile.mtime.toISOString()
    })
    substanceForms.push({
      id: formId,
      slug: slugify(name),
      name: name.replaceAll('_', ' '),
      substanceId,
      formType: 'canonical',
      sourceIds: [deepSourceId],
      status: importedStatus
    })
  }

  const catalogFile = fileByName.get('swissherbal-2025-12-19.json')
  const detailsFile = fileByName.get(
    'Pobierz-szczegóły-z-swissherbal.pl-2025-12-19.json'
  )
  if (!catalogFile || !detailsFile || !Array.isArray(catalogFile.data) || !Array.isArray(detailsFile.data)) {
    throw new Error('SwissHerbal catalog/detail arrays are missing.')
  }
  const catalogSourceId = idFor('src', catalogFile.fileName)
  const detailSourceId = idFor('src', detailsFile.fileName)
  const rowsBySlug = new Map()
  for (const row of detailsFile.data) {
    const slug = productSlug(row)
    if (!slug) continue
    const group = rowsBySlug.get(slug) ?? []
    group.push(row)
    rowsBySlug.set(slug, group)
  }

  const substanceLookup = new Map(
    substances.map((substance) => [slugify(substance.name), substance])
  )
  const products = []
  const formulas = []

  for (const [slug, rows] of [...rowsBySlug.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const detailRow = rows.find((row) => compact(row.product__rightTop))
    const fallbackName = slug.replaceAll('-', ' ')
    const name = detailName(detailRow ?? {}, fallbackName)
    const catalogRow =
      catalogFile.data.find((row) => productSlug(row) === slug) ??
      catalogFile.data.find((row) => {
        const headerSlug = slugify(compact(row['product-box__header']))
        const nameSlug = slugify(name)
        return (
          headerSlug.length > 3 &&
          (headerSlug.includes(nameSlug) || nameSlug.includes(headerSlug))
        )
      })
    const sourceIds = [...new Set([
      detailSourceId,
      ...(catalogRow ? [catalogSourceId] : [])
    ])]
    const description = compact(
      detailRow?.['woocommerce-product-details__short-description'] ??
        detailRow?.['product-tab-ctn'] ??
        ''
    )
    const rawIngredientText = String(detailRow?.['product-ingredients'] ?? '')
    const rawIngredients = compact(rawIngredientText)
    const ingredientLines = parseIngredientLines(rawIngredientText)
    const ingredients = ingredientLines.map((rawName) => {
      const canonicalName = ingredientName(rawName)
      const normalized = slugify(canonicalName)
      let match = [...substanceLookup.entries()].find(
        ([substanceSlug]) =>
          normalized.includes(substanceSlug) || substanceSlug.includes(normalized)
      )
      if (!match && normalized.length > 1) {
        const substanceId = idFor('sub', canonicalName)
        const formId = idFor('form', canonicalName)
        const substance = {
          entityType: 'substance',
          id: substanceId,
          slug: normalized,
          name: canonicalName,
          aliases: [],
          kind: 'supplement',
          description: 'Składnik wymieniony w formule produktu; opis wymaga rozbudowy redakcyjnej.',
          classifications: [],
          mechanismSystems: [],
          claims: [],
          safety: {
            adverseEffects: [],
            interactions: [],
            contraindications: [],
            sourceIds,
            regulatoryNote: 'Brak zweryfikowanego profilu bezpieczeństwa w bieżącym imporcie.'
          },
          evidence: { sourceIds: [], grades: [] },
          sourceIds,
          status: importedStatus,
          updatedAt: detailsFile.mtime.toISOString()
        }
        substances.push(substance)
        substanceForms.push({
          id: formId,
          slug: normalized,
          name: canonicalName,
          substanceId,
          formType: 'ingredient-label',
          sourceIds,
          status: importedStatus
        })
        substanceLookup.set(normalized, substance)
        match = [normalized, substance]
      }
      return {
        ...(match ? { substanceFormId: idFor('form', match[1].name) } : {}),
        rawName
      }
    })
    const formulaId = `formula_${slug}`
    const price = catalogRow ? parsePrice(catalogRow) : undefined
    const combinedText = [name, description, rawIngredients].join(' ')

    formulas.push({
      id: formulaId,
      slug,
      name: `Formuła: ${name}`,
      ingredients,
      ...(rawIngredients ? { rawIngredients } : {}),
      sourceIds,
      status: importedStatus
    })
    products.push({
      entityType: 'product',
      id: `product_${slug}`,
      slug,
      name,
      brand: 'SwissHerbal',
      formulaId,
      description,
      classifications: classify(combinedText, detailRow ? detailSourceId : catalogSourceId),
      claims: description
        ? [{
            id: `claim_product_${slug}_commercial`,
            kind: 'commercial',
            text: description,
            evidenceGrade: 'unverified',
            sourceIds: [detailRow ? detailSourceId : catalogSourceId],
            status: importedStatus
          }]
        : [],
      prices: price
        ? [{
            id: `price_${slug}_2025-12-19`,
            amount: price.amount,
            currency: price.currency,
            observedAt: catalogFile.mtime.toISOString(),
            vendor: 'SwissHerbal',
            sourceIds: [catalogSourceId],
            ...(compact(catalogRow?.['product-box-img-no-hover href'])
              ? { url: compact(catalogRow['product-box-img-no-hover href']) }
              : {})
          }]
        : [],
      sourceIds,
      status: importedStatus,
      updatedAt: new Date(
        Math.max(catalogFile.mtime.getTime(), detailsFile.mtime.getTime())
      ).toISOString()
    })
  }

  const relationships = []
  for (const substance of substances) {
    for (const classification of substance.classifications) {
      relationships.push({
        id: `rel_${substance.slug}_category_${classification.categorySlug}`,
        sourceId: substance.id,
        targetId: `category_${classification.categorySlug}`,
        type: 'sklasyfikowano_jako',
        description: 'Regułowe przypisanie z tekstu źródłowego; jawna heurystyka importu.',
        provenanceSourceIds: [classification.sourceId],
        status: importedStatus
      })
    }
  }
  for (const product of products) {
    for (const classification of product.classifications) {
      relationships.push({
        id: `rel_${product.slug}_category_${classification.categorySlug}`,
        sourceId: product.id,
        targetId: `category_${classification.categorySlug}`,
        type: 'sklasyfikowano_jako',
        description: 'Regułowe przypisanie na podstawie opisu komercyjnego.',
        provenanceSourceIds: [classification.sourceId],
        status: importedStatus
      })
    }
  }
  const sourceRelationships = Array.isArray(deepFile.data.relationships)
    ? deepFile.data.relationships
    : []
  for (const [index, relation] of sourceRelationships.entries()) {
    if (!relation || typeof relation !== 'object') continue
    const sourceName = compact(relation.source)
    const targetName = compact(relation.target)
    if (!sourceName || !targetName) continue
    const sourceSubstance = substanceLookup.get(slugify(sourceName))
    const targetSubstance = substanceLookup.get(slugify(targetName))
    relationships.push({
      id: `rel_source_${index + 1}_${slugify(sourceName)}_${slugify(targetName)}`,
      sourceId: sourceSubstance?.id ?? idFor('concept', sourceName),
      targetId: targetSubstance?.id ?? idFor('concept', targetName),
      type: compact(relation.type) || 'powiązane_z',
      description: compact(relation.description),
      provenanceSourceIds: [deepSourceId],
      status: importedStatus
    })
  }

  const snapshot = {
    schemaVersion: 1,
    generatedAt,
    categories,
    sources,
    substances,
    substanceForms,
    formulas,
    products,
    relationships,
    importStats: {
      sourceFiles: files.length,
      rawSubstances: substanceEntries.length,
      rawProductRows: catalogFile.data.length + detailsFile.data.length,
      uniqueProducts: products.length,
      relationships: Array.isArray(deepFile.data.relationships)
        ? deepFile.data.relationships.length
        : 0
    }
  }

  await mkdir(path.dirname(outputPath), { recursive: true })
  await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8')
  console.log(
    JSON.stringify({
      outputPath,
      substances: substances.length,
      products: products.length,
      formulas: formulas.length,
      normalizedRelationships: relationships.length,
      sourceRelationships: snapshot.importStats.relationships
    })
  )
}

await main()
