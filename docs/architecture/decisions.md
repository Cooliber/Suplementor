# Architectural Decisions

## Relational truth with optional semantic projection

- **Problem** — provenance, review state, and deterministic comparisons require transactional relational data, while semantic discovery benefits from a vector/graph engine.
- **Options** — HyperspaceDB as the sole store; PostgreSQL only; PostgreSQL truth plus HyperspaceDB projection.
- **Decision** — PostgreSQL-compatible records are canonical; HyperspaceDB is a rebuildable, fail-soft projection.
- **Consequences** — public reads and deterministic comparison remain available during projection failure; synchronization requires an explicit outbox and stable external IDs.
- **Reconsider when** — HyperspaceDB demonstrates transactional provenance, migrations, review state, and backup/restore guarantees equivalent to the relational store.

## Public evidence-first boundary

- **Problem** — the inherited application exposes personalized recommendations and stack optimization that exceed the approved educational product boundary.
- **Options** — retain recommendations; hide them behind disclaimers; replace the primary product with evidence-first exploration.
- **Decision** — the primary public product is anonymous catalog, detail, like-for-like comparison, and relationship exploration without diagnosis, prescriptions, personalized stacks, or a single winner score.
- **Consequences** — inherited personalized surfaces must be removed from navigation or retired; source provenance and uncertainty become first-class UI.
- **Reconsider when** — a separately governed clinical product has validated evidence, regulatory review, and explicit user authorization.

## Published snapshot as relational read model

- **Problem** — rebuilding a nested public catalog from normalized tables on every request adds query complexity, while review and provenance require normalized transactional records.
- **Options** — JSON-only storage; normalized queries only; normalized canonical records plus a versioned published snapshot.
- **Decision** — publication replaces the normalized current catalog and creates an immutable JSONB read snapshot in the same transaction. Public reads consume the latest published snapshot.
- **Consequences** — reads are fast and atomically consistent; normalized tables remain available for review/statistics; schema changes require versioned migration.
- **Reconsider when** — partial publication or real-time row edits must appear without a publication boundary.

## Explicit Hyperspace sidecar contract

- **Problem** — upstream HyperspaceDB exposes evolving transports and the application must not guess an ingestion path.
- **Options** — hard-code an upstream endpoint; embed a language-specific SDK; call a configured sidecar contract.
- **Decision** — `HYPERSPACE_SYNC_URL` is a complete endpoint. Success must confirm the exact input count as `{"accepted": number}`; mismatch is fail-soft unavailability.
- **Consequences** — SUPLEMENTOR remains transport-independent and testable without Hyperspace; deployment must provide the adapter.
- **Reconsider when** — HyperspaceDB publishes a stable, supported TypeScript/HTTP ingestion contract.

## Replace the inherited active source

- **Problem** — the inherited 1.5 MB source tree fails typecheck, lint, and production build while centering personalized tracking, AI recommendations, stack optimization, and uncited static claims.
- **Options** — repair all inherited modules; exclude them from checks; replace the active source while preserving Git history.
- **Decision** — replace `src/` with the minimum coherent SUPLEMENTOR vertical slice and retain only compatible toolchain/configuration.
- **Consequences** — old routes are retired or redirected, the bundle and verification surface shrink, and removed code remains recoverable from Git history.
- **Reconsider when** — a retired educational visualization has verified provenance, passes current contracts, and materially improves the atlas.
