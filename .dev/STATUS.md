# Status

What's true right now. Read in full at every session start, so it has to stay short: overwrite
this file each session rather than appending to it. Full session-by-session history lives in
`status/`, one dated file per session, see `status/README.md`, consulted only when searching old
history, not loaded by default.

## Implemented

Phase 1 and Phase 2 both built and verified, see `status/2026-08-28.md`: `ui/` (26 primitives),
notifications core, invoice queue, feedback states, pagination, theme token contract plus the
Stäy preset, ten pages with adapter interfaces, the `hub-kit sync` command.

## In progress

Not started: overview/dashboard page (parked, not resumed without explicit instruction),
installing the kit into a project (waits on the kit repo having a remote), publishing to
GitHub Packages, the big Phase 3 pages (invoice list/detail, open items, bank transactions).

See `.dev/plans/features/hub-kit-rollout.md` for the phase breakdown.
