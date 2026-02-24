# Copydesk

A content formatting system built on the [NLA Framework](https://github.com/mightytech/nla-framework). Takes rough content, applies voice and style conventions, and produces publication-ready output.

Copydesk supports pluggable voice packages (editorial identity) and platform packages (output format). Fork it, add your voice, start formatting.

---

## Prerequisites

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed
- NLA Framework at `../nla-framework/` (or configure path in `config.md`)

## Quick Start

1. Start Claude Code in this directory
2. Run `/onboard` to create your voice package (or use an existing one)
3. Run `/startup` to load foundational context
4. Run `/format` with a piece of rough content
5. Review the output — adjust, approve, or provide corrections

---

## Directory Structure

```
copydesk/
├── app/                          # Core application (what the LLM executes)
│   ├── overview.md               # How the pieces connect
│   ├── config-spec.md            # What's configurable
│   ├── format.md                 # Format task skeleton
│   ├── import.md                 # Batch import task skeleton
│   ├── learn.md                  # Learn from human corrections
│   └── shared/
│       ├── values.md             # Organizational values and commitments
│       └── common-patterns.md    # Universal patterns (TK notes, review checklist)
├── voices/                       # Voice packages (editorial identity)
│   ├── CONTRACT.md               # What a voice package contains and why
│   └── starter/                  # Template for creating your own voice
├── platforms/                    # Output platform packages
│   └── ghost/                    # Ghost (Lexical JSON)
│       └── output-spec.md        # Ghost technical specification
├── lib/                          # Traditional code helpers
│   └── lexical-elements.js       # Lexical JSON builder functions
├── reference/                    # Maintenance records (not read during formatting)
│   ├── design-rationale.md       # Why the system is built this way
│   ├── friction-log.md           # Observations and learnings
│   └── sessions/                 # Maintenance session logs
├── config.md                     # User preferences (gitignored)
├── CLAUDE.md                     # Runtime identity
└── README.md                     # This file
```

## Configuration

Set your active voice and platform in `config.md`:

```markdown
voice: my-org
platform: ghost
```

Run `/preferences` for other options — formatting preferences, TK note verbosity, tracing. Config is gitignored and governed by `app/config-spec.md`.

## Creating a Voice

Run `/onboard` to create a new voice package through guided conversation. The skill reads `voices/CONTRACT.md` to understand what a complete voice package needs, interviews you about your organization, and produces the files.

A voice package includes:
- **voice.md** (required) — Tone, personality, story architecture, style
- **patterns.md** (required) — Punctuation, emphasis, section types, link conventions
- **format-guide.md** (recommended) — How to analyze and format your content
- **rationale.md**, **friction-log.md**, **import-criteria.md** (optional) — grow over time

See `voices/CONTRACT.md` for the full specification and `voices/starter/` for templates.

## Customization

| To change... | Edit... |
|--------------|---------|
| Voice and tone | Your voice package in `voices/{name}/` |
| Universal formatting patterns | `app/shared/common-patterns.md` |
| Output format | Platform package in `platforms/{name}/` |
| Task behavior | `app/format.md`, `app/import.md` |
| User preferences | Run `/preferences` |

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

Run `/update` to check for convention updates.
