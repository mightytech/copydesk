# Post Review Feedback

Feedback from human review of the 12 test posts, organized by issue category.

---

## Issue Categories

### 1. Facebook Artifacts to Clean

**Problem:** Facebook-specific formatting that doesn't translate to Ghost.

| Pattern | Treatment |
|---------|-----------|
| `---` or `----` dividers | Convert to Ghost HR or remove entirely |
| `--` (double hyphen) | Convert to en-dash (–), NOT em-dash (—) |
| `-->` action markers | Remove, recognize as action item indicator |

**Affected Posts:**
- christina-rank: Has `---` dividers that should be converted or removed

---

### 2. Resources Not Identified

**Problem:** Resource sections not wrapped in grey callout cards.

**Affected Posts:**
- alice-wong: No resources formatted at all
- ruth-winkelmann: URLs not formatted correctly
- january-6-five-years: URLs not formatted
- irish-observer: URLs not formatted
- nancy-lacore: URLs not formatted
- renee-good-crossroads: URLs not formatted

**Pattern to recognize:** Paragraphs that start with:
- "For books for children..."
- "For books for tweens..."
- "For [age group] books about..."
- "Visit our blog post..."
- Book recommendations with age ranges
- AMG product links

---

### 3. Take Action Not Identified

**Problem:** Action items not wrapped in blue callout cards.

**Affected Posts:**
- darya-kozyreva: "You can send Daria a letter..." should be Take Action

**Pattern to recognize:**
- "You can [action verb]..."
- "Call your [representative]..."
- "Support [organization]..."
- "To help [cause], you can..."
- Direct appeals to reader action

---

### 4. URLs Not Formatted Correctly

**Problem:** URLs appearing as markdown text `[text](url)` instead of native Ghost links.

**Affected Posts:** Almost all posts have this issue.

**Root cause:** The transformation code generated markdown syntax inside text nodes instead of proper Lexical link elements.

**Correct approach:** URLs should become native Ghost link elements, not markdown text.

---

### 5. Structural Issues

**Problem:** Elements that don't make sense when viewed holistically.

**Specific Issues:**

| Post | Issue |
|------|-------|
| christina-rank | HR between Take Action and Resources (should be one section or no HR) |
| christina-rank | Two blockquotes in a row |
| renee-good-crossroads | Two blockquotes in a row (twice) |
| minneapolis-witness | Really long text with nothing to break it up |

**Principle:** Read the whole article. Does the formatting create a good reading rhythm?

---

### 6. Callout Title Formatting

**Problem:** "Take Action" title running into content without proper separation.

**Affected Posts:**
- christina-rank
- alex-pretti
- minneapolis-witness

**Expected format:**
```html
<p><strong>Take Action</strong></p>
<p>First action item...</p>
```

NOT:
```html
<p><strong>Take Action</strong> First action item...</p>
```

---

### 7. Blockquote Structure

**Problem:** Attribution included inside blockquote instead of outside.

**Current (wrong):**
```
> Mr. Jones said, "Quote goes here."
```

**Correct:**
```
Mr. Jones said:

> Quote goes here.
```

**Principle:** Blockquotes contain ONLY the quoted words. Attribution introduces the blockquote from outside.

**Affected Posts:** Most posts with blockquotes

---

## Summary by Post

| Post | Issues |
|------|--------|
| alex-pretti | Callout title formatting, URLs |
| alice-wong | No resources, URLs |
| christina-rank | FB artifacts (---), HR placement, two blockquotes in row, callout title |
| darya-kozyreva | Take Action not identified, URLs |
| irish-observer | Resources not identified, URLs |
| january-6-five-years | Resources not identified, URLs |
| minneapolis-witness | Long text needs breaks, callout title, URLs |
| nancy-lacore | Resources not identified, URLs |
| renee-good-crossroads | Two blockquotes in row (x2), resources, URLs |
| ruth-winkelmann | Resources not identified, URLs |
| tammy-duckworth-venezuela | (needs review) |
| viola-liuzzo | (needs review) |

---

## Style Guide Implications

These issues suggest the following additions to the style guide:

### New Section: Facebook Cleanup
- `--` → en-dash (–)
- `---` → HR or remove
- `-->` → remove (but recognize as action marker)

### New Section: Blockquote Structure
- Quote content only inside blockquote
- Attribution outside (introduces the blockquote)
- Examples of correct vs incorrect

### Enhanced: Section Recognition
- More patterns for recognizing Resources
- More patterns for recognizing Take Action
- Don't separate Action from Resources with HR (they're related)

### Enhanced: Holistic Review
- Check for consecutive blockquotes (usually wrong)
- Check for long unbroken text (needs headers or breaks)
- Read the whole thing—does it flow?

### Technical: Link Handling
- Produce native Ghost link elements
- Not markdown syntax in text
