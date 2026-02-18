# Ghost Technical Specification

Technical reference for producing valid Ghost content. This document covers the Lexical JSON format and Ghost Admin API.

**Implementation:** See `lib/lexical-elements.js` for builder functions.

---

## Lexical Document Structure

Ghost stores post content as Lexical JSON. Every post has this structure:

```json
{
  "root": {
    "children": [ /* array of nodes */ ],
    "direction": "ltr",
    "format": "",
    "indent": 0,
    "type": "root",
    "version": 1
  }
}
```

The `children` array contains the actual content nodes (paragraphs, headings, cards, etc.).

### Using the Library

```javascript
const lex = require('./lib/lexical-elements');

// Create a document
const doc = lex.document(
  lex.paragraph("First paragraph"),
  lex.heading(2, "Section Title"),
  lex.paragraph("Second paragraph")
);

// Stringify for API
const lexicalJson = JSON.stringify(doc);
```

---

## Basic Text Elements

### Paragraph

The fundamental content block.

```javascript
lex.paragraph("Simple text")

// With mixed content (text + links)
lex.paragraph(
  lex.text("Visit "),
  lex.link("https://amightygirl.com", "A Mighty Girl"),
  lex.text(" for more.")
)
```

**Output:**
```json
{
  "children": [
    { "type": "extended-text", "text": "Simple text", "format": 0, ... }
  ],
  "type": "paragraph",
  "direction": "ltr",
  ...
}
```

### Text Formatting

Text nodes support formatting via the `format` property:

| Format | Value | Usage |
|--------|-------|-------|
| Plain | 0 | `lex.text("normal")` |
| Bold | 1 | `lex.text("bold", 1)` |
| Italic | 2 | `lex.text("italic", 2)` |
| Bold+Italic | 3 | `lex.text("both", 3)` |
| Strikethrough | 8 | `lex.text("struck", 8)` |
| Underline | 16 | `lex.text("underline", 16)` |

### Heading

H1-H6 headings. AMG typically uses H2 for section breaks.

```javascript
lex.heading(2, "Section Title")
```

**Output:**
```json
{
  "children": [{ "type": "extended-text", "text": "Section Title", ... }],
  "type": "extended-heading",
  "tag": "h2",
  ...
}
```

### Blockquote

For emphasized quotes.

```javascript
lex.blockquote("The quoted text goes here.")
```

**Output:**
```json
{
  "children": [{ "type": "extended-text", "text": "The quoted text goes here.", ... }],
  "type": "extended-quote",
  ...
}
```

### Horizontal Rule

Section divider.

```javascript
lex.hr()
```

**Output:**
```json
{
  "type": "horizontalrule",
  "version": 1
}
```

---

## Links

**Critical:** Links must be native Lexical link nodes, NOT markdown syntax in text.

### Wrong (Markdown in Text)

```javascript
// DON'T DO THIS
lex.paragraph("Visit [A Mighty Girl](https://amightygirl.com)")
```

This produces literal text `[A Mighty Girl](https://amightygirl.com)` – not a clickable link.

### Correct (Native Link Node)

```javascript
// DO THIS
lex.paragraph(
  lex.text("Visit "),
  lex.link("https://amightygirl.com", "A Mighty Girl"),
  lex.text(" for more.")
)
```

### Link Structure

```json
{
  "children": [{ "type": "extended-text", "text": "A Mighty Girl", ... }],
  "type": "link",
  "url": "https://amightygirl.com",
  "rel": "noopener",
  "target": null,
  "title": "",
  ...
}
```

### Building Paragraphs with Multiple Links

```javascript
// "Book Title at Bookshop and Amazon"
lex.paragraph(
  lex.text('"How We Learn to Be Brave" at '),
  lex.link("https://bookshop.org/...", "Bookshop"),
  lex.text(" and "),
  lex.link("https://amzn.to/...", "Amazon")
)
```

---

## Lists

### Bullet List

```javascript
lex.list('bullet', [
  lex.listitem([lex.paragraph("First item")]),
  lex.listitem([lex.paragraph("Second item")]),
  lex.listitem([lex.paragraph("Third item")])
])
```

### Numbered List

```javascript
lex.list('number', [
  lex.listitem([lex.paragraph("Step one")], { value: 1 }),
  lex.listitem([lex.paragraph("Step two")], { value: 2 }),
  lex.listitem([lex.paragraph("Step three")], { value: 3 })
])
```

### List with Links

```javascript
lex.list('bullet', [
  lex.listitem([
    lex.paragraph(
      lex.link("https://example.com", "Example Site"),
      lex.text(" – Description here")
    )
  ])
])
```

---

## Cards

Cards are special content blocks with their own rendering. They appear as top-level children in the document.

### End-Matter HTML Card

Resources, Learn More, and Take Action sections are collected into a single HTML card with the `.end-matter` CSS class. This replaces the previous callout-based approach.

```javascript
const endMatterHtml = `
<div class="end-matter">
  <section>
    <p><strong>Resources</strong></p>
    <p>For books about courage, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
  </section>
  <section>
    <p><strong>Learn More</strong></p>
    <p>For the full story, see <a href="https://nytimes.com/...">the New York Times</a>.</p>
  </section>
  <section>
    <p><strong>Take Action</strong></p>
    <ul>
      <li>Call your senators at (202) 224-3121</li>
      <li>Support <a href="https://example.org">the Organization</a></li>
    </ul>
  </section>
</div>
`;

lex.html(endMatterHtml)
```

**Key points:**
- Uses `lex.html()` (raw HTML card), not callout or heading elements
- Links are HTML `<a>` tags (not Lexical link nodes)
- Use `<ul><li>` for sections with multiple independent items; `<p>` for single items or narrative text (see common-patterns.md for guidance)
- Include only the sections present in the content
- No emojis
- Phone numbers as plain text

**CSS dependency:** The `.end-matter` class is defined in the Ghost theme at `/home/container-user/workspace/amg_source/assets/css/amg-overrides.css`. It provides a subtle background, top border, and section spacing. Without the CSS, the content renders as unstyled HTML (still readable, just not visually distinct). The theme directory (`/home/container-user/workspace/amg_source/`) has a README with build instructions (`yarn dev` for development, `yarn zip` for distribution).

### Callout Card

Available for manual use in the Ghost editor. The NLA does not generate callout cards for standard formatting.

```javascript
lex.callout(emoji, htmlContent, backgroundColor)
```

**Parameters:**
1. `emoji` – The callout emoji (string)
2. `htmlContent` – HTML string for the callout body
3. `backgroundColor` – One of: `grey`, `white`, `blue`, `green`, `yellow`, `red`, `pink`, `purple`, `accent`

**Important:** The `calloutText` is HTML, not Lexical nodes. Use `<p>`, `<strong>`, `<a href="...">` tags.

### Button Card

Prominent call-to-action button.

```javascript
lex.button("Sign the Petition", "https://example.com/petition", "center")
```

### Toggle Card

Collapsible content (optional depth).

```javascript
lex.toggle("About Viola Liuzzo", "<p>Viola Liuzzo was a civil rights activist...</p>")
```

### Bookmark Card

Rich link preview with metadata.

```javascript
lex.bookmark("https://nytimes.com/article", {
  title: "Article Title",
  description: "Article description...",
  thumbnail: "https://...",
  publisher: "The New York Times"
})
```

### Product Card

For book/product recommendations.

```javascript
lex.product({
  title: "Book Title",
  description: "<p>Description of the book...</p>",
  imageSrc: "https://...",
  buttonText: "View on AMG",
  buttonUrl: "https://amightygirl.com/...",
  ratingEnabled: true,
  starRating: 5
})
```

### Paywall Divider

Marks where member-only content begins.

```javascript
lex.paywall()
```

Everything after this node is only visible to members with appropriate access.

---

## Complete Element Reference

### Text Elements

| Element | Builder | Description |
|---------|---------|-------------|
| Paragraph | `lex.paragraph(...)` | Basic text block |
| Heading | `lex.heading(level, text)` | H1-H6 headers |
| Blockquote | `lex.blockquote(text)` | Emphasized quote |
| Link | `lex.link(url, text)` | Inline link (use in paragraph) |
| Text | `lex.text(content, format)` | Text node with formatting |
| HR | `lex.hr()` | Horizontal rule |

### Lists

| Element | Builder | Description |
|---------|---------|-------------|
| List | `lex.list(type, items)` | Bullet, number, or check list |
| List Item | `lex.listitem(children, opts)` | Single list item |

### Cards - Content

| Element | Builder | Description |
|---------|---------|-------------|
| Image | `lex.image(src, opts)` | Image with caption |
| Gallery | `lex.gallery(images, caption)` | Image gallery |
| Video | `lex.video(src, opts)` | Video player |
| Audio | `lex.audio(src, title, opts)` | Audio player |
| File | `lex.file(src, fileName, opts)` | File download |
| Embed | `lex.embed(url, metadata, caption)` | YouTube, Twitter, etc. |
| Bookmark | `lex.bookmark(url, metadata, caption)` | Link preview card |

### Cards - Interactive

| Element | Builder | Description |
|---------|---------|-------------|
| Button | `lex.button(text, url, align)` | CTA button |
| Callout | `lex.callout(emoji, html, color)` | Callout box |
| Toggle | `lex.toggle(heading, contentHtml)` | Collapsible section |
| Product | `lex.product(opts)` | Product card |
| Header | `lex.header(opts)` | Decorative header |
| Signup | `lex.signup(opts)` | Email signup form |
| Call-to-Action | `lex.callToAction(opts)` | CTA card |

### Cards - Membership

| Element | Builder | Description |
|---------|---------|-------------|
| Paywall | `lex.paywall()` | Member content divider |

### Cards - Technical

| Element | Builder | Description |
|---------|---------|-------------|
| Code Block | `lex.codeblock(code, lang, caption)` | Syntax-highlighted code |
| HTML | `lex.html(htmlContent)` | Raw HTML |
| Markdown | `lex.markdown(mdContent)` | Raw markdown |

### Cards - Email Only

| Element | Builder | Description |
|---------|---------|-------------|
| Email | `lex.email(html)` | Email-only HTML |
| Email CTA | `lex.emailCta(opts)` | Email-only CTA |

---

## Ghost Admin API

### Authentication

Ghost Admin API uses JWT authentication with an Admin API key.

**Key format:** `{key_id}:{secret}` (hex-encoded secret)

**JWT generation:**

```javascript
const crypto = require('crypto');

function generateToken(adminKey) {
  const [id, secret] = adminKey.split(':');

  const header = { alg: 'HS256', typ: 'JWT', kid: id };
  const now = Math.floor(Date.now() / 1000);
  const payload = { iat: now, exp: now + 300, aud: '/admin/' };

  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');

  const signature = crypto
    .createHmac('sha256', Buffer.from(secret, 'hex'))
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');

  return `${headerB64}.${payloadB64}.${signature}`;
}
```

**Request headers:**

```
Authorization: Ghost {token}
Content-Type: application/json
Accept-Version: v5.0
```

### Endpoints

#### Get Post

```
GET /ghost/api/admin/posts/{id}/?formats=lexical
```

Returns post with `lexical` field containing JSON string.

#### Update Post

```
PUT /ghost/api/admin/posts/{id}/
```

**Required fields:**
- `updated_at` – Must match current value (optimistic locking)
- `lexical` – Stringified Lexical JSON

**Request body:**
```json
{
  "posts": [{
    "lexical": "{\"root\":{...}}",
    "updated_at": "2026-01-30T12:00:00.000Z"
  }]
}
```

#### Create Post

```
POST /ghost/api/admin/posts/
```

**Request body:**
```json
{
  "posts": [{
    "title": "Post Title",
    "lexical": "{\"root\":{...}}",
    "status": "draft",
    "published_at": "2026-01-15T10:00:00.000Z"
  }]
}
```

**Status values:** `draft`, `published`, `scheduled`

### Common API Errors

| Error | Cause | Fix |
|-------|-------|-----|
| 409 Conflict | `updated_at` doesn't match | Fetch post again, use new `updated_at` |
| 400 Bad Request | Invalid Lexical JSON | Validate JSON structure |
| 401 Unauthorized | JWT expired or invalid | Regenerate token |
| 422 Unprocessable | Missing required fields | Check `title`, `lexical` present |

---

## Common Mistakes

### 1. Markdown in Text Nodes

**Wrong:**
```javascript
lex.paragraph("Visit [site](https://example.com)")
```

**Right:**
```javascript
lex.paragraph(lex.text("Visit "), lex.link("https://example.com", "site"))
```

### 2. Missing updated_at on PUT

Always fetch the post first to get current `updated_at`:

```javascript
const post = await getPost(postId);
await updatePost(postId, newLexical, post.updated_at);
```

### 3. HTML Card Content as Lexical

HTML card content (including end-matter) is raw HTML, not Lexical nodes:

**Wrong:**
```javascript
lex.html(lex.paragraph("Content"))
```

**Right:**
```javascript
lex.html("<div class=\"end-matter\"><section><p>Content</p></section></div>")
```

### 4. Forgetting to Stringify

The API expects `lexical` as a JSON string, not an object:

```javascript
const doc = lex.document(...);
const payload = {
  posts: [{
    lexical: JSON.stringify(doc),  // Must stringify!
    updated_at: post.updated_at
  }]
};
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GHOST_URL` | Ghost site URL (e.g., `https://ghost.example.com`) |
| `GHOST_ADMIN_KEY` | Admin API key in `{id}:{secret}` format |

Load from `.env`:
```bash
export $(cat .env | grep -v '^#' | xargs)
```

---

## Testing Changes

### Fetch a Post

```bash
node -e '
const lex = require("./lib/lexical-elements");
// ... fetch post and inspect lexical JSON
'
```

### Create Test Post in Ghost Admin

1. Create a post in Ghost Admin with the card type you want
2. Fetch the post via API
3. Inspect the Lexical JSON structure
4. Use that structure as reference

### Validate Output

Before sending to API, validate:
- JSON parses successfully
- Root structure has `root.children` array
- All nodes have `type` and `version` fields

---

*This spec covers Ghost 6.12.0. When Ghost updates, verify node structures haven't changed.*
*See `lib/lexical-elements.js` header for update instructions.*
