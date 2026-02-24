# Voice Package Contract

A voice package defines an organization's editorial voice — tone, structural conventions, and formatting patterns. This contract specifies what a complete voice package contains and why each piece matters.

Values (mission, commitments, ethical standards) live separately in `app/shared/values.md` — they're NLA-level, shared across all voices. A single Copydesk instance has one set of values but may have multiple voices (e.g., long-form articles vs. social posts).

The `/onboard` skill uses this contract to drive voice creation. It reads what exists, identifies gaps, and asks about them — explaining why each piece is important. If `app/shared/values.md` doesn't exist yet, `/onboard` also creates it. This makes the contract not just a checklist but the engine of the onboarding conversation.

---

## Required Files

### `voice.md`

**What:** The organization's editorial voice — tone, personality, style, and how content is structured.

**Why it matters:** This is how the organization sounds. Without it, the LLM has no basis for tone, emphasis, or structural choices. It's the difference between "format this content" and "format this content *as us*."

**Should answer:**
- What does the voice sound like? (Qualities like warm/formal, direct/nuanced, etc.)
- What's the tone test? (How does someone check if content "sounds right"?)
- How is content structured? (Story architecture, article flow)
- What stylistic patterns define this voice? (Both/and thinking, narrative approaches)

**Example sections:** Core Qualities, What This Sounds Like, Tone Test, Story Architecture, For AI Agents.

**Note:** Values (mission, audience, ethical commitments) live in `app/shared/values.md`, not here. Voice says *how we sound*; values say *what we stand for*.

### `patterns.md`

**What:** Editorial conventions and formatting patterns specific to this voice.

**Why it matters:** These are the recurring mechanical and stylistic decisions that should be consistent across all content. Without them, the LLM makes different choices each time — sometimes en-dash, sometimes em-dash; sometimes bullet lists, sometimes paragraphs.

**Should answer:**
- What punctuation conventions apply? (Dash style, Oxford comma, etc.)
- What structural patterns does content follow? (Standard sections, end-matter conventions, header usage)
- What emphasis rules apply? (Blockquotes, bold, pull quotes — when and how)
- What link text conventions apply? (How to describe links to common destinations)
- What content patterns should be recognized? (Section types, structural signals)
- What source cleanup is needed? (Platform-specific artifacts to clean up on import)

**Example sections:** Punctuation Style, Section Types, Emphasis Conventions, Link Formatting, Source Cleanup.

**Boundary with format-guide.md:** Patterns are *mechanical* — things that should be the same every time (dash style, link text conventions, "never add blockquotes"). The format guide is *editorial* — how to analyze content structure, what to look for, how to make judgment calls. If it's a rule, it goes in patterns. If it requires interpretation, it goes in the format guide.

---

## Recommended Files

### `format-guide.md`

**What:** Voice-specific guidance for the format task — how to analyze content, what to look for, structural conventions, worked examples.

**Why it matters:** The generic format task skeleton defines the *process* (read, cleanup, analyze, format, review). This file provides the *editorial substance* — the judgment calls specific to this voice. Without it, the LLM follows the process but lacks the editorial intelligence that makes output distinctive.

**Should answer:**
- How should content be analyzed? (What are you looking for?)
- What structural conventions apply? (Article types, story architecture, section flow)
- What are the common patterns in this organization's content?
- What does a well-formatted piece look like? (Worked examples)

**Example sections:** Content Analysis, Story Architecture, Article Types, Worked Example.

---

## Optional Files

### `rationale.md`

**What:** Why the organization made specific editorial choices. History of decisions and what was tried.

**Why it matters:** Prevents well-intentioned changes from breaking things that work. When a maintainer sees "no blockquotes" and thinks "but this quote would look great as a blockquote," the rationale explains why that was already tried and rejected.

**Starts empty.** Grows through `/maintain` sessions as editorial decisions accumulate.

### `friction-log.md`

**What:** Editorial friction — formatting outcomes, voice tuning learnings, audience feedback.

**Why it matters:** Captures what works and what doesn't for this specific voice. Separate from tool-level friction (which lives in `reference/friction-log.md`).

**Starts empty.** Populated by `/friction-log` and `/learn` during normal operation.

### `import-criteria.md`

**What:** Content selection criteria for batch import — what to include, what to skip, scoring rubric.

**Why it matters:** When importing content in bulk, the LLM needs to decide what's worth formatting. This file provides the criteria: what makes content publication-worthy for this organization?

**Only needed if:** The organization uses `/import` for batch operations and needs filtering criteria.

---

## Voice Package Scope

A voice package includes:

- **Voice** — How you sound (tone, register, vocabulary)
- **Structure** — How you organize content (section types, article architecture)
- **Conventions** — Your house style (punctuation, emphasis, formatting rules)
- **History** — Why you made specific choices (rationale, friction log)

The directory is called `voices/` because that's intuitive, but a voice package is really a complete editorial style guide.

**What does NOT belong in a voice package:** Values and commitments — those are NLA-level and live in `app/shared/values.md`. Different voices may target different contexts (long-form vs. social), but they share the same organizational values.

**What does NOT belong in a voice package:** Output rendering — how content is encoded as HTML, JSON, or any specific format. That's the platform package's job (`platforms/{platform}/output-spec.md`). The voice says *what* to produce (sections, labels, structure). The platform says *how* to render it (HTML cards, JSON nodes, API calls).

---

## Completeness

A voice package doesn't need every file to be useful. The `/onboard` skill generates what it can from conversation and marks gaps with TK notes. A minimal package (just `voice.md` with basic tone guidance) is enough to start formatting — output will improve as the package grows.

The contract defines *completeness*, not *minimum viability*. Use `/onboard` again anytime to identify and fill gaps.

---

*This contract is read by the `/onboard` skill to drive voice creation and refinement.*
