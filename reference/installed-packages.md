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

<!-- /install and /update maintain this file. Each package gets a section with install
     history and update records. Don't remove old entries — they tell the full story. -->
