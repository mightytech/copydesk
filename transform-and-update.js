#!/usr/bin/env node
/**
 * transform-and-update.js - Comprehensive article transformation per AMG Style Guide
 *
 * Implements the full transformation checklist:
 * - Headers (H2) where narrative shifts
 * - Blockquotes for others' words (attributed quotes)
 * - Pull quotes for powerful original AMG writing (NOT implemented - requires manual selection)
 * - Bold for names on first introduction
 * - Links converted from raw URLs
 * - Blue callout for Take Action
 * - Grey callout for Resources
 * - Correct publish dates from Facebook
 *
 * Usage: export $(cat .env | grep -v '^#' | xargs) && node transform-and-update.js
 */

const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const lex = require('./lib/lexical-elements');

// Post data: slug -> { ghostId, fbPostId, publishTime, permalink }
const POSTS = {
  'alex-pretti': {
    ghostId: '697ca2147d3d2900a6511645',
    fbPostId: '1316228140534855',
    publishTime: '2026-01-24T15:30:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02i6nH7UYKadyjTaG3jM8UAuzpuFYNzQj2TM9kSN1itkwQqpZvTfXDeTH3cZigREBXl'
  },
  'renee-good-crossroads': {
    ghostId: '697ca21c7d3d2900a6511665',
    fbPostId: '1304879285003074',
    publishTime: '2026-01-10T14:17:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02aCY2s5fz977rixTVb6Ab6DfhiFicAv4n8eVyUgCPYQEtHqYbdCF4hhyMVABHCM7fl'
  },
  'christina-rank': {
    ghostId: '697ca2167d3d2900a651164d',
    fbPostId: '1308894727934863',
    publishTime: '2026-01-15T14:21:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid0333DXMufX83t3odtDNJ4pvR9memzfG4Fbnw2YLz51XQPPiBU1ZTz3h8LPZUByxVsLl'
  },
  'nancy-lacore': {
    ghostId: '697ca21b7d3d2900a6511661',
    fbPostId: '1313657254125277',
    publishTime: '2026-01-21T13:35:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02QsHogfCw9JdrULSF2jwTV1MYQYHy54EJP5VjpvBzk12DM6n3aFvddjgfv4r53w4gl'
  },
  'viola-liuzzo': {
    ghostId: '697ca2207d3d2900a6511671',
    fbPostId: '1311984714292531',
    publishTime: '2026-01-19T13:11:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02xhhtmAWZ5wYJRyaxm4wnGtRratCVph1Y9pvdomqNobT8sNsBkntb8XK1mVdLhcsVl'
  },
  'irish-observer': {
    ghostId: '697ca2187d3d2900a6511655',
    fbPostId: '1281712623986407',
    publishTime: '2025-12-11T11:18:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid0pPDWzzzQypZs8UYD5BMVP8HHZQoRG34u7xzGFpa7tXdFMiuy9K37NXwQmkohB9AGl'
  },
  'january-6-five-years': {
    ghostId: '697ca2197d3d2900a6511659',
    fbPostId: '1301672728657063',
    publishTime: '2026-01-06T11:47:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02arkzr1q753CtNasfnvMZ1QubmjzXgkpvm36CEznHoS31AfkCvZeaBdeNdQztWKkql'
  },
  'minneapolis-witness': {
    ghostId: '697ca21a7d3d2900a651165d',
    fbPostId: '1307215948102741',
    publishTime: '2026-01-13T18:10:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid0Agq8gpqUrxvJbqEvyqgy6Xjx1nRnqjAE3SgDouu5xYdZwgbao2CbpezwLy43YcUKl'
  },
  'alice-wong': {
    ghostId: '697ca2157d3d2900a6511649',
    fbPostId: '1268481858642817',
    publishTime: '2025-11-24T13:45:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid0Rn9cRyQ1uNHoXv2uqezDhFyknzcFNiqaQuGL9ZNq93EAiV2KsvK2jYXMrcA1J3ebl'
  },
  'darya-kozyreva': {
    ghostId: '697ca2177d3d2900a6511651',
    fbPostId: '1289822653175404',
    publishTime: '2025-12-21T09:30:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02PYWu1RGULWgWDXXK5vmHQngKrEZ9ZVb5A6fwaG314QtofhNMJZSBiVjXyaQMJE5Kl'
  },
  'ruth-winkelmann': {
    ghostId: '697ca21d7d3d2900a6511669',
    fbPostId: '1256497396507930',
    publishTime: '2025-11-09T18:12:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid0B8VeDDZRBv2DtvryA2Y1vZW4miuJ1DgY6hVKdUGN9swRkPrpyHuMdBbjS2VMtFS8l'
  },
  'tammy-duckworth-venezuela': {
    ghostId: '697ca21f7d3d2900a651166d',
    fbPostId: '1299529228871413',
    publishTime: '2026-01-03T14:03:00.000Z',
    permalink: 'https://www.facebook.com/amightygirl/posts/pfbid02YEXAejNNmEAHTvt1kbvZdzDSFFYhz41E118SWBpM1c1EjEEYKemtUUBom2mckxJvl'
  },
};

/**
 * Main transformation function - applies full style guide
 */
function transformArticle(rawText, slug, permalink) {
  // Clean Facebook artifacts
  let text = cleanFacebookText(rawText);

  // Split into paragraphs
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());

  // Analyze structure
  const analysis = analyzeStructure(paragraphs);

  // Build elements
  const elements = [];

  // TK note for featured image
  elements.push({
    type: 'paragraph',
    text: `❓ TK [MISSING]: Featured image needed. Source: ${permalink}`
  });
  elements.push({ type: 'hr' });

  let i = 0;
  while (i < paragraphs.length) {
    const para = paragraphs[i];

    // Check if we're at the action section
    if (i === analysis.actionStart) {
      // Collect action items
      const actionItems = [];
      while (i < paragraphs.length && i < analysis.resourceStart) {
        actionItems.push(paragraphs[i]);
        i++;
      }
      if (actionItems.length > 0) {
        elements.push(createActionCallout(actionItems));
      }
      continue;
    }

    // Check if we're at the resource section
    if (i === analysis.resourceStart) {
      elements.push({ type: 'hr' });
      const resourceItems = [];
      while (i < paragraphs.length) {
        resourceItems.push(paragraphs[i]);
        i++;
      }
      if (resourceItems.length > 0) {
        elements.push(createResourceCallout(resourceItems));
      }
      continue;
    }

    // Check for header opportunity
    const headerText = shouldAddHeader(para, i, paragraphs, analysis);
    if (headerText) {
      elements.push({ type: 'heading', level: 2, text: headerText });
    }

    // Check if this is a blockquote (someone else's words)
    if (isBlockquote(para)) {
      elements.push({ type: 'blockquote', text: formatText(para) });
      i++;
      continue;
    }

    // Regular paragraph with formatting
    elements.push({ type: 'paragraph', text: formatText(para) });
    i++;
  }

  return elements;
}

/**
 * Clean Facebook formatting artifacts
 */
function cleanFacebookText(text) {
  // Remove @mentions like @[100045050076280:2048:Senator Elissa Slotkin]
  text = text.replace(/@\[\d+:\d+:([^\]]+)\]/g, '$1');

  // Normalize dashes and quotes
  text = text.replace(/—/g, '--');
  text = text.replace(/"/g, '"').replace(/"/g, '"');
  text = text.replace(/'/g, "'").replace(/'/g, "'");

  return text;
}

/**
 * Analyze the structure of the article
 */
function analyzeStructure(paragraphs) {
  const analysis = {
    actionStart: -1,
    resourceStart: -1,
    hasPersonalStory: false,
    hasContext: false,
    potentialHeaders: []
  };

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i].toLowerCase();

    // Find action section start
    if (analysis.actionStart === -1) {
      if (p.includes("here's how to take action") ||
          p.includes("here is how to take action") ||
          p.includes("how you can help") ||
          p.includes("what you can do") ||
          (p.startsWith('-->') && p.includes('action')) ||
          (p.startsWith('*') && (p.includes('call your') || p.includes('contact your')))) {
        analysis.actionStart = i;
      }
    }

    // Find resource section start (comes after action typically)
    if (analysis.resourceStart === -1 && i > analysis.actionStart) {
      if (p.includes('for books for children') ||
          p.includes('for books for tweens') ||
          p.includes("for children's books") ||
          (p.includes('visit our blog post') && p.includes('amightygirl'))) {
        analysis.resourceStart = i;
      }
    }

    // Check for personal story markers
    if (p.match(/\b\d+-year-old\b/) || p.includes('was born') || p.includes('her name was') || p.includes('his name was')) {
      analysis.hasPersonalStory = true;
    }

    // Check for context markers
    if (p.includes('this is what') || p.includes('this is why') || p.includes('the pattern') || p.includes('history shows')) {
      analysis.hasContext = true;
    }

    // Identify potential section break points (major narrative shifts)
    if (isMajorShift(paragraphs[i], i, paragraphs)) {
      analysis.potentialHeaders.push(i);
    }
  }

  // If no explicit action section, look for inline action items
  if (analysis.actionStart === -1) {
    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i].toLowerCase();
      if (p.startsWith('*') && (p.includes('call') || p.includes('donate') || p.includes('support'))) {
        analysis.actionStart = i;
        break;
      }
    }
  }

  return analysis;
}

/**
 * Check if this paragraph represents a major narrative shift
 */
function isMajorShift(para, index, paragraphs) {
  const p = para.toLowerCase();

  // Explicit transition markers
  const transitionPhrases = [
    'and now comes',
    'the pattern is',
    'this cannot stand',
    'this is not',
    'what happened next',
    'but there is',
    'here is what',
    'this is what'
  ];

  if (transitionPhrases.some(phrase => p.includes(phrase))) {
    return true;
  }

  // Short, punchy paragraph after a longer one (potential emphasis point)
  if (index > 0 && para.length < 100 && paragraphs[index - 1].length > 300) {
    // Check if it's a powerful statement, not just a short transition
    if (para.endsWith('.') && !p.includes('she said') && !p.includes('he said')) {
      return true;
    }
  }

  return false;
}

/**
 * Determine if we should add a header before this paragraph
 */
function shouldAddHeader(para, index, paragraphs, analysis) {
  // Don't add too many headers
  if (index < 3) return null; // Not at the very start

  const p = para.toLowerCase();

  // Specific transition points that merit headers
  if (p.startsWith('and now comes the final')) {
    return 'The Cover-Up';
  }

  if (p.includes('the pattern is undeniable')) {
    return 'The Pattern';
  }

  if (p.startsWith('this cannot stand')) {
    return 'This Cannot Stand';
  }

  if (p.startsWith('this is what happens when')) {
    return 'How We Got Here';
  }

  // For historical parallels
  if (p.includes('years ago') && p.includes('today') && index > 5) {
    return 'Historical Echo';
  }

  return null;
}

/**
 * Check if paragraph is a blockquote (someone else's words)
 */
function isBlockquote(para) {
  // Full paragraph quotes with attribution
  const quotePatterns = [
    /^"[^"]{20,}"[^"]*\s+(said|wrote|observed|noted|declared|claimed|added|continued|explained|recalled)/i,
    /^"[^"]{20,}"[^"]*,\s+(she|he|they)\s+(said|wrote|observed)/i,
    /^As\s+[A-Z][^:]+:\s*"[^"]+"/i,  // As Name: "quote"
    /^[A-Z][^:]+:\s*"[^"]{30,}"/,     // Name: "long quote"
  ];

  if (quotePatterns.some(p => p.test(para))) {
    return true;
  }

  // Paragraphs that are entirely quoted text with attribution at end
  if (para.startsWith('"') && para.match(/"\s*--\s*[A-Z]/)) {
    return true;
  }

  return false;
}

/**
 * Format text with inline styling (bold names, links)
 */
function formatText(text) {
  let result = text;

  // Convert URLs to links
  result = convertUrlsToLinks(result);

  // Note: Bold for names would require more sophisticated NLP
  // to identify first mentions. Leaving as TK for human review.

  return result;
}

/**
 * Convert raw URLs to descriptive links
 */
function convertUrlsToLinks(text) {
  const urlPattern = /https?:\/\/[^\s<>"]+/g;
  const urls = [...new Set(text.match(urlPattern) || [])];

  function getLinkText(url) {
    if (url.includes('gofundme.com')) return 'the GoFundMe campaign';
    if (url.includes('indivisible.org/groups')) return 'find an Indivisible group';
    if (url.includes('aclu.org')) return 'the ACLU';
    if (url.includes('nytimes.com/video')) return 'video analysis by the New York Times';
    if (url.includes('nytimes.com')) return 'the New York Times';
    if (url.includes('washingtonpost.com')) return 'the Washington Post';
    if (url.includes('amightygirl.com/blog?p=14364')) return 'Dissent Is Patriotic';
    if (url.includes('amightygirl.com/blog?p=32426')) return 'The Fragility of Freedom';
    if (url.includes('amightygirl.com/blog?p=12855')) return 'A New Land, A New Life';
    if (url.includes('amightygirl.com/forms/newsletter')) return 'our email newsletter';
    if (url.includes('amightygirl.com/blog')) return 'our blog';
    if (url.includes('amightygirl.com')) return 'A Mighty Girl';
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return 'this link';
    }
  }

  let result = text;
  for (const url of urls) {
    const linkText = getLinkText(url);
    // Use markdown-style for paragraph text, will be converted by Lexical
    result = result.replace(url, `[${linkText}](${url})`);
  }

  return result;
}

/**
 * Convert URLs to HTML links (for callout HTML content)
 */
function convertUrlsToHtmlLinks(text) {
  const urlPattern = /https?:\/\/[^\s<>"]+/g;
  const urls = [...new Set(text.match(urlPattern) || [])];

  function getLinkText(url) {
    if (url.includes('gofundme.com')) return 'the GoFundMe campaign';
    if (url.includes('indivisible.org/groups')) return 'find an Indivisible group';
    if (url.includes('aclu.org')) return 'the ACLU';
    if (url.includes('nytimes.com/video')) return 'video analysis by the New York Times';
    if (url.includes('nytimes.com')) return 'the New York Times';
    if (url.includes('amightygirl.com/blog?p=14364')) return 'Dissent Is Patriotic';
    if (url.includes('amightygirl.com/blog?p=32426')) return 'The Fragility of Freedom';
    if (url.includes('amightygirl.com/blog?p=12855')) return 'A New Land, A New Life';
    if (url.includes('amightygirl.com/forms/newsletter')) return 'our email newsletter';
    if (url.includes('amightygirl.com/blog')) return 'our blog';
    if (url.includes('amightygirl.com')) return 'A Mighty Girl';
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return 'this link';
    }
  }

  let result = text;
  for (const url of urls) {
    result = result.replace(url, `<a href="${url}">${getLinkText(url)}</a>`);
  }

  return result;
}

/**
 * Create a blue action callout
 */
function createActionCallout(items) {
  let html = '<p><strong>Take Action</strong></p>';

  for (const item of items) {
    let cleanItem = item
      .replace(/^\*\s*/, '')
      .replace(/^-->\s*/, '')
      .trim();
    cleanItem = convertUrlsToHtmlLinks(cleanItem);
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
    let cleanItem = convertUrlsToHtmlLinks(item);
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
 * Update post with new content and publish date
 */
async function updatePost(postId, lexical, publishedAt, updatedAt) {
  const data = {
    posts: [{
      lexical: JSON.stringify(lexical),
      published_at: publishedAt,
      updated_at: updatedAt
    }]
  };

  return apiRequest('PUT', `/posts/${postId}/`, data);
}

/**
 * Load raw content from pre-exported JSON cache
 * (CSV parsing is done by Python to handle multi-line fields correctly)
 */
function loadRawContent() {
  const cachePath = path.join(__dirname, 'raw-content-cache.json');
  return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
}

/**
 * Main
 */
async function main() {
  console.log('Loading raw content from Facebook export...');
  const rawContent = loadRawContent();

  for (const [slug, postData] of Object.entries(POSTS)) {
    console.log(`\nProcessing: ${slug}`);

    try {
      // Get raw content
      const rawText = rawContent[postData.fbPostId];
      if (!rawText) {
        console.error(`  ✗ No content found for FB post ${postData.fbPostId}`);
        continue;
      }

      // Transform the content
      const elements = transformArticle(rawText, slug, postData.permalink);

      // Build Lexical JSON
      const lexical = buildLexicalDocument(elements);

      // Get current post to get updated_at
      const currentPost = await getPost(postData.ghostId);

      // Update the post with content and publish date
      await updatePost(
        postData.ghostId,
        lexical,
        postData.publishTime,
        currentPost.updated_at
      );

      console.log(`  ✓ Updated with ${elements.length} elements, date: ${postData.publishTime.split('T')[0]}`);

    } catch (err) {
      console.error(`  ✗ Error:`, err.message);
    }

    // Small delay between updates
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('\nDone!');
}

main().catch(console.error);
