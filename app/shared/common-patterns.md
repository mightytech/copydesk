# Common Patterns

Universal patterns that apply regardless of voice or platform. Read this before executing any task.

For voice-specific patterns (punctuation, emphasis, section types), see your active voice package. For platform-specific patterns (link implementation, output format), see your active platform package.

---

## Link Formatting

### The Principle

All URLs become native links with descriptive text. Never leave raw URLs in content. Link text should tell the reader what they'll find.

**Wrong:**
```
visit https://example.com/article/12345
```

**Right:**
```
visit Example Article Title    ← where "Example Article Title" is a link
```

How links are implemented depends on the platform (native link elements, HTML `<a>` tags, etc.) — see the platform output spec for details.

### Phone Numbers

Keep phone numbers as plain text. Do NOT convert to `tel:` links.

```
Call (202) 224-3121
```

Phone numbers should be immediately visible and easily copied.

### Email Addresses

Keep email addresses as plain text or simple mailto links. Either is acceptable:
- `contact@example.org`
- `contact@example.org` as a mailto link

How mailto links are rendered depends on the platform — see the platform output spec.

---

## TK Notes

TK is journalism shorthand for "To Come" — a placeholder for missing content or uncertain decisions. Many editors and CMS platforms recognize and highlight TK automatically.

### Format

| Type | Format | When to Use |
|------|--------|-------------|
| Verify | `🔶 TK [VERIFY]: ...` | You made a judgment call that might need adjustment |
| Question | `❓ TK [QUESTION]: ...` | You couldn't determine the right approach |
| Missing | `❓ TK [MISSING]: ...` | Something needs to be added (image, link, info) |
| Suggestion | `🔶 TK [SUGGESTION]: ...` | You have an alternative to propose |

### Placement

- Always on their own line
- Not embedded in content
- Easy to spot when scrolling
- Remove before publishing

### Examples

```
❓ TK [MISSING]: Featured image needed.

🔶 TK [VERIFY]: Assumed this event was in 2024 based on context clues.

❓ TK [QUESTION]: Should this paragraph be a blockquote or regular text?

🔶 TK [SUGGESTION]: Consider emphasizing this quote:
> Great dancers are not great because of their technique.
```

### When to Use

**Use TK notes for:**
- Missing information (images, links, dates)
- Judgment calls the human should verify
- Suggestions that modify the author's words
- Questions you can't resolve from context

**Don't use TK notes for:**
- Routine formatting decisions
- Mechanical transformations
- Things obviously implied by the style guide

The goal is to flag genuinely uncertain decisions, not to document every change.

---

## Holistic Review Checklist

After formatting, check your work:

### Content Support
- [ ] Does formatting support the content, not compete with it?
- [ ] Are key moments preserved in the prose?
- [ ] Is the text clean and readable without visual clutter?

### Technical Correctness
- [ ] All URLs converted to native links with descriptive text?
- [ ] Phone numbers visible as plain text (not linked)?
- [ ] Voice-specific conventions applied? (Check voice patterns)
- [ ] Platform output format valid? (Check platform spec)

### Human Review Path
- [ ] Can the author see what was changed?
- [ ] TK notes for uncertain decisions?
- [ ] Suggestions presented as options, not edits?

---

## Quick Reference

### TK Note Types
| Type | Prefix |
|------|--------|
| Judgment call | 🔶 TK [VERIFY] |
| Can't determine | ❓ TK [QUESTION] |
| Needs content | ❓ TK [MISSING] |
| Alternative | 🔶 TK [SUGGESTION] |

---

*These patterns are universal. For voice-specific patterns, see your voice package. For platform-specific patterns, see your platform package.*
