# Decisions

Append only. A choice that was made and why, so it does not get re-litigated or quietly
contradicted in a later session. Not for build status, that is STATUS.md, and not for open
design questions, that is OPEN-ITEMS.md.

Every entry gets an ID, `D-001` upward, assigned once and never reused, even once a decision is
superseded. The ID exists so an index table can reference an entry without renumbering anything
later.

Entry shape:

## D-NNN, YYYY-MM-DD, short decision title
Decision: what was chosen.
Why: the reason, including what was ruled out and why.
Supersedes: <earlier decision ID>, only if this replaces one.

Once this file passes about 15 entries, add an index table right after this header, before the
first entry: columns ID, Title, Status (`active` or `superseded`), Date, Area. Keep it in sync
when adding a new entry past that point, it is what makes a long log skimmable instead of
something nobody reads past the first few.

## D-001, 2026-08-28, the kit never imports Supabase
Decision: all data access in kit pages goes through adapter interfaces the projects implement,
the kit itself never calls Supabase.
Why: schemas have drifted between the Hub projects, so a direct Supabase call in the kit would
break on whichever project's schema does not match.

## D-002, 2026-08-28, per-project differences become config, not forks
Decision: a kit page that needs to differ between projects (Stäy has Slack settings, Immonetz
is bell-only) gets an extension slot, never a project-specific copy of the page.
Why: a fork reintroduces the drift the kit exists to remove. An extension slot keeps the fix
shared.

## D-003, 2026-08-28, URL paths are project config
Decision: the route path for a kit page is set per project in `hub.config.ts`, not hard-coded
in the kit.
Why: existing users have bookmarked the German paths already live in each project.

## D-004, 2026-08-28, database changes ship as portable SQL
Decision: any database change that ships with a kit feature is a plain SQL file that checks
which columns exist before running.
Why: the queue KPI migration already proved this pattern works across projects with drifted
schemas, where a non-portable migration would fail on at least one of them.
