# Maintenance Session: Framework Update

**Date:** 2026-02-23
**Status:** Complete

## Intent

Bring Copydesk current with the NLA Framework's evolution since project creation (2026-02-18). The framework had accumulated significant changes: new skills, a removed skill, and the voice-and-values architectural split. Also update the Penny Post package (which turned out to be already current).

## Changes Made

### Mechanical updates (framework skills)
- Created 4 new thin wrappers: `/think`, `/debrief`, `/check-updates`, `/export`
- Deleted `/plan` wrapper (framework removed it; design thinking → `/think`, implementation planning → Claude Code plan mode)
- Added "Values are visible" grounding principle to CLAUDE.md
- Updated `/update` description to reflect broader scope (remote pull + intent changes)
- Updated ejected `/startup` with friction log pending count awareness
- Updated skills tables in CLAUDE.md, overview.md, system-status.md

### Voice-and-values split
- Created `app/shared/values.md` — NLA-level commitments (extracted from AMG's voice-and-values.md)
- Created `voices/amg/voice.md` — tone, personality, story architecture (extracted from same)
- Deleted `voices/amg/voice-and-values.md`
- Updated `voices/CONTRACT.md` — voice packages no longer include values
- Updated starter template: `voices/starter/voice-and-values.md` → `voices/starter/voice.md`
- Updated `/onboard` skill to create values.md if missing during onboarding
- Updated task doc prerequisites (format.md, import.md) to include values.md
- Updated all references across CLAUDE.md, overview.md, README.md, design-rationale.md

### Post-validation fixes
- Fixed CLAUDE.md voice section (no longer says voice defines "values")
- Removed Ghost-specific "(on Ghost)" parenthetical from values.md
- Annotated removed /plan in install log history

## Decisions Made

- **One set of values, many voices** — Values are NLA-level (`app/shared/values.md`), shared across all voices. Voice packages contain tone and style only. Use case: same AMG values, different voices for Ghost long-form vs. Twitter. This aligns with the framework's model.
- **Cardinal Rule section dropped from voice file** — Already in CLAUDE.md execution principles; NLA-level, not voice-specific.
- **Mechanical changes first, then design discussion** — No dependency between the skill additions and the values split, so we did the straightforward work first.
- **`/onboard` creates values.md too** — When someone forks Copydesk, the onboarding conversation naturally surfaces values alongside voice. The system splits them into the right files.

## What Didn't Work

Nothing — the update was clean. The only complexity was the voice-and-values split design discussion, which resolved straightforwardly once the multi-voice use case was articulated.

## Friction Log Entries Processed

None processed this session. Noted that 1 resolved entry ("Post-migration reconciliation") is still pending archival.

## Validation Results

Ran both structural and architecture validation after changes. Found 4 items to fix (all fixed before commit):
1. CLAUDE.md said voice package defines "values" (leftover language)
2. Task doc prerequisites missing values.md
3. values.md had Ghost-specific "(on Ghost)" reference
4. installed-packages.md original install list still showed /plan

Known deferred items confirmed by validation:
- learn.md examples: pre-simplification blockquotes + wrong file paths
- Ghost-specific HTML in AMG patterns.md end-matter
- AMG-specific guidance in ghost output-spec.md
- Absolute path to AMG Knowledge Brief in values.md

## State at Close

Copydesk is current with the NLA Framework (commit c4dc338) and Penny Post (commit 9186c5a). The three-layer architecture is clean: CLAUDE.md grounding principles → `app/shared/values.md` (organizational commitments) → `voices/{voice}/voice.md` (editorial style).

17 skills are active. The ejected startup is updated but will continue to drift from the framework's startup as both evolve — worth checking during future updates.

Remaining deferred work unchanged from the generalization session, plus the learn.md file path issue surfaced by validation.
