/**
 * Lexical Element Library
 *
 * Defines what elements we can generate and provides builder functions.
 * This is the "capability registry" that determines Option C vs D routing.
 *
 * Last updated: 2026-01-29
 * Ghost version: 6.12.0
 *
 * =============================================================================
 * HOW TO UPDATE THIS LIBRARY WHEN GHOST UPDATES
 * =============================================================================
 *
 * 1. Find all node types in Ghost:
 *    ls /home/container-user/ghost/versions/VERSION/node_modules/@tryghost/kg-default-nodes/lib/nodes/
 *
 * 2. For each node, read its definition to find properties:
 *    cat .../nodes/NODENAME/NODENAMENode.js
 *
 *    Properties are defined in the generateDecoratorNode() call:
 *    - nodeType: 'name' → the type string
 *    - properties: [{name: 'propName', default: 'value'}, ...] → the properties
 *    - hasVisibility: true → adds visibility property
 *
 * 3. For lists, check @lexical/list package:
 *    ListNode: { listType: 'bullet'|'number'|'check', start: number, tag: 'ul'|'ol' }
 *    ListItemNode: { value: number, checked: boolean|undefined }
 *
 * 4. Test by creating a post with the card in Ghost Admin, then:
 *    node fetch-post.js <post-id>
 *    to see the exact JSON structure.
 *
 * =============================================================================
 */

// =============================================================================
// ELEMENT REGISTRY
// =============================================================================

/**
 * Registry of supported element types.
 * Each entry defines:
 *   - supported: whether we can generate this element
 *   - builder: function name to create the element
 *   - description: human-readable description
 *   - source: where we learned this ('ghost-source' = from Ghost code, 'test-post' = from example post)
 */
const ELEMENT_REGISTRY = {
    // -------------------------------------------------------------------------
    // Basic text elements (core Lexical)
    // -------------------------------------------------------------------------
    'paragraph': { supported: true, builder: 'paragraph', description: 'Basic paragraph', source: 'ghost-source' },
    'heading': { supported: true, builder: 'heading', description: 'H1-H6 headings (extended-heading)', source: 'ghost-source' },
    'blockquote': { supported: true, builder: 'blockquote', description: 'Block quote (extended-quote)', source: 'ghost-source' },
    'link': { supported: true, builder: 'link', description: 'Inline link', source: 'ghost-source' },
    'horizontalrule': { supported: true, builder: 'hr', description: 'Horizontal divider', source: 'ghost-source' },
    'bold': { supported: true, builder: 'text', description: 'Bold text (format: 1)', source: 'ghost-source' },
    'italic': { supported: true, builder: 'text', description: 'Italic text (format: 2)', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // List elements (@lexical/list)
    // -------------------------------------------------------------------------
    'list': { supported: true, builder: 'list', description: 'Bulleted, numbered, or checkbox list', source: 'ghost-source' },
    'listitem': { supported: true, builder: 'listitem', description: 'List item', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // Container elements
    // -------------------------------------------------------------------------
    'aside': { supported: true, builder: 'aside', description: 'Semantic aside container', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // Cards - Content
    // -------------------------------------------------------------------------
    'image': { supported: true, builder: 'image', description: 'Image card with optional caption', source: 'test-post' },
    'gallery': { supported: true, builder: 'gallery', description: 'Image gallery card', source: 'ghost-source' },
    'video': { supported: true, builder: 'video', description: 'Video player card', source: 'test-post' },
    'audio': { supported: true, builder: 'audio', description: 'Audio player card', source: 'test-post' },
    'file': { supported: true, builder: 'file', description: 'File download card', source: 'test-post' },
    'embed': { supported: true, builder: 'embed', description: 'oEmbed card (YouTube, etc)', source: 'test-post' },
    'bookmark': { supported: true, builder: 'bookmark', description: 'Link preview card with metadata', source: 'test-post' },

    // -------------------------------------------------------------------------
    // Cards - Interactive/CTA
    // -------------------------------------------------------------------------
    'button': { supported: true, builder: 'button', description: 'CTA button card', source: 'test-post' },
    'callout': { supported: true, builder: 'callout', description: 'Callout card with emoji and background', source: 'ghost-source' },
    'call-to-action': { supported: true, builder: 'callToAction', description: 'CTA card with title/text/button', source: 'test-post' },
    'toggle': { supported: true, builder: 'toggle', description: 'Collapsible toggle content', source: 'test-post' },
    'product': { supported: true, builder: 'product', description: 'Product card with image/rating/button', source: 'test-post' },
    'header': { supported: true, builder: 'header', description: 'Header card with heading/subheading', source: 'test-post' },
    'signup': { supported: true, builder: 'signup', description: 'Email signup form card', source: 'test-post' },

    // -------------------------------------------------------------------------
    // Cards - Membership/Paywall
    // -------------------------------------------------------------------------
    'paywall': { supported: true, builder: 'paywall', description: 'Membership content divider', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // Cards - Code/Technical
    // -------------------------------------------------------------------------
    'codeblock': { supported: true, builder: 'codeblock', description: 'Code block with syntax highlighting', source: 'ghost-source' },
    'html': { supported: true, builder: 'html', description: 'Raw HTML card', source: 'ghost-source' },
    'markdown': { supported: true, builder: 'markdown', description: 'Raw markdown card', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // Cards - Email-only
    // -------------------------------------------------------------------------
    'email': { supported: true, builder: 'email', description: 'Email-only HTML content', source: 'ghost-source' },
    'email-cta': { supported: true, builder: 'emailCta', description: 'Email-only CTA card', source: 'ghost-source' },

    // -------------------------------------------------------------------------
    // Editor-internal nodes (not for content generation)
    // -------------------------------------------------------------------------
    // 'at-link': editor-only for @ mention search
    // 'tk': "To Come" placeholder markers
    // 'zwnj': zero-width non-joiner for cursor positioning
};

// =============================================================================
// ELEMENT BUILDERS - Basic Text
// =============================================================================

/**
 * Create a text node
 * @param {string} content - The text content
 * @param {number} format - 0=plain, 1=bold, 2=italic, 3=bold+italic, 8=strikethrough, 16=underline
 */
function text(content, format = 0) {
    return {
        detail: 0,
        format: format,
        mode: "normal",
        style: "",
        text: content,
        type: "extended-text",
        version: 1
    };
}

/**
 * Create a paragraph node
 */
function paragraph(...children) {
    const nodes = children.map(child =>
        typeof child === 'string' ? text(child) : child
    );
    return {
        children: nodes,
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1
    };
}

/**
 * Create a heading node
 * @param {number} level - 1-6 for h1-h6
 * @param {string|object} content - Text content or text node
 */
function heading(level, content) {
    return {
        children: [typeof content === 'string' ? text(content) : content],
        direction: "ltr",
        format: "",
        indent: 0,
        tag: `h${level}`,
        type: "extended-heading",
        version: 1
    };
}

/**
 * Create a blockquote node
 */
function blockquote(content) {
    return {
        children: [typeof content === 'string' ? text(content) : content],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "extended-quote",
        version: 1
    };
}

/**
 * Create a link node (inline, use within paragraph children)
 */
function link(url, linkText) {
    return {
        children: [text(linkText)],
        direction: "ltr",
        format: "",
        indent: 0,
        rel: "noopener",
        target: null,
        title: "",
        type: "link",
        url: url,
        version: 1
    };
}

/**
 * Create a horizontal rule
 */
function hr() {
    return {
        type: "horizontalrule",
        version: 1
    };
}

// =============================================================================
// ELEMENT BUILDERS - Lists (@lexical/list)
// =============================================================================

/**
 * Create a list node
 * @param {string} listType - 'bullet' | 'number' | 'check'
 * @param {object[]} items - Array of listitem nodes
 * @param {number} start - Starting number for ordered lists (default: 1)
 */
function list(listType, items, start = 1) {
    const tag = listType === 'number' ? 'ol' : 'ul';
    return {
        children: items,
        direction: "ltr",
        format: "",
        indent: 0,
        listType: listType,
        start: start,
        tag: tag,
        type: "list",
        version: 1
    };
}

/**
 * Create a list item node
 * @param {object[]} children - Child nodes (usually paragraph or text nodes)
 * @param {object} options - Optional settings
 * @param {number} options.value - Item value/number
 * @param {boolean} options.checked - For checkbox lists, whether checked
 */
function listitem(children, options = {}) {
    return {
        children: children,
        direction: "ltr",
        format: "",
        indent: 0,
        type: "listitem",
        version: 1,
        value: options.value || 1,
        checked: options.checked
    };
}

// =============================================================================
// ELEMENT BUILDERS - Containers
// =============================================================================

/**
 * Create an aside node (semantic container)
 * @param {object[]} children - Child nodes
 */
function aside(children) {
    return {
        children: children,
        direction: "ltr",
        format: "",
        indent: 0,
        type: "aside",
        version: 1
    };
}

// =============================================================================
// ELEMENT BUILDERS - Cards (Content)
// =============================================================================

/**
 * Create an image card
 * Source: kg-default-nodes/lib/nodes/image/ImageNode.js
 */
function image(src, options = {}) {
    return {
        type: "image",
        version: 1,
        src: src,
        width: options.width || null,
        height: options.height || null,
        title: options.title || "",
        alt: options.alt || "",
        caption: options.caption || "",
        cardWidth: options.cardWidth || "regular",
        href: options.href || ""
    };
}

/**
 * Create a gallery card
 * Source: kg-default-nodes/lib/nodes/gallery/GalleryNode.js
 * Properties: images (array), caption
 * @param {object[]} images - Array of image objects with src, alt, caption, width, height, fileName, row
 * @param {string} caption - Gallery caption HTML
 */
function gallery(images, caption = "") {
    return {
        type: "gallery",
        version: 1,
        images: images.map((img, index) => ({
            src: img.src || "",
            alt: img.alt || "",
            caption: img.caption || "",
            width: img.width || null,
            height: img.height || null,
            fileName: img.fileName || "",
            row: img.row !== undefined ? img.row : Math.floor(index / 3)
        })),
        caption: caption
    };
}

/**
 * Create a video card
 * Source: kg-default-nodes/lib/nodes/video/VideoNode.js
 */
function video(src, options = {}) {
    return {
        type: "video",
        version: 1,
        src: src,
        caption: options.caption || "",
        fileName: options.fileName || "",
        mimeType: options.mimeType || "video/mp4",
        width: options.width || null,
        height: options.height || null,
        duration: options.duration || 0,
        thumbnailSrc: options.thumbnailSrc || "",
        customThumbnailSrc: options.customThumbnailSrc || "",
        thumbnailWidth: options.thumbnailWidth || null,
        thumbnailHeight: options.thumbnailHeight || null,
        cardWidth: options.cardWidth || "regular",
        loop: options.loop || false
    };
}

/**
 * Create an audio card
 * Source: kg-default-nodes/lib/nodes/audio/AudioNode.js
 */
function audio(src, title, options = {}) {
    return {
        type: "audio",
        version: 1,
        src: src,
        title: title,
        duration: options.duration || 0,
        mimeType: options.mimeType || "audio/mpeg",
        thumbnailSrc: options.thumbnailSrc || ""
    };
}

/**
 * Create a file download card
 * Source: kg-default-nodes/lib/nodes/file/FileNode.js
 */
function file(src, fileName, options = {}) {
    return {
        type: "file",
        src: src,
        fileTitle: options.fileTitle || fileName.replace(/\.[^/.]+$/, ""),
        fileCaption: options.fileCaption || "",
        fileName: fileName,
        fileSize: options.fileSize || 0
    };
}

/**
 * Create an embed card (YouTube, etc.)
 * Source: kg-default-nodes/lib/nodes/embed/EmbedNode.js
 */
function embed(url, metadata = {}, caption = "") {
    return {
        type: "embed",
        version: 1,
        url: url,
        embedType: metadata.type || "video",
        html: metadata.html || "",
        metadata: {
            title: metadata.title || "",
            author_name: metadata.author_name || "",
            author_url: metadata.author_url || "",
            type: metadata.type || "video",
            height: metadata.height || 150,
            width: metadata.width || 200,
            version: "1.0",
            provider_name: metadata.provider_name || "",
            provider_url: metadata.provider_url || "",
            thumbnail_height: metadata.thumbnail_height || null,
            thumbnail_width: metadata.thumbnail_width || null,
            thumbnail_url: metadata.thumbnail_url || "",
            html: metadata.html || ""
        },
        caption: caption
    };
}

/**
 * Create a bookmark card (link preview)
 * Source: kg-default-nodes/lib/nodes/bookmark/BookmarkNode.js
 */
function bookmark(url, metadata = {}, caption = "") {
    return {
        type: "bookmark",
        version: 1,
        url: url,
        metadata: {
            icon: metadata.icon || "",
            title: metadata.title || "",
            description: metadata.description || "",
            author: metadata.author || "",
            publisher: metadata.publisher || "",
            thumbnail: metadata.thumbnail || ""
        },
        caption: caption
    };
}

// =============================================================================
// ELEMENT BUILDERS - Cards (Interactive/CTA)
// =============================================================================

/**
 * Create a button card
 * Source: kg-default-nodes/lib/nodes/button/ButtonNode.js
 */
function button(buttonText, buttonUrl = "", alignment = "center") {
    return {
        type: "button",
        version: 1,
        buttonText: buttonText,
        alignment: alignment,
        buttonUrl: buttonUrl
    };
}

/**
 * Create a callout card
 * Source: kg-default-nodes/lib/nodes/callout/CalloutNode.js
 * Properties: backgroundColor ('grey'|'white'|'blue'|'green'|'yellow'|'red'|'pink'|'purple'|'accent'),
 *             calloutEmoji, calloutText (HTML)
 */
function callout(emoji, htmlContent, backgroundColor = "grey") {
    return {
        type: "callout",
        version: 1,
        backgroundColor: backgroundColor,
        calloutEmoji: emoji,
        calloutText: htmlContent
    };
}

/**
 * Create a call-to-action card
 * Source: kg-default-nodes/lib/nodes/call-to-action/CallToActionNode.js
 */
function callToAction(options = {}) {
    const wrapParagraph = (text) => text?.includes('<') ? text
        : `<p dir="ltr"><span style="white-space: pre-wrap;">${text || ''}</span></p>`;

    return {
        type: "call-to-action",
        version: 1,
        layout: options.layout || "minimal",
        alignment: options.alignment || "left",
        textValue: wrapParagraph(options.text),
        showButton: options.showButton !== false,
        showDividers: options.showDividers !== false,
        buttonText: options.buttonText || "",
        buttonUrl: options.buttonUrl || "",
        buttonColor: options.buttonColor || "#000000",
        buttonTextColor: options.buttonTextColor || "#ffffff",
        hasSponsorLabel: !!options.title,
        sponsorLabel: wrapParagraph(options.title),
        backgroundColor: options.backgroundColor || "grey",
        linkColor: options.linkColor || "text",
        imageUrl: options.imageUrl || "",
        imageWidth: options.imageWidth || null,
        imageHeight: options.imageHeight || null,
        visibility: options.visibility || {
            web: { nonMember: true, memberSegment: "status:free,status:-free" },
            email: { memberSegment: "status:free,status:-free" }
        }
    };
}

/**
 * Create a toggle (collapsible) card
 * Source: kg-default-nodes/lib/nodes/toggle/ToggleNode.js
 * Properties: heading, content (both HTML)
 */
function toggle(headingText, contentHtml) {
    const wrapSpan = (text) => text?.includes('<') ? text
        : `<span style="white-space: pre-wrap;">${text}</span>`;
    return {
        type: "toggle",
        version: 1,
        heading: wrapSpan(headingText),
        content: contentHtml
    };
}

/**
 * Create a product card
 * Source: kg-default-nodes/lib/nodes/product/ProductNode.js
 */
function product(options = {}) {
    const wrapSpan = (text) => text?.includes('<') ? text
        : `<span style="white-space: pre-wrap;">${text || ''}</span>`;
    return {
        type: "product",
        version: 1,
        productImageSrc: options.imageSrc || "",
        productImageWidth: options.imageWidth || null,
        productImageHeight: options.imageHeight || null,
        productTitle: wrapSpan(options.title),
        productDescription: options.description || "",
        productRatingEnabled: options.ratingEnabled || false,
        productStarRating: options.starRating || 5,
        productButtonEnabled: options.buttonEnabled !== false,
        productButton: options.buttonText || "",
        productUrl: options.buttonUrl || ""
    };
}

/**
 * Create a header card
 * Source: kg-default-nodes/lib/nodes/header/HeaderNode.js
 */
function header(options = {}) {
    const wrapSpan = (text) => text?.includes('<') ? text
        : `<span style="white-space: pre-wrap;">${text || ''}</span>`;

    return {
        type: "header",
        version: 2,
        size: options.size || "small",
        style: options.style || "dark",
        buttonEnabled: options.buttonEnabled || false,
        buttonUrl: options.buttonUrl || "",
        buttonText: options.buttonText || "",
        header: wrapSpan(options.header),
        subheader: wrapSpan(options.subheader),
        backgroundImageSrc: options.backgroundImageSrc || "",
        accentColor: options.accentColor || "#c46a5a",
        alignment: options.alignment || "center",
        backgroundColor: options.backgroundColor || "#000000",
        backgroundImageWidth: options.backgroundImageWidth || null,
        backgroundImageHeight: options.backgroundImageHeight || null,
        backgroundSize: "cover",
        textColor: options.textColor || "#FFFFFF",
        buttonColor: options.buttonColor || "#ffffff",
        buttonTextColor: options.buttonTextColor || "#000000",
        layout: options.layout || "regular",
        swapped: options.swapped || false
    };
}

/**
 * Create a signup form card
 * Source: kg-default-nodes/lib/nodes/signup/SignupNode.js
 */
function signup(options = {}) {
    const wrapSpan = (text) => text?.includes('<') ? text
        : `<span style="white-space: pre-wrap;">${text || ''}</span>`;

    return {
        type: "signup",
        version: 1,
        alignment: options.alignment || "left",
        backgroundColor: options.backgroundColor || "#F0F0F0",
        backgroundImageSrc: options.backgroundImageSrc || "",
        backgroundSize: "cover",
        textColor: options.textColor || "#000000",
        buttonColor: options.buttonColor || "accent",
        buttonTextColor: options.buttonTextColor || "#FFFFFF",
        buttonText: options.buttonText || "Subscribe",
        disclaimer: wrapSpan(options.disclaimer || "No spam. Unsubscribe anytime."),
        header: wrapSpan(options.header || "Sign up for our newsletter"),
        labels: options.labels || [],
        layout: options.layout || "regular",
        subheader: wrapSpan(options.subheader || ""),
        successMessage: options.successMessage || "Email sent! Check your inbox to complete your signup.",
        swapped: options.swapped || false
    };
}

// =============================================================================
// ELEMENT BUILDERS - Cards (Membership/Paywall)
// =============================================================================

/**
 * Create a paywall divider card
 * Source: kg-default-nodes/lib/nodes/paywall/PaywallNode.js
 * Properties: none (just a marker)
 *
 * Content below this card is only visible to members with appropriate access.
 */
function paywall() {
    return {
        type: "paywall",
        version: 1
    };
}

// =============================================================================
// ELEMENT BUILDERS - Cards (Code/Technical)
// =============================================================================

/**
 * Create a code block card
 * Source: kg-default-nodes/lib/nodes/codeblock/CodeBlockNode.js
 * Properties: code, language, caption
 */
function codeblock(code, language = "", caption = "") {
    return {
        type: "codeblock",
        version: 1,
        code: code,
        language: language,
        caption: caption
    };
}

/**
 * Create a raw HTML card
 * Source: kg-default-nodes/lib/nodes/html/HtmlNode.js
 * Properties: html, visibility
 */
function html(htmlContent, visibility = null) {
    const node = {
        type: "html",
        version: 1,
        html: htmlContent
    };
    if (visibility) {
        node.visibility = visibility;
    } else {
        node.visibility = {
            web: { nonMember: true, memberSegment: "status:free,status:-free" },
            email: { memberSegment: "status:free,status:-free" }
        };
    }
    return node;
}

/**
 * Create a markdown card
 * Source: kg-default-nodes/lib/nodes/markdown/MarkdownNode.js
 * Properties: markdown
 */
function markdown(markdownContent) {
    return {
        type: "markdown",
        version: 1,
        markdown: markdownContent
    };
}

// =============================================================================
// ELEMENT BUILDERS - Cards (Email-only)
// =============================================================================

/**
 * Create an email-only HTML content card
 * Source: kg-default-nodes/lib/nodes/email/EmailNode.js
 * Properties: html
 *
 * This content only appears in email newsletters, not on the web.
 */
function email(htmlContent) {
    return {
        type: "email",
        version: 1,
        html: htmlContent
    };
}

/**
 * Create an email-only CTA card
 * Source: kg-default-nodes/lib/nodes/email-cta/EmailCtaNode.js
 * Properties: alignment, buttonText, buttonUrl, html, segment, showButton, showDividers
 *
 * This CTA only appears in email newsletters, not on the web.
 */
function emailCta(options = {}) {
    return {
        type: "email-cta",
        version: 1,
        alignment: options.alignment || "left",
        buttonText: options.buttonText || "",
        buttonUrl: options.buttonUrl || "",
        html: options.html || "",
        segment: options.segment || "status:free",
        showButton: options.showButton || false,
        showDividers: options.showDividers !== false
    };
}

// =============================================================================
// DOCUMENT WRAPPER
// =============================================================================

/**
 * Wrap nodes in a Lexical document structure
 */
function document(...nodes) {
    return {
        root: {
            children: nodes,
            direction: "ltr",
            format: "",
            indent: 0,
            type: "root",
            version: 1
        }
    };
}

// =============================================================================
// CAPABILITY CHECKING
// =============================================================================

/**
 * Check if all required elements are supported
 * @param {string[]} needed - Array of element type names
 * @returns {{ supported: boolean, missing: string[], available: string[] }}
 */
function checkCapabilities(needed) {
    const missing = [];
    const available = [];

    for (const element of needed) {
        if (ELEMENT_REGISTRY[element]?.supported) {
            available.push(element);
        } else {
            missing.push(element);
        }
    }

    return {
        supported: missing.length === 0,
        missing,
        available
    };
}

/**
 * Get a human-readable capability report
 */
function getCapabilityReport() {
    const supported = [];
    const unsupported = [];

    for (const [name, info] of Object.entries(ELEMENT_REGISTRY)) {
        if (info.supported) {
            supported.push(`  ✓ ${name}: ${info.description}`);
        } else {
            unsupported.push(`  ✗ ${name}: ${info.description}`);
        }
    }

    return {
        supported,
        unsupported,
        summary: `${supported.length} supported, ${unsupported.length} not yet learned`
    };
}

// =============================================================================
// VISIBILITY HELPERS
// =============================================================================

/** All members segment string */
const ALL_MEMBERS = "status:free,status:-free";
/** Paid members only segment string */
const PAID_MEMBERS = "status:-free";
/** Free members only segment string */
const FREE_MEMBERS = "status:free";

/**
 * Create a visibility object
 * @param {object} options
 * @param {boolean} options.webNonMember - Show to non-members on web (default: true)
 * @param {string} options.webSegment - Member segment for web (default: ALL_MEMBERS)
 * @param {string} options.emailSegment - Member segment for email (default: ALL_MEMBERS)
 */
function visibility(options = {}) {
    return {
        web: {
            nonMember: options.webNonMember !== false,
            memberSegment: options.webSegment || ALL_MEMBERS
        },
        email: {
            memberSegment: options.emailSegment || ALL_MEMBERS
        }
    };
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
    // Registry
    ELEMENT_REGISTRY,

    // Builders - Basic
    text,
    paragraph,
    heading,
    blockquote,
    link,
    hr,

    // Builders - Lists
    list,
    listitem,

    // Builders - Containers
    aside,

    // Builders - Cards (Content)
    image,
    gallery,
    video,
    audio,
    file,
    embed,
    bookmark,

    // Builders - Cards (Interactive)
    button,
    callout,
    callToAction,
    toggle,
    product,
    header,
    signup,

    // Builders - Cards (Membership)
    paywall,

    // Builders - Cards (Code/Technical)
    codeblock,
    html,
    markdown,

    // Builders - Cards (Email-only)
    email,
    emailCta,

    // Document wrapper
    document,

    // Capability checking
    checkCapabilities,
    getCapabilityReport,

    // Visibility helpers
    visibility,
    ALL_MEMBERS,
    PAID_MEMBERS,
    FREE_MEMBERS
};
