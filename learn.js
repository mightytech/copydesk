#!/usr/bin/env node
/**
 * Learn New Lexical Elements
 *
 * Fetches a Ghost post and identifies element types that aren't in the library.
 * Outputs the JSON structure so it can be added to lexical-elements.js
 *
 * Usage:
 *   node learn.js <post-id>
 *   node learn.js <post-id> --save  # Auto-save to learned-elements.json
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const { ELEMENT_REGISTRY } = require('./lib/lexical-elements');

const GHOST_URL = process.env.GHOST_URL || 'https://ghost.mightytechnologies.net';
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;
const LEARNED_FILE = path.join(__dirname, 'learned-elements.json');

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

function fetchPost(postId) {
    return new Promise((resolve, reject) => {
        const token = generateToken(GHOST_ADMIN_KEY);
        const url = new URL(`/ghost/api/admin/posts/${postId}/?formats=lexical`, GHOST_URL);
        const isHttps = url.protocol === 'https:';
        const transport = isHttps ? https : http;

        const options = {
            hostname: url.hostname,
            port: url.port || (isHttps ? 443 : 80),
            path: url.pathname + url.search,
            method: 'GET',
            headers: {
                'Authorization': `Ghost ${token}`,
                'Accept-Version': 'v5.0'
            }
        };

        const req = transport.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(new Error(`Failed to parse: ${data}`));
                }
            });
        });

        req.on('error', reject);
        req.end();
    });
}

// =============================================================================
// ELEMENT ANALYSIS
// =============================================================================

/**
 * Map Lexical node types to our registry names
 */
function mapNodeType(node) {
    switch (node.type) {
        case 'paragraph': return 'paragraph';
        case 'extended-heading': return 'heading';
        case 'extended-quote': return 'blockquote';
        case 'extended-text': return null; // Not a block-level element
        case 'horizontalrule': return 'horizontalrule';
        case 'link': return 'link';
        case 'callout': return 'callout';
        case 'image': return 'image';
        case 'gallery': return 'gallery';
        case 'bookmark': return 'bookmark';
        case 'button': return 'button';
        case 'toggle': return 'toggle';
        case 'video': return 'video';
        case 'audio': return 'audio';
        case 'file': return 'file';
        case 'product': return 'product';
        case 'html': return 'html';
        case 'list': return 'list';
        case 'listitem': return null; // Part of list
        case 'codeblock': return 'codeblock';
        default: return node.type; // Unknown type
    }
}

/**
 * Recursively find all element types in a Lexical document
 */
function findElementTypes(node, found = new Map()) {
    if (!node) return found;

    const elementType = mapNodeType(node);

    if (elementType && !found.has(elementType)) {
        // Store the first example of each type
        found.set(elementType, node);
    }

    // Recurse into children
    if (node.children && Array.isArray(node.children)) {
        for (const child of node.children) {
            findElementTypes(child, found);
        }
    }

    // Check root
    if (node.root) {
        findElementTypes(node.root, found);
    }

    return found;
}

/**
 * Check which elements are new (not in library)
 */
function findNewElements(foundElements) {
    const newElements = [];
    const knownElements = [];

    for (const [type, example] of foundElements) {
        if (ELEMENT_REGISTRY[type]?.supported) {
            knownElements.push(type);
        } else {
            newElements.push({ type, example });
        }
    }

    return { newElements, knownElements };
}

/**
 * Clean up an element example for display (remove unnecessary fields)
 */
function cleanExample(node) {
    const cleaned = { ...node };

    // Remove children for cleaner display (they're recursive)
    if (cleaned.children) {
        cleaned.children = `[${cleaned.children.length} child nodes]`;
    }

    return cleaned;
}

// =============================================================================
// LEARNING STORAGE
// =============================================================================

function loadLearned() {
    if (fs.existsSync(LEARNED_FILE)) {
        return JSON.parse(fs.readFileSync(LEARNED_FILE, 'utf-8'));
    }
    return { elements: {}, history: [] };
}

function saveLearned(learned) {
    fs.writeFileSync(LEARNED_FILE, JSON.stringify(learned, null, 2));
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
    const args = process.argv.slice(2);
    const postId = args.find(a => !a.startsWith('-'));
    const shouldSave = args.includes('--save') || args.includes('-s');

    if (!postId) {
        console.error('Usage: node learn.js <post-id>');
        console.error('       node learn.js <post-id> --save');
        process.exit(1);
    }

    if (!GHOST_ADMIN_KEY) {
        console.error('GHOST_ADMIN_KEY environment variable required');
        process.exit(1);
    }

    try {
        console.log('Fetching post...\n');
        const response = await fetchPost(postId);
        const post = response.posts[0];

        console.log(`=== POST: ${post.title} ===\n`);

        if (!post.lexical) {
            console.error('Post has no Lexical content');
            process.exit(1);
        }

        const lexical = JSON.parse(post.lexical);
        const foundElements = findElementTypes(lexical);
        const { newElements, knownElements } = findNewElements(foundElements);

        console.log('Elements found in post:');
        console.log(`  Known: ${knownElements.join(', ') || 'none'}`);
        console.log(`  New:   ${newElements.map(e => e.type).join(', ') || 'none'}`);
        console.log('');

        if (newElements.length === 0) {
            console.log('No new element types found. Library already supports everything in this post.');
            return;
        }

        console.log('=== NEW ELEMENT STRUCTURES ===\n');

        for (const { type, example } of newElements) {
            console.log(`--- ${type} ---`);
            console.log(JSON.stringify(example, null, 2));
            console.log('');
        }

        if (shouldSave) {
            const learned = loadLearned();

            for (const { type, example } of newElements) {
                learned.elements[type] = {
                    example: example,
                    learnedFrom: postId,
                    learnedAt: new Date().toISOString()
                };
            }

            learned.history.push({
                postId,
                postTitle: post.title,
                date: new Date().toISOString(),
                newTypes: newElements.map(e => e.type)
            });

            saveLearned(learned);
            console.log(`Saved ${newElements.length} new element type(s) to ${LEARNED_FILE}`);
        } else {
            console.log('To save these structures, run with --save flag:');
            console.log(`  node learn.js ${postId} --save`);
        }

        console.log('');
        console.log('=== NEXT STEPS ===');
        console.log('1. Review the element structures above');
        console.log('2. Add builder functions to lib/lexical-elements.js');
        console.log('3. Update ELEMENT_REGISTRY to mark them as supported');
        console.log('4. Test with a new article that uses these elements');

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

main();
