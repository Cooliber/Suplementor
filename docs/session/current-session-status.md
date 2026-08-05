# Active Task Ledger

## Active issue

- [#15 — Build the public SUPLEMENTOR MVP](https://github.com/Cooliber/Suplementor/issues/15)
- Parent map: [#14 — public evidence-first supplement atlas](https://github.com/Cooliber/Suplementor/issues/14)

## Goal and acceptance

Deliver a public anonymous catalog, details, like-for-like comparison, relationship
atlas, guarded review/publication flow, PostgreSQL contracts, and fail-soft
Hyperspace projection over provenance-preserving imported data.

## Non-goals and constraints

- No diagnosis, prescriptions, personalized stacks, adherence tracking, or winner score.
- No production deployment without infrastructure credentials and hosting authority.
- External JSON files remain source material; the normalized generated snapshot is committed.

## Plan

- `done` — establish DOX, Issue traceability, baseline, and architectural decisions.
- `done` — implement deterministic import, 21-category taxonomy, four-level domain, and provenance.
- `done` — implement anonymous home/catalog/detail/compare/graph surfaces and APIs.
- `done` — implement normalized PostgreSQL publication, staged record review, and fail-soft Hyperspace adapter.
- `done` — attach evidence, commit, push, and open the Issue-linked pull request.

## Completed slice evidence

### Slice 1 — contract and baseline

- **Fact** — the inherited application failed typecheck/lint/build and centered behavior outside the approved boundary.
- **Decision** — replace the active source, preserve it in Git history, and redirect inherited public routes to the catalog.
- **Verification** — baseline failures were recorded; project and scoped DOX were created.

### Slice 2 — canonical data and public vertical slice

- **Fact** — consecutive reviewed-seed imports produced SHA-256 `FCE41767F637C0E005B1FEA638C98800E4A039FF1C7D4EC253E698A4C86C7925`; ordinary imports default to draft status.
- **Fact** — 72 substances/forms, 53 formulas/products, 51 linked ingredients, 453 relations, six source files, and 197 imported source relations.
- **Verification** — deterministic import, schema parsing, and 10 domain/security/projection tests.

### Slice 3 — persistence, review, and projection

- **Fact** — Drizzle generated migrations for 14 tables.
- **Fact** — publication writes normalized records and a versioned read snapshot atomically; review supports draft/published/rejected transitions before publication.
- **Fact** — administrator review and publication returned 401 without credentials.
- **Limitation** — no production PostgreSQL or Hyperspace instance was supplied, so live external-service integration remains intentionally unexecuted.

### Slice 4 — final verification and review

- **Verification** — typecheck passed; tests passed 10/10; lint passed with zero warnings; production build passed; runtime dependency audit found zero vulnerabilities.
- **Smoke test** — standalone home 200 with brand, catalog API 72 substances, focused graph 11 relations, unauthorized review 401, unauthorized publish 401.
- **Review response** — repaired source relation import, ingredient linkage, graph filtering, normalized writes, provenance UI, per-record review, route compatibility, and adapter acknowledgment validation.
- **Delivery** — commit `b87ec2c` was pushed to `origin/feat/public-supplementor-mvp-15`; Issue #15 contains the verification logs and will close when its pull request merges.
- **CI correction** — PR #16 exposed missing coverage/Knip tooling and a removed Next.js `--no-lint` flag. Added the exact CI dependencies/reporters and scripts, removed stale tooling inputs, updated the build command, and verified coverage at 90.19% statements plus Knip with no findings.

## Resume point

The local MVP is complete. Start with a real PostgreSQL instance, apply migrations,
execute one staged review/publication cycle, then attach deployment-specific evidence.

## Risks and blockers

- Production deployment, domain, PostgreSQL credentials, and Hyperspace sidecar are unavailable.
- Imported ingredient-label substances intentionally have sparse safety/evidence sections until richer datasets are added.
