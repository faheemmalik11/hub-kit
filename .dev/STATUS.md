# Status

Current implementation state. Read at every session start. Resolved entries move to
STATUS-ARCHIVE.md instead of growing this file forever.

## 2026-08-28, phase 1 and 2 built

Phase 1 built: `ui/` (26 primitives), notifications core, invoice queue, feedback states,
pagination, theme token contract plus the Stäy preset, `lib/` helpers.

Phase 2 built, ten pages with adapter interfaces and English default labels: Team,
Notifications, Processing Log, Trash, Customers (list + detail), Companies (list + detail),
Properties (list + detail), Exclusion Rules, VAT Rules, File Naming. The `hub-kit sync`
command works (smoke-tested) against `hub.config.mjs`.

Full package build passes: `npm run build` compiles clean, every page and adapter has a
`.d.ts`, zero German identifiers anywhere in `src/`.

## In progress

Not started: overview/dashboard page (parked, not resumed without explicit instruction),
installing the kit into a project (waits on the kit repo having a remote), publishing to
GitHub Packages, the big Phase 3 pages (invoice list/detail, open items, bank transactions).

See `.dev/plans/features/hub-kit-rollout.md` for the phase breakdown.
