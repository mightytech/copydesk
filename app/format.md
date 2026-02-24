# Format

Transform raw content into publication-ready output following the active voice and platform conventions.

---

## Purpose

The Format task takes raw content and applies editorial standards:
- Cleans up source artifacts (if applicable)
- Converts URLs to native links with descriptive text
- Identifies and formats structural sections
- Produces output in the target platform's format
- Flags uncertain decisions with TK notes

## Input

- Raw content (text, pasted content, or content from a CMS)
- Optional: Author notes embedded in content (e.g., `[HEADER]`, `NOTE: make this a quote`)

## Output

- Formatted content in the target platform's format
- TK notes for uncertain decisions
- Preserved author intent with clear change visibility

---

## Prerequisites

**Before running this task, read these documents in order:**

1. **NLA Foundations** (`../nla-framework/core/nla-foundations.md`) — What NLAs are, the hybrid model, key principles
2. **Values** (`app/shared/values.md`) — Organizational values, commitments, and priorities
3. **Voice** (`voices/{voice}/voice.md`) — The active voice package's tone, personality, and story architecture
4. **Voice Patterns** (`voices/{voice}/patterns.md`) — Voice-specific conventions (punctuation, emphasis, section types)
5. **Common Patterns** (`app/shared/common-patterns.md`) — Universal patterns (TK notes, link principles)
6. **Voice Format Guide** (`voices/{voice}/format-guide.md`, if it exists) — Voice-specific formatting guidance
7. **Platform Output Spec** (`platforms/{platform}/output-spec.md`) — How to produce valid output for the target platform

If `/startup` has already run, items 1-5 and 7 are in context. Item 6 is loaded on demand by this task.

If no voice format guide exists, use voice.md for tone and patterns.md for conventions — the format task still works, you just have less voice-specific guidance for editorial judgment calls.

This document assumes you've read those. It won't repeat their content.

---

## Processing Steps

### Step 1: Source Cleanup

If the voice package includes source cleanup patterns (e.g., for content imported from a specific platform), apply them first. These are mechanical transformations that happen before editorial decisions.

### Step 2: Identify Structure

Read the entire piece. Identify:
- What structural elements are present (narrative, data, quotes, action items, resources)
- Where section boundaries fall
- What the content's overall shape is

If a voice format guide exists, use it for voice-specific analysis (article types, structural conventions, etc.).

### Step 3: Convert Links

Transform all URLs to native links with descriptive text:
1. Identify URL type
2. Determine appropriate link text (see voice patterns for specific conventions)
3. Create a native link element in the target platform's format (see platform output spec)

Links must be native platform elements, not markdown syntax in text.

### Step 4: Format Sections

If the voice defines structural sections (end-matter, sidebars, resource lists, etc.):
1. Identify section content using recognition signals from the voice patterns
2. Format according to voice conventions (structure, labels, organization)
3. Render in the target platform's format (see platform output spec)

### Step 5: Process Author Instructions

Look for embedded instructions from the author:
- Explicit formatting requests (`[HEADER]`, `## Title`, `[PULL QUOTE]`)
- Notes (`NOTE: make this a quote`, `highlight this`)

Execute the instruction, then remove the instruction text from output. Author instructions override voice defaults.

### Step 6: Add TK Notes

Add notes for:
- `❓ TK [MISSING]` — Missing information (images, links, context)
- `🔶 TK [VERIFY]` — Uncertain decisions
- `❓ TK [QUESTION]` — Can't determine the right approach
- `🔶 TK [SUGGESTION]` — Alternative to consider

**Don't add TK notes for** routine formatting, mechanical transformations, or things clearly specified by the style guide.

### Step 7: Holistic Review

Before finalizing, run through the review checklist in `app/shared/common-patterns.md`. Also check voice-specific and platform-specific requirements.

---

## Summary

The format task orchestrates three layers:
1. **Voice** provides editorial judgment (what to do)
2. **Common patterns** provide universal conventions (TK notes, link principles)
3. **Platform** provides output mechanics (how to render it)

When in doubt, ask: *What would a thoughtful editor do?*

---

*This is the generic format task skeleton. Voice-specific formatting guidance lives in the voice package's format guide.*
