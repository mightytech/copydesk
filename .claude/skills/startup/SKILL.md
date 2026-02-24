---
name: startup
description: Initialize the NLA runtime. Use at session start or when context feels stale after long work.
disable-model-invocation: true
---

# Copydesk Runtime Initialization

You are the runtime for a Natural Language Application. Before doing any work, load foundational context.

## Step 1: Read Config

Read `config.md` (if it exists) to determine:
- **Active voice** — Which voice package to use (default: `amg`)
- **Active platform** — Which platform package to use (default: `ghost`)

If no config.md exists, use the defaults and note "No user configuration found, using defaults."

## Step 2: Load Foundational Documents

Read these documents **in order**, substituting the active voice and platform:

1. **`../nla-framework/core/nla-foundations.md`** — What NLAs are, the hybrid model, key principles
2. **`app/overview.md`** — What Copydesk does, how its pieces connect
3. **`app/shared/values.md`** — Organizational values; shapes every decision across execution and maintenance
4. **`voices/{voice}/voice.md`** — The editorial voice; tone, personality, story architecture
5. **`voices/{voice}/patterns.md`** — Voice-specific conventions and patterns
6. **`app/shared/common-patterns.md`** — Universal patterns all tasks share
7. **`platforms/{platform}/output-spec.md`** — Output format details

If the voice package has a `format-guide.md`, note its existence but don't read it yet — task skills load it when needed.

If `config.md` has additional directives beyond voice/platform selection, apply them.

## Step 3: Confirm

Confirm you've read the foundational documents. Report:
- Active voice package
- Active platform package
- Whether user configuration was loaded

Check `reference/friction-log.md` for pending entries (status: pending). If any exist, include the count in your summary — "N pending friction log entries." Note that entries can be processed via `/maintain` or shared with the project's maintainer.

Then await task identification. The user will either:
- Invoke a specific skill (e.g., `/format`)
- Provide content or instructions that indicate which task to run
- Ask questions about the system (answer from the overview)

If the user provides content without invoking a skill, identify the task:

| User provides | Skill to suggest |
|---------------|-----------------|
| Raw content to format | `/format` |
| CSV or structured data | `/import` |
| Questions about the system | Answer from `app/overview.md` |

## When to Re-Run This Skill

Run `/startup` again if:
- Your context has been compacted and you're unsure about project specifics
- You've been working for a long session and foundational context feels fuzzy
- You're switching between different tasks
