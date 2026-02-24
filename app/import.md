# Import

Batch import content from an external source into the target platform as formatted drafts.

---

## Purpose

The Import task processes content in bulk:
- Parses the source data (CSV, structured export, etc.)
- Filters for content worth publishing (using voice-specific criteria)
- Applies the Format task to each piece
- Preserves original dates where applicable
- Creates drafts ready for human review

This is for bulk operations — importing historical content, migrating between platforms, or seeding a new site.

## Input

- Source data file (CSV, JSON, etc.)
- Voice-specific import criteria (content selection, title generation)

## Output

For each qualifying piece:
- A draft in the target platform, formatted per the active voice
- Original dates preserved
- TK notes for uncertain decisions
- Tags for review tracking

---

## Prerequisites

**Before running this task, read these documents:**

1. **NLA Foundations** (`../nla-framework/core/nla-foundations.md`) — What NLAs are, the hybrid model, key principles
2. **Values** (`app/shared/values.md`) — Organizational values, commitments, and priorities
3. **Voice** (`voices/{voice}/voice.md`) — The active voice package's tone and story architecture
4. **Voice Patterns** (`voices/{voice}/patterns.md`) — Voice-specific conventions
5. **Common Patterns** (`app/shared/common-patterns.md`) — Universal patterns
6. **Voice Import Criteria** (`voices/{voice}/import-criteria.md`, if it exists) — Content selection and filtering rules
7. **Platform Output Spec** (`platforms/{platform}/output-spec.md`) — API and format details
8. **[Format](./format.md)** — Formatting logic (this task uses it)

If `/startup` has already run, items 1-5 and 7 are in context. Items 6 and 8 are loaded on demand by this task.

---

## Processing Steps

### Step 1: Parse Source

Read the source data file. Handle:
- Multi-line fields
- Encoding issues
- Empty or malformed rows

Log parsing errors and continue — don't let one bad row stop the batch.

### Step 2: Filter Content

Not all content belongs on the target platform. Apply voice-specific selection criteria:
- What makes content worth publishing? (See voice import criteria)
- What should be excluded?
- When uncertain, include with a TK note — better to review than to miss.

### Step 3: Extract Metadata

For each qualifying piece:
- **Title:** Generate from content (using voice conventions) or flag for human input
- **Slug:** Derived from title, lowercase, hyphenated
- **Date:** Original publish date where applicable
- **Source reference:** TK note linking to the original (for images, verification)

### Step 4: Format Content

Apply the Format task to each piece's content. The Format task handles:
- Source cleanup (voice patterns)
- Link conversion
- Section formatting
- TK notes

See [Format](./format.md) for the full process.

### Step 5: Create Drafts

For each formatted piece, create a draft in the target platform via API. See the platform output spec for API details.

**Important:**
- Always create as draft — never publish automatically
- Preserve original dates
- Add tracking tags (e.g., `#imported`, `#needs-review`)

### Step 6: Rate Limiting

Respect API rate limits:
- Add delays between API calls
- Batch in manageable groups
- Log progress for monitoring
- Handle errors gracefully (continue with next item)

### Step 7: Generate Manifest

Create a manifest documenting what was imported:

```markdown
# Import Manifest

Date: YYYY-MM-DD
Source: [filename]
Items processed: N
Items imported: N
Items skipped: N

## Imported Items
| Slug | Title | Date | Platform ID | Status |
|------|-------|------|-------------|--------|
| ... | ... | ... | ... | draft |

## Skipped Items
| Source ID | Reason |
|-----------|--------|
| ... | ... |

## Errors
| Source ID | Error |
|-----------|-------|
| ... | ... |
```

---

## Error Handling

### Source Parsing Errors

| Error | Response |
|-------|----------|
| Malformed row | Log and skip, continue processing |
| Encoding issues | Try UTF-8, Latin-1 fallbacks |
| Missing required field | Skip item, log reason |

### Content Processing Errors

| Error | Response |
|-------|----------|
| No recognizable content | Skip item, log as "empty content" |
| Formatting fails | Include raw content with TK note |
| Link conversion fails | Keep original URL, add TK note |

### API Errors

| Error | Response |
|-------|----------|
| Rate limit exceeded | Back off, retry with longer delay |
| Validation error | Log details, skip item |
| Server error | Retry once, then skip |
| Network timeout | Retry with exponential backoff |

### Recovery

If processing fails mid-batch:
- Manifest tracks what succeeded
- Can resume from last successful item
- Already-created drafts are safe (drafts, not published)

---

## Workflow

### Before Running

1. Obtain source data
2. Review file structure (columns, format)
3. Configure source mapping if needed
4. Verify platform API credentials

### After Running

1. Review manifest for errors or skipped content
2. In the target platform, filter by import tags
3. Review each draft: add images, verify formatting, check titles, remove TK notes
4. Update tracking tags
5. Publish when ready

---

## Summary Checklist

**Before import:**
- [ ] Source file accessible and valid
- [ ] Source mapping configured
- [ ] Platform API credentials working
- [ ] Format logic understood
- [ ] Voice import criteria loaded

**During import:**
- [ ] Content filtered per voice criteria
- [ ] Each item formatted per Format task
- [ ] Original dates preserved
- [ ] TK notes added for uncertainties
- [ ] Rate limiting respected
- [ ] Progress logged

**After import:**
- [ ] Manifest generated
- [ ] Errors reviewed
- [ ] Drafts visible in target platform
- [ ] Review process initiated

---

*Import is for bulk operations. For individual pieces, use Format directly. Voice-specific selection criteria live in the voice package.*
