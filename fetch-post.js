#!/usr/bin/env node
/**
 * Fetch a Ghost post and display its Lexical JSON structure
 *
 * Usage:
 *   node fetch-post.js <post-id>
 *   node fetch-post.js 697bb1eddca9bf00e4bb4831
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');

const GHOST_URL = process.env.GHOST_URL || 'https://ghost.mightytechnologies.net';
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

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
        const url = new URL(`/ghost/api/admin/posts/${postId}/?formats=lexical,html`, GHOST_URL);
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

async function main() {
    const postId = process.argv[2];

    if (!postId) {
        console.error('Usage: node fetch-post.js <post-id>');
        process.exit(1);
    }

    if (!GHOST_ADMIN_KEY) {
        console.error('GHOST_ADMIN_KEY environment variable required');
        process.exit(1);
    }

    try {
        const response = await fetchPost(postId);
        const post = response.posts[0];

        console.log('=== POST INFO ===');
        console.log('Title:', post.title);
        console.log('Slug:', post.slug);
        console.log('');

        if (post.lexical) {
            console.log('=== LEXICAL JSON ===');
            const lexical = JSON.parse(post.lexical);
            console.log(JSON.stringify(lexical, null, 2));
        } else {
            console.log('No lexical content found');
        }
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

main();
