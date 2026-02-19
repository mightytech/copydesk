# Maintenance Session: Generalization

**Date:** 2026-02-18
**Status:** Complete

## Intent

Restructure Copydesk from an AMG+Ghost-specific tool into a multi-voice, multi-platform content formatting system. The end vision: a tool any organization can fork, add their own voice/values/formats, and use with different output platforms. AMG content is proprietary and should not appear in the public repo.

## Design Decisions

Before implementation, an extended design conversation established the architecture:

- **Three separable dimensions:** Voice (editorial identity), Target Platform (output format), Source Platform (input cleanup). Voice and target platform are the active axes; source platform is folded into voice patterns for now.
- **Voice packages** are complete editorial identities — tone, values, structure, conventions, history — not just "tone of voice." The directory is called `voices/` because that's intuitive, but a voice package is really everything an editor needs.
- **Platform packages** have three tiers: technical spec (required), conventions (recommended), custom components (optional). Currently only Ghost is implemented.
- **Generic task skeletons** define the process; voice packages provide the editorial substance. `app/format.md` says *how to format*; `voices/{voice}/format-guide.md` says *what this voice's formatting looks like*.
- **Fork-and-customize model**, not npm packages. Organizations clone the repo and add their voice.
- **Contract-driven onboarding.** `voices/CONTRACT.md` defines what a complete voice package contains. The `/onboard` skill reads it and interviews the user about gaps — the contract drives the conversation, not a rigid questionnaire.
- **AMG is proprietary.** The voice package stays on disk but is gitignored. The public repo ships with starter templates and the Ghost platform.

Full design captured in `reference/generalization-plan.md`.

## Changes Made (6 Phases)

### Phase 1: Scaffolding
- Created `voices/CONTRACT.md` — defines voice package contents, drives `/onboard`
- Created `voices/starter/` — templates with TK [MISSING] markers for each section
- Created directory structure: `voices/`, `platforms/`

### Phase 2: Move cleanly separated files
- `app/shared/voice-and-values.md` → `voices/amg/voice-and-values.md`
- `app/shared/output-spec.md` → `platforms/ghost/output-spec.md`
- Updated all cross-references in CLAUDE.md, overview.md, design-rationale.md

### Phase 3: Split tangled files
- **3a:** `common-patterns.md` → universal patterns stay + `voices/amg/patterns.md` (Facebook cleanup, en-dash, link text, emphasis, section recognition, end-matter, no emojis)
- **3b:** `format.md` → generic skeleton stays + `voices/amg/format-guide.md` (article types, four prongs, section boundaries, Martha Graham worked example)
- **3c:** `import.md` → generic skeleton stays + `voices/amg/import-criteria.md` (civic storytelling score, length guidelines, title generation)
- **3d:** `design-rationale.md` → tool-level stays + `voices/amg/rationale.md` (blockquote, header, end-matter, en-dash, emoji, Resources vs Learn More decisions). `friction-log.md` → AMG editorial Patterns to Watch moved to `voices/amg/friction-log.md`

### Phase 4: Rewire startup and CLAUDE.md
- Custom `/startup` skill reads `config.md` for active voice/platform (defaults: amg, ghost), loads the right package files
- CLAUDE.md genericized: voice section references config, output format section references active platform, environment section cleaned up
- `config-spec.md` updated with voice and platform selection options
- `overview.md` document hierarchy shows generic `{voice}/{platform}` patterns

### Phase 5: New capabilities
- Created `/onboard` skill — guided interview driven by CONTRACT.md, flexible and user-directed
- Updated `/learn` with friction log routing (voice-specific vs tool-level)
- Skills tables updated in CLAUDE.md and overview.md

### Phase 6: AMG goes private + final cleanup
- `.gitignore` updated: `voices/amg/`, `.env`
- Cleaned up remaining Ghost/AMG hardcoding in core layer
- Removed empty placeholder directories
- Verified consistency: no stale references to old paths

## Git

Used throwaway git during restructuring (9 phase commits for safety), then `rm -rf .git && git init` for a clean initial commit. The public repo starts fresh with no AMG content in history.

## What Didn't Work

- **JS scripts not moved.** Initially planned to relocate JS files to `platforms/ghost/scripts/` and `platforms/ghost/lib/`. Realized this would break 8+ `require('./lib/lexical-elements')` paths plus `.env` references. Deferred — the JS reorganization isn't needed for the NLA generalization (LLM reads docs, not JS requires).

## AMG Voice Package (Final State)

| File | Contents |
|------|----------|
| `voice-and-values.md` | Full editorial identity (moved from app/shared/) |
| `patterns.md` | Facebook cleanup, en-dash, link text, emphasis, sections, end-matter, no emojis |
| `format-guide.md` | Article types, four prongs, section analysis, Martha Graham worked example |
| `import-criteria.md` | Civic storytelling score, length guidelines, title generation |
| `rationale.md` | Blockquote evolution, headers, end-matter HTML card, lists, emojis, en-dash, Resources vs Learn More |
| `friction-log.md` | Editorial Patterns to Watch (link text, section boundaries, list vs paragraph) |

## Post-Implementation Review

After completing the six phases, walked the full document chain (startup → config → voice → patterns → task → platform) and checked every file for coherence. Found 12 issues across six categories:

| Category | What it checks | Issues found |
|----------|---------------|--------------|
| Path resolution | Can the LLM find the files it's told to read? | format.md, import.md prerequisites had names without paths |
| Cross-reference integrity | Do references between docs point to the right places? | AMG patterns named Ghost directly in a voice file |
| Layer boundaries | Is each concern in the right file? | End-matter HTML in voice patterns (noted for later) |
| Consistency | Is the same concept described the same way everywhere? | TK note emoji mismatch in onboard skill |
| Conditional completeness | When something is optional, do all references handle the missing case? | format.md Step 2 referenced format guide without "if available" |
| Generic/specific alignment | Do generic docs avoid hardcoding specific instances? | CLAUDE.md assumed all voices prohibit emojis |

All 12 issues fixed in one pass. None would have produced errors — all would have silently degraded output quality.

This process felt valuable enough to propose as a framework skill. See `reference/framework-proposal-code-review.md` for the full proposal: a `/code-review` skill that walks the document chain and checks for these six categories of architectural coherence issues. Complements `/validate` (which checks runtime behavior) the way code review complements testing.

## State at Close

Copydesk is now a generalized, forkable content formatting system. The core app layer (`app/`, `CLAUDE.md`, skills) contains no voice-specific or platform-specific content. Voice packages are pluggable editorial identities. Platform packages are pluggable output formats. The `/onboard` skill creates new voices through contract-driven conversation.

Remaining work for the future:
- JS script reorganization (deferred — works fine at root for now)
- Additional platform packages (WordPress, Substack, etc.)
- Multi-target support (same content, different platforms)
- Text transformation spectrum (format → adapt → transform)
- Update learn.md examples to reflect current formatting defaults
- AMG voice package still contains Ghost-specific HTML in end-matter examples (fix when/if AMG targets multiple platforms)
