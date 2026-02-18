# Generalization Plan

**Date:** 2026-02-18
**Status:** Design — not yet approved for implementation

This document captures the design for generalizing Copydesk from an AMG+Ghost-specific tool into a multi-voice, multi-platform content formatting system. It emerged from a design conversation and should guide implementation when the time comes.

---

## Vision

Copydesk becomes a tool that any organization can fork and use to format content for their platforms, with their voice. AMG+Ghost is one configuration, not the hardcoded default. Each user brings their own editorial identity; Copydesk provides the engine.

---

## Three Separable Dimensions

The current system tangles three independent concerns:

**Voice** (editorial identity) — Who are you? Tone, values, structural conventions, emphasis rules, section types.

**Target platform** (output) — What format do you produce? Ghost Lexical JSON, WordPress blocks, Substack, etc.

**Source platform** (input) — What are you cleaning up? Facebook artifacts, email formatting, Google Docs exports, raw text.

A formatting pipeline is: **Source cleanup → Voice/editorial judgment → Target output.**

Generalizing means pulling these apart so they can be mixed, matched, and replaced independently.

---

## Proposed Architecture

```
copydesk/
├── CLAUDE.md                         # Core NLA runtime — no voice or platform specifics
├── app/
│   ├── overview.md                   # Generic system overview
│   ├── config-spec.md                # Includes voice/platform/target selection
│   ├── format.md                     # Generic format task skeleton
│   ├── import.md                     # Generic import task skeleton
│   ├── learn.md                      # Deferred (see notes)
│   └── shared/
│       └── common-patterns.md        # Universal patterns only (TK notes, review checklist)
│
├── voices/
│   ├── CONTRACT.md                   # What a complete voice package contains and why
│   ├── starter/                      # Template voice with TODOs and structure
│   │   ├── voice-and-values.md
│   │   ├── patterns.md
│   │   └── format-guide.md
│   └── (user voices go here, gitignored or private)
│
├── platforms/
│   └── ghost/
│       ├── output-spec.md            # Lexical JSON, Ghost API (levels 1-2)
│       ├── patterns.md               # Platform-specific conventions
│       └── lib/
│           └── lexical-elements.js
│
├── config.md                         # Active voice + platform selection
├── reference/                        # Tool-level design rationale and friction
│   ├── design-rationale.md           # Copydesk-the-tool decisions
│   ├── friction-log.md               # Tool-level friction
│   └── ...
└── .claude/skills/
    ├── onboard/                      # New: guided voice creation
    └── (existing skills)
```

### What Lives Where

| Content | Location | Who Provides |
|---------|----------|-------------|
| NLA engine (cardinal rule, TK notes, skills, execution principles) | `app/`, `CLAUDE.md` | Copydesk repo |
| Platform technical spec (API, format) | `platforms/{name}/output-spec.md` | Copydesk repo (levels 1-2) |
| Platform conventions (cards, widgets, common patterns) | `platforms/{name}/patterns.md` | Copydesk repo (levels 1-2) |
| Platform custom (CSS, custom widgets, templates) | User's fork / config | User |
| Voice (editorial identity, tone, conventions) | `voices/{name}/` | User (via `/onboard` or manual) |
| Editorial rationale (why the org made specific choices) | `voices/{name}/rationale.md` | User |
| Editorial friction log | `voices/{name}/friction-log.md` | User |
| Tool-level rationale | `reference/design-rationale.md` | Copydesk repo |
| Tool-level friction log | `reference/friction-log.md` | Copydesk repo |

---

## Platform Tiers

Platform packages have three tiers of specificity:

**Level 1 — Technical:** How to import into Ghost/WordPress/wherever. API specs, authentication, data structures. Ships in the repo.

**Level 2 — Platform conventions:** Ghost cards, WordPress blocks, widgets common to any installation of that platform. Ships in the repo.

**Level 3 — Custom:** User-defined formatters, custom CSS, custom widgets, server-side components. Lives in the user's fork, not the repo.

The platform package documents levels 1-2. Level 3 is referenced by convention: the platform's `patterns.md` explains how to create custom styled sections generically; the voice package references that capability for its specific sections.

---

## Voice Package Contract

A voice package defines an organization's complete editorial identity. The contract (`voices/CONTRACT.md`) specifies what a complete package contains:

### Required

- **`voice-and-values.md`** — Mission, audience, tone qualities, editorial standards. Who you are and how you sound.
- **`patterns.md`** — Editorial conventions: punctuation style, emphasis rules, section types and structure, link text patterns, what to avoid. Also includes source cleanup rules if applicable (e.g., Facebook artifact handling).

### Recommended

- **`format-guide.md`** — Voice-specific formatting guidance: article analysis approach, structural conventions, worked examples. This is what makes the generic format task skeleton into a real editorial process.

### Optional

- **`rationale.md`** — Why the organization made specific editorial choices. Prevents well-intentioned changes from breaking things that work. Starts empty, grows through `/maintain`.
- **`friction-log.md`** — Editorial friction: formatting outcomes, voice tuning learnings. Populated by `/friction-log` and `/learn`.
- **`import-criteria.md`** — Content selection criteria for batch import (what to include, what to skip, scoring rubric).

### The Contract Drives the Onboarding

The `/onboard` skill reads the contract to understand what's needed, reads the current voice package to see what exists, identifies gaps, and asks about those gaps — explaining why each piece matters. This makes the contract not just a checklist but the engine of the onboarding conversation.

---

## The Onboarding Skill (`/onboard`)

A conversational skill that creates or refines a voice package through structured interview.

### How It Works

1. Read the voice package contract (what a complete voice needs)
2. Read the current voice package (could be empty, partial, or mostly complete)
3. Identify gaps between contract and current state
4. Present a visible outline of what we're building and roughly what territory we'll cover
5. Make clear the user is driving: "This is a conversation, not a form. Skip anything, go deeper on anything, tell me if this isn't working."
6. Start with a broad opener, then ask targeted follow-ups based on gaps
7. Write/update voice package files as the conversation progresses
8. At the end, summarize what's filled in and what's still TK

### Starter Questions

The opener should be broad enough to surface multiple contract elements at once:

> "Tell me about your organization and what you publish — who are you writing for, and what do you want your content to do?"

This single question can surface mission, audience, tone, and intent depending on how the person answers. The LLM maps what it heard against the contract and asks about what's still open.

### Sample Analysis

If the user has existing content they're proud of, analyzing it is the fastest path to a good voice package:

> "If you have 2-3 pieces of published content that represent your best work, paste them and I'll extract the patterns I see — sentence structure, vocabulary, emotional register, structural conventions."

The LLM shows its analysis and asks the user to confirm or correct: "From your samples, your voice sounds [direct, warm, authoritative]. Does that resonate?"

### Transparency

The skill explains *why* it's asking each question: "I'm asking about your audience because it shapes every tone decision — writing for teenagers vs. policymakers changes everything."

The user sees the LLM thinking about their voice, not just collecting fields.

### Re-Runnable

`/onboard` isn't a one-time wizard. Run it on an empty voice, it walks through everything. Run it months later, it reads what exists, identifies what's thin or still TK, and focuses there. The same skill handles initial setup and ongoing refinement.

---

## Separation of Friction and Rationale

Two sources of design history need to stay separate:

### Tool-Level (Copydesk itself)

Lives in `reference/`. Applies to anyone using Copydesk regardless of voice or platform.

- Architecture decisions (skill-based design, hybrid model, NLA principles)
- Tool friction (performance issues, skill usability, startup behavior)
- Platform-generic learnings

When someone forks Copydesk, they keep this history — it's earned wisdom about the tool.

### Organization-Level (editorial choices)

Lives in `voices/{name}/`. Specific to one organization's editorial decisions.

- Why they chose specific conventions (no blockquotes, en-dash style, etc.)
- Editorial friction (formatting outcomes, voice tuning, audience feedback)
- Content strategy decisions

When someone forks Copydesk, they start fresh here — these are someone else's choices.

---

## Task Architecture

### Generic Task Skeletons

`app/format.md`, `app/import.md` define the *process* without voice or platform specifics:

1. Read content (source cleanup delegated to voice package patterns)
2. Apply editorial judgment (delegated to voice package format guide)
3. Produce output (delegated to platform package output spec)
4. Review against checklist

The voice-specific format guide carries most of the editorial weight. The generic skeleton is a routing doc that orchestrates the voice and platform packages.

### Learn Task — Deferred

`/learn` was never tested and depends on having a mature voice package to learn against. For now: keep the file with a note about future intent, remove from the active skills table. The `/friction-log` → `/maintain` loop already captures editorial learnings manually.

Future vision: `/learn` analyzes human corrections to formatted output and proposes voice package updates. The learning *process* is universal; the corrections are voice-specific.

---

## Transformation Spectrum

Currently Copydesk only formats (preserves content, changes structure). The architecture should accommodate future transformation modes:

| Mode | What Changes | Guardrails | Example |
|------|-------------|------------|---------|
| **Format** | Structure, not content | Don't alter meaning. Compare against original. | Blog post → Ghost article |
| **Adapt** | Structure + length + emphasis | Preserve core meaning. Show what was condensed. | Blog post → newsletter excerpt |
| **Transform** | Everything except intent | Preserve intent. Show source alongside output. | Blog post → tweet thread |

Each target defines its mode. The cardinal rule evolves from "compare against original" to "trace back to source and understand what changed." For formatting, the trace is a diff. For transformation, it's source → derived piece with the LLM flagging what was kept, condensed, or omitted.

**Status:** Design only. Only "format" mode is implemented. Adapt and transform are future work. The architecture should not block them.

---

## Multi-Target Support

An organization may publish to multiple platforms with different voices or conventions:

```yaml
# config.md (future)
targets:
  blog:
    voice: myorg
    platform: ghost
  newsletter:
    voice: myorg
    platform: substack
  social:
    voice: myorg-social
    platform: twitter
    mode: transform

active: blog
```

**Status:** Design only. MVP supports single voice + single platform. Multi-target is deferred but the architecture accommodates it — config-spec.md documents the target concept, directory structure has room, startup reads the active config.

---

## Startup

Copydesk's `/startup` becomes a custom skill (not a thin wrapper around the framework's startup). It reads config to determine which voice and platform to load:

1. Framework's `nla-foundations.md` (NLA concepts)
2. `app/overview.md` (system overview)
3. `voices/{active}/voice-and-values.md` (editorial identity)
4. `voices/{active}/patterns.md` (editorial conventions)
5. `app/shared/common-patterns.md` (universal patterns)
6. `platforms/{active}/output-spec.md` (output format)
7. `platforms/{active}/patterns.md` (platform conventions)
8. `config.md` (user preferences)

This doesn't require framework changes — it's Copydesk owning its initialization.

---

## MVP

The minimum viable generalization:

1. **Separate AMG voice** into `voices/amg/` (private, gitignored)
2. **Create voice package contract** (`voices/CONTRACT.md`)
3. **Create starter template** (`voices/starter/`)
4. **Separate Ghost platform** into `platforms/ghost/`
5. **Genericize CLAUDE.md** — remove AMG voice summary and Ghost output format specifics (these load from packages)
6. **Split common-patterns.md** — universal patterns stay, voice-specific patterns move to voice package
7. **Split design-rationale.md** — tool decisions stay, AMG editorial decisions move to voice package
8. **Custom startup** — reads config, loads the right voice and platform
9. **Update config-spec.md** — add voice and platform selection
10. **Create `/onboard` skill** — guided voice creation from contract

### Quick Wins Beyond MVP

- Disable `/learn` with future-intent notes
- Add `platforms/README.md` and `voices/README.md` explaining how to create packages
- Clean up friction log (move AMG-specific entries to voice package friction log)

---

## What Stays the Same

- The NLA concept (docs are the app, LLM is the runtime)
- The cardinal rule
- TK notes convention
- The `/friction-log` → `/maintain` improvement loop
- The hybrid model (LLM for judgment, code for mechanics)
- Skill architecture
- The name "Copydesk"

These are the engine. Voice, platform, and source are configuration.

---

## Open Questions

1. **Generic format.md richness.** How much process guidance can a generic format skeleton provide without voice-specific content? It may end up being a thin routing doc. That's OK, but worth testing.
2. **Voice package portability.** If someone's voice package references platform-specific capabilities (like Ghost HTML cards), it's coupled to that platform. Is that a problem, or is it fine to have voice packages that assume a platform?
3. **Source adapters.** Currently deferred — source cleanup stays in voice packages. If multiple voices share a source (e.g., multiple orgs importing from Facebook), source adapters would prevent duplication. Not needed yet.

---

*This plan captures the design as of 2026-02-18. Implementation should be approved and tracked via `/maintain` sessions.*
