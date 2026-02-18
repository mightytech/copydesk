#!/usr/bin/env node
/**
 * Ghost Post Importer
 *
 * Creates a draft post in Ghost from an HTML or Markdown file.
 *
 * Usage:
 *   node import-post.js <file> [--title "Post Title"]
 *
 * Examples:
 *   node import-post.js article.html
 *   node import-post.js article.md --title "My Article"
 *
 * Environment:
 *   GHOST_URL       - Ghost site URL (default: https://ghost.mightytechnologies.net)
 *   GHOST_ADMIN_KEY - Admin API key (required, from Ghost Admin > Settings > Integrations)
 *
 * The Admin API key format is: {id}:{secret}
 * Create one at: https://ghost.mightytechnologies.net/ghost/#/settings/integrations
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Configuration
const GHOST_URL = process.env.GHOST_URL || 'https://ghost.mightytechnologies.net';
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

// Parse command line arguments
function parseArgs() {
    const args = process.argv.slice(2);
    const result = { file: null, title: null };

    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--title' && args[i + 1]) {
            result.title = args[i + 1];
            i++;
        } else if (!args[i].startsWith('--')) {
            result.file = args[i];
        }
    }

    return result;
}

// Generate JWT token for Ghost Admin API
function generateToken(key) {
    const [id, secret] = key.split(':');

    if (!id || !secret) {
        throw new Error('Invalid API key format. Expected {id}:{secret}');
    }

    const header = {
        alg: 'HS256',
        typ: 'JWT',
        kid: id
    };

    const now = Math.floor(Date.now() / 1000);
    const payload = {
        iat: now,
        exp: now + 300, // 5 minutes
        aud: '/admin/'
    };

    const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');

    const signatureInput = `${headerB64}.${payloadB64}`;
    const signature = crypto
        .createHmac('sha256', Buffer.from(secret, 'hex'))
        .update(signatureInput)
        .digest('base64url');

    return `${signatureInput}.${signature}`;
}

// Make HTTP request to Ghost API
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
                        reject(new Error(`API error ${res.statusCode}: ${JSON.stringify(json.errors || json)}`));
                    }
                } catch (e) {
                    reject(new Error(`Failed to parse response: ${responseData}`));
                }
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(body);
        }
        req.end();
    });
}

// Convert Markdown to HTML (basic conversion)
function markdownToHtml(markdown) {
    // This is a simple conversion - for complex markdown, consider using a library
    let html = markdown
        // Headers
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        // Bold
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Italic
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Links
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
        // Blockquotes
        .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
        // Horizontal rules
        .replace(/^---$/gm, '<hr>')
        // Line breaks to paragraphs
        .split(/\n\n+/)
        .map(para => {
            para = para.trim();
            if (!para) return '';
            if (para.startsWith('<h') || para.startsWith('<blockquote') || para.startsWith('<hr') || para.startsWith('<ul') || para.startsWith('<ol')) {
                return para;
            }
            return `<p>${para.replace(/\n/g, '<br>')}</p>`;
        })
        .join('\n');

    // Clean up multiple blockquotes
    html = html.replace(/<\/blockquote>\n<blockquote>/g, '\n');

    return html;
}

// Extract title from content if not provided
function extractTitle(content, isMarkdown) {
    if (isMarkdown) {
        const match = content.match(/^#\s+(.+)$/m);
        if (match) return match[1];
    } else {
        const match = content.match(/<h1[^>]*>([^<]+)<\/h1>/i);
        if (match) return match[1];
    }
    return null;
}

// Main function
async function main() {
    const { file, title } = parseArgs();

    // Validation
    if (!file) {
        console.error('Usage: node import-post.js <file> [--title "Post Title"]');
        console.error('');
        console.error('Environment variables:');
        console.error('  GHOST_ADMIN_KEY - Required. Get from Ghost Admin > Settings > Integrations');
        process.exit(1);
    }

    if (!GHOST_ADMIN_KEY) {
        console.error('Error: GHOST_ADMIN_KEY environment variable is required.');
        console.error('');
        console.error('To create an Admin API key:');
        console.error(`1. Go to ${GHOST_URL}/ghost/#/settings/integrations`);
        console.error('2. Click "Add custom integration"');
        console.error('3. Name it (e.g., "Import Script")');
        console.error('4. Copy the Admin API Key');
        console.error('5. Set it: export GHOST_ADMIN_KEY="your-key-here"');
        process.exit(1);
    }

    // Read file
    const filePath = path.resolve(file);
    if (!fs.existsSync(filePath)) {
        console.error(`Error: File not found: ${filePath}`);
        process.exit(1);
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const ext = path.extname(filePath).toLowerCase();
    const isMarkdown = ext === '.md' || ext === '.markdown';

    // Convert to HTML if needed
    const html = isMarkdown ? markdownToHtml(content) : content;

    // Determine title
    const postTitle = title || extractTitle(content, isMarkdown) || path.basename(filePath, ext);

    // Create slug from title
    const slug = postTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .substring(0, 191);

    console.log(`Importing: ${postTitle}`);
    console.log(`Format: ${isMarkdown ? 'Markdown' : 'HTML'}`);
    console.log(`Target: ${GHOST_URL}`);
    console.log('');

    try {
        // Note: ?source=html tells Ghost to convert HTML to native Lexical format
        const response = await ghostRequest('POST', '/posts/?source=html', {
            posts: [{
                title: postTitle,
                slug: slug,
                html: html,
                status: 'draft'
            }]
        });

        const post = response.posts[0];
        console.log('Success! Draft created.');
        console.log(`Edit: ${GHOST_URL}/ghost/#/editor/post/${post.id}`);
        console.log(`Preview: ${post.url}?preview=true`);

    } catch (error) {
        console.error('Failed to create post:', error.message);
        process.exit(1);
    }
}

main();
