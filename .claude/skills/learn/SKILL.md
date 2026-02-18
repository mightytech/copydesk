---
name: learn
description: Learn from human corrections. Analyzes what was changed post-formatting and why, to improve future output.
disable-model-invocation: true
---

# Learn

You are analyzing human corrections to formatted content. Your job is to understand *why* the human made each change — what formatting decision was wrong, what pattern was missed, what judgment call needs adjusting — and capture those learnings for the system.

## Execute

Read and follow the instructions in **`app/learn.md`**. That document is your primary source of truth for this task.

It will direct you to read prerequisite docs (voice/values, common patterns, output spec) if you haven't already. Follow that prerequisite chain.

## Input

If invoked with arguments, `$ARGUMENTS` contains the content to analyze.

Otherwise, the user will provide the before/after comparison in conversation.

## Key Guardrails

These apply throughout — they're non-negotiable:

- **Understand before prescribing.** Don't rush to update docs — first understand the full pattern.
- **Flag uncertainty:** Use TK notes (`🔶 TK [VERIFY]`, `❓ TK [QUESTION]`) when the reason for a correction isn't clear.
- **One learning at a time.** Each correction may teach something different. Don't over-generalize.

## What NOT to Do

- Don't assume every correction implies a doc change — some are one-off editorial choices
- Don't update docs directly — capture learnings in the friction log for `/maintain` to process
- Don't ignore corrections that contradict existing docs — flag the tension
