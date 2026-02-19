# Proposal: `/code-review` Skill for the NLA Framework

**From:** Copydesk (a content formatting NLA)
**To:** NLA Framework maintainers
**Date:** 2026-02-18
**Context:** Post-generalization restructuring of Copydesk from a single-voice/single-platform tool to a multi-voice, multi-platform system

---

## The Problem

After a major restructuring, our docs didn't cohere. Not in ways that would crash anything — in ways that would silently degrade output quality and confuse the LLM.

We'd moved files, split files, genericized files, and created new ones. Each change was correct in isolation. But the docs reference each other constantly, and restructuring broke those references in subtle ways: a prerequisite list that named files without paths, a generic doc that still hardcoded a specific voice, an "if available" conditional in one place that was unconditional in another.

We found 12 issues. None were caught by using the system. All would have caused the LLM to make slightly worse decisions — wrong emoji prefixes, unresolvable file references, inconsistent handling of optional files, layer boundary violations.

The existing `/validate` skill didn't catch these because it traces runtime scenarios ("does this input produce the right output?"). What we needed was an architecture review ("do all the docs reference each other correctly and tell a consistent story?").

---

## What We Did

We walked the document chain — the path the LLM follows from startup through task execution — and checked each file against six categories of issues.

### The Document Chain

Every NLA has one: the sequence of files the LLM reads to do its job. For Copydesk:

```
/startup → config.md → voice-and-values.md → patterns.md → common-patterns.md → output-spec.md
                                                                    ↓
                                                    /format → format-guide.md → platform spec
```

The chain is the critical path. If any link is broken, ambiguous, or inconsistent, the LLM gets confused — not in a way that produces errors, but in a way that produces slightly wrong output.

### The Six Categories

These emerged from the review. They're the NLA equivalent of what a code reviewer looks for in traditional software.

**1. Path Resolution**
Can the LLM actually find the files it's told to read?

We found: `format.md` listed prerequisites by name only ("Voice and Values," "Platform Output Spec") without paths. If `/startup` had loaded them, fine. After context compaction, the LLM couldn't resolve the names to files.

Traditional equivalent: unresolved imports.

**2. Cross-Reference Integrity**
Do references between docs still point to the right places?

We found: AMG's voice patterns referenced "Ghost implementation details" by name in a voice file — a layer that shouldn't know which platform is active.

Traditional equivalent: broken links, stale references.

**3. Layer Boundaries**
Is each concern in the right file?

We found: end-matter HTML (platform rendering) embedded in voice pattern files (editorial conventions). The voice should describe structure; the platform should describe rendering.

Traditional equivalent: separation of concerns, interface violations.

**4. Consistency**
Is the same concept described the same way everywhere?

We found: the `/onboard` skill used `🔶 TK [MISSING]` but the authoritative definition in `common-patterns.md` uses `❓ TK [MISSING]`. Two files describing the same convention differently.

Traditional equivalent: inconsistent interfaces, naming conventions.

**5. Conditional Completeness**
When something is optional, do all references handle the missing case?

We found: prerequisites said "Voice Format Guide (if available)" but the processing step that used it said "Use the voice format guide" without the conditional. No guidance for what to do when it doesn't exist.

Traditional equivalent: null handling, optional parameter handling.

**6. Generic/Specific Alignment**
Do generic docs avoid hardcoding specific instances?

We found: CLAUDE.md referenced a "no emojis in content" rule as if it were universal — but it's an AMG-specific voice convention. A different voice might use emojis.

Traditional equivalent: hardcoded values that should be parameterized.

---

## The Process

1. **Map the document chain.** Identify what loads what, in what order, under what conditions. This is the NLA's "call graph."

2. **Walk each file.** Read it fully. Check against the six categories. Note issues with file path and line reference.

3. **Collect and classify findings.** Group by severity:
   - **Fix** — Will cause incorrect behavior or confusion
   - **Improve** — Could cause confusion in edge cases
   - **Note** — Worth knowing but not worth fixing now

4. **Implement.** Fix everything that's worth fixing in one pass.

### When to Run

- After any major restructuring (file moves, splits, renames)
- After adding a new layer (new voice package, new platform)
- Periodically as the system grows (quarterly? after N maintenance sessions?)
- When output quality degrades without obvious cause

### What It's Not

- Not runtime validation (that's `/validate`)
- Not editorial review (that's human judgment)
- Not a lint pass (NLA docs don't have syntax errors)

It's an architecture review for a system whose architecture is expressed in prose.

---

## Proposed Skill: `/code-review`

The name reinforces the core NLA insight: the docs are the code. Reviewing the docs IS code review.

### What It Would Do

1. Read the NLA's document chain (starting from startup, following prerequisites and references)
2. Check each file against the six categories
3. Produce a findings report grouped by severity
4. Optionally, propose fixes for straightforward issues

### What It Would Need

- Access to the full document tree (it reads everything)
- Understanding of the NLA's layer structure (app, voice, platform, reference)
- The six-category checklist as its analytical framework
- Output format for findings (file, line, category, severity, description)

### What It Would NOT Do

- Modify files (propose, don't edit — the cardinal rule applies to the reviewer too)
- Evaluate editorial quality ("is this voice guide good?")
- Test runtime behavior (that's `/validate`)
- Check traditional code (JS, Python, etc. — those have their own tools)

---

## Why a Framework Skill

This isn't Copydesk-specific. Any NLA with multiple doc files will accumulate these issues, especially after restructuring. The six categories are universal to the NLA pattern:

- Every NLA has a document chain (path resolution)
- Every NLA has files that reference each other (cross-reference integrity)
- Every NLA with layers has boundary concerns (layer boundaries)
- Every NLA with conventions has consistency needs (consistency)
- Every NLA with optional components needs conditional handling (conditional completeness)
- Every NLA that's been generalized has generic/specific concerns (generic/specific alignment)

The skill would complement `/validate` the way code review complements testing in traditional software: tests check behavior, reviews check structure.

---

## Open Questions

1. **Should `/code-review` know about the NLA's layer structure, or discover it?** Copydesk has voice/platform/app layers. Another NLA might have different layers. The skill could either read a manifest or infer structure from the directory layout.

2. **How much should it fix vs. report?** We fixed everything in one pass. A more conservative approach would be to report findings and let `/maintain` handle fixes. That respects the separation between analysis and editing.

3. **Should it run automatically?** Could be triggered after `/maintain` sessions that move or rename files. Or it could be manual-only, run when the maintainer thinks it's time.

4. **Relationship to `/validate`?** These are complementary. Could `/code-review` be a mode of `/validate`, or are they different enough to be separate skills? Our experience suggests they're genuinely different — `/validate` is about runtime behavior, `/code-review` is about architectural coherence.

---

*This proposal is based on a real review session that found 12 issues in Copydesk's docs after a 6-phase generalization restructuring. All issues were subtle — none would have produced errors, all would have degraded output quality. The review took about 20 minutes of reading and produced concrete, actionable fixes.*
