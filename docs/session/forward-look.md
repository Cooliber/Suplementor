# Forward Look

1. Configure a disposable PostgreSQL instance, run `npm run db:migrate`, and execute a complete draft → record review → publish cycle.
2. Implement the real HyperspaceDB sidecar against the confirmed deployment transport, then consume projection outbox events with retry telemetry.
3. Add richer datasets and statistics: dosage forms, evidence appraisal, interaction severity, price history, and regulatory region.
4. Replace raw-ID administrator controls with a searchable editorial queue, change diff, reviewer identity, and audit trail.
5. Add Playwright accessibility/responsive regression tests and deploy the anonymous frontend.

## Architecture bets

- Keep normalized PostgreSQL records canonical and publish immutable read snapshots.
- Keep semantic discovery rebuildable and unable to publish facts automatically.
- Preserve the no-account public journey; treat personalization as a separately governed product.

## Blocked items

- Live PostgreSQL validation requires a database URL.
- Real Hyperspace synchronization requires a deployed sidecar endpoint and API key.
- Public deployment requires hosting, domain, and operational ownership.

Next: configure disposable PostgreSQL, apply both Drizzle migrations, then verify one authenticated draft-to-publication cycle against the live database.
