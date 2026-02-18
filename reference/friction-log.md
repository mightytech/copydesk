# Friction Log

Running log of learnings from NLA operation and human feedback. Each entry captures something worth remembering—problems, surprises, or things that worked well.

---

## How to Use This Log

**When to add entries:**
- After a learning feedback session
- When you notice a pattern across multiple posts
- When something works surprisingly well
- When something fails unexpectedly

**Entry types:**
- `output` — How the NLA formatted content
- `process` — How the workflow functioned
- `documentation` — Clarity or gaps in the docs

**Severity includes positive:** Capture what works, not just what breaks.

---

## Entry Templates

### Standard Entry

For observations, process notes, and issues discovered outside of learning-feedback sessions.

```markdown
## [DATE] — [POST or CONTEXT]

**Type:** output | process | documentation
**Severity:** positive | minor | major
**App:** format | import | learn
**Status:** pending | resolved | deferred | wont-fix

**Observation:**
What happened or was noticed.

**Hypothesis / Confirmed reason:**
Why this might have happened (if unconfirmed) or why it happened (if confirmed via conversation).

**Action:**
- [ ] documented in [path] — [brief description]
- [ ] deferred — [reason]
- [ ] wont-fix — [reason]

**Notes:**
Additional context, related entries, etc.
```

### Learning-Feedback Entry (Rich Format)

Produced by the `/learn` skill after a human correction session. This is the handoff contract to `/maintain` — it must be self-contained and detailed enough to act on.

```markdown
## [DATE] — [POST SLUG] ([brief topic])

**Type:** output
**Severity:** positive | minor | major
**App:** format
**Status:** pending

**Observation:**
[What the human changed — be specific]

**Before:** [What the NLA produced]
**After:** [What the human changed it to]

**Confirmed reason:**
[The human's explanation in their own words. Direct quotes from the conversation when possible.]

**Generalizable:** [yes | no | partially]
[If yes: what's the general principle?]
[If no: why is this a one-off?]
[If partially: under what conditions does it apply?]

**Affected documentation:**
[Which doc file and section would need to change]

**Proposed fix:**
[Specific enough for /maintain to implement. Include proposed wording when possible.]

**Notes:**
[Additional context, related friction log entries, patterns noticed]
```

**When `/maintain` resolves an entry**, it updates the Status field and adds a resolution note:
```markdown
**Status:** resolved
**Resolved:** [DATE] — [brief description of what was changed and where]
```

---

## Entries

*Entries are added chronologically, newest first.*

---

### 2026-02-18 — Post-migration reconciliation (assessment from source project)

**Type:** documentation
**Severity:** minor
**App:** system-wide
**Status:** resolved

**Observation:**
The original AMG NLA project reviewed Copydesk after migration and identified 8 specific findings about content lost or diluted during the migration. A reconciliation session worked through each finding.

**Accepted:**
1. **Voice at CLAUDE.md level (#1)** — Added voice summary section to CLAUDE.md. Brief distillation (not duplication of voice-and-values.md) that primes voice awareness before task docs load.
2. **Output format guidance (#2)** — Added output format section to CLAUDE.md with the markdown-in-text-nodes warning and key Lexical JSON points. This is the most common technical error; having it in CLAUDE.md means seeing it before any task.
3. **TK note emoji prefixes (#4)** — Adopted the emoji convention from common-patterns.md (`🔶 TK [VERIFY]`, `❓ TK [QUESTION]`, etc.) across CLAUDE.md, format, import, and learn skill wrappers. Emojis serve a functional purpose (visual scanning in Ghost editor) and TK notes are removed before publishing.
4. **"Don't make silent changes" (#5)** — Added structural transparency guardrail to CLAUDE.md alongside existing "don't alter meaning." These are complementary: meaning preservation is about *what* is said; structural transparency is about *whether the author can see what changed*.
5. **Design rationale closing coda (#8)** — Added "Why This Document Exists" section warning against specific well-intentioned mistakes (reimplementing JS, violating cardinal rule, "improving" working things without understanding them).

**Adapted:**
6. **Environment specifics (#6)** — Added Ghost theme path to CLAUDE.md Key Files table. Did not duplicate full environment variable details (already in output-spec.md).
7. **Design rationale evolution path (#7)** — Added Evolution Path section with guidance on improving docs, growing the shared layer, and adding new tasks. Kept concise since the maintain skill already covers detailed maintenance workflow.

**Skipped:**
8. **Quick reference in CLAUDE.md (#3)** — common-patterns.md already has an excellent Quick Reference section, loaded by /startup before any formatting work. Duplicating in CLAUDE.md creates maintenance burden (two places to update). CLAUDE.md already directs re-running /startup if context feels stale.

**Notes:**
The assessment was thorough and accurate. The framework's /startup loads voice-and-values and common-patterns early enough that some CLAUDE.md-level amplification was less critical than the reviewer expected — but the voice summary, output format warnings, and structural transparency guardrail genuinely benefit from being in the opening frame.

---

### 2026-02-18 — Migration reconciliation observations

**Type:** documentation
**Severity:** minor
**App:** system-wide
**Status:** pending

**Observation:**
During the post-migration reconciliation, two things stood out:

1. **Import script filename uncertain.** import.md referenced `node post-seeder.js` which doesn't exist. Updated to `smart-import.js` (best match among existing scripts: `smart-import.js`, `import-post.js`, `import-all-posts.js`, `lexical-import.js`). Should be verified by someone who knows which script is the primary CSV import entry point.

2. **learn.md examples reference pre-simplification patterns.** The example learning session discusses blockquote additions/removals and "callout type changed" — patterns from before the February 2026 formatting simplification. The examples still work as illustrations of the *learning process* but may cause mild confusion since the NLA no longer adds blockquotes by default. Not urgent, but worth updating if learn.md is edited for other reasons.

**Action:**
- [x] Resolved — `post-seeder.js` never existed in either project. Removed standalone script reference from import.md; the NLA is the import pipeline, traditional code handles API mechanics
- [ ] Deferred — update learn.md examples to reflect current formatting defaults (low priority, do when editing learn.md for other reasons)

---

### 2026-02-11 — Long pause before first output on multi-post formatting + friction log usability gap

**Type:** process
**Severity:** minor
**App:** format / system-wide
**Status:** pending

**Observation (performance):**
When asked to format two posts (dios-habla-hoy.txt and renee-good.txt) and push them to Ghost, the first attempt stalled in a long silent "thinking" phase before producing any output. The user interrupted after waiting. On the second attempt — with the same files already in context — the work completed quickly because it was broken into incremental steps (analysis text, then first post API call, then second post API call).

**Hypothesis (performance):**
The LLM tried to compose the entire response (analysis of both posts + all Lexical JSON + both API calls) before emitting any tokens. Breaking into visible sequential steps — working through one post at a time — avoids the monolithic planning bottleneck.

**Observation (friction log usability):**
After the formatting work completed, the user asked whether the performance issue should go in the friction log. The LLM hesitated and suggested waiting — incorrectly treating the friction log as something that requires immediate action on every entry. It didn't know that:
1. Entries can have `Status: pending` or `deferred` and sit indefinitely
2. The "Patterns to Watch" section exists for exactly this kind of accumulation
3. The friction log is designed to reveal patterns over time — single entries are expected and valuable even without a clear fix

The user had to point out that the friction log supports "document but don't act" as a first-class use case. This is the second dimension of the problem: the LLM doesn't internalize the friction log's purpose and patterns well enough to use it confidently from any context.

**Connection to existing entry:**
This reinforces the 2026-02-10 entry "No way to log friction from arbitrary context." That entry identified the missing *entry point* (no skill to invoke). This entry adds a missing *contextual awareness* problem: even when the LLM does consider logging, it doesn't have the friction log's format, purpose, and usage patterns loaded, so it second-guesses whether to log at all.

**Proposed fix — `/friction-log` skill:**
A lightweight skill (previously discussed as `/log` in the 2026-02-10 entry) that:
1. **Loads context on demand** — reads the friction log's format section and existing entries so the LLM understands what belongs here, what the severity levels mean, and that "pending/deferred" entries are normal
2. **Guides a short conversation** — prompts the user through: What happened? What type is this (output/process/documentation)? Is this confirmed or a hypothesis? Should we act now or watch for a pattern? This turns "should we log this?" into an easy structured decision
3. **Writes a formatted entry** — produces a standard-format entry with appropriate status, so entries are consistent whether they come from `/learn`, `/maintain`, or standalone observation
4. **Is invokable from any context** — during content formatting, maintenance, or casual conversation. Doesn't require being in `/maintain` mode

**Why a skill rather than adding to /startup or other docs:**
- Loading friction log awareness at `/startup` violates the design principle of keeping maintenance data out of content transformation context (decided 2026-02-10, documented in MEMORY.md)
- Embedding friction log guidance in every other skill scatters the logic and is hard to maintain
- A dedicated skill loads the right context at the right moment — only when the user or LLM wants to log something

**Why a skill rather than "just ask the LLM to log it":**
- The LLM demonstrably didn't know the friction log well enough to use it confidently (this session proved that)
- A skill provides discoverability (shows up in the skills table) and format consistency
- The conversational prompting helps the *user* too — it helps them think through whether something is urgent vs. worth watching, which is a useful editorial step

**Action:**
- [ ] deferred (performance issue) — single instance, watching for pattern. If it recurs, consider explicit guidance in format.md ("process one post at a time when given multiple posts")
- [x] resolved (friction log skill) — `/friction-log` skill created 2026-02-11; addresses both the missing entry point and the contextual awareness gap

**Notes:**
The performance issue may be inherent LLM behavior rather than fixable via documentation. The friction log skill, however, is clearly actionable and addresses two identified gaps at once (missing entry point + missing contextual awareness). The skill should be lightweight — it's a conversational guide, not a complex workflow.

---

## Patterns to Watch

*Recurring themes that may need deeper attention.*

Voice-specific editorial patterns (link text quality, section boundaries, end-matter formatting) are tracked in the voice package's friction log. See `voices/{voice}/friction-log.md`.

Tool-level patterns to watch:

*(None yet.)*

---

*This log is maintained by the `/learn` skill (which creates rich entries from human corrections), the `/friction-log` skill (which creates standard entries from any context), and the `/maintain` skill (which resolves and archives them). Resolved entries are moved to `friction-log-archive.md`. Voice-specific editorial patterns are tracked in `voices/{voice}/friction-log.md`.*
