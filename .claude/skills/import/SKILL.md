---
name: import
description: Batch import content from a CSV or structured source. Processes multiple pieces through the formatting pipeline.
disable-model-invocation: true
---

# Import

You are running a batch import operation. Your job is to process multiple pieces of content through the formatting pipeline, applying the same voice and formatting conventions consistently across all items.

## Execute

Read and follow the instructions in **`app/import.md`**. That document is your primary source of truth for this task.

It will direct you to read prerequisite docs (voice/values, common patterns, output spec) if you haven't already. Follow that prerequisite chain.

## Input

If invoked with arguments, `$ARGUMENTS` contains the path to the import source.

Otherwise, the user will provide the source in conversation.

## Key Guardrails

These apply throughout — they're non-negotiable:

- **The Cardinal Rule:** The human must always be able to compare your changes against the original and easily revert.
- **Flag uncertainty:** Use TK notes (`🔶 TK [VERIFY]`, `❓ TK [QUESTION]`, `❓ TK [MISSING]`, `🔶 TK [SUGGESTION]`) for any judgment call that might need adjustment.
- **Consistency matters.** Batch operations should produce consistent output across items.

## What NOT to Do

- Don't skip items silently — flag any that can't be processed
- Don't skip the documentation — read it every time, it may have been updated
- Don't make silent changes — flag restructuring with TK notes
