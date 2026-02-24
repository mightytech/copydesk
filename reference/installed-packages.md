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
- `.claude/skills/plan/SKILL.md`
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
