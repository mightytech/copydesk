# Maintenance Session: /friction-log Skill and Archive

**Date:** 2026-02-11
**Status:** Complete

## Intent

Enable friction logging from any context by creating a dedicated `/friction-log` skill, and add an archive mechanism to keep the active friction log lean as it grows.

This addresses two identified gaps:
1. No entry point for logging observations outside of `/learning-feedback` or `/maintain` (friction log entry 2026-02-10)
2. The LLM lacks contextual awareness of the friction log's format and purpose, causing it to second-guess whether to log at all (friction log entry 2026-02-11)

## Changes Made

- **Created `/friction-log` skill** — Adaptive conversation design that matches user engagement level. Reads format from `friction-log.md` for template portability. Searches archive for related history before drafting. Shows entry to user before writing.
- **Created friction log archive** — `reference/friction-log-archive.md` stores resolved entries. Migrated 7 resolved entries from the active log.
- **Added archiving to `/maintain` workflow** — Step 7 in "Processing Friction Log Entries" moves resolved entries to the archive.
- **Updated improvement pipeline** — Now shows two entry paths (`/learning-feedback` for correction analysis, `/friction-log` for any-context observations) feeding into the friction log.
- **Ported to NLA template** — Skill, archive, and all registration changes applied to `/home/container-user/workspace/nla-template/`.

## Decisions Made

- **Skill name `/friction-log`** — Self-documenting, matches the file it writes to. `/log` was too generic.
- **Read format from friction-log.md** rather than hardcoding — Template portability (AMG uses `App:`, template uses `Task:`). Discussed separating into a template file but the archive mechanism already keeps the active log lean enough.
- **Single archive file** — Simpler than per-year files. Grep handles any size. Can split later if needed.
- **Manual archiving via `/maintain`** — Consistent with "the human decides." Part of the resolution workflow, not automatic.
- **Template infrastructure** — The skill ships as-is with the NLA template. Zero domain-specific references.

## What Didn't Work

Nothing — implementation followed the plan cleanly.

## Friction Log Entries Processed

- "2026-02-10 — No way to log friction from arbitrary context" — resolved (skill created)
- "2026-02-11 — Long pause + friction log usability gap" — partially resolved (skill addresses usability gap; performance observation remains pending/deferred)

## State at Close

- `/friction-log` skill operational in both AMG and template repos
- Active friction log contains 3 entries (1 partially resolved, 2 pending)
- Archive contains 7 resolved entries
- `/maintain` skill includes archiving workflow
- All skills tables and pipeline descriptions updated
- Remaining pending friction log entry: theme CSS documentation (2026-02-10)
