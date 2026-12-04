# D-004, 2026-08-28, database changes ship as portable SQL

Decision: any database change that ships with a kit feature is a plain SQL file that checks
which columns exist before running.
Why: the queue KPI migration already proved this pattern works across projects with drifted
schemas, where a non-portable migration would fail on at least one of them.
