#!/usr/bin/env node
/**
 * Ghost Lexical JSON Import
 *
 * Creates a Ghost post using native Lexical JSON format.
 * This gives us full control over card types like callouts.
 *
 * Usage:
 *   node lexical-import.js
 *   (Currently hardcoded for testing - will be parameterized later)
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');

const GHOST_URL = process.env.GHOST_URL || 'https://ghost.mightytechnologies.net';
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

// =============================================================================
// LEXICAL NODE BUILDERS
// =============================================================================

/**
 * Create a text node (the atomic unit of text content)
 */
function text(content, format = 0) {
    return {
        detail: 0,
        format: format, // 0=plain, 1=bold, 2=italic, 3=bold+italic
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
    return {
        children: children,
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1
    };
}

/**
 * Create a heading node
 */
function heading(level, content) {
    return {
        children: [text(content)],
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
        children: [text(content)],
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

/**
 * Create a callout card
 * @param {string} emoji - The emoji to display
 * @param {string} htmlContent - HTML content for the callout body
 * @param {string} backgroundColor - grey, blue, green, yellow, red, pink, purple, white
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
// TEST ARTICLE: Dios Habla Hoy Church Food Drive
// =============================================================================

function buildDiosHablaHoyArticle() {
    return document(
        // Opening hook
        paragraph(
            text("There's a kind of defiant hope — a kind of resistance — that only emerges in dark times. It's what happens when everyday people choose humanity over fear. When a community refuses to look away while their neighbors are hunted.")
        ),

        paragraph(
            text("It looks like a church parking lot full of volunteers loading groceries into cars. A line of strangers signing up for delivery routes they've never driven. A human chain passing boxes of food out into the cold.")
        ),

        paragraph(
            text("In Minneapolis, where over 3,000 heavily armed, masked federal agents have turned neighborhoods into occupied territory, that hope is taking shape in thousands of small acts of solidarity. As entire communities have become too terrified to step outside, people are refusing to let their neighbors go hungry. They're refusing to look away.")
        ),

        paragraph(
            text("This is one story of how the community is rising up.", 2) // italic
        ),

        // The specific story
        heading(2, "Dios Habla Hoy Church"),

        paragraph(
            text("At Dios Habla Hoy, a church in south Minneapolis, what started as a few hundred grocery deliveries a week has exploded into something much larger. Nearly 25,000 requests for help have come in recent weeks. Volunteers have made over 14,000 deliveries so far — boxes of food brought directly to the doors of people too afraid to step outside. Bringing 50,000 to 70,000 pounds of food a week to families living in hiding — in America.")
        ),

        paragraph(
            text("Pastor Sergio Amezcua is at the center of it. He ran a smaller version of this program during the pandemic, but what's happening now, he says, is worse. The fear cuts deeper. It's not just undocumented immigrants hiding inside — it's U.S. citizens. People born here.")
        ),

        blockquote("This is literally racism in the name of patriotism — and a conservative guy is telling you that. I feel betrayed by Donald Trump."),

        paragraph(
            text("Amezcua recounts how, when they first announced the drive on social media, he was expecting a few dozen requests. Within eight hours, they had over 2,000 families asking for help.")
        ),

        paragraph(
            text("The need has only kept growing, but so has the response. Volunteers have been lining up at the church in droves. Donations keep pouring in. Amezcua is already working to open more distribution hubs across the city.")
        ),

        // Volunteer quote
        heading(2, "Why They Show Up"),

        paragraph(
            text("On Friday afternoon, despite falling snow and freezing temperatures, the church parking lot was a hive of activity. Germaine Grueneberg, a Minneapolis resident, was among the volunteers.")
        ),

        blockquote("The desperation is palpable right now, and we need to do something. I'm lucky enough to have the privilege of a comfortable home, being able to buy my own food, being able to go out and feel somewhat safe. It's about time we support our neighbors."),

        hr(),

        // Take Action callout - using blue for Take Action
        callout("🎬",
            "<p><strong>Support the food drive</strong> to help immigrant families in Minneapolis at <a href=\"https://www.zeffy.com/en-US/donation-form/despensas-food-drive\">Zeffy</a></p>" +
            "<p><strong>State-wide day of action</strong> against ICE in Minnesota — learn more at <a href=\"https://www.iceoutnowmn.com/\">ICE Out Now MN</a></p>" +
            "<p><strong>Support immigrant rights</strong> through the <a href=\"https://immigrantdefensenetwork.org/\">Immigrant Defense Network</a></p>",
            "blue"
        ),

        hr(),

        // Resources callout - using grey for Resources
        heading(2, "Learn More"),

        callout("📚",
            "<p><a href=\"https://www.amightygirl.com/blog?p=12855\">A New Land, A New Life: 25 Mighty Girl Books About the Immigrant Experience</a></p>" +
            "<p><a href=\"https://www.amightygirl.com/blog/?p=10049\">Cultivating Compassion: 25 Books About Financial Hardship Close to Home</a></p>" +
            "<p><a href=\"https://www.amightygirl.com/maddi-s-fridge\">Maddi's Fridge</a> — A heartwarming book about hunger in local communities (ages 4-8)</p>" +
            "<p><a href=\"https://www.amightygirl.com/blog?p=10983\">Making an Impact: 40 Mighty Girl Books About Charity and Community Service</a></p>" +
            "<p><a href=\"https://www.amightygirl.com/blog?p=19359\">25 Children's Books That Teach Kids to Be Kind</a></p>",
            "grey"
        ),

        // Source links
        paragraph(
            text("Read the full story: "),
            link("https://www.nytimes.com/2026/01/20/us/minnesota-groceries-church-volunteer-ice-trump.html", "New York Times"),
            text(" | Watch: "),
            link("https://www.facebook.com/reel/1929226864668427", "News segment on Facebook")
        )
    );
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
    if (!GHOST_ADMIN_KEY) {
        console.error('GHOST_ADMIN_KEY environment variable required');
        console.error('Run: export $(cat .env | xargs)');
        process.exit(1);
    }

    const lexical = buildDiosHablaHoyArticle();

    console.log('=== LEXICAL JSON PREVIEW ===');
    console.log(JSON.stringify(lexical, null, 2).substring(0, 1000) + '...\n');

    console.log('Creating post with native Lexical JSON...');
    console.log(`Target: ${GHOST_URL}`);
    console.log('');

    try {
        // Note: NO ?source=html - we're sending native Lexical
        const response = await ghostRequest('POST', '/posts/', {
            posts: [{
                title: "How Minneapolis Is Fighting Back: Dios Habla Hoy Church",
                slug: "dios-habla-hoy-food-drive-lexical-test",
                lexical: JSON.stringify(lexical),
                status: 'draft'
            }]
        });

        const post = response.posts[0];
        console.log('Success! Draft created with native Lexical JSON.');
        console.log(`Edit: ${GHOST_URL}/ghost/#/editor/post/${post.id}`);
        console.log(`Preview: ${post.url}?preview=true`);
        console.log('');
        console.log('Post ID:', post.id);

    } catch (error) {
        console.error('Failed to create post:', error.message);
        process.exit(1);
    }
}

main();
