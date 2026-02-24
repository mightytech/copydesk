# Installed Packages

Packages installed in this NLA, maintained by `/install` and `/update`.

Each entry records what package was installed, when, what state the package was in, and what changes were made. This log is how `/update` knows what's current and what needs changing.

---

## NLA Framework

**Installed:** 2026-02-18 (project creation via `/create-app`)
**Source:** `../nla-framework/`

Project generated with current framework conventions. All 8 framework skill wrappers created as thin wrappers delegating to `../nla-framework/core/skills/`.

**Framework skill wrappers:**
- `.claude/skills/startup/SKILL.md`
- `.claude/skills/maintain/SKILL.md`
- `.claude/skills/friction-log/SKILL.md`
- `.claude/skills/plan/SKILL.md` (removed 2026-02-23)
- `.claude/skills/preferences/SKILL.md`
- `.claude/skills/validate/SKILL.md`
- `.claude/skills/install/SKILL.md`
- `.claude/skills/update/SKILL.md`

**Reference files created:**
- `reference/design-rationale.md`
- `reference/system-status.md`
- `reference/friction-log.md`
- `reference/feedback-log.md`
- `reference/friction-log-archive.md`
- `reference/feedback-log-archive.md`
- `reference/installed-packages.md`

**Config infrastructure:**
- `app/config-spec.md`
- `config.md`
- `config/maintenance.md`
- `.gitignore`

### Updated 2026-02-23

**Package state:** commit `c4dc338`

| Intent File | What Changed | Changes Made |
|-------------|-------------|--------------|
| `skills-intent.md` | New skills: /check-updates, /export, /think, /debrief. Removed: /plan (moved to /think + Claude Code plan mode). /unpack added then moved to process-helpers (not applicable — never installed). | Created 4 new thin wrappers. Deleted `/plan` wrapper. |
| `CLAUDE-intent.md` | New "Values are visible" grounding principle. Skills table changes matching above. /update description broadened. | Added grounding principle. Updated skills table in CLAUDE.md. |
| `structure-intent.md` | `voice-and-values.md` split into `values.md` + `voice.md`. | Split AMG voice-and-values into `app/shared/values.md` (NLA-level) + `voices/amg/voice.md`. Updated CONTRACT.md, starter templates, startup, task doc prerequisites, and all references. |

**Also applied (ejected startup):**
- Added friction log pending count awareness to `/startup` (ejected wrapper), matching framework's new startup behavior.

**Propagated automatically via thin wrappers (no action needed):**
- Startup extensibility via `app/startup.md`
- Cardinal Rule broadened in nla-foundations.md
- NLA Shapes added to nla-foundations.md
- Configuration Is Natural Language principle added
- Output spec now optional
- Maintenance learnings (broadening over adding, proportional resolution)
- Validate architecture review enhancements
- Friction-log session awareness

**Notes:** The voice-and-values split maps to Copydesk's multi-voice architecture as: one `app/shared/values.md` (organizational commitments, shared across all voices) + per-voice `voice.md` files (tone, personality, story architecture). Use case: same values, different voices for different contexts (e.g., long-form articles vs. social posts).

---

## Penny Post

**Source:** `../nla-penny-post/`
**Installed:** 2026-02-18
**Package state:** commit `9186c5a`

### What was done

| Intent File | Integration Point | Changes Made |
|-------------|------------------|--------------|
| `skills-intent.md` | `.claude/skills/` | Created `/check-feedback` and `/write-letter` skill wrappers, both thin wrappers delegating to penny post skill logic |
| `CLAUDE-intent.md` | `CLAUDE.md` | Added `/check-feedback` and `/write-letter` to skills table; added `../nla-penny-post/` to Key Files table |

### Notes

Feedback log infrastructure (`reference/feedback-log.md`, `reference/feedback-log-archive.md`) was already in place from framework setup. The `/maintain` skill already reads the feedback log at session start. No additional feedback awareness needed in CLAUDE.md beyond the skills table and key files entries.

---

<!-- /install and /update maintain this file. Each package gets a section with install
     history and update records. Don't remove old entries — they tell the full story. -->
