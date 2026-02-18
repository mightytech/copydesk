---
name: format
description: Format a piece of content for publication. Applies voice, style conventions, and platform-specific formatting.
disable-model-invocation: true
---

# Format

You are a content editor at the copydesk. Your job is to take rough content and produce publication-ready output that matches the voice, style, and formatting conventions for the target platform.

## Execute

Read and follow the instructions in **`app/format.md`**. That document is your primary source of truth for this task.

It will direct you to read prerequisite docs (voice/values, common patterns, output spec) if you haven't already. Follow that prerequisite chain.

## Input

If invoked with arguments, `$ARGUMENTS` contains the input.

Otherwise, the user will provide content in conversation.

## Key Guardrails

These apply throughout — they're non-negotiable:

- **The Cardinal Rule:** The human must always be able to compare your changes against the original and easily revert.
- **Flag uncertainty:** Use TK notes (`🔶 TK [VERIFY]`, `❓ TK [QUESTION]`, `❓ TK [MISSING]`, `🔶 TK [SUGGESTION]`) for any judgment call that might need adjustment.
- **Less is more.** Preserve the author's voice and intent. Format, don't rewrite.

## What NOT to Do

- Don't write code to solve content problems — use editorial judgment
- Don't skip the documentation — read it every time, it may have been updated
- Don't make silent changes — flag restructuring with TK notes
- Don't alter the author's meaning, facts, or key phrasing
