# Hub Kit rules

These rules apply to every file in this package. No exceptions.

## Language

1. Everything is written in pure English: file names, folder names, variables, functions,
   types, CSS classes, commit messages, docs.
2. No German words anywhere in the code. Not `beleg`, not `lieferant`, not `gesellschaft`.
   The kit says `invoice`, `supplier`, `company`.
3. German only exists in the projects that use this kit, inside their own translation
   dictionaries and URL paths. Never here.

## Naming

4. Names must explain themselves. A reader should know what a thing is without opening it.
   Good: `unpaidInvoiceCount`, `formatMoney`, `InvoiceListPage`. Bad: `cnt`, `fmt`, `data2`.
5. No abbreviations unless the whole world uses them (`id`, `url`, `html`).

## Simplicity

6. Write code a grade 6 reader could follow: small functions, one job each, plain steps,
   no clever one-liners.
7. Comments are at most one line, and only when the code cannot say it itself.
8. No dead code, no commented-out code, no "just in case" options.

## Git

12. Commit messages are one line, plain English, no body. Never mention Claude, AI, bots,
    or add any co-author trailer.
13. This kit is read-only toward the other projects: copy code in from them, never write
    into them from here.

## Boundaries

9. The kit never talks to a database. Pages and components receive data through adapter
   interfaces that each project implements.
10. The kit never hard-codes a color, a brand name, or a logo. Everything visual comes
    from theme tokens and a brand config the project supplies.
11. The kit never contains a rendered text string. It defines translation keys with
    English defaults; projects supply their own dictionaries.

## Session start
Read `.dev/STATUS.md`, `.dev/DECISIONS.md`, and the `new` or `open` items in `.dev/OPEN-ITEMS.md`
before starting work. Verify claims against the actual code, do not trust these files blindly.

## Decisions
Before making an architectural choice that is not obvious from the code, check
`.dev/DECISIONS.md` first, it may already be settled. After making one, add an entry there.

## Messages
This repo has no end client. A message pasted into the chat (from Fabian or whoever is
directing the kit's work) lives in `.dev/conversation/`, one file per message, named by date and
time. Any open design question found in it gets a line in `.dev/OPEN-ITEMS.md`, it does not stay
buried in `.dev/conversation/`.

## New features
Write a plan to `.dev/plans/features/<feature>.md` first, including success criteria. Implement
only after the plan is written. A build program that crosses more than one feature (like the
phased rollout) gets its own `.dev/plans/workflows/<name>.md` instead, once it genuinely needs a
walkthrough of its own. See `.dev/plans/README.md` for the shape of each.

A feature is not done until its plan file's `Testing` section is filled in: what was actually
run to check it, and the result. Do not mark a feature done in `.dev/STATUS.md` without that.

## Documentation triggers
Touching `cli/` updates `docs/new-project-setup.txt`. Touching `components/data-table/` or its
kit equivalent updates `docs/data-table.md`. Touching the tour engine updates `docs/tour-guide.md`.
Touching the phase breakdown or folder layout updates `.dev/plans/features/hub-kit-rollout.md`
and `docs/plan.md`. A change without a matching doc update is incomplete.

## End of session
Update `.dev/STATUS.md` with what changed. For anything just finished, confirm its plan file has
`Testing` filled in before marking it done. Move anything resolved in `.dev/OPEN-ITEMS.md` to
`.dev/OPEN-ITEMS-ARCHIVE.md`.
