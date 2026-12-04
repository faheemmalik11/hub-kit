# D-001, 2026-08-28, the kit never imports Supabase

Decision: all data access in kit pages goes through adapter interfaces the projects implement,
the kit itself never calls Supabase.
Why: schemas have drifted between the Hub projects, so a direct Supabase call in the kit would
break on whichever project's schema does not match.
