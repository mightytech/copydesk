# Design Rationale

**Audience:** Maintainers of this NLA.
**Purpose:** Prevent well-intentioned changes from breaking things that work. Read this before modifying the system.

---

## Migration from amg-ghost-tools (2026-02-18)

**What:** Copydesk was created as a framework-based successor to `amg-ghost-tools`, the original NLA that inspired the NLA Framework itself.

**Why:** The original app predated the framework and couldn't benefit from framework skills (`/validate`, `/install`, `/update`, etc.) or conventions (config infrastructure, package tracking, feedback system). Rather than retrofitting, a fresh project was created with current framework conventions, and content was migrated from the original.

**Approach:** Framework skeleton generated via `/create-app`, domain content (voice, patterns, output spec, task docs, design rationale, friction logs, lib code, utility scripts) copied from the original. Task names updated: `post-formatter` → `format`, `post-seeder` → `import`, `learning-feedback` → `learn`.

**What transferred:** All domain content, all reference history, all traditional code. What changed is the framework integration layer — CLAUDE.md structure, skill wrappers, config infrastructure, package tracking.

**Note:** File references in migrated content (below) may use old names (`amg-voice-and-values.md`, `ghost-technical-spec.md`, `post-formatter.md`, etc.). These are historical records of decisions made under the original naming.

---

## Why an NLA?

### The Problem

We needed to transform raw social media posts into polished CMS articles. This requires:
- Recognizing what's a quote vs. regular text
- Deciding where headers should go
- Identifying structural sections (resources, citations, action items)
- Converting URLs to appropriate link text
- Maintaining the organization's editorial voice

### What We Tried First

We built a traditional JavaScript transformation script with:
- Regex patterns for quote detection
- Heuristics for section recognition
- Rule-based URL-to-link-text mapping

### Why It Failed

The heuristics couldn't handle the judgment calls:

| What We Needed | What Code Could Do |
|----------------|-------------------|
| "Is this quote powerful enough to emphasize?" | Match quotes starting with `"` |
| "Does the narrative shift here?" | Count paragraphs since last header |
| "Is this a Resource or Learn More link?" | Check domain name |

The gap between "pattern matching" and "understanding" was unbridgeable with traditional code. We'd have to enumerate every edge case—an infinite task.

### The Insight

The style guide we wrote for humans was actually the program. A human reading it could make all these decisions. So could an LLM.

**The documentation wasn't about an application. It WAS the application.**

This reframing—documentation as executable code, LLM as runtime—is the core insight behind the NLA approach.

---

## Why This Document Hierarchy

### The Structure

```
app/
  overview.md                ← How the pieces connect
  shared/
    common-patterns.md       ← Universal patterns (TK notes, review checklist)
  format.md                  ← Generic: how do I format content?
  import.md                  ← Generic: how do I batch import?
  learn.md                   ← Generic: how do I learn from corrections?
voices/
  {voice}/
    voice-and-values.md      ← Foundation: who is this organization?
    patterns.md              ← Mechanics: what voice-specific patterns apply?
    format-guide.md          ← Specific: how does this voice format content?
    rationale.md             ← Why voice-specific decisions were made
platforms/
  {platform}/
    output-spec.md           ← Output: how do I produce valid content?
reference/
  design-rationale.md        ← Why the system is built this way
  friction-log.md            ← Learning journal
```

### Why This Order

1. **Overview first** — The AI needs to understand what it IS before what it DOES
2. **Values before mechanics** — Tone and principles inform every decision
3. **Shared before specific** — Don't repeat common patterns in every app
4. **Reference available** — Technical specs and learnings accessible when needed

### Why Separate Files

We considered one massive document. Problems:
- Hard to maintain
- Hard to update one part without risking others
- Hard for AI to find relevant sections
- No clear ownership (who maintains what?)

Separate files with explicit prerequisites create:
- Clear dependencies
- Easier updates
- Better AI navigation
- Modular testing (can validate one doc without others)

---

## Why the Hybrid Model

### The Principle

> Let each system do what it does best.

**LLM handles:**
- Judgment calls (is this a quote?)
- Pattern recognition (is this a Resources section?)
- Tone and voice (does this match the editorial voice?)
- Edge cases (what about this unusual situation?)

**Traditional code handles:**
- API calls (platform APIs)
- File I/O (reading CSVs, writing JSON)
- Validation (is this valid output format?)
- Triggers (detecting tags, webhooks)

### Why Not Pure LLM?

We considered having the LLM do everything, including API calls. Problems:
- Non-determinism in API interactions is dangerous
- Rate limiting and error handling need precise control
- Authentication/secrets shouldn't flow through LLM context
- Debugging API issues is harder when LLM is intermediary

### Why Not Pure Code?

We tried. It failed. See "What We Tried First" above.

### The Interface

The LLM produces structured output (platform-specific format). Traditional code validates and transmits it. This boundary is clean and testable.

---

## Key Design Decisions

### The Cardinal Rule

> The human must always be able to compare AI changes against the original and easily revert.

**Why this matters:**
- Trust requires transparency
- Authors need to see what changed
- Mistakes need to be fixable
- AI should assist, not replace, human judgment

**What it means in practice:**
- Obvious additions (headers, callouts) don't need comment
- Text restructuring must be flagged
- Options must be presented, not just results
- Original must be recoverable

### TK Notes

We adopted journalism's "TK" convention (meaning "to come") for AI uncertainty markers.

**Why TK:**
- Many CMS platforms highlight TK automatically
- Journalists already understand it
- Searchable and consistent
- Clear categories (VERIFY, QUESTION, MISSING, SUGGESTION)

**Why not comments or annotations:**
- Comments might be missed
- Annotations require special handling
- TK is visible and impossible to ignore

### Runtime Docs Are Pure Instructions

NLA documentation files — the ones the runtime LLM reads and executes — must contain only what the LLM needs to do its job. No metadata about the docs themselves.

**What belongs in runtime docs:**
- Instructions the LLM follows ("format Take Action sections as blue callouts")
- Context that informs judgment ("the voice is dignified, not preachy")
- Prerequisites ("read common-patterns.md before this doc")
- Examples that illustrate correct behavior

**What does NOT belong in runtime docs:**
- Review status (`status: needs-review`)
- Dependency graphs (`depends-on: [...]`)
- Ownership (`owner: dev-agent`)
- Change history (`last-updated: 2026-02-09`)
- Priority markers (`priority: high`)

**Why this matters:**

1. **Context is finite.** Every token of metadata the LLM processes is a token not spent on the actual task. Across many docs and invocations, this adds up.

2. **Metadata influences behavior.** LLMs are sensitive to framing. If the LLM sees `status: needs-review` on a doc it's following, it may second-guess the instructions. If it sees `priority: low` on a pattern, it may apply it less rigorously. This influence is subtle and hard to debug — the LLM won't say "I deprioritized this because the metadata said low priority," it will just quietly do it.

**Where maintenance metadata goes:** In separate files that `/maintain` reads but the runtime doesn't. The runtime sees pure instructions; the maintainer sees the management layer. This mirrors the skill architecture: Claude Code's frontmatter (parsed by the system, stripped before the LLM sees it) vs. NLA doc content (read directly by the LLM, no intermediary to strip anything).

**The exception:** Information that helps the LLM execute better — like "Prerequisites: read these docs first" — looks like metadata but is actually an instruction. The test is: does the LLM need this to do its job correctly? If yes, it belongs in the doc. If it's only useful for maintenance, it doesn't.

### Voice-Specific Editorial Decisions

Editorial decisions specific to a voice package (blockquote policy, header policy, section formatting, punctuation choices, etc.) are documented in the voice package's rationale file. See `voices/{voice}/rationale.md`.

These decisions don't belong here because they're not about *how the tool works* — they're about *how a specific voice formats content*. Different voice packages will make different editorial choices.

---

## What We Considered and Rejected

### Complex Tag Syntax

We considered rich tags like `#reformat intent:action-focused archetype:tribute`.

**Why rejected:**
- Tags are for traditional code (triggering)
- Notes in content are for NLA (guidance)
- Mixing them creates confusion about what system handles what
- Simpler tags + richer content notes = cleaner separation

### Automatic Documentation Updates

We considered having the learning-feedback app automatically update docs.

**Why rejected:**
- The cardinal rule applies to docs too
- Humans must approve changes
- Silent updates break trust
- Proposals + approval = safer evolution

### Deterministic Testing

We considered building a test suite that validates NLA output.

**Why deferred:**
- NLA output is intentionally non-deterministic
- "Correct" is often a range, not a point
- Testing methodology for NLAs is an open research question
- We captured the need but didn't solve it

---

## Principles That Emerged

### Documentation Is the Application

If the AI produces wrong output, fix the docs, not "the code." The docs ARE the code.

### Judgment Over Rules

Explain WHY, not just WHAT. "Use blockquotes for emphasis because readers should feel the weight of these words" enables better edge-case handling than "use blockquotes for text starting with a quotation mark."

### Ask, Don't Assume

The learn skill never silently updates docs — it captures learnings and hands them to `/maintain`, which proposes, explains, and waits for approval. This principle applies throughout — AI should surface uncertainty, not hide it.

### Specific Over General

"Add example of X to section Y" is actionable. "Improve quote handling" is not. Proposals must be concrete enough to approve or reject.

### Preserve What Works

Before changing something, understand why it exists. The friction log captures what works, not just what's broken. "Positive" is a valid severity.

### The Cardinal Rule

Bears repeating: humans must be able to see what changed and revert it. This isn't just about trust—it's about learning. If we can't see what the AI did, we can't improve the docs.

### Runtime Docs Are Pure Instructions

NLA documentation contains only what the LLM needs to do its job — no metadata about the docs themselves. Maintenance metadata goes in separate files. See the full rationale under "Key Design Decisions."

---

## Skill-Based Architecture (February 2026)

### The Decision

We restructured from a monolithic CLAUDE.md (which handled identity, startup, task routing, and all guardrails) to a skill-based architecture:

- **CLAUDE.md** — Runtime identity and universal principles (applies to all modes)
- **Skills** — Explicit entry points for each task (`/startup`, `/format`, `/import`, `/learn`, `/maintain`)
- **CLAUDE.md operates in two modes:** content formatting (default) and system maintenance (`/maintain`)

### Why

1. **Explicit invocation.** `/format` is clearer than relying on CLAUDE.md's conditional routing logic to infer the right app.
2. **Context recovery.** The `/startup` skill can be re-run mid-session after context compaction to reload foundational docs.
3. **Modal identity.** Content formatting and system maintenance require different rules. Skills enable clean mode switching without identity confusion.
4. **On-demand loading.** Skills load their context when invoked, not all at once.

### What We Considered

- **Self-editing NLA** (the runtime edits its own docs): Rejected — identity conflict ("you are a content transformer" vs. "edit these docs") and risk of self-corruption during execution.
- **Separate management workspace**: Rejected — extra infrastructure for what's essentially "edit markdown thoughtfully."
- **Editing from the parent project's CLAUDE.md**: Rejected — wrong domain knowledge (Ghost themes vs. NLA architecture).

### The Learning-Feedback / Maintain Separation

We split the improvement loop into two skills:

- **`/learn`** — Captures *why* a human made corrections. Conversational, analytical. Produces rich friction log entries.
- **`/maintain`** — Implements system changes. Editorial, architectural. Processes friction log entries and edits docs.

**Why separate:** Understanding why a correction was made and editing the right doc are different tasks. Separating them enables batching (accumulate learnings, then implement in one thoughtful pass) and lets `/maintain` see patterns across multiple corrections that one-at-a-time processing would miss. The friction log is the handoff contract between them.

---

## NLA Restructuring and Template Extraction (February 2026)

### The Decision

Restructured the entire NLA from a `docs/` directory to `app/` + `reference/` layout, with several architectural changes:

1. **`app/` replaces `docs/`** — The operative channel. These files are read and executed by the LLM. The name reflects their nature: this IS the application, not documentation about an application.
2. **`reference/` at root level** — The non-executing channel. Design rationale, friction log, session archives. Maintainers read these; the runtime LLM does not (during content formatting).
3. **Overview split** — The original monolithic overview was split into universal NLA concepts (now in the framework's `core/nla-foundations.md`) and domain-specific content (`app/overview.md`).
4. **Grounding principles in CLAUDE.md** — Functional philosophical orientation that prevents code-brain thinking and sets NLA-native framing.
5. **Session lifecycle in /maintain** — Maintenance sessions generate intent history, capturing *why* the system changed.
6. **Friction log removed from /startup** — Prevents maintenance data from influencing content formatting. The friction log is loaded only by `/maintain` and `/learn`.

### Why

The organic growth of the system created naming that reflected history ("docs") rather than function ("app"). More importantly, this restructuring prepared for extracting a reusable NLA template — which became the NLA Framework.

**Dual-channel separation:** `app/` (operative) and `reference/` (non-executing) prevents metadata from influencing LLM behavior. Design rationale and friction log entries can discuss the system's weaknesses without the runtime LLM treating those discussions as instructions.

**Structure gradient principle:** Humans get flexibility, the LLM adds structure underneath, traditional code is rigid. The grounding principles orient the LLM toward this framing rather than code-brain defaults.

**Intent over implementation:** Git diffs on markdown show what text changed, but not what behavioral change was intended. Session logs and the friction log capture the *why* that diffs miss.

---

## Friction Log Skill and Archive (February 2026)

### The Decision

Created a dedicated `/friction-log` skill for logging observations from any context, plus an archive mechanism (`reference/friction-log-archive.md`) for resolved entries.

### Why a Dedicated Skill

The LLM demonstrably couldn't use the friction log confidently without explicit context. In a February 2026 session, it second-guessed whether to log an observation, didn't know that pending/deferred entries are normal, and treated the friction log as requiring immediate action on every entry. The problem had two dimensions:

1. **No entry point.** `/learn` handles post-correction diffs. `/maintain` handles retrospective notes during maintenance. Observations from content formatting, casual conversation, or "my partner said X" had no path.
2. **No contextual awareness.** Even when the LLM considered logging, it didn't have the friction log's format, purpose, and usage patterns loaded, so it hesitated.

A skill solves both: it provides a discoverable entry point (shows up in the skills table) and loads the friction log's format section and Patterns to Watch on demand.

### Why Not Other Approaches

- **Expand `/learn`:** Rejected — different operations. `/learn` produces rich entries through structured correction analysis. `/friction-log` produces standard entries from quick observations.
- **Load friction log awareness at `/startup`:** Rejected — violates the design principle of keeping maintenance data out of content formatting context.
- **Just ask the LLM to log it:** Works but lacks discoverability and format guidance. The skill ensures consistent entries regardless of context.

### The Archive

Resolved friction log entries move to `reference/friction-log-archive.md` during `/maintain` sessions. This keeps the active friction log lean while preserving history that's searchable via grep.

---

## Known Limitations

### Non-Determinism

The same input may produce different outputs on different runs. This is a feature (natural variation) and a bug (inconsistent results). We've accepted it for now.

**Mitigation:** The cardinal rule. Humans review output. Variation is usually acceptable.

### Testing Challenges

Traditional unit tests don't work for NLAs. We don't have a good testing methodology yet.

**Current approach:** Manual review. Friction log captures patterns. Learning feedback formalizes improvement.

**Future possibility:** Example-based evaluation—input/output pairs as test cases, with human judgment about "close enough."

### Context Window Limits

If the docs grow too large, the AI may not read them all. We haven't hit this yet.

**Mitigation:** Modular docs with explicit prerequisites. AI reads what's needed, not everything.

### Platform-Specific Output

The technical implementation is coupled to the active platform's format. Porting to another platform requires its own output spec and lib code.

**Mitigation:** Clear separation between editorial logic (portable, in voice packages) and technical format (platform-specific, in platform packages).

---

## Adding Decisions

When making architectural changes during `/maintain`, add an entry here:

```markdown
### [Decision Title] (YYYY-MM-DD)

**What:** What was decided.
**Why:** Why this approach was chosen.
**Alternatives considered:** What else was considered and why it was rejected.
**What it affects:** Blast radius — what changes if this decision changes.
```

Voice-specific editorial decisions go in `voices/{voice}/rationale.md` instead.

---

## Evolution Path

### Improving Existing Docs

Use `/maintain`. Follow the maintenance workflow: understand before changing, propose before editing, record significant decisions. The friction log and learning feedback are your primary sources for what needs improving.

### Growing the Shared Layer

When multiple tasks need the same pattern, extract it to the appropriate shared location: `app/shared/` for universal patterns, the voice package for voice-specific patterns, the platform package for platform-specific patterns. If a new task needs a pattern that only lives in one task doc, consider where it belongs.

### Adding New Tasks

Create a task doc in `app/`, a skill wrapper in `.claude/skills/`, update the skills table in `CLAUDE.md` and the task list in `app/overview.md`. Follow the structure of existing task docs.

---

## Why This Document Exists

This design rationale prevents well-intentioned changes from breaking things that work. Specifically, it exists to prevent:

- **Reimplementing the JS approach.** We tried traditional code. It failed for judgment calls. Don't build regex-based formatters or heuristic section detectors.
- **Adding features that violate the cardinal rule.** Any change that makes it harder for humans to see what happened or revert it is wrong, no matter how clever.
- **"Improving" things that work.** Before changing something, understand why it exists. The current approach usually reflects hard-won learning.
- **Changing things without understanding why they're the way they are.** Read the design rationale before modifying the system. If you can't explain why the current approach was chosen, you're not ready to change it.

---

*This document captures tool-level design decisions. Voice-specific editorial decisions are in `voices/{voice}/rationale.md`. Update this when significant architectural decisions are made or reconsidered.*
