# Maintenance Session: Migration Reconciliation

**Date:** 2026-02-18
**Status:** Complete

## Intent

Reconcile Copydesk with the original AMG NLA project's assessment of what was lost or diluted during migration. The goal was to restore important CLAUDE.md-level amplification — voice framing, output format warnings, structural transparency guardrails — without duplicating content that already lives in the right place.

## Changes Made

- **CLAUDE.md** gained a Voice section, Output Format section, "Don't make silent changes" guardrail, emoji-prefixed TK note format, and Ghost theme path in Key Files. These restore the opening-frame amplification that the original CLAUDE.md provided — voice awareness, technical error prevention, and structural transparency, all before any task docs load.
- **Skill wrappers** (format, import, learn) updated to use emoji-prefixed TK note format, matching common-patterns.md and eliminating mixed signals.
- **Design rationale** gained an Evolution Path section (improving docs, growing the shared layer, adding tasks) and a closing coda ("Why This Document Exists") that warns against specific well-intentioned mistakes.
- **Friction log** updated: reconciliation entry added, stale Patterns to Watch items removed (blockquote selection, header placement — both obsolete since Feb 2026 simplification), new pattern added (end-matter list vs. paragraph).

## Decisions Made

- **Voice in CLAUDE.md: distill, don't duplicate** — A brief summary primes voice awareness without copying voice-and-values.md. The full doc loads via /startup.
- **Skip quick reference in CLAUDE.md** — Already exists in common-patterns.md, loaded by /startup. Duplicating creates maintenance burden.
- **Adopt emoji TK note convention** — Emojis serve a functional purpose (visual scanning in Ghost editor). TK notes are removed before publishing, so the "no emojis in content" rule doesn't apply.
- **Structural transparency alongside meaning preservation** — These are complementary guardrails. "Don't alter meaning" says what to preserve. "Don't make silent changes" says what to show the author.
- **Ghost theme path in Key Files, not full env details** — Output-spec.md already has comprehensive environment details. CLAUDE.md just needs the breadcrumb.

## What Didn't Work

- N/A — straightforward reconciliation with clear assessment to work from.

## Friction Log Entries Processed

- Created new entry: "Post-migration reconciliation" (resolved) — documents all 8 findings and their disposition.
- Cleaned up Patterns to Watch: removed blockquote and header items (obsolete), added end-matter list/paragraph judgment.

## State at Close

Migration reconciliation is complete. The migration artifacts (MIGRATION-ASSESSMENT.md, MIGRATION-RECONCILIATION.md) have been deleted. CLAUDE.md now has the opening-frame amplification that the original provided. All skill wrappers use consistent TK note format. Design rationale has evolution guidance and a protective coda.

Remaining deferred items in friction log:
- Update learn.md examples to reflect current formatting defaults (low priority)
- Watch for multi-post formatting performance pattern (single instance so far)
