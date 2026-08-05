# Purpose

Own SUPLEMENTOR as a public, evidence-first supplement atlas and comparison application.

# Ownership

- `src/app/` owns public and administrator routes.
- `src/domain/` owns canonical supplement concepts, validation, and comparison rules.
- `src/data/` owns deterministic seed data and import adapters.
- `src/lib/` owns infrastructure adapters, including persistence and semantic projection.
- `docs/session/` owns the active execution ledger and handoff.
- `docs/architecture/` owns stable architectural facts and decisions.

# Local Contracts

- Public browsing never requires an account; every mutation is administrator-only and fail-closed.
- PostgreSQL-compatible relational records are canonical. HyperspaceDB is a rebuildable, fail-soft projection and never the only copy of a fact.
- Keep Substance, SubstanceForm, Formula, and Product distinct. Compare only like entity types.
- Every published claim, classification, relationship, safety statement, and price observation preserves provenance.
- Commercial copy is a commercial claim, not scientific evidence.
- Do not diagnose, prescribe, optimize personal stacks, or emit a single "best supplement" score.
- The committed seed must make the public application useful without external services or secrets.

# Work Guidance

- Prefer Polish public copy and stable, shareable URLs.
- Keep imports deterministic and idempotent; preserve raw-source checksums and review state.
- Adapt visual components with scoped styles and preserve keyboard access and reduced-motion behavior.
- Add dependencies only when they replace real complexity and remain optional at runtime where possible.

# Verification

- Run `npm run tsc`, `npm test -- --run`, `npm run lint`, and `npm run build` before closeout.
- Verify anonymous catalog, detail, compare, graph, API, and denied administrator mutation paths.

# Child DOX Index

- `docs/session/AGENTS.md` — Active task ledger, slice contracts, checkpoints, and Next Vector.
- `docs/architecture/AGENTS.md` — Verified architecture facts and durable decisions.
