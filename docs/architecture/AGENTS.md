# Purpose

Own durable architectural facts and decisions for SUPLEMENTOR.

# Ownership

- `verified-facts.md` records stable facts with evidence and validation dates.
- `decisions.md` records hard-to-reverse trade-offs and reconsideration triggers.

# Local Contracts

- Facts must be verified and expected to survive sessions.
- Decisions state alternatives, consequences, and when to reconsider.
- Keep transient progress and hypotheses in `docs/session/`.

# Work Guidance

- Prefer commands and tests as evidence.
- Mark facts stale when a relevant change invalidates them.

# Verification

- Re-run cited commands before renewing a fact.

# Child DOX Index

- `verified-facts.md` — Stable facts and evidence.
- `decisions.md` — Durable architectural decisions.
