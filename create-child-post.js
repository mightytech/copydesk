#!/usr/bin/env node
/**
 * Create formatted "child.txt" post in Ghost
 *
 * Formatted according to Copydesk Format documentation.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const lex = require('./lib/lexical-elements');

// Load environment from .env file
const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
    if (line && !line.startsWith('#')) {
        const [key, ...valueParts] = line.split('=');
        if (key && valueParts.length) {
            process.env[key.trim()] = valueParts.join('=').trim();
        }
    }
});

const GHOST_URL = process.env.GHOST_URL;
const GHOST_ADMIN_KEY = process.env.GHOST_ADMIN_KEY;

/**
 * Generate JWT token for Ghost Admin API
 */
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

/**
 * Build the formatted Lexical document
 */
function buildDocument() {
    // Take Action callout HTML
    const takeActionHtml = `<p><strong>Take Action</strong></p>
<p>If you've had enough of the lies and the cruelty, here's how to take action against the illegal actions of ICE and the militarization of U.S. cities: Congress must fund the Department of Homeland Security by January 30, and spending bills require 60 votes in the Senate – meaning Democrats have leverage to demand restrictions on ICE.</p>
<p>Call your Senators at (202) 224-3121 and tell them to use their leverage: no DHS funding without reining in ICE.</p>
<p>To help those working on the ground in Minnesota to protect the Constitutional rights of immigrants, you can support the critical work of the <a href="https://immigrantdefensenetwork.org/">Immigrant Defense Network</a>.</p>
<p>If you're looking for ways to take action and counter ICE overreach, supporting civil rights organizations like <a href="https://www.aclu.org/issues/immigrants-rights/immigrants-rights-and-detention">the ACLU</a> that challenge their tactics in the courts has emerged as one of the most successful means of constraining ICE's rapidly expanding enforcement powers.</p>`;

    // Resources callout HTML
    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For books for children and teens about the importance of standing up for truth, decency, and justice, even in dark times, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
<p>For books for tweens and teens about girls living under real-life authoritarian regimes throughout history that will help them appreciate how precious democracy truly is, visit <a href="https://www.amightygirl.com/blog?p=32426">The Fragility of Freedom</a>.</p>
<p>For children's books that encourage empathy and understanding of Mighty Girl immigrants of the past and present, visit <a href="https://www.amightygirl.com/blog?p=12855">A New Land, A New Life</a>.</p>
<p>To stay connected with A Mighty Girl, you can sign up for <a href="https://www.amightygirl.com/forms/newsletter">A Mighty Girl's newsletter</a>.</p>`;

    return lex.document(
        // TK Note for featured image
        lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: http://fb-images.amightygirl.com/316489315054055_1313933487430987.jpg"),

        // Opening
        lex.paragraph('"The worst of the worst."'),

        lex.paragraph("That's the drumbeat we've been hearing for a year now. The words this administration hides behind to justify every egregious action, every excess, every cruelty. All in pursuit of \"the worst of the worst.\""),

        lex.paragraph("Today, in Minneapolis, federal agents showed once again – in the most extreme way yet – the hollowness of those words. The hollowness of those excuses."),

        lex.paragraph("Today, ICE agents detained a preschooler on his way home from school."),

        lex.paragraph("His name is Liam. He just turned 5. Agents pulled him from the still-running car when he and his father arrived home from school. Then they marched him to his own front door and ordered him to knock – using a preschooler as bait to see who else might be inside."),

        lex.paragraph("Another adult living in the house was present outside. He begged to take care of the child, to keep him so Liam wouldn't end up in detention."),

        lex.paragraph("The agents refused. And then they disappeared with Liam and his father."),

        lex.paragraph("Twenty minutes later, Liam's older brother – a seventh grader – returned home to find his little brother and father missing. Taken."),

        lex.paragraph("School officials struggled to contain their disbelief and grief at a press conference about Liam's detention. Zena Stenvik, the superintendent of Columbia Heights Public Schools, posed the question the Trump administration won't answer: \"Why detain a 5-year-old? You cannot tell me that this child is going to be classified as a violent criminal.\""),

        // Blockquote emphasis - the superintendent's powerful question
        lex.blockquote("Why detain a 5-year-old? You cannot tell me that this child is going to be classified as a violent criminal."),

        lex.paragraph("Liam and his father have no criminal record. They have no deportation order. They aren't even in the country illegally. They have an active asylum case. They had entered through a port of entry – the right way, the way you're supposed to. They had done everything right."),

        lex.paragraph("\"The family did everything they were supposed to in accordance with how the rules have been set out,\" said Marc Prokosch, the attorney representing the family. \"Every step of their immigration process has been doing what they've been asked to do, and so this is just… cruelty.\""),

        lex.paragraph("And still, these are the people ICE is targeting."),

        lex.paragraph("Liam is one of four children detained from the Columbia Heights school district in the last two weeks. A 10-year-old girl was picked up with her mother on their way to school; by the end of the day, they were in a detention facility in Texas."),

        lex.paragraph("And this is just a small fraction of the countless families who have been terrorized, whose lives have been upended. Many of them, like Liam's family, have open asylum cases, a legal claim to be in the country, no deportation orders, no criminal record."),

        lex.paragraph("\"On President Trump's first day in office, he unleashed ICE to target the worst of the worst criminal illegal aliens, including pedophiles, murderers, gang members, terrorists, and rapists,\" Assistant Secretary Tricia McLaughlin declared just two days ago."),

        lex.paragraph("Pedophiles. Murderers. Gang members. Terrorists. Rapists."),

        lex.paragraph("A preschooler on his way home from school."),

        lex.paragraph("The Trump administration's \"worst of the worst\" justification has collapsed entirely. According to ICE's own data, nearly three-quarters of people booked into custody since October had no criminal convictions. Just 5 percent had any type of violent conviction."),

        lex.paragraph("The share of detainees with any criminal conviction has collapsed – from 62 percent in January to 31 percent by November – and even those with records are overwhelmingly traffic violations and misdemeanors. Overall, the number of non-criminal detainees arrested by ICE has surged 2,500 percent since Trump took office."),

        lex.paragraph("This isn't an accident. This is policy. Stephen Miller, the White House deputy chief of staff and architect of Trump's immigration agenda, has demanded ICE make 3,000 arrests per day – and made clear that's \"a floor, not a ceiling.\" He has reportedly threatened to fire field office leaders who rank in the bottom 10 percent for arrests – quotas that incentivize volume over public safety."),

        lex.paragraph("Miller has made the priority explicit. When ICE officials pushed back, citing border czar Tom Homan's claims that deportation efforts would target criminals, Miller was confused. \"What do you mean you're going after criminals?\" he demanded. \"Why aren't you at Home Depot? Why aren't you at 7-Eleven?\""),

        lex.paragraph("A retired Homeland Security Investigations special agent explained the predictable result: ICE avoids pursuing genuinely dangerous criminals because \"to go after violent criminals, that's a lot of work. That's a lot of effort. That's a lot of time, and candidly, from the people I've talked to, the department and the agency doesn't want to expend that time.\""),

        lex.paragraph("So instead, they fill their quotas with easy pickings. Preschoolers snatched from driveways. Ten-year-olds picked up on their way to school. Armed masked men traumatizing children."),

        lex.paragraph("This is the reality of the Trump administration's \"worst of the worst\" lies."),

        lex.paragraph("And this trauma extends far beyond Liam and his family. Nearly a third of students in the Columbia Heights district have stayed home in recent weeks out of fear. Schools across the Twin Cities are shifting to virtual learning – not because of a pandemic, but because families are too terrified to send their children to class."),

        lex.paragraph("\"ICE agents have been roaming our neighborhoods, circling our schools, following our buses, coming into our parking lots and taking our children,\" Stenvik recounted. \"Students are watching abductions on their way to school, on their way home and through their windows.\""),

        lex.paragraph("\"Imagine the trauma of a child being picked up by masked and armed agents, seeing their parents in handcuffs and being used to attempt to lure their mother out of the house and into danger,\" she continued. \"The sense of safety in our community and around our schools is shaken. I can speak on behalf of all school staff when I say our hearts are shattered.\""),

        // Blockquote emphasis - the trauma quote
        lex.blockquote("Imagine the trauma of a child being picked up by masked and armed agents, seeing their parents in handcuffs and being used to attempt to lure their mother out of the house and into danger."),

        lex.paragraph("Liam and his father are believed to be in a detention facility in Texas right now. His teacher, Ella Sullivan, broke down in tears at the press conference announcing his detention."),

        lex.paragraph("\"He's a bright young student, and he's so kind and loving, and his classmates miss him,\" Sullivan said. \"All I want is for him to be safe and back here.\""),

        lex.paragraph("This is where we are now. Preschoolers snatched on their way home from school by armed masked men working for the federal government. \"Worst of the worst\" indeed."),

        lex.paragraph("Stenvik's final question is the one every American should be asking: \"What has become of our country?\""),

        // Horizontal rule before action/resources
        lex.hr(),

        // Take Action callout (blue)
        lex.callout("✊", takeActionHtml, "blue"),

        // Resources callout (grey)
        lex.callout("📚", resourcesHtml, "grey"),

        // Learn More section
        lex.heading(2, "Learn More"),

        lex.paragraph(
            lex.text("To read more about Liam's detention by ICE, visit "),
            lex.link("https://www.mprnews.org/story/2026/01/21/ice-detains-5year-old-minnesota-boy-lawyer-says-agents-used-him-as-bait", "MPR News"),
            lex.text(" and "),
            lex.link("https://www.theguardian.com/us-news/2026/jan/21/ice-arrests-five-year-old-boy-minnesota", "the Guardian"),
            lex.text(".")
        )
    );
}

/**
 * Create the post in Ghost
 */
async function createPost() {
    const token = generateToken(GHOST_ADMIN_KEY);
    const doc = buildDocument();

    const postData = {
        posts: [{
            title: "\"The Worst of the Worst\": ICE Detains 5-Year-Old on His Way Home from School",
            lexical: JSON.stringify(doc),
            status: "draft",
            tags: [
                { name: "#imported" },
                { name: "Immigration" },
                { name: "Civil Rights" }
            ]
        }]
    };

    const response = await fetch(`${GHOST_URL}/ghost/api/admin/posts/`, {
        method: 'POST',
        headers: {
            'Authorization': `Ghost ${token}`,
            'Content-Type': 'application/json',
            'Accept-Version': 'v5.0'
        },
        body: JSON.stringify(postData)
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ghost API error ${response.status}: ${error}`);
    }

    const result = await response.json();
    const post = result.posts[0];

    console.log('Post created successfully!');
    console.log(`Title: ${post.title}`);
    console.log(`ID: ${post.id}`);
    console.log(`Status: ${post.status}`);
    console.log(`URL: ${GHOST_URL}/ghost/#/editor/post/${post.id}`);

    return post;
}

// Run
createPost().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
});
