# Friction Log Archive

Resolved and closed friction log entries, moved here from `friction-log.md` during `/maintain` sessions. This keeps the active friction log lean while preserving history for pattern analysis.

**How entries get here:** When `/maintain` resolves a friction log entry, it moves the complete entry (including the `**Resolved:**` line) from the active log to this archive.

**Searching:** Use grep to search this archive when looking for historical patterns. The `/friction-log` skill searches here automatically before creating new entries.

---

## Entries

*Archived entries in reverse chronological order.*

---

### 2026-02-10 — NLA doesn't know about theme CSS or how to preview changes

**Type:** process
**Severity:** minor
**App:** n/a (system-wide, primarily /maintain)
**Status:** resolved
**Resolved:** 2026-02-11 — Added theme directory and amg-overrides.css to CLAUDE.md Key Files table; updated ghost-technical-spec.md CSS dependency note with full path and build instructions pointer

**Observation:**
During the formatting simplification session, the user had to point out the existence of `amg-overrides.css` in the Ghost theme (`ghost/content/themes/amg_source/assets/css/`). The NLA docs don't reference this file or its relationship to NLA-generated content. The LLM also didn't know the workflow for previewing CSS changes (gulp build, gulp watch/livereload, whether Ghost needs a restart).

This matters because:
1. The `.end-matter` CSS class is now a dependency of NLA-generated content — the NLA produces HTML that references it
2. During `/maintain` work that touches formatting, knowing about the theme CSS and how to rebuild/preview is essential
3. The LLM wasted time searching for the file when the user already knew where it was

**What should be documented and where:**
- `app/shared/ghost-technical-spec.md` — already has the CSS dependency note for `.end-matter`, but doesn't describe the theme file location, the build process, or how to preview changes
- `/maintain` skill or `CLAUDE.md` Key Files table — should reference the theme override file
- The development workflow (gulp build, watching, previewing) should be documented somewhere accessible during maintenance

**Proposed fix:**
1. Add the theme CSS file to `CLAUDE.md`'s Key Files table and/or the `/maintain` skill
2. Add a "Theme CSS" section to `ghost-technical-spec.md` documenting: file location, build process (`npx gulp build`), watch mode, and how to verify changes in the browser
3. Document the full path: edit `amg-overrides.css` → run gulp build → [restart Ghost? hard refresh?] → verify in browser

**Notes:**
The development workflow for seeing CSS changes needs to be confirmed with the user — I know `npx gulp build` compiles the CSS and the default gulp task includes livereload/watchers, but I'm not sure whether Ghost also needs a restart or theme reactivation after a rebuild.

---

### 2026-02-10 — No way to log friction from arbitrary context

**Type:** process
**Severity:** minor
**App:** n/a (system-wide)
**Status:** resolved
**Resolved:** 2026-02-11 — Created `/friction-log` skill with adaptive conversation, archive mechanism, and friction-log-archive.md

**Observation:**
There's no explicit path for logging observations to the friction log outside of the `/learning-feedback` workflow. `/learning-feedback` is designed for post-correction diffs (needs a before and after). But friction log entries also need to come from: general editorial feedback, observations during content formatting, ideas that surface during `/maintain` work, or just "my partner said X." The friction log format supports standard entries, but there's no skill or workflow to create them.

**Confirmed reason:**
User observed: "I want to be able to add to the friction log from any context — either from directly within maintain or while running formatting operations. So using /maintain isn't adequate in itself and expanding /learning-feedback isn't good either as it's really an unrelated operation."

**Example of the gap in practice:**
In the formatting simplification session (2026-02-10), partner editorial feedback came through direct conversation → `/maintain`. The friction log entry was retrospective documentation, not prospective intake. The feedback never went *through* the friction log — it went *around* it.

**Options considered:**
1. Just ask the LLM to log it (no skill needed) — works but lacks discoverability and format guidance
2. New lightweight skill (e.g., `/log`) — explicit entry point, ensures consistent format, discoverable via skills table
3. Expand `/learning-feedback` — rejected by user; it's a different operation
4. Use `/maintain` as intake — insufficient; doesn't cover all contexts

**Proposed fix:**
Consider a lightweight `/log` skill that takes an observation and writes a formatted friction log entry. The skill would be available from any context and would produce a standard-format entry with Status: pending for `/maintain` to process later.

**Notes:**
This gap means the friction log's intended role as the handoff contract between observation and action is partially bypassed. When feedback is clear and actionable, going straight to `/maintain` works. But for observations that need to accumulate before acting (the "reveals patterns that single entries miss" design principle), a direct logging path matters.

---

### 2026-02-10 — Formatting Simplification (Partner Feedback)

**Type:** output
**Severity:** major
**App:** post-formatter
**Status:** resolved
**Resolved:** 2026-02-10 — Removed blockquotes, headers, callout cards, emojis from NLA output; implemented end-matter HTML card

**Observation:**
Partner editorial feedback on formatted posts identified three issues:
1. Blockquotes were distracting and didn't add value — comparative publications (The Atlantic, Substacks) don't use them
2. Too many headings — AMG posts aren't feature-length; headings break narrative flow
3. Callout cards for Resources/Take Action had title mangling issues and emojis looked unprofessional

**Confirmed reason:**
The NLA was over-formatting content. The partner correctly identified that most publication articles are text-heavy, and the formatting infrastructure (blockquotes, headers, colored callout boxes, emojis) was competing with the writing rather than supporting it.

**Generalizable:** yes
The principle is: format less, not more. Trust the writing. Use minimal visual infrastructure. This aligns with the existing "less is more" guidance but makes it the explicit default rather than a judgment call.

**Action:**
- [x] Removed blockquotes from default NLA formatting (common-patterns.md, post-formatter.md)
- [x] Removed narrative headers from default NLA formatting (common-patterns.md, post-formatter.md)
- [x] Replaced callout cards and Learn More H2 with single `.end-matter` HTML card (common-patterns.md, post-formatter.md, ghost-technical-spec.md)
- [x] Removed emojis from all NLA formatting (common-patterns.md, post-formatter.md)
- [x] Added `.end-matter` CSS to theme overrides (amg-overrides.css)
- [x] Removed unused callout card and Learn More CSS from theme overrides
- [x] Updated CLAUDE.md quick reference, post-seeder.md, design-rationale.md
- [x] Session log at reference/sessions/2026-02-10-formatting-simplification.md

**Notes:**
Pull quote CSS retained in theme for manual use. CTA card CSS retained (unrelated to this change). This is the third iteration on emphasis: two styles → one style → none by default.

---

### 2026-02-10 — NLA Restructuring and Template Preparation

**Type:** process
**Severity:** positive
**App:** n/a (system-wide)
**Status:** resolved
**Resolved:** 2026-02-10 — Full restructuring from `docs/` to `app/` + `reference/` layout

**Observation:**
Implemented the restructuring plan from `reference/plan-nla-template-and-restructure.md`. Major changes:
1. Renamed `docs/` to `app/` (operative channel) + `reference/` (non-executing channel)
2. Split NLA-SYSTEM-OVERVIEW.md into `app/nla-foundations.md` (template) + `app/overview.md` (scaffolding)
3. All filenames lowercase except CLAUDE.md and README.md
4. Added grounding principles to CLAUDE.md
5. Added session lifecycle to /maintain skill
6. Created /plan skill and reference/system-status.md
7. Removed friction log from /startup loading (dual-channel separation)
8. Marked learning-feedback.md as template infrastructure
9. Updated all cross-references across ~15 files
10. Moved two legacy files (style guide v3, doc outline) to reference/

**Action:**
- [x] All phases 2-8 of the restructuring plan implemented
- [x] Design rationale entry added
- [x] Cross-reference audit complete (no stale `docs/` references in operative files)

**Notes:**
Phase 9 (validation) and Phase 10 (template extraction) remain. The restructuring separates template infrastructure from domain scaffolding, preparing for eventual extraction of a reusable NLA starter kit.

---

### 2026-02-09 — Post-Restructuring Doc Review

**Type:** documentation
**Severity:** minor
**App:** n/a (system-wide)
**Status:** resolved
**Resolved:** 2026-02-09 — Seven refinements across NLA-SYSTEM-OVERVIEW.md, design-rationale.md, and README.md

**Observation:**
After restructuring to skill-based architecture, a rough-pass doc update left several minor issues:
1. New sections in NLA-SYSTEM-OVERVIEW.md used terse reference voice instead of the doc's teaching tone
2. design-rationale.md had "Runtime Docs Are Pure Instructions" as a 25-line block under short-form "Principles That Emerged" section
3. README Quick Start skipped `/startup` and labeled CLAUDE.md as "(startup)" instead of "(identity)"
4. README "add new app" steps didn't mention creating a skill
5. NLA-SYSTEM-OVERVIEW.md document index was missing design-rationale.md
6. "How They Connect" description didn't bridge to the improvement pipeline

**Action:**
- [x] Expanded skills section in overview to match teaching voice
- [x] Added connecting sentence bridging diagram to pipeline
- [x] Added design-rationale.md to document index
- [x] Moved "Runtime Docs" to Key Design Decisions; left brief pointer in Principles
- [x] Added `/startup` step to README Quick Start
- [x] Fixed "(startup)" → "(identity)" label in README diagram
- [x] Added skill creation step to "add new app" in README

**Notes:**
Pipeline descriptions were consistent across all six files that mention it — no fixes needed there. The issues were all voice/completeness polish, not structural or contradictory.

---

### 2026-01-30 — Initial Test Posts Review

**Type:** output
**Severity:** major
**App:** post-formatter (via transform-and-update.js)
**Status:** resolved
**Resolved:** 2026-01-30 — Documented in style guide v3 rewrite and full NLA documentation suite

**Observation:**
Multiple issues identified in first batch of 12 test posts:
1. Links rendered as markdown text, not native Ghost links
2. No callouts created for Resources/Take Action sections
3. Blockquotes included attribution inside (should be outside)
4. `--` not consistently converted to en-dash
5. Consecutive blockquotes in some posts
6. Callout titles running into content

**Confirmed reason:**
Traditional code approach (JavaScript heuristics) couldn't handle the judgment calls required. Style guide was also incomplete—lacked examples and "why" explanations.

**Action:**
- [x] Documented in style guide v3 — complete rewrite
- [x] Documented in shared/COMMON-PATTERNS.md — link formatting, blockquote structure
- [x] Created full NLA documentation suite

**Notes:**
This batch revealed the need for the NLA approach. The issues were systematic, not edge cases. See `reference/post-review-feedback.md` for detailed breakdown.

---

### 2026-01-30 — Resources vs Learn More Distinction

**Type:** documentation
**Severity:** minor
**App:** post-formatter
**Status:** resolved
**Resolved:** 2026-01-30 — Documented in shared/COMMON-PATTERNS.md, section recognition patterns

**Observation:**
Initial confusion about what belongs in Resources vs Learn More.

**Confirmed reason:**
- Resources = products, books, deep dives (things to buy/read)
- Learn More = sources, news, organizations (citations and further reading)
- Subject's own project (like Disability Visibility Project) = Resources
- Organization that's a subject of the article = Learn More

**Action:**
- [x] Documented in shared/COMMON-PATTERNS.md — section recognition patterns

**Notes:**
Key test: "Is this a product/book recommendation?" → Resources. "Is this a source or related org?" → Learn More.

---

### 2026-01-30 — Blockquote Structure Clarification

**Type:** documentation
**Severity:** minor
**App:** post-formatter
**Status:** resolved
**Resolved:** 2026-01-30 — Documented in shared/COMMON-PATTERNS.md and apps/post-formatter.md

**Observation:**
Blockquotes were including attribution inside ("she said" within the quote).

**Confirmed reason:**
Attribution belongs outside. Blockquote contains only the quoted words. The quote appears twice: once in flowing text (with attribution), once as emphasis (just words).

**Action:**
- [x] Documented in shared/COMMON-PATTERNS.md — emphasis structure
- [x] Documented in apps/post-formatter.md — step 5

**Notes:**
This is like magazine pull quotes—the quote is additive emphasis, not a replacement for the text.

---

### 2026-01-30 — En-dash Everywhere

**Type:** documentation
**Severity:** minor
**App:** post-formatter
**Status:** resolved
**Resolved:** 2026-01-30 — Documented in shared/COMMON-PATTERNS.md, character replacements

**Observation:**
Question about em-dash vs en-dash usage.

**Confirmed reason:**
AMG style uses en-dash (–) for everything. Not em-dash (—). This is a style choice, not a grammar rule.

**Action:**
- [x] Documented in shared/COMMON-PATTERNS.md — character replacements

**Notes:**
Simple rule: `--` → en-dash (–), always.
