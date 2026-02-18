#!/usr/bin/env node
/**
 * update-posts.js - Transform and update existing Ghost posts
 *
 * Applies AMG style guide formatting to raw imported posts:
 * - Headers for section breaks
 * - Blockquotes for direct quotes
 * - Blue callouts for action items
 * - Grey callouts for resources
 * - Converts raw URLs to descriptive links
 * - Bold for names on first introduction
 *
 * Usage: export $(cat .env | grep -v '^#' | xargs) && node update-posts.js
 */

const https = require('https');
const crypto = require('crypto');
const lex = require('./lib/lexical-elements');

// Post IDs to update (from the import)
const POSTS_TO_UPDATE = {
  'alex-pretti': '697ca2147d3d2900a6511645',
  'alice-wong': '697ca2157d3d2900a6511649',
  'christina-rank': '697ca2167d3d2900a651164d',
  'darya-kozyreva': '697ca2177d3d2900a6511651',
  'irish-observer': '697ca2187d3d2900a6511655',
  'january-6-five-years': '697ca2197d3d2900a6511659',
  'minneapolis-witness': '697ca21a7d3d2900a651165d',
  'nancy-lacore': '697ca21b7d3d2900a6511661',
  'renee-good-crossroads': '697ca21c7d3d2900a6511665',
  'ruth-winkelmann': '697ca21d7d3d2900a6511669',
  'tammy-duckworth-venezuela': '697ca21f7d3d2900a651166d',
  'viola-liuzzo': '697ca2207d3d2900a6511671',
};

/**
 * Transform raw text into styled article elements
 */
function transformArticle(rawElements, slug, permalink) {
  const elements = [];

  // Add TK note for featured image at top
  elements.push({
    type: 'paragraph',
    text: `❓ TK [MISSING]: Featured image needed. Source: ${permalink}`
  });
  elements.push({ type: 'hr' });

  // Skip first two elements (old TK note and hr) from raw
  const contentElements = rawElements.slice(2);

  // Collect all paragraphs as text for analysis
  const paragraphs = contentElements
    .filter(e => e.type === 'paragraph')
    .map(e => e.text);

  // Find section boundaries
  const actionStartIndex = findActionSection(paragraphs);
  const resourceStartIndex = findResourceSection(paragraphs);

  let inActionSection = false;
  let inResourceSection = false;
  let actionItems = [];
  let resourceItems = [];
  let currentIndex = 0;

  for (const para of paragraphs) {
    // Check if we're entering action section
    if (currentIndex === actionStartIndex) {
      inActionSection = true;
    }

    // Check if we're entering resource section
    if (currentIndex === resourceStartIndex) {
      // Flush action items first
      if (actionItems.length > 0) {
        elements.push(createActionCallout(actionItems));
        actionItems = [];
      }
      inActionSection = false;
      inResourceSection = true;
      elements.push({ type: 'hr' });
    }

    if (inActionSection) {
      actionItems.push(para);
    } else if (inResourceSection) {
      resourceItems.push(para);
    } else {
      // Regular content - apply formatting
      const formatted = formatParagraph(para, currentIndex, paragraphs);
      elements.push(...formatted);
    }

    currentIndex++;
  }

  // Flush remaining action items
  if (actionItems.length > 0) {
    elements.push(createActionCallout(actionItems));
  }

  // Add resource callout
  if (resourceItems.length > 0) {
    elements.push(createResourceCallout(resourceItems));
  }

  return elements;
}

/**
 * Find where the action section starts
 */
function findActionSection(paragraphs) {
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i].toLowerCase();
    if (p.includes("here's how to take action") ||
        p.includes('call your senator') ||
        p.includes('call your representative') ||
        (p.startsWith('*') && p.includes('call'))) {
      return i;
    }
  }
  return -1;
}

/**
 * Find where the resource section starts
 */
function findResourceSection(paragraphs) {
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i].toLowerCase();
    if (p.includes('for books for children') ||
        p.includes('for books for tweens') ||
        p.includes("for children's books") ||
        p.includes('visit our blog post')) {
      return i;
    }
  }
  return -1;
}

/**
 * Format a single paragraph with appropriate styling
 */
function formatParagraph(text, index, allParagraphs) {
  const elements = [];

  // Check if this is a direct quote that should be a blockquote
  if (isDirectQuote(text)) {
    elements.push({
      type: 'blockquote',
      text: text
    });
    return elements;
  }

  // Check if this should be a header (major section shift)
  const headerText = shouldBeHeader(text, index, allParagraphs);
  if (headerText) {
    elements.push({
      type: 'heading',
      level: 2,
      text: headerText
    });
    return elements;
  }

  // Check if this is a powerful line for pull quote
  if (isPullQuoteCandidate(text)) {
    elements.push({
      type: 'pullquote',
      text: text
    });
    return elements;
  }

  // Regular paragraph - convert URLs to links
  const formattedText = convertUrlsToLinks(text);

  elements.push({
    type: 'paragraph',
    text: formattedText
  });

  return elements;
}

/**
 * Check if paragraph is a direct quote (someone else's words)
 */
function isDirectQuote(text) {
  // Quotes that are full paragraphs starting with a quote
  if (text.startsWith('"') && text.includes('" ')) {
    // Check if it's attributed
    if (text.includes(' said') || text.includes(' wrote') ||
        text.includes(' observed') || text.includes(' noted') ||
        text.includes(' declared') || text.includes(' claimed')) {
      return true;
    }
  }

  // Check for quote patterns with attribution
  const quotePatterns = [
    /^"[^"]+"\s*(said|wrote|observed|noted|declared|claimed)/i,
    /^As .+ (said|wrote|observed|noted)/i,
  ];

  return quotePatterns.some(p => p.test(text));
}

/**
 * Check if text should become a header
 */
function shouldBeHeader(text, index, allParagraphs) {
  // Short, punchy transitional statements
  const headerCandidates = [
    'This cannot stand.',
    'The pattern is undeniable.',
    'And now comes the final, most damning stage of the pattern: the cover-up.',
  ];

  if (headerCandidates.includes(text)) {
    return null; // Keep as powerful paragraph, not header
  }

  return null; // For now, don't auto-generate headers
}

/**
 * Check if text is a pull quote candidate
 */
function isPullQuoteCandidate(text) {
  const pullQuoteCandidates = [
    'This was not law enforcement. This was an execution of a man in the street by federal agents.',
    'This is not law enforcement. This is not immigration policy. This is authoritarianism descending on American streets',
  ];

  return pullQuoteCandidates.some(c => text.includes(c));
}

/**
 * Convert raw URLs to descriptive links (HTML format for callouts)
 */
function convertUrlsToLinks(text, useHtml = false) {
  // Find all URLs first
  const urlPattern = /https?:\/\/[^\s<>"]+/g;
  const urls = [...new Set(text.match(urlPattern) || [])];

  // URL to link text mapping
  function getLinkText(url) {
    if (url.includes('gofundme.com')) return 'the GoFundMe campaign';
    if (url.includes('indivisible.org/groups')) return 'find an Indivisible group';
    if (url.includes('aclu.org')) return 'the ACLU';
    if (url.includes('nytimes.com/video')) return 'the New York Times video analysis';
    if (url.includes('nytimes.com')) return 'the New York Times';
    if (url.includes('amightygirl.com/blog?p=14364')) return 'Dissent Is Patriotic';
    if (url.includes('amightygirl.com/blog?p=32426')) return 'The Fragility of Freedom';
    if (url.includes('amightygirl.com/blog?p=12855')) return 'A New Land, A New Life';
    if (url.includes('amightygirl.com/forms/newsletter')) return 'our email newsletter';
    if (url.includes('amightygirl.com/blog')) return 'our blog';
    if (url.includes('amightygirl.com')) return 'A Mighty Girl';
    // Generic - use domain name
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain;
    } catch {
      return 'this link';
    }
  }

  let result = text;

  // Replace each URL exactly once
  for (const url of urls) {
    const linkText = getLinkText(url);
    const replacement = useHtml
      ? `<a href="${url}">${linkText}</a>`
      : `[${linkText}](${url})`;

    // Only replace the first occurrence to avoid issues with duplicate URLs
    result = result.replace(url, replacement);
  }

  return result;
}

/**
 * Create a blue action callout
 */
function createActionCallout(items) {
  // Build HTML content
  let html = '<p><strong>Take Action</strong></p>';

  for (const item of items) {
    // Clean up bullet points and arrow prefixes
    let cleanItem = item.replace(/^\*\s*/, '').replace(/^-->\s*/, '').trim();
    // Convert URLs to HTML links
    cleanItem = convertUrlsToLinks(cleanItem, true);
    html += `<p>${cleanItem}</p>`;
  }

  return {
    type: 'callout',
    emoji: '✊',
    color: 'blue',
    html: html
  };
}

/**
 * Create a grey resource callout
 */
function createResourceCallout(items) {
  let html = '<p><strong>Resources</strong></p>';

  for (const item of items) {
    // Convert URLs to HTML links
    let cleanItem = convertUrlsToLinks(item, true);
    html += `<p>${cleanItem}</p>`;
  }

  return {
    type: 'callout',
    emoji: '📚',
    color: 'grey',
    html: html
  };
}

/**
 * Build Lexical JSON from elements
 */
function buildLexicalDocument(elements) {
  const children = [];

  for (const el of elements) {
    switch (el.type) {
      case 'paragraph':
        children.push(lex.paragraph(el.text));
        break;
      case 'heading':
        children.push(lex.heading(el.level, el.text));
        break;
      case 'blockquote':
        children.push(lex.blockquote(el.text));
        break;
      case 'pullquote':
        // Use blockquote for now (Ghost doesn't have native pull quote)
        children.push(lex.blockquote(el.text));
        break;
      case 'hr':
        children.push(lex.hr());
        break;
      case 'callout':
        children.push(lex.callout(el.emoji, el.html, el.color));
        break;
      case 'list':
        children.push(lex.list(el.listType, el.items));
        break;
      default:
        console.warn(`Unknown element type: ${el.type}`);
    }
  }

  return {
    root: {
      children: children,
      direction: 'ltr',
      format: '',
      indent: 0,
      type: 'root',
      version: 1
    }
  };
}

/**
 * Generate Ghost Admin API JWT
 */
function generateToken() {
  const key = process.env.GHOST_ADMIN_KEY;
  if (!key) throw new Error('GHOST_ADMIN_KEY required');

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

/**
 * Make API request to Ghost
 */
function apiRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const token = generateToken();
    const url = new URL(process.env.GHOST_URL);

    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: `/ghost/api/admin${path}`,
      method: method,
      headers: {
        'Authorization': `Ghost ${token}`,
        'Content-Type': 'application/json',
        'Accept-Version': 'v5.0'
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (res.statusCode >= 400) {
            reject(new Error(`API error ${res.statusCode}: ${JSON.stringify(json)}`));
          } else {
            resolve(json);
          }
        } catch (e) {
          reject(new Error(`Parse error: ${body}`));
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

/**
 * Get post by ID
 */
async function getPost(postId) {
  const result = await apiRequest('GET', `/posts/${postId}/?formats=lexical`);
  return result.posts[0];
}

/**
 * Update post
 */
async function updatePost(postId, lexical, updatedAt) {
  const data = {
    posts: [{
      lexical: JSON.stringify(lexical),
      updated_at: updatedAt
    }]
  };

  return apiRequest('PUT', `/posts/${postId}/`, data);
}

/**
 * Main
 */
async function main() {
  const fs = require('fs');
  const path = require('path');

  const specDir = path.join(__dirname, 'test-specs/facebook-import');

  for (const [slug, postId] of Object.entries(POSTS_TO_UPDATE)) {
    console.log(`\nProcessing: ${slug}`);

    try {
      // Read the spec file
      const specPath = path.join(specDir, `${slug}.json`);
      const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));

      // Get permalink from the TK note
      const tkNote = spec.elements[0]?.text || '';
      const permalinkMatch = tkNote.match(/Source: (https:\/\/[^\s]+)/);
      const permalink = permalinkMatch ? permalinkMatch[1] : '';

      // Get current post to get updated_at
      const currentPost = await getPost(postId);

      // Transform the content
      const transformedElements = transformArticle(spec.elements, slug, permalink);

      // Build Lexical JSON
      const lexical = buildLexicalDocument(transformedElements);

      // Update the post
      await updatePost(postId, lexical, currentPost.updated_at);

      console.log(`✓ Updated: ${slug}`);

    } catch (err) {
      console.error(`✗ Error updating ${slug}:`, err.message);
    }

    // Small delay between updates
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('\nDone!');
}

main().catch(console.error);
