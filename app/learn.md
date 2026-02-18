# Learn

Compare human-edited posts against NLA originals to improve the system.

---

## Purpose

The Learn task captures the "why" behind human corrections. When a human corrects an NLA-formatted post, this task:
- Compares the edited version against the original
- Identifies what changed and hypothesizes why
- Engages in conversation to confirm understanding
- Records rich friction log entries that capture the full context

The actual documentation changes are implemented by the `/maintain` skill, which processes friction log entries. This separation exists because *understanding why* a correction was made and *editing the right doc in the right way* are different skills with different guardrails.

This is how the NLA system gets smarter over time.

## Trigger

**Tag-based:** Author adds internal tag `#learn-from-me` after making corrections

**Workflow:**
1. Author receives NLA-formatted post
2. Author makes corrections (formatting, structure, emphasis, etc.)
3. Author adds `#learn-from-me` tag
4. System detects tag, initiates learning conversation
5. After conversation, tag is removed or changed to `#learned`

## Input

- **Current post content:** The human-edited version
- **Original NLA output:** Cached from when the NLA ran, or reconstructed
- **Source document:** The app doc that produced the original (e.g., format.md)

## Output

- **Conversational analysis:** Hypotheses presented to human for confirmation
- **Rich friction log entries:** Detailed records with before/after examples, confirmed reasons, affected docs, and proposed fixes — everything `/maintain` needs to act

---

## Prerequisites

**Before running this app, read:**

1. **NLA Foundations** — Understand the system you're improving (loaded by `/startup` from the framework)
2. **The app doc that was used** — Usually [Format](./format.md)
3. **[Common Patterns](shared/common-patterns.md)** — Shared patterns that might need updates
4. **[Friction Log](../reference/friction-log.md)** — Existing learnings to build on

---

## The Learning Process

### Step 1: Diff Analysis

Compare the original NLA output to the human-edited version.

**Identify changes by category:**

| Category | Examples |
|----------|----------|
| **Formatting** | Added/removed blockquote, changed callout type |
| **Structure** | Added/removed header, reordered sections |
| **Links** | Changed link text, added/removed links |
| **Content** | Added/removed text, rephrased sentences |
| **Sections** | Moved content between Resources/Learn More |
| **Emphasis** | Added/removed blockquotes, changed selections |
| **Cleanup** | Fixed missed artifacts, additional cleanup |

**Quantify:**
- Number of changes by category
- Severity (minor adjustment vs. significant restructure)
- Pattern (one-off fix vs. systematic issue)

### Step 2: Hypothesis Generation

For each significant change, generate a hypothesis about why.

**Format:**
```
Change: [What was changed]
Hypothesis: [Why the human likely made this change]
Confidence: [High/Medium/Low]
```

**Example hypotheses:**

```
Change: Removed blockquote from paragraph 3
Hypothesis: The quote wasn't powerful enough to warrant emphasis—it was informational rather than emotional
Confidence: Medium

Change: Moved "Emerge America" link from Resources to Learn More
Hypothesis: Organization links belong in Learn More, not Resources (Resources is for books/products)
Confidence: High

Change: Added header "The Pattern Repeats" before paragraph 7
Hypothesis: The narrative shifted significantly here and needed a landmark
Confidence: Medium

Change: Changed "visit the site" link text to "the Disability Visibility Project"
Hypothesis: Link text should be specific/descriptive, not generic
Confidence: High
```

### Step 3: Human Conversation

Present hypotheses to the human one at a time. Confirm or refine understanding.

**Conversation format:**

```
I noticed you [changed X to Y].

I think this might be because [hypothesis].

Is that right? Or was there a different reason?

[Wait for response]
```

**Follow-up questions:**
- "Would this apply to similar situations in the future?"
- "Should I watch for this pattern in other posts?"
- "Is this a general rule or specific to this context?"

**Goal:** Understand not just WHAT changed but WHY, and whether it's generalizable.

### Step 4: Record in Friction Log

This is the primary output of the Learn task. The friction log entry must be rich enough for `/maintain` to act on later without losing the context of this conversation.

**Where to record:** Voice-specific editorial learnings (emphasis, section formatting, tone, link text conventions) go in `voices/{voice}/friction-log.md`. Tool-level learnings (process issues, skill gaps, architectural problems) go in `reference/friction-log.md`. Most learnings from human corrections are voice-specific.

**Entry format:**
```markdown
## [DATE] — [POST SLUG]

**Type:** output
**Severity:** [positive | minor | major]
**App:** format
**Status:** pending

**Observation:**
[What the human changed — be specific with before/after examples]

**Before:** [What the NLA produced]
**After:** [What the human changed it to]

**Confirmed reason:**
[The human's explanation in their own words, not a summary. Include direct quotes from the conversation when possible.]

**Generalizable:** [yes | no | partially]
[If yes: what's the general principle?]
[If no: why is this a one-off?]
[If partially: under what conditions does it apply?]

**Affected documentation:**
[Which doc file and section would need to change]

**Proposed fix:**
[Specific enough for /maintain to implement. Include proposed wording if possible.]

**Notes:**
[Any additional context, related friction log entries, or patterns noticed]
```

**Quality check for the entry:**
- Could someone reading only this entry understand what happened and why?
- Is the "confirmed reason" the human's actual explanation, or your interpretation?
- Is the "proposed fix" specific enough to act on, or just "improve X"?
- Did you note whether this is generalizable or a one-off?

**What happens next:** The `/maintain` skill processes pending friction log entries, proposes doc changes based on them, gets human approval, and implements. Your job is to capture the *why* with enough fidelity that no context is lost in the handoff.

---

## Conversation Principles

### Ask, Don't Assume

Never silently update docs based on your hypothesis. Always confirm with the human first.

**Wrong:**
```
I see you changed X. I'm updating the style guide to reflect this.
```

**Right:**
```
I see you changed X. I think this might be because Y. Is that right?
[Wait for confirmation]
Based on your feedback, here's a proposed update to the style guide...
```

### Specific Over General

Propose concrete changes, not vague improvements.

**Wrong:**
```
Proposed update: Improve the section on blockquotes
```

**Right:**
```
Proposed update to shared/common-patterns.md, section "Emphasis (Blockquotes)":

Add after "Good candidates":
> **Not good candidates:**
> - Informational quotes without emotional weight
> - Quotes that primarily provide facts rather than insight
```

### One Change at a Time

Don't bundle multiple learnings into one proposal. Each should be:
- Addressable independently
- Approvable or rejectable on its own
- Traceable to a specific observation

### Preserve What Works

Don't propose changes that would break things that are working. If a learning seems to contradict existing guidance:
- Surface the tension explicitly
- Ask how to reconcile
- Maybe both are true in different contexts

### Build on Previous Learnings

Check the friction log for related entries. Maybe this pattern has been seen before:
- If confirmed before: strengthen the documentation
- If rejected before: note the conflict, ask for clarification
- If new: it's a fresh learning

---

## Handling Different Change Types

### Formatting Changes

**Blockquote added/removed:**
- Was the quote powerful enough?
- Was attribution handled correctly?
- Was there already enough emphasis?

**Callout type changed:**
- Was content miscategorized (Resources vs. Learn More)?
- Was the emoji wrong?
- Was it not callout-worthy at all?

### Structural Changes

**Header added:**
- Was there a narrative shift I missed?
- Was the post too long without landmarks?
- What signal should I have noticed?

**Header removed:**
- Did it break the narrative flow?
- Was the transition actually smooth?

**Sections reordered:**
- Was the original order wrong?
- Is there a standard order I should follow?

### Content Changes

**Text modified:**
- Did I introduce an error?
- Was the tone wrong?
- Did I misunderstand the original?

**Content moved between sections:**
- What makes something Resources vs. Learn More?
- What makes something Take Action vs. regular content?

### Link Changes

**Link text changed:**
- Was my text too generic?
- Too specific?
- Wrong characterization of the source?

**Link added/removed:**
- Did I miss a URL?
- Did I link something that shouldn't be linked?

---

## When Learning Isn't Possible

Sometimes changes don't generalize:

**One-off corrections:**
- Factual errors specific to this post
- Typos or mistakes in the original
- Author preference for this specific piece

**Subjective choices:**
- Style preference with no clear rule
- "Either would be fine, I just prefer X"

**Context-dependent:**
- "This worked here but wouldn't work elsewhere"
- Audience-specific considerations

**For these:** Note in friction log but don't propose doc changes.

---

## Example Learning Session

### Scenario

Human edited the Alice Wong post. Changes made:
1. Removed blockquote from Sandy Ho quote
2. Moved Disability Visibility Project link to Resources (was in body)
3. Added "Mother of Disability Justice" subtitle emphasis

### Conversation

**AI:** I noticed you removed the blockquote from the Sandy Ho quote ("luminary of the disability justice movement").

I thought this was worth emphasizing because it's an attributed quote praising the subject. Was there a reason you removed it?

**Human:** It felt like too much. The article already has Wong's own quotes emphasized. Having her friend's quote also emphasized made it feel cluttered.

**AI:** Got it—so when an article already has 1-2 blockquotes, adding more dilutes the impact. Should I watch for this pattern: limit blockquotes even when more quotes seem worthy?

**Human:** Yes, exactly. One or two max, and prefer the subject's own words if available.

**AI:** Thank you. I also noticed you moved the Disability Visibility Project link into the Resources section. I had left it in the body text. Was that wrong?

**Human:** It's her project, so it makes sense with the other resources about her work. It's not a source for the article—it's a resource for going deeper.

**AI:** So author/subject websites should go in Resources, not just books? That's different from organization links like Emerge America which go in Learn More?

**Human:** Right. If it's the subject's own work or project, it's a Resource. If it's an organization that's a subject of the article, it's Learn More.

### Resulting Friction Log Entries

**Entry 1:**
```markdown
## 2026-01-30 — alice-wong (blockquote)

**Type:** output
**Severity:** minor
**App:** format
**Status:** pending

**Observation:**
Removed Sandy Ho blockquote despite it being attributed praise of the subject.

**Before:** Sandy Ho's quote "luminary of the disability justice movement" was formatted as a blockquote.
**After:** Quote appears only in flowing text, no blockquote emphasis.

**Confirmed reason:**
Human said: "It felt like too much. The article already has Wong's own quotes emphasized. Having her friend's quote also emphasized made it feel cluttered." Confirmed: "One or two max, and prefer the subject's own words if available."

**Generalizable:** yes
General principle: When multiple quotes are worthy of emphasis, prefer the subject's own words. Max 1-2 blockquotes per article even when more seem worthy.

**Affected documentation:**
app/shared/common-patterns.md — Section: Emphasis (Blockquotes)

**Proposed fix:**
Add after "Good candidates" subsection:
> When multiple quotes are worthy of emphasis, prefer:
> 1. The subject's own words over others' words about them
> 2. Maximum 1-2 blockquotes per article, even if more seem worthy
> 3. The most emotionally resonant quote, not all good quotes

**Notes:**
This strengthens existing guidance ("one or two per article is usually enough") with a prioritization rule.
```

**Entry 2:**
```markdown
## 2026-01-30 — alice-wong (resources-classification)

**Type:** output
**Severity:** minor
**App:** format
**Status:** pending

**Observation:**
Moved Disability Visibility Project link from body text to Resources section.

**Before:** Link to Disability Visibility Project appeared in body text as an inline link.
**After:** Link moved to Resources callout alongside book recommendations.

**Confirmed reason:**
Human said: "It's her project, so it makes sense with the other resources about her work. It's not a source for the article — it's a resource for going deeper." Confirmed distinction: "If it's the subject's own work or project, it's a Resource. If it's an organization that's a subject of the article, it's Learn More."

**Generalizable:** yes
General principle: Subject/author websites belong in Resources, not Learn More. The test is ownership: the subject's own project = Resource; an organization that's a subject of reporting = Learn More.

**Affected documentation:**
app/shared/common-patterns.md — Section: Section Recognition Patterns > Resources Section

**Proposed fix:**
Add to "Recognize by" list:
> - Subject/author websites (e.g., a profiled person's own project)

Add new clarification:
> **Resources vs. Learn More for websites:**
> - Subject's own project/work → Resources (deeper exploration of their contributions)
> - Organization that's a subject of the article → Learn More (source/context)

**Notes:**
Good companion to existing Resources vs Learn More distinction. Related to friction log entry "2026-01-30 — Resources vs Learn More Distinction."
```

---

## Summary Checklist

**During learning session:**
- [ ] Diff analysis complete
- [ ] Hypotheses generated for significant changes
- [ ] Each hypothesis confirmed or refined with human
- [ ] Rich friction log entries created (one per learning)
- [ ] Each entry has before/after, confirmed reason, generalizability, affected docs, and proposed fix
- [ ] Human's own words captured in confirmed reason (not just your interpretation)

**Principles followed:**
- [ ] Asked, didn't assume
- [ ] Specific observations, not vague impressions
- [ ] One learning per friction log entry
- [ ] Checked friction log for related prior entries
- [ ] Noted non-generalizable changes appropriately
- [ ] Entries are self-contained (readable without the conversation context)

**Handoff to `/maintain`:**
- [ ] All entries marked with `Status: pending`
- [ ] Proposed fixes are specific enough to implement
- [ ] Affected documentation paths are accurate

---

*The Learn task is how the system improves. Every correction is an opportunity to get smarter.*
