# Copydesk

A content formatting system built on the [NLA Framework](https://github.com/mightytech/nla-framework). Takes rough content, applies voice and style conventions, and produces publication-ready output.

---

## Prerequisites

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed
- NLA Framework at `../nla-framework/` (or configure path in `/preferences`)

## Quick Start

1. Start Claude Code in this directory
2. Run `/startup` to load foundational context
3. Run `/format` with a piece of rough content
4. Review the output — adjust, approve, or provide corrections
5. Use `/friction-log` to capture what you notice

---

## Directory Structure

```
copydesk/
├── app/                          # Core application (what the LLM executes)
│   ├── overview.md               # How the pieces connect
│   ├── config-spec.md            # What's configurable
│   ├── format.md                 # Format task skeleton
│   ├── import.md                 # Batch import task skeleton
│   ├── learn.md                  # Learn from corrections (deferred)
│   └── shared/
│       └── common-patterns.md    # Universal patterns (TK notes, review checklist)
├── voices/                       # Voice packages (editorial identity)
│   ├── CONTRACT.md               # What a voice package contains and why
│   └── starter/                  # Template for creating your own voice
├── platforms/                    # Output platform packages
│   └── ghost/                    # Ghost (Lexical JSON)
│       ├── output-spec.md        # Ghost technical specification
│       └── lib/                  # Lexical JSON builder functions
├── reference/                    # Maintenance records (not read during formatting)
│   ├── design-rationale.md       # Why the system is built this way
│   ├── friction-log.md           # Observations and learnings
│   └── sessions/                 # Maintenance session logs
├── config.md                     # User preferences (gitignored)
├── CLAUDE.md                     # Runtime identity
└── README.md                     # This file
```

## Customization

| To change... | Edit... |
|--------------|---------|
| Voice and tone | Your voice package in `voices/` |
| Universal formatting patterns | `app/shared/common-patterns.md` |
| Output format | Platform package in `platforms/` |
| Task behavior | `app/format.md`, `app/import.md` |
| User preferences | Run `/preferences` |

## Configuration

Run `/preferences` to personalize Copydesk — formatting preferences, TK note verbosity, tracing. Config lives in `config.md` (gitignored) and is governed by `app/config-spec.md`.

## Improvement Loop

1. **Use the system** — Format content with `/format`
2. **Observe** — Notice what works and what doesn't
3. **Log** — `/friction-log` captures observations; `/learn` captures human corrections
4. **Maintain** — `/maintain` turns observations into doc improvements
5. **Repeat** — Better docs produce better output

## Adding Tasks

1. Create a task doc: `app/[task-name].md`
2. Create a skill wrapper: `.claude/skills/[task-name]/SKILL.md`
3. Update the skills table in `CLAUDE.md` and `app/overview.md`

## Framework Updates

Pull the framework repo to get skill improvements:

```bash
cd ../nla-framework && git pull
```

Thin wrappers in `.claude/skills/` pick up changes automatically. Run `/update` to check for convention updates.
