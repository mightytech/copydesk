#!/usr/bin/env node
/**
 * Test Lexical Element Library
 *
 * Creates a post using as many Lexical elements as possible,
 * posts it to Ghost, fetches it back, and verifies it saved correctly.
 *
 * Usage: node test-lexical-library.js
 *
 * Requires: GHOST_URL and GHOST_ADMIN_KEY environment variables
 */

const crypto = require('crypto');
const lex = require('./lib/lexical-elements.js');

// =============================================================================
// Configuration
// =============================================================================

const GHOST_URL = process.env.GHOST_URL;
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

if (!GHOST_URL || !GHOST_ADMIN_KEY) {
    console.error('GHOST_URL and GHOST_ADMIN_KEY environment variables required');
    console.error('Run: export $(cat .env | grep -v "^#" | xargs)');
    process.exit(1);
}

// =============================================================================
// Ghost API helpers
// =============================================================================

function createJWT() {
    const [id, secret] = GHOST_ADMIN_KEY.split(':');

    const header = Buffer.from(JSON.stringify({
        alg: 'HS256',
        typ: 'JWT',
        kid: id
    })).toString('base64url');

    const now = Math.floor(Date.now() / 1000);
    const payload = Buffer.from(JSON.stringify({
        iat: now,
        exp: now + 300,
        aud: '/admin/'
    })).toString('base64url');

    const signature = crypto
        .createHmac('sha256', Buffer.from(secret, 'hex'))
        .update(`${header}.${payload}`)
        .digest('base64url');

    return `${header}.${payload}.${signature}`;
}

async function createPost(title, lexicalContent) {
    const token = createJWT();
    const url = `${GHOST_URL}/ghost/api/admin/posts/?formats=lexical`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Ghost ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            posts: [{
                title: title,
                lexical: JSON.stringify(lexicalContent),
                status: 'draft'
            }]
        })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to create post: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.posts[0];
}

async function fetchPost(postId) {
    const token = createJWT();
    const url = `${GHOST_URL}/ghost/api/admin/posts/${postId}/?formats=lexical`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Ghost ${token}`
        }
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to fetch post: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.posts[0];
}

// =============================================================================
// Build test document
// =============================================================================

function buildTestDocument() {
    // Placeholder URLs
    const PLACEHOLDER_IMAGE = 'https://picsum.photos/800/600';
    const PLACEHOLDER_IMAGE_2 = 'https://picsum.photos/800/400';
    const PLACEHOLDER_IMAGE_3 = 'https://picsum.photos/600/600';

    // Build a document with many element types
    const doc = lex.document(
        // 1. Basic paragraph
        lex.paragraph('This is a test post to verify all Lexical elements work correctly.'),

        // 2. Heading levels
        lex.heading(2, 'Heading Level 2'),
        lex.paragraph('Text after an H2 heading.'),

        lex.heading(3, 'Heading Level 3'),
        lex.paragraph('Text after an H3 heading.'),

        // 3. Text formatting in a paragraph
        lex.paragraph(
            lex.text('This paragraph has '),
            lex.text('bold text', 1),
            lex.text(', '),
            lex.text('italic text', 2),
            lex.text(', and '),
            lex.text('bold italic text', 3),
            lex.text('.')
        ),

        // 4. Paragraph with link
        lex.paragraph(
            lex.text('This paragraph contains '),
            lex.link('https://example.com', 'a link to example.com'),
            lex.text(' in the middle.')
        ),

        // 5. Blockquote
        lex.blockquote('This is a blockquote. It should appear styled differently from regular paragraphs.'),

        // 6. Horizontal rule
        lex.paragraph('Text before a horizontal rule.'),
        lex.hr(),
        lex.paragraph('Text after a horizontal rule.'),

        // 7. Bullet list
        lex.heading(3, 'Bullet List'),
        lex.list('bullet', [
            lex.listitem([lex.text('First bullet item')]),
            lex.listitem([lex.text('Second bullet item')]),
            lex.listitem([lex.text('Third bullet item')])
        ]),

        // 8. Numbered list
        lex.heading(3, 'Numbered List'),
        lex.list('number', [
            lex.listitem([lex.text('First numbered item')], { value: 1 }),
            lex.listitem([lex.text('Second numbered item')], { value: 2 }),
            lex.listitem([lex.text('Third numbered item')], { value: 3 })
        ]),

        // 9. Image card
        lex.heading(2, 'Image Card'),
        lex.image(PLACEHOLDER_IMAGE, {
            alt: 'A placeholder image',
            caption: '<span style="white-space: pre-wrap;">This is an image caption</span>',
            cardWidth: 'regular'
        }),

        // 10. Gallery card
        lex.heading(2, 'Gallery Card'),
        lex.gallery([
            { src: PLACEHOLDER_IMAGE, alt: 'Gallery image 1' },
            { src: PLACEHOLDER_IMAGE_2, alt: 'Gallery image 2' },
            { src: PLACEHOLDER_IMAGE_3, alt: 'Gallery image 3' }
        ], '<span style="white-space: pre-wrap;">Gallery caption</span>'),

        // 11. Callout cards (different colors)
        lex.heading(2, 'Callout Cards'),
        lex.callout('💡', '<p>This is a grey callout (default).</p>', 'grey'),
        lex.callout('🔵', '<p>This is a blue callout.</p>', 'blue'),
        lex.callout('🟢', '<p>This is a green callout.</p>', 'green'),
        lex.callout('🟡', '<p>This is a yellow callout.</p>', 'yellow'),
        lex.callout('🔴', '<p>This is a red callout.</p>', 'red'),

        // 12. Button card
        lex.heading(2, 'Button Card'),
        lex.button('Click Me', 'https://example.com', 'center'),

        // 13. Toggle card
        lex.heading(2, 'Toggle Card'),
        lex.toggle('Click to expand this toggle', '<p>This is the hidden content inside the toggle. It can contain <strong>formatted text</strong> and other elements.</p>'),

        // 14. Bookmark card
        lex.heading(2, 'Bookmark Card'),
        lex.bookmark('https://ghost.org', {
            title: 'Ghost: The Creator Economy Platform',
            description: 'The world\'s most popular modern publishing platform for creating a new media platform.',
            icon: 'https://ghost.org/favicon.ico',
            publisher: 'Ghost',
            thumbnail: 'https://ghost.org/images/meta/ghost.png'
        }),

        // 15. Code block
        lex.heading(2, 'Code Block'),
        lex.codeblock(
            'function hello() {\n    console.log("Hello, world!");\n}\n\nhello();',
            'javascript',
            'A simple JavaScript function'
        ),

        // 16. HTML card
        lex.heading(2, 'HTML Card'),
        lex.html('<div style="padding: 20px; background: #f0f0f0; border-radius: 8px;"><p style="margin: 0;">This is raw HTML content in an HTML card.</p></div>'),

        // 17. Markdown card
        lex.heading(2, 'Markdown Card'),
        lex.markdown('## Markdown Heading\n\nThis is **bold** and this is *italic*.\n\n- List item 1\n- List item 2'),

        // 18. Paywall divider
        lex.heading(2, 'Paywall Divider'),
        lex.paragraph('Content above the paywall is visible to everyone.'),
        lex.paywall(),
        lex.paragraph('Content below the paywall is only visible to members with access.'),

        // 19. Header card
        lex.heading(2, 'Header Card'),
        lex.header({
            header: 'This is a Header Card',
            subheader: 'With a subheading underneath',
            size: 'small',
            style: 'dark',
            layout: 'regular'
        }),

        // 20. Signup card
        lex.heading(2, 'Signup Card'),
        lex.signup({
            header: 'Subscribe to our newsletter',
            subheader: 'Get the latest updates delivered to your inbox',
            buttonText: 'Sign Up',
            disclaimer: 'No spam, unsubscribe anytime.',
            layout: 'regular'
        }),

        // 21. Product card
        lex.heading(2, 'Product Card'),
        lex.product({
            title: 'Example Product',
            description: '<p>This is a product description. It can contain <strong>formatted text</strong>.</p>',
            imageSrc: PLACEHOLDER_IMAGE_3,
            buttonText: 'Buy Now',
            buttonUrl: 'https://example.com/buy',
            ratingEnabled: true,
            starRating: 4
        }),

        // 22. Call to Action card
        lex.heading(2, 'Call to Action Card'),
        lex.callToAction({
            title: 'Take Action Now',
            text: 'This is a call to action card with a button.',
            buttonText: 'Learn More',
            buttonUrl: 'https://example.com',
            backgroundColor: 'grey',
            showDividers: true
        }),

        // 23. Email-only content
        lex.heading(2, 'Email-Only Cards'),
        lex.paragraph('The following cards only appear in email newsletters:'),
        lex.email('<p style="color: blue;">This content only appears in emails, not on the web.</p>'),
        lex.emailCta({
            html: '<p>Email-only CTA text</p>',
            buttonText: 'Email Button',
            buttonUrl: 'https://example.com',
            showButton: true,
            segment: 'status:free'
        }),

        // 24. Aside container
        lex.heading(2, 'Aside Container'),
        lex.aside([
            lex.paragraph('This paragraph is inside an aside container.'),
            lex.paragraph('Asides are semantic containers for tangential content.')
        ]),

        // Final paragraph
        lex.hr(),
        lex.paragraph('End of test document. If you can see all elements above, the library is working correctly!')
    );

    return doc;
}

// =============================================================================
// Comparison helpers
// =============================================================================

function countNodeTypes(node, counts = {}) {
    if (node.type) {
        counts[node.type] = (counts[node.type] || 0) + 1;
    }
    if (node.children) {
        for (const child of node.children) {
            countNodeTypes(child, counts);
        }
    }
    if (node.root) {
        countNodeTypes(node.root, counts);
    }
    return counts;
}

function compareDocuments(sent, received) {
    const sentCounts = countNodeTypes(sent);
    const receivedCounts = countNodeTypes(received);

    const allTypes = new Set([...Object.keys(sentCounts), ...Object.keys(receivedCounts)]);

    const results = [];
    let allMatch = true;

    for (const type of [...allTypes].sort()) {
        const sentCount = sentCounts[type] || 0;
        const receivedCount = receivedCounts[type] || 0;
        const match = sentCount === receivedCount;

        if (!match) allMatch = false;

        results.push({
            type,
            sent: sentCount,
            received: receivedCount,
            status: match ? '✓' : '✗'
        });
    }

    return { results, allMatch };
}

// =============================================================================
// Main
// =============================================================================

async function main() {
    console.log('=== Lexical Element Library Test ===\n');

    // Build the test document
    console.log('Building test document...');
    const testDoc = buildTestDocument();
    const sentCounts = countNodeTypes(testDoc);
    console.log(`Created document with ${Object.keys(sentCounts).length} unique element types\n`);

    // Create the post
    console.log('Creating post in Ghost...');
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
    const title = `Lexical Library Test - ${timestamp}`;

    let createdPost;
    try {
        createdPost = await createPost(title, testDoc);
        console.log(`Created post: ${createdPost.id}`);
        console.log(`Title: ${createdPost.title}`);
        console.log(`URL: ${GHOST_URL}/ghost/#/editor/post/${createdPost.id}\n`);
    } catch (error) {
        console.error('Failed to create post:', error.message);
        process.exit(1);
    }

    // Fetch it back
    console.log('Fetching post back from Ghost...');
    let fetchedPost;
    try {
        fetchedPost = await fetchPost(createdPost.id);
        console.log('Successfully fetched post\n');
    } catch (error) {
        console.error('Failed to fetch post:', error.message);
        process.exit(1);
    }

    // Parse the received lexical content
    const receivedDoc = JSON.parse(fetchedPost.lexical);

    // Compare
    console.log('=== Element Comparison ===\n');
    const { results, allMatch } = compareDocuments(testDoc, receivedDoc);

    // Print table
    console.log('Type                    Sent  Received  Status');
    console.log('─'.repeat(50));
    for (const row of results) {
        const type = row.type.padEnd(22);
        const sent = String(row.sent).padStart(4);
        const received = String(row.received).padStart(8);
        console.log(`${type} ${sent}  ${received}      ${row.status}`);
    }
    console.log('─'.repeat(50));

    // Summary
    console.log(`\n=== Summary ===\n`);
    console.log(`Elements tested: ${Object.keys(sentCounts).length}`);
    console.log(`All elements preserved: ${allMatch ? 'YES ✓' : 'NO ✗'}`);

    if (allMatch) {
        console.log(`\n✓ SUCCESS: All Lexical elements round-tripped correctly!`);
        console.log(`\nThe library is ready for Option D (native Lexical JSON).`);
    } else {
        console.log(`\n✗ WARNING: Some elements changed during round-trip.`);
        console.log(`Review the comparison above and check the post in Ghost Admin.`);
    }

    console.log(`\nTest post: ${GHOST_URL}/ghost/#/editor/post/${createdPost.id}`);
    console.log(`(Delete when done testing)`);
}

main().catch(console.error);
