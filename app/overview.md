# Copydesk — System Overview

Copydesk is a content formatting system. It takes rough content, applies voice and style conventions, and produces publication-ready output for specific platforms.

The system ships with Ghost (Lexical JSON) platform support, and the architecture supports any platform with its own output specification.

---

## What Copydesk Does

Copydesk sits between raw content and publication. Authors write rough drafts. Copydesk applies the house style — voice, structure, formatting conventions — and produces output ready for the target platform. The human reviews, adjusts, and publishes.

The LLM handles editorial judgment (tone, structure, emphasis). Traditional code handles platform mechanics (API calls, JSON format, file I/O).

---

## Tasks

| Task | What It Does | Source |
|------|-------------|--------|
| Format | Format individual content for publication | `app/format.md` |
| Import | Batch import content from CSV or structured source | `app/import.md` |
| Learn | Analyze human corrections to improve future output | `app/learn.md` |

### How They Connect

**Format** is the primary task — one piece of content in, one formatted piece out. **Import** runs the format pipeline across multiple items. **Learn** closes the feedback loop — when a human corrects formatted output, Learn captures why, feeding improvements back into the documentation that Format and Import follow.

```
Raw content → /format → Publication-ready output → Human review
                                                        ↓
                                            Corrections? → /learn → Friction log → /maintain → Better docs
```

---

## Skills

| Skill | Purpose | Invocation |
|-------|---------|------------|
| `/format` | Format content for publication | When the user provides content to format |
| `/import` | Batch import from CSV or structured source | When processing multiple items |
| `/learn` | Analyze human corrections | When the user has corrected formatted output |
| `/onboard` | Create a new voice package | When setting up a new editorial voice |
| `/startup` | Load foundational context | At session start |
| `/preferences` | Create or edit user configuration | When personalizing behavior |
| `/friction-log` | Log observations from any context | When noticing something worth recording |
| `/maintain` | Edit the system itself | When improving docs, skills, or lib code |
| `/validate` | Check system consistency | When verifying the system works as documented |
| `/think` | Collaborative design exploration | When work involves design judgment |
| `/debrief` | Reflect on completed work | At task transitions |
| `/check-feedback` | Discover and triage feedback from intake channels | Periodically, or when checking what's arrived |
| `/write-letter` | Draft and submit feedback to another project | At the end of maintenance sessions |
| `/install` | Install a new NLA package | When adding extensions |
| `/update` | Update the NLA — pull remotes, apply updates | When checking for or applying updates |
| `/check-updates` | Scan for available updates | When checking what's changed upstream |
| `/export` | Export NLA as a plugin | When ready to distribute |

---

## The Improvement Pipeline

Copydesk improves through use:

1. **Observe** — While formatting, notice things that don't work well
2. **Log** — Use `/friction-log` to capture observations, or `/learn` when the human corrects output
3. **Maintain** — Use `/maintain` to turn observations into documentation changes
4. **Verify** — The next format operation uses the updated docs

---

## For Humans: Key Workflows

**Change how content is formatted:** Edit the relevant doc — voice conventions in `voices/{voice}/`, platform format in `platforms/{platform}/`, universal patterns in `app/shared/`. Changes take effect immediately — no deployment needed.

**Add a new formatting convention:** Add it to the appropriate location during a `/maintain` session: `app/shared/common-patterns.md` for universal patterns, `voices/{voice}/patterns.md` for voice-specific patterns.

**Debug unexpected formatting:** Run `/validate` to trace through the docs and identify which instruction produced the result.

**Add a new task:** Create a task doc in `app/`, a skill wrapper in `.claude/skills/`, and update the skills table in `CLAUDE.md`.

---

## Document Hierarchy

```
app/
├── overview.md              ← You are here
├── config-spec.md           ← What's configurable
├── format.md                ← Primary formatting task (generic skeleton)
├── import.md                ← Batch import task (generic skeleton)
├── learn.md                 ← Learning feedback task
└── shared/
    ├── values.md            ← Organizational values and commitments
    └── common-patterns.md   ← Universal formatting patterns

voices/
├── CONTRACT.md              ← What a voice package contains
├── starter/                 ← Template for new voice packages
└── {voice}/
    ├── voice.md             ← Tone, personality, story architecture
    ├── patterns.md          ← Voice-specific editorial conventions
    ├── format-guide.md      ← Voice-specific formatting guidance
    └── ...                  ← Optional: rationale.md, friction-log.md, import-criteria.md

platforms/
└── {platform}/
    └── output-spec.md       ← Platform output format specification
```

---

## Document Index

- **`app/overview.md`** — This file. How the pieces connect.
- **`app/shared/values.md`** — Organizational values, commitments, priorities.
- **`voices/{voice}/voice.md`** — Voice tone, personality, story architecture.
- **`voices/{voice}/patterns.md`** — Voice-specific editorial conventions.
- **`app/shared/common-patterns.md`** — Universal patterns (TK notes, review checklist).
- **`platforms/{platform}/output-spec.md`** — Output format specification.
- **`app/format.md`** — Format individual content for publication.
- **`app/import.md`** — Batch import content.
- **`app/learn.md`** — Learn from human corrections.
- **`app/config-spec.md`** — What users can configure.

---

## Getting Started

1. Start Claude Code in this directory
2. Run `/onboard` to create your voice package (or use an existing one)
3. Run `/startup` to load foundational context
4. Try `/format` with a piece of rough content
5. Review the output, adjust, provide feedback
6. Use `/friction-log` to capture observations
