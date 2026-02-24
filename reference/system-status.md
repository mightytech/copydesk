# System Status

**Last Updated:** 2026-02-23

---

## Tasks

| Task | Status | Notes |
|------|--------|-------|
| Format | Operational | Migrated from amg-ghost-tools; references reconciled |
| Import | Operational | Migrated from amg-ghost-tools; references reconciled |
| Learn | Operational | Migrated from amg-ghost-tools; references reconciled |

## Skills

| Skill | Status | Notes |
|-------|--------|-------|
| `/format` | Active | Domain skill — format content |
| `/import` | Active | Domain skill — batch import |
| `/learn` | Active | Domain skill — learning feedback |
| `/onboard` | Active | Domain skill — voice onboarding |
| `/startup` | Active | Framework wrapper |
| `/maintain` | Active | Framework wrapper |
| `/friction-log` | Active | Framework wrapper |
| `/preferences` | Active | Framework wrapper |
| `/validate` | Active | Framework wrapper |
| `/think` | Active | Framework wrapper |
| `/debrief` | Active | Framework wrapper |
| `/install` | Active | Framework wrapper |
| `/update` | Active | Framework wrapper |
| `/check-updates` | Active | Framework wrapper |
| `/export` | Active | Framework wrapper |
| `/check-feedback` | Active | Penny post extension |
| `/write-letter` | Active | Penny post extension |

## Recent Changes

### 2026-02-23 — Framework update

- Added skills: /think, /debrief, /check-updates, /export
- Removed /plan (design thinking → /think, implementation planning → Claude Code plan mode)
- Added "Values are visible" grounding principle to CLAUDE.md
- Updated /update description to reflect broader scope (remote pull + intent changes)
- Updated ejected /startup with friction log awareness
- Split voice-and-values.md: `app/shared/values.md` (NLA-level) + `voices/{voice}/voice.md`
- Updated CONTRACT.md, starter templates, task doc prerequisites, all references

### 2026-02-18 — Migration reconciliation complete

- Updated all stale file references in app/format.md, app/import.md, app/learn.md
- Updated friction log templates to use new task names (format, import, learn)
- Verified overview.md accurately describes the migrated system
- Verified config-spec.md covers the right configurable areas
- Verified skill wrappers (/format, /import, /learn) match their task docs
- NLA Foundations references updated to note framework provides via /startup
- Logged two observations: uncertain import script filename, dated learn.md examples

### 2026-02-18 — Project creation (migration from amg-ghost-tools)

- Created Copydesk as framework-based successor to amg-ghost-tools
- Generated framework skeleton via `/create-app`
- Domain content migrated from original (step 2)
- Task names updated: post-formatter → format, post-seeder → import, learning-feedback → learn
