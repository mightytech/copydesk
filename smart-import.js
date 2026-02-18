#!/usr/bin/env node
/**
 * Smart Ghost Import
 *
 * Imports articles to Ghost using native Lexical JSON (Option D).
 * Falls back to HTML (Option C) only if unknown element types are encountered.
 *
 * Usage:
 *   node smart-import.js <article-spec.json>
 *   node smart-import.js --check <article-spec.json>  # Just check, don't import
 *   node smart-import.js --capabilities              # Show what's supported
 *
 * Article Spec Format:
 * {
 *   "title": "Article Title",
 *   "slug": "article-slug",
 *   "elements": [
 *     { "type": "paragraph", "text": "..." },
 *     { "type": "heading", "level": 2, "text": "..." },
 *     { "type": "callout", "emoji": "✊", "color": "blue", "html": "<p>...</p>" },
 *     { "type": "image", "src": "...", "alt": "...", "caption": "..." },
 *     { "type": "list", "listType": "bullet", "items": ["...", "..."] },
 *     ...
 *   ]
 * }
 *
 * Updated: 2026-01-30 - Full Option D support with all 30 element types
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Import all builders from the element library
const lex = require('./lib/lexical-elements');

const GHOST_URL = process.env.GHOST_URL || 'https://ghost.mightytechnologies.net';
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

// =============================================================================
// ELEMENT DETECTION
// =============================================================================

/**
 * Analyze an article spec to determine what element types are needed
 */
function detectNeededElements(spec) {
    const needed = new Set();

    for (const element of spec.elements) {
        // Map spec types to registry types
        const typeMap = {
            'hr': 'horizontalrule',
            'cta': 'call-to-action',
            'call-to-action': 'call-to-action',
            'email-cta': 'email-cta',
        };

        const registryType = typeMap[element.type] || element.type;
        needed.add(registryType);

        // Check for inline formatting in paragraphs
        if (element.type === 'paragraph') {
            if (element.bold) needed.add('bold');
            if (element.italic) needed.add('italic');
            if (element.children) {
                for (const child of element.children) {
                    if (child.type === 'link') needed.add('link');
                    if (child.format === 1) needed.add('bold');
                    if (child.format === 2) needed.add('italic');
                }
            }
        }

        // List items are implicit with lists
        if (element.type === 'list') {
            needed.add('listitem');
        }
    }

    return Array.from(needed);
}

// =============================================================================
// OPTION D: LEXICAL JSON BUILDER
// =============================================================================

/**
 * Build a paragraph with optional inline formatting
 */
function buildParagraph(element) {
    if (element.children) {
        // Complex paragraph with mixed content
        const children = element.children.map(child => {
            if (child.type === 'text') {
                return lex.text(child.text, child.format || 0);
            } else if (child.type === 'link') {
                return lex.link(child.url, child.text);
            }
            return lex.text(child.text || '');
        });
        return lex.paragraph(...children);
    }
    // Simple text paragraph
    const format = element.bold ? 1 : element.italic ? 2 : 0;
    return lex.paragraph(lex.text(element.text, format));
}

/**
 * Build a list with items
 */
function buildList(element) {
    const listType = element.listType || 'bullet';
    const items = (element.items || []).map((item, index) => {
        // Items can be strings or objects
        if (typeof item === 'string') {
            return lex.listitem([lex.text(item)], { value: index + 1 });
        } else {
            // Object with text and optional checked property
            return lex.listitem(
                [lex.text(item.text)],
                { value: index + 1, checked: item.checked }
            );
        }
    });
    return lex.list(listType, items, element.start || 1);
}

/**
 * Convert article spec to Lexical JSON
 */
function buildLexicalDocument(spec) {
    const nodes = [];

    for (const element of spec.elements) {
        switch (element.type) {
            // --- Basic Text ---
            case 'paragraph':
                nodes.push(buildParagraph(element));
                break;

            case 'heading':
                nodes.push(lex.heading(element.level || 2, element.text));
                break;

            case 'blockquote':
                nodes.push(lex.blockquote(element.text));
                break;

            case 'hr':
            case 'horizontalrule':
                nodes.push(lex.hr());
                break;

            // --- Lists ---
            case 'list':
                nodes.push(buildList(element));
                break;

            // --- Containers ---
            case 'aside':
                // Aside contains child elements
                const asideChildren = (element.children || []).map(child => {
                    if (child.type === 'paragraph') {
                        return buildParagraph(child);
                    }
                    return lex.paragraph(child.text || '');
                });
                nodes.push(lex.aside(asideChildren));
                break;

            // --- Content Cards ---
            case 'image':
                nodes.push(lex.image(element.src, {
                    alt: element.alt,
                    caption: element.caption,
                    width: element.width,
                    height: element.height,
                    cardWidth: element.cardWidth,
                    href: element.href
                }));
                break;

            case 'gallery':
                nodes.push(lex.gallery(element.images || [], element.caption));
                break;

            case 'video':
                nodes.push(lex.video(element.src, {
                    caption: element.caption,
                    fileName: element.fileName,
                    width: element.width,
                    height: element.height,
                    duration: element.duration,
                    thumbnailSrc: element.thumbnailSrc,
                    customThumbnailSrc: element.customThumbnailSrc,
                    cardWidth: element.cardWidth,
                    loop: element.loop
                }));
                break;

            case 'audio':
                nodes.push(lex.audio(element.src, element.title, {
                    duration: element.duration,
                    mimeType: element.mimeType,
                    thumbnailSrc: element.thumbnailSrc
                }));
                break;

            case 'file':
                nodes.push(lex.file(element.src, element.fileName, {
                    fileTitle: element.fileTitle,
                    fileCaption: element.fileCaption,
                    fileSize: element.fileSize
                }));
                break;

            case 'embed':
                nodes.push(lex.embed(element.url, element.metadata || {}, element.caption));
                break;

            case 'bookmark':
                nodes.push(lex.bookmark(element.url, element.metadata || {}, element.caption));
                break;

            // --- Interactive Cards ---
            case 'button':
                nodes.push(lex.button(element.text, element.url, element.alignment));
                break;

            case 'callout':
                nodes.push(lex.callout(element.emoji, element.html, element.color || 'grey'));
                break;

            case 'cta':
            case 'call-to-action':
                nodes.push(lex.callToAction({
                    title: element.title,
                    text: element.text,
                    buttonText: element.buttonText,
                    buttonUrl: element.buttonUrl,
                    layout: element.layout,
                    alignment: element.alignment,
                    backgroundColor: element.backgroundColor,
                    showButton: element.showButton,
                    showDividers: element.showDividers
                }));
                break;

            case 'toggle':
                nodes.push(lex.toggle(element.heading, element.content));
                break;

            case 'product':
                nodes.push(lex.product({
                    title: element.title,
                    description: element.description,
                    imageSrc: element.imageSrc,
                    imageWidth: element.imageWidth,
                    imageHeight: element.imageHeight,
                    buttonText: element.buttonText,
                    buttonUrl: element.buttonUrl,
                    ratingEnabled: element.ratingEnabled,
                    starRating: element.starRating
                }));
                break;

            case 'header':
                nodes.push(lex.header({
                    header: element.header || element.text,
                    subheader: element.subheader,
                    size: element.size,
                    style: element.style,
                    layout: element.layout,
                    alignment: element.alignment,
                    backgroundColor: element.backgroundColor,
                    textColor: element.textColor,
                    buttonEnabled: element.buttonEnabled,
                    buttonText: element.buttonText,
                    buttonUrl: element.buttonUrl,
                    backgroundImageSrc: element.backgroundImageSrc
                }));
                break;

            case 'signup':
                nodes.push(lex.signup({
                    header: element.header,
                    subheader: element.subheader,
                    buttonText: element.buttonText,
                    disclaimer: element.disclaimer,
                    layout: element.layout,
                    alignment: element.alignment,
                    backgroundColor: element.backgroundColor,
                    labels: element.labels
                }));
                break;

            // --- Membership ---
            case 'paywall':
                nodes.push(lex.paywall());
                break;

            // --- Code/Technical ---
            case 'codeblock':
                nodes.push(lex.codeblock(element.code, element.language, element.caption));
                break;

            case 'html':
                nodes.push(lex.html(element.html, element.visibility));
                break;

            case 'markdown':
                nodes.push(lex.markdown(element.markdown || element.content));
                break;

            // --- Email-only ---
            case 'email':
                nodes.push(lex.email(element.html));
                break;

            case 'email-cta':
                nodes.push(lex.emailCta({
                    html: element.html,
                    buttonText: element.buttonText,
                    buttonUrl: element.buttonUrl,
                    alignment: element.alignment,
                    segment: element.segment,
                    showButton: element.showButton,
                    showDividers: element.showDividers
                }));
                break;

            default:
                console.warn(`Warning: Unknown element type '${element.type}' - skipping`);
        }
    }

    return lex.document(...nodes);
}

// =============================================================================
// OPTION C: HTML BUILDER (Fallback)
// =============================================================================

/**
 * Convert article spec to HTML (for Option C fallback)
 * This should rarely be needed now that all elements are supported.
 */
function buildHtml(spec) {
    const parts = [];

    for (const element of spec.elements) {
        switch (element.type) {
            case 'paragraph':
                if (element.children) {
                    const inner = element.children.map(child => {
                        if (child.type === 'link') {
                            return `<a href="${child.url}">${child.text}</a>`;
                        }
                        let t = child.text;
                        if (child.format === 1) t = `<strong>${t}</strong>`;
                        if (child.format === 2) t = `<em>${t}</em>`;
                        return t;
                    }).join('');
                    parts.push(`<p>${inner}</p>`);
                } else {
                    let t = element.text;
                    if (element.bold) t = `<strong>${t}</strong>`;
                    if (element.italic) t = `<em>${t}</em>`;
                    parts.push(`<p>${t}</p>`);
                }
                break;

            case 'heading':
                const level = element.level || 2;
                parts.push(`<h${level}>${element.text}</h${level}>`);
                break;

            case 'blockquote':
                parts.push(`<blockquote>${element.text}</blockquote>`);
                break;

            case 'hr':
                parts.push('<hr>');
                break;

            case 'list':
                const tag = element.listType === 'number' ? 'ol' : 'ul';
                const items = (element.items || []).map(item => {
                    const text = typeof item === 'string' ? item : item.text;
                    return `<li>${text}</li>`;
                }).join('');
                parts.push(`<${tag}>${items}</${tag}>`);
                break;

            case 'image':
                parts.push(`<figure><img src="${element.src}" alt="${element.alt || ''}">`);
                if (element.caption) parts.push(`<figcaption>${element.caption}</figcaption>`);
                parts.push('</figure>');
                break;

            case 'callout':
                parts.push(`<!-- CALLOUT: ${element.emoji} (${element.color || 'grey'}) -->`);
                parts.push(`<div style="background: #f0f0f0; padding: 1em; margin: 1em 0; border-left: 4px solid ${element.color === 'blue' ? '#3b82f6' : '#6b7280'};">`);
                parts.push(`<p><strong>${element.emoji}</strong></p>`);
                parts.push(element.html);
                parts.push('</div>');
                break;

            default:
                parts.push(`<!-- ${element.type.toUpperCase()}: See Ghost editor to add -->`);
                parts.push(`<p><em>[Add ${element.type} card in Ghost editor]</em></p>`);
        }
    }

    return parts.join('\n\n');
}

// =============================================================================
// GHOST API
// =============================================================================

function generateToken(key) {
    const [id, secret] = key.split(':');
    const header = { alg: 'HS256', typ: 'JWT', kid: id };
    const now = Math.floor(Date.now() / 1000);
    const payload = { iat: now, exp: now + 300, aud: '/admin/' };

    const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signatureInput = `${headerB64}.${payloadB64}`;
    const signature = crypto
        .createHmac('sha256', Buffer.from(secret, 'hex'))
        .update(signatureInput)
        .digest('base64url');

    return `${signatureInput}.${signature}`;
}

function ghostRequest(method, endpoint, data) {
    return new Promise((resolve, reject) => {
        const token = generateToken(GHOST_ADMIN_KEY);
        const url = new URL(`/ghost/api/admin${endpoint}`, GHOST_URL);
        const isHttps = url.protocol === 'https:';
        const transport = isHttps ? https : http;

        const body = data ? JSON.stringify(data) : null;

        const options = {
            hostname: url.hostname,
            port: url.port || (isHttps ? 443 : 80),
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Authorization': `Ghost ${token}`,
                'Content-Type': 'application/json',
                'Accept-Version': 'v5.0'
            }
        };

        if (body) {
            options.headers['Content-Length'] = Buffer.byteLength(body);
        }

        const req = transport.request(options, (res) => {
            let responseData = '';
            res.on('data', chunk => responseData += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(responseData);
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve(json);
                    } else {
                        reject(new Error(`API error ${res.statusCode}: ${JSON.stringify(json.errors || json, null, 2)}`));
                    }
                } catch (e) {
                    reject(new Error(`Failed to parse response: ${responseData}`));
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(body);
        req.end();
    });
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
    const args = process.argv.slice(2);

    // Show capabilities
    if (args.includes('--capabilities') || args.includes('-c')) {
        const report = lex.getCapabilityReport();
        console.log('=== LEXICAL ELEMENT LIBRARY ===\n');
        console.log('Supported:');
        report.supported.forEach(s => console.log(s));
        console.log('\nNot yet learned:');
        if (report.unsupported.length === 0) {
            console.log('  (none - all elements supported!)');
        } else {
            report.unsupported.forEach(s => console.log(s));
        }
        console.log(`\n${report.summary}`);
        console.log('\nTo learn new elements: node learn.js <post-id>');
        return;
    }

    // Find the spec file
    const specFile = args.find(a => !a.startsWith('-'));
    const checkOnly = args.includes('--check');

    if (!specFile) {
        console.error('Usage: node smart-import.js <article-spec.json>');
        console.error('       node smart-import.js --check <article-spec.json>');
        console.error('       node smart-import.js --capabilities');
        process.exit(1);
    }

    // Load spec
    const specPath = path.resolve(specFile);
    if (!fs.existsSync(specPath)) {
        console.error(`File not found: ${specPath}`);
        process.exit(1);
    }

    const spec = JSON.parse(fs.readFileSync(specPath, 'utf-8'));

    // Detect needed elements
    const needed = detectNeededElements(spec);
    const { supported, missing, available } = lex.checkCapabilities(needed);

    console.log('=== ARTICLE ANALYSIS ===\n');
    console.log(`Title: ${spec.title}`);
    console.log(`Elements needed: ${needed.join(', ')}`);
    console.log('');

    if (supported) {
        console.log('✓ All elements supported - using Option D (native Lexical JSON)');
    } else {
        console.log('✗ Some elements not in library - using Option C (HTML fallback)');
        console.log(`  Missing: ${missing.join(', ')}`);
        console.log('');
        console.log('After importing, add the missing elements in Ghost editor, then run:');
        console.log('  node learn.js <post-id>');
    }
    console.log('');

    if (checkOnly) {
        console.log('(Check only - not importing)');
        return;
    }

    // Check for API key
    if (!GHOST_ADMIN_KEY) {
        console.error('GHOST_ADMIN_KEY environment variable required');
        process.exit(1);
    }

    // Import using appropriate method
    try {
        let response;

        if (supported) {
            // Option D: Native Lexical JSON
            const lexicalDoc = buildLexicalDocument(spec);
            response = await ghostRequest('POST', '/posts/', {
                posts: [{
                    title: spec.title,
                    slug: spec.slug,
                    lexical: JSON.stringify(lexicalDoc),
                    status: 'draft'
                }]
            });
        } else {
            // Option C: HTML with placeholders
            const html = buildHtml(spec);
            response = await ghostRequest('POST', '/posts/?source=html', {
                posts: [{
                    title: spec.title,
                    slug: spec.slug,
                    html: html,
                    status: 'draft'
                }]
            });
        }

        const post = response.posts[0];
        console.log('Success! Draft created.');
        console.log(`Edit: ${GHOST_URL}/ghost/#/editor/post/${post.id}`);
        console.log(`Preview: ${post.url}?preview=true`);
        console.log('');
        console.log(`Post ID: ${post.id}`);

        if (!supported) {
            console.log('');
            console.log('=== NEXT STEPS ===');
            console.log('1. Open the post in Ghost editor');
            console.log('2. Replace placeholders with actual cards:');
            missing.forEach(m => console.log(`   - Add ${m} card(s)`));
            console.log('3. Run: node learn.js ' + post.id);
        }

    } catch (error) {
        console.error('Failed to create post:', error.message);
        process.exit(1);
    }
}

main();
