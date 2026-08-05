# Verified Architectural Facts

## Application toolchain

- **Fact** — SUPLEMENTOR uses Next.js 16.3.0 App Router, React 19.2.8, TypeScript 5.9.3, Tailwind CSS 4.3.3, Vitest 4.1.10, ESLint 9.39.5, Drizzle ORM 0.45.2, and PostgreSQL.js 3.4.9.
- **Scope** — repository-wide runtime, persistence, and verification.
- **Evidence** — `package.json`, `npm run tsc`, `npm test -- --run`, `npm run lint`, and `npm run build`.
- **Last validated** — 2026-08-04.

## Canonical domain and committed read model

- **Fact** — the committed snapshot validates exactly 21 categories and separates Substance, SubstanceForm, Formula, and Product.
- **Fact** — the deterministic import contains 72 substances/forms, 53 formulas/products, 453 published relationships, and all 197 relationships supplied by the neurology dataset.
- **Fact** — all 51 parsed formula ingredients resolve to a SubstanceForm; commercial claims remain `unverified`.
- **Scope** — taxonomy, importer, domain, and generated snapshot.
- **Evidence** — consecutive imports produced SHA-256 `FCE41767F637C0E005B1FEA638C98800E4A039FF1C7D4EC253E698A4C86C7925`; `src/domain/catalog.test.ts`.
- **Last validated** — 2026-08-04.

## Persistence and publication

- **Fact** — Drizzle defines 14 PostgreSQL tables. Protected publication replaces the normalized current catalog, archives the prior published snapshot, writes a versioned read snapshot, and appends a projection outbox event in one transaction.
- **Fact** — staging and per-entity review transitions are separate from publication; all administrator mutations fail closed without `SUPLEMENTOR_ADMIN_TOKEN`.
- **Scope** — database, repository, admin API, and migrations.
- **Evidence** — `npm run db:generate` reported 14 tables; standalone smoke test returned 401 for unauthorized review and publication.
- **Last validated** — 2026-08-04.

## Availability boundary

- **Fact** — public reads use the latest published PostgreSQL snapshot when available and otherwise use the committed snapshot unless `SUPLEMENTOR_REQUIRE_DATABASE=true`.
- **Fact** — Hyperspace projection is optional and fail-soft. Its explicit sidecar contract requires `{"accepted": number}`; projection failure cannot alter the canonical catalog.
- **Scope** — catalog repository and Hyperspace adapter.
- **Evidence** — projection tests, production build, and standalone route smoke test.
- **Last validated** — 2026-08-04.

## Deployment artifact

- **Fact** — Next.js emits a standalone artifact with public home/catalog/detail/compare/graph surfaces and guarded review/publish/project APIs.
- **Scope** — production packaging.
- **Evidence** — `npm run build` completed with 12 routes/pages; smoke test returned home 200, 72 substances, 11 focused graph relations, and administrator 401 responses.
- **Last validated** — 2026-08-04.
