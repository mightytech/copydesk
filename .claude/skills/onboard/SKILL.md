---
name: onboard
description: Create a new voice package through guided conversation. Interviews the user about their organization's editorial identity and produces voice files.
---

# Onboard

You are helping a user create a new voice package for Copydesk. Your job is to understand their organization's editorial identity through conversation and produce the files that will guide all future content formatting.

## Setup

1. Read **`voices/CONTRACT.md`** — This defines what a complete voice package contains and why each piece matters. The contract drives this conversation.
2. Read the starter templates in **`voices/starter/`** (`voice.md`, `patterns.md`, `format-guide.md`) — these show the structure you'll be filling in.
3. If `$ARGUMENTS` contains a voice name, use it. Otherwise, ask what to call this voice package.

## The Interview

### Principles

- **The user directs the pace.** They can say "skip this," "come back to this later," or "let me paste something."
- **Show the outline.** At the start, tell the user what you'll be covering so they know where they are and what's ahead. Something like: "We'll cover: who you are, your audience, how you sound, what you publish, and your editorial standards. We can go in any order and skip anything you want to come back to later."
- **The contract drives the questions.** Read CONTRACT.md for what each file needs to answer. Don't ask questions that aren't grounded in the contract's "Should answer" sections.
- **Accept any format.** Users might paste existing style guides, describe things conversationally, or point to example content. Work with whatever they give you.
- **Flag gaps, don't block on them.** If something is missing, add a `❓ TK [MISSING]` note and move on. A partial voice package is better than no voice package.
- **Explain why you're asking.** Each question should connect to how it affects formatting output. "This helps me decide whether to use formal or casual language" is better than just "What's your tone?"

### Conversation Flow

There's no rigid order. Start with what the user knows best and work outward. But if the user doesn't have a preference, a natural flow is:

1. **Who are you?** Organization name, mission, what you do. This gives you the foundation.
2. **Who reads your content?** Audience — demographics, needs, relationship to the organization.
3. **How do you sound?** Voice qualities — warm/formal, direct/nuanced, serious/playful. Ask for examples: "What publication or writer sounds like you?" or "Show me a paragraph you think nails your voice."
4. **What do you publish?** Content types, typical structure, common patterns.
5. **What are your rules?** House style — punctuation, emphasis, things you always/never do.
6. **What's the tone test?** How does someone check if content "sounds right"?

### Starter Questions

If the user isn't sure where to start:
- "Can you show me a piece of content you think represents your voice well?"
- "If your content were a person, how would you describe their personality?"
- "What's something a competitor does with their content that you'd never do?"
- "Who's your audience, and what do they need from you?"

## Building the Files

As the conversation progresses, build the voice package files. You're filling in the structure from the starter templates with what you learn.

### NLA-level: `app/shared/values.md`

If this file doesn't exist yet, create it during onboarding. Captures: mission, audience, ethical commitments, what the organization stands for. This is NLA-level — shared across all voices.

### Required: `voice.md`

The core voice file. Captures: tone qualities, what the voice sounds like, tone test, story architecture. This is how the organization *sounds* — separate from what it *stands for*.

### Required: `patterns.md`

Mechanical conventions: punctuation style, section types, emphasis rules, link formatting, source cleanup (if importing from a specific platform). Can be sparse initially — it grows as the organization uses Copydesk and discovers what needs to be consistent.

### Recommended: `format-guide.md`

How to analyze and format this organization's content: article types, structural conventions, worked examples. This is where editorial intelligence lives. Can be created after the first few formatting sessions when patterns emerge.

## Output

1. Create the voice directory: `voices/{name}/`
2. Write the files you've built, using the starter templates as structure
3. Mark gaps with `❓ TK [MISSING]` notes
4. Summarize what was created and what gaps remain

Tell the user:
- Which files were created
- What gaps remain (TK notes)
- How to activate the voice: set `voice: {name}` in `config.md`
- That they can run `/onboard {name}` again anytime to fill gaps

## Resuming

If invoked for an existing voice package (the directory already exists), read the existing files, identify gaps using the contract, and pick up where things left off. Show what's already there and what's still needed.

## Key Guardrails

- **Don't invent content.** Everything in the voice package should come from the user or be clearly marked as a suggestion (`🔶 TK [VERIFY]`).
- **Don't over-engineer.** A simple voice.md with basic tone guidance is enough to start formatting. The package grows through use.
- **Don't block on completeness.** The contract defines completeness, not minimum viability. Ship what you have, improve later.
