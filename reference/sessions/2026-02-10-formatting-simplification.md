# Maintenance Session: Formatting Simplification

**Date:** 2026-02-10
**Status:** Complete

## Intent

Simplify article formatting to match the text-heavy aesthetic of publications like The Atlantic and Substack. Based on partner editorial feedback, the system was over-formatting posts with blockquotes, headings, and colored callout cards. The goal is clean running text with minimal formatting infrastructure, reserving visual treatment for the end-matter sections (Resources, Learn More, Take Action) which are collected into a single styled HTML card.

## Changes Made

- Removed blockquotes from default NLA formatting (users can add manually)
- Removed narrative headings from default formatting
- Replaced callout cards (Resources, Take Action) and H2 (Learn More) with a single HTML card using `.end-matter` CSS class
- Removed emojis from all NLA-generated formatting
- Added `.end-matter` CSS to `amg-overrides.css` using existing design system variables
- Removed unused CSS for `#learn-more` heading and `.kg-callout-card` overrides
- Kept pull quote CSS (may be used sparingly, manually)
- Updated all NLA docs: common-patterns, post-formatter, post-seeder, ghost-technical-spec, CLAUDE.md
- Added design rationale entry and friction log entry

## Decisions Made

- **No blockquotes by default** — Distracting, not adding value. Comparative publications don't use them. User can add manually.
- **No narrative headings by default** — Posts aren't feature-length; headings break reading flow more than they help navigation.
- **Single HTML card for end-matter** — Replaces two callout cards + one H2 heading with a consistent approach. Uses `.end-matter` class from theme CSS.
- **No emojis** — Look unprofessional or AI-generated.
- **CSS in theme override file** — Better than code injection; uses existing design system variables for consistency.
- **Keep pull quote CSS** — May be used sparingly and manually for emphasis.
- **Bold section labels inside HTML card** — Simple, can't break, consistent across all three section types.
- **Section order follows content** — LLM uses judgment; not rigidly prescribed.

## What Didn't Work

- Callout cards for Resources/Take Action — title mangling (no native title support), content bleeding into title line
- Three different treatments for three similar sections (callout grey, callout blue, H2) — inconsistent
- HRs before callout cards — double visual weight felt jarring

## Friction Log Entries Processed

- None (this change originated from direct partner editorial feedback, not friction log entries)

## State at Close

All changes implemented across 10 files:
- `amg-overrides.css` — `.end-matter` CSS added, callout/learn-more CSS removed, theme rebuilt
- `app/shared/common-patterns.md` — Emphasis, Headers, Section Recognition, checklists rewritten
- `app/post-formatter.md` — Steps 4-9 restructured (now Steps 4-7), worked example updated
- `app/post-seeder.md` — Formatting references updated
- `app/shared/ghost-technical-spec.md` — End-matter HTML card documented, callout section updated
- `CLAUDE.md` — Quick reference and guardrails updated
- `reference/design-rationale.md` — Four new decision entries added
- `reference/friction-log.md` — Entry added for this change

**Next:** Test with an actual post to verify the end-matter HTML card renders correctly with the `.end-matter` CSS. May need to restart Ghost for theme changes to take effect.
