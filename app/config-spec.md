# Configuration Spec

This document defines what users of Copydesk can configure. The `/preferences` skill reads this to guide the configuration conversation and enforce constraints.

---

## What's Configurable

Users can adjust how Copydesk behaves without changing the core application docs.

### Active Voice

Which voice package to use. Must be a directory name under `voices/`.

**Default:** `amg`

**Example:** `voice: amg`

### Active Platform

Which platform package to use. Must be a directory name under `platforms/`.

**Default:** `ghost`

**Example:** `platform: ghost`

### Voice Adjustments

- **Tone intensity** — How strongly the voice conventions are applied. Some content should closely match the house style; other content might need a lighter touch.

**Default:** Full voice application.

### Formatting Preferences

- **Length tendency** — Whether to tend toward concise output or preserve the original length.
- **Structure preservation** — How much of the original structure to keep vs. restructure for the target platform.

**Defaults:** Preserve original length. Preserve original structure where it works.

### TK Notes

- **Verbose** — Flag every judgment call, even minor ones
- **Standard** — Flag significant uncertainty and editorial concerns
- **Minimal** — Only flag things that could change meaning or lose content

**Default:** Standard.

### Framework Path

If the NLA Framework is not at the standard sibling location (`../nla-framework/`), users can specify the actual path.

**Default:** `../nla-framework/`

### Tracing

Runtime tracing logs the LLM's decisions during work sessions — which documents it read, what directives it found, what it decided and why.

- **Off** — No tracing. Default.
- **Standard** — Log major decisions: formatting choices, voice application, pattern matching.
- **Detailed** — Log everything including routine operations and alternatives considered.
- **Custom** — User writes natural language describing exactly what to trace.

**Default:** Tracing off.

---

## Constraints

- The Cardinal Rule is not configurable. Humans must always be able to compare changes against the original and revert.
- Voice conventions can be adjusted in intensity but not disabled entirely.
- TK notes can be adjusted in verbosity but cannot be disabled entirely.

---

## Guidance for the Config Conversation

When users aren't sure what to configure, start with formatting preferences and TK note verbosity. These have the most visible effect on day-to-day use.

For first-time users, suggest trying the defaults first and coming back to `/preferences` after they've formatted a few pieces of content.

---

*This spec is maintained by the app developer via `/maintain`. Users interact with config through `/preferences`.*
