#!/usr/bin/env node
/**
 * Import all content files from /home/container-user/workspace/input/content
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

// ============================================================================
// POST: dios-habla-hoy.txt
// ============================================================================
function buildDiosHablaHoy() {
    const takeActionHtml = `<p><strong>Take Action</strong></p>
<p>You can support their food drive to help immigrant families in Minneapolis at <a href="https://www.zeffy.com/en-US/donation-form/despensas-food-drive">Zeffy</a> – and follow their efforts at DHH Church.</p>
<p>There is also a state-wide day of action against ICE tomorrow in Minnesota – learn more at <a href="https://www.iceoutnowmn.com/">ICE Out Now MN</a>.</p>
<p>To help those working on the ground in Minnesota to protect the Constitutional rights of immigrants, you can support the critical work of the <a href="https://immigrantdefensenetwork.org/">Immigrant Defense Network</a>.</p>`;

    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For children's books that encourage empathy and understanding of Mighty Girl immigrants of the past and present, visit <a href="https://www.amightygirl.com/blog?p=12855">A New Land, A New Life</a>.</p>
<p>For books for children and teens about people helping others in their communities experiencing hardship, visit <a href="https://www.amightygirl.com/blog/?p=10049">Cultivating Compassion</a>.</p>
<p>For a heartwarming book that addresses an issue kids rarely hear about – hunger in their local community and how they can help – we highly recommend <a href="https://www.amightygirl.com/maddi-s-fridge">"Maddi's Fridge"</a> for ages 4 to 8.</p>
<p>For Mighty Girl books that teach children about the importance of giving – both through charity and community service – you can find many reading recommendations in our blog post <a href="https://www.amightygirl.com/blog?p=10983">Making an Impact</a>.</p>
<p>For more empathy-building books for young kids about the importance of compassion and being kind to others, visit <a href="https://www.amightygirl.com/blog?p=19359">25 Children's Books That Teach Kids to Be Kind</a>.</p>`;

    return {
        title: "Defiant Hope: A Minneapolis Church Feeds Thousands as ICE Terrorizes Neighborhoods",
        tags: [{ name: "#imported" }, { name: "Immigration" }, { name: "Community" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: Facebook CDN image"),

            lex.paragraph("There's a kind of defiant hope – a kind of resistance – that only emerges in dark times. It's what happens when everyday people choose humanity over fear. When a community refuses to look away while their neighbors are hunted."),

            lex.paragraph("It looks like a church parking lot full of volunteers loading groceries into cars. A line of strangers signing up for delivery routes they've never driven. A human chain passing boxes of food out into the cold."),

            lex.paragraph("In Minneapolis, where over 3,000 heavily armed, masked federal agents have turned neighborhoods into occupied territory, that hope is taking shape in thousands of small acts of solidarity. As entire communities have become too terrified to step outside – too aware they could be targeted simply for the color of their skin – people are refusing to let their neighbors go hungry. They're refusing to look away."),

            lex.paragraph("This is one story of how the community is rising up."),

            lex.heading(2, "25,000 Requests for Help"),

            lex.paragraph("At Dios Habla Hoy, a church in south Minneapolis, what started as a few hundred grocery deliveries a week has exploded into something much larger. Nearly 25,000 requests for help have come in recent weeks. Volunteers have made over 14,000 deliveries so far – boxes of food brought directly to the doors of people too afraid to step outside. Bringing 50,000 to 70,000 pounds of food a week to families living in hiding – in America."),

            lex.paragraph("Pastor Sergio Amezcua is at the center of it. He ran a smaller version of this program during the pandemic, but what's happening now, he says, is worse. The fear cuts deeper. It's not just undocumented immigrants hiding inside – it's U.S. citizens. People born here. ICE agents are stopping people on the streets, going door to door, pulling over cars, demanding papers – detaining anyone who can't immediately prove their citizenship."),

            lex.paragraph("Amezcua himself is an immigrant from Mexico, and describes himself as a conservative. When he first heard ICE was coming to Minneapolis, he wasn't worried – agents would go after criminals, he figured, and then leave. That's what the Trump administration kept saying after all; that's what they keep claiming to justify the unjustifiable."),

            lex.paragraph("What he's seen since has shattered that assumption."),

            lex.paragraph("\"This is literally racism in the name of patriotism – and a conservative guy is telling you that,\" he said. \"I feel betrayed by Donald Trump.\""),

            lex.blockquote("This is literally racism in the name of patriotism – and a conservative guy is telling you that."),

            lex.paragraph("Amezcua recounts how, when they first announced the drive on social media – telling families they could help if they were scared to leave their homes – he was expecting a few dozen requests. Within eight hours, they had over 2,000 families asking for help."),

            lex.paragraph("The need has only kept growing, but so has the response. Volunteers have been lining up at the church in droves, waiting to sign up for delivery shifts. Donations keep pouring in. Amezcua is already working to open more distribution hubs across the city. No one knows how long this will last – but the community is settling in for the long haul."),

            lex.paragraph("On Friday afternoon, despite falling snow and freezing temperatures, the church parking lot was a hive of activity. Germaine Grueneberg, a Minneapolis resident, was among the volunteers. She spoke of the need that many people in Minnesota – and around the country – have felt: the need to take action, to do something in the face of unrelenting cruelty. That the time for inaction has passed. That everyone needs to step up."),

            lex.paragraph("\"The desperation is palpable right now, and we need to do something,\" Grueneberg said. \"I'm lucky enough to have the privilege of a comfortable home, being able to buy my own food, being able to go out and feel somewhat safe. It's about time we support our neighbors.\""),

            lex.blockquote("The desperation is palpable right now, and we need to do something. It's about time we support our neighbors."),

            lex.hr(),

            lex.callout("✊", takeActionHtml, "blue"),
            lex.callout("📚", resourcesHtml, "grey"),

            lex.heading(2, "Learn More"),

            lex.paragraph(
                lex.text("To read more about the food drive campaign in Minnesota, visit "),
                lex.link("https://www.nytimes.com/2026/01/20/us/minnesota-groceries-church-volunteer-ice-trump.html", "the New York Times"),
                lex.text(".")
            ),

            lex.paragraph(
                lex.text("You can also watch a short news segment about their efforts on "),
                lex.link("https://www.facebook.com/reel/1929226864668427", "Facebook"),
                lex.text(".")
            )
        )
    };
}

// ============================================================================
// POST: graham.txt
// ============================================================================
function buildGraham() {
    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For children's books about girls and women who stood up for truth, decency, and justice, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
<p>For picture books celebrating Mighty Girls who love to dance, visit <a href="https://www.amightygirl.com/blog?p=12378">Dancing Her Heart Out</a>.</p>
<p>For a powerful book that explores how to find your most courageous self, we highly recommend Bishop Mariann Edgar Budde's "How We Learn to Be Brave: Decisive Moments in Life and Faith" at <a href="https://bookshop.org/a/8011/9780593539217">Bookshop</a> and <a href="https://amzn.to/40GpHtM">Amazon</a>.</p>
<p>It was also recently released in a young readers edition for tweens and teens, ages 10 and up: "We Can Be Brave: How We Learn to Be Brave in Life's Decisive Moments" at <a href="https://bookshop.org/a/8011/9798217113828">Bookshop</a> and <a href="https://amzn.to/3L6lRGk">Amazon</a>.</p>
<p>For books for tweens and teens about girls living under real-life authoritarian regimes throughout history that will help them appreciate how precious democracy truly is, visit <a href="https://www.amightygirl.com/blog?p=32426">The Fragility of Freedom</a>.</p>`;

    return {
        title: "Martha Graham Said No to the Nazis in 1936. Her Company Just Made the Same Choice.",
        tags: [{ name: "#imported" }, { name: "Arts" }, { name: "History" }, { name: "Resistance" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: Facebook CDN image"),

            lex.paragraph("In 1936, Martha Graham received an invitation from the Nazi regime to perform at the Berlin Olympics. It would have been a career-defining moment – a chance to showcase her work on the world stage at a time when many critics still dismissed her as eccentric."),

            lex.paragraph("Graham said no."),

            lex.paragraph("\"I would find it impossible to dance in Germany at the present time,\" she wrote. \"So many artists whom I respect and admire have been persecuted, have been deprived of the right to work for ridiculous and unsatisfactory reasons, that I should consider it impossible to identify myself, by accepting the invitation, with the regime that has made such things possible.\""),

            lex.blockquote("I would find it impossible to dance in Germany at the present time. So many artists whom I respect and admire have been persecuted, have been deprived of the right to work for ridiculous and unsatisfactory reasons, that I should consider it impossible to identify myself, by accepting the invitation, with the regime that has made such things possible."),

            lex.paragraph("She added: \"Some of my concert group would not be welcomed in Germany\" – a reference to the Jewish members of her troupe."),

            lex.paragraph("Nearly 90 years later, the company that bears her name has made another decision about where it will and won't perform. And once again, that decision speaks louder than any dance."),

            lex.heading(2, "A Century of Courage"),

            lex.paragraph("The Martha Graham Dance Company – the oldest dance troupe in America – announced last week that it would not perform at the Kennedy Center this spring. The company had been scheduled for four performances in early April as part of a nationwide tour celebrating its 100th anniversary."),

            lex.paragraph("\"The Martha Graham Dance Company regrets that, for a variety of reasons, we are unable to perform at the Kennedy Center in April,\" the company said in a statement. \"We hope to perform at the center in the future.\""),

            lex.paragraph("They didn't say why. They didn't have to."),

            lex.paragraph("When Trump affixed his name above Kennedy's last month, it was widely viewed as an act of desecration. The Kennedy Center was established by Congress as a \"living memorial\" to the slain 35th president. After Kennedy was killed, thousands of Americans made small donations in his honor to build it."),

            lex.paragraph("Just 27 days before his assassination, Kennedy delivered what historians consider his last major speech, eloquently articulating why the arts matter to democracy: \"When power leads men towards arrogance, poetry reminds him of his limitations. When power narrows the areas of man's concern, poetry reminds him of the richness and diversity of existence. When power corrupts, poetry cleanses.\" Words from that speech are now carved in stone at the Kennedy Center."),

            lex.paragraph("Trump, by contrast, has mounted a sustained assault on arts across the nation. He called for eliminating the National Endowment for the Arts entirely. The Corporation for Public Broadcasting, which funded PBS and NPR for nearly six decades, was defunded by Congress in response to Trump's demands last summer and officially dissolved earlier this month."),

            lex.paragraph("Under Trump's stewardship, ticket sales at the Kennedy Center have plummeted to the worst levels since the pandemic – 43 percent of seats went unsold last fall, compared to just 7 percent one year earlier. To keep performances from appearing empty, the Kennedy Center has been giving away five times as many free tickets as in previous years."),

            lex.paragraph("Legal scholars have called the renaming unlawful since only Congress has authority to change it. Critics mocked it as the type of performative propaganda seen in authoritarian regimes."),

            lex.paragraph("The artistic community's response to the Kennedy Center's desecration has been swift and unrelenting. The Washington National Opera ended its 55-year residency. Jazz musicians, folk singers, children's theaters, and now the nation's oldest dance company have all pulled out rather than perform at a venue twisted into a monument to one man's insatiable ego. Choreographer Doug Varone, who canceled his own company's April performances, put it bluntly: \"The renaming for me has kind of pushed me off a cliff.\""),

            lex.paragraph("John F. Kennedy, Varone said, \"believed in the arts as kind of the beating heart of our nation.\""),

            lex.paragraph("Martha Graham believed that too. She spent her life proving it – not just in what she created, but in what she refused to be part of."),

            lex.paragraph("After refusing the Nazi invitation in 1936, Graham channeled her outrage into her work. Later that year, she premiered \"Chronicle,\" a dance she described as a response to \"the menace of fascism in Europe.\" The piece didn't depict war directly – instead, it evoked its images, its devastation of spirit, and its warning signs."),

            lex.paragraph("In February 1937, she testified before the American Committee for Anti-Nazi Literature, urging artists to be \"watchful of the world and sincere in their art.\""),

            lex.paragraph("Graham once said: \"Great dancers are not great because of their technique. They are great because of their passion.\""),

            lex.blockquote("Great dancers are not great because of their technique. They are great because of their passion."),

            lex.paragraph("A century after she founded her company – and nearly 90 years after she refused to dance for fascists – that passion lives on. Not in a performance, but in the decision to walk away from one."),

            lex.paragraph("Art carries meaning, and meaning carries responsibility. Martha Graham knew that in 1936. Her company knows it now."),

            lex.hr(),

            lex.callout("📚", resourcesHtml, "grey"),

            lex.heading(2, "Learn More"),

            lex.paragraph(
                lex.text("To read more about the Martha Graham Dance Company canceling its performance, visit "),
                lex.link("https://www.nytimes.com/2026/01/16/arts/dance/martha-graham-dance-company-kennedy-center.html", "the New York Times"),
                lex.text(".")
            )
        )
    };
}

// ============================================================================
// POST: greenland.txt
// ============================================================================
function buildGreenland() {
    const takeActionHtml = `<p><strong>Take Action</strong></p>
<p>Now is the time to call on your elected officials to block Trump's imperialistic folly and defend our alliances – there is an action alert on <a href="https://5calls.org/issue/trump-greenland-military-invasion">5 Calls</a> or you can call the Capitol Switchboard at (202) 224-3121.</p>`;

    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For powerful books for tweens and teens about girls living in real-life oppressive societies throughout history where leaders didn't respect the rule of law, visit <a href="https://www.amightygirl.com/blog?p=32426">The Fragility of Freedom</a>.</p>
<p>To introduce kids to inspiring female leaders from around the world, we recommend the picture book <a href="https://www.amightygirl.com/shaking-things-up">"Shaking Things Up: 14 Young Women Who Changed the World"</a> and the illustrated biography <a href="https://www.amightygirl.com/herstory">"HerStory: 50 Women and Girls Who Shook the World"</a> for ages 8 to 13.</p>
<p>For children's books about more extraordinary women from around the world, visit <a href="https://www.amightygirl.com/blog?p=33102">50 Children's Books About Mighty Girls & Women Around The World</a>.</p>
<p>To inspire children and teens with the true stories of girls and women who dared to fight for change throughout history, check out <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>`;

    return {
        title: "\"What Has Become of Our Country?\": Greenland's Foreign Minister Breaks Down as Trump Threatens Allies",
        tags: [{ name: "#imported" }, { name: "Foreign Policy" }, { name: "Democracy" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: http://fb-images.amightygirl.com/316489315054055_1312602737564062.jpg"),

            lex.paragraph("When Greenland's Foreign Minister Vivian Motzfeldt broke down in tears after meeting at the White House, the world saw something rare: the human cost of Trump's bullying – of Trump's delusions – laid bare."),

            lex.paragraph("\"We are very strong,\" Motzfeldt said, her voice breaking. \"We are doing our utmost. But the last days, naturally... I am getting very emotional. I am overwhelmed.\""),

            lex.blockquote("We are very strong. We are doing our utmost. But the last days, naturally... I am getting very emotional. I am overwhelmed."),

            lex.paragraph("This was not weakness. This was a leader carrying the weight of defending her homeland against relentless pressure from the most powerful country on Earth. A country that was supposed to be an ally. A country now threatening military force to take what it wants. A country led by a man whose sanity is now being openly questioned by world leaders."),

            lex.paragraph("Motzfeldt and her colleagues have done everything right – met every provocation with restraint, every insult with composure. Their answer has never changed: Greenland is not for sale. And for that, they've endured weeks of intimidation from an administration that mistakes cruelty for strength."),

            lex.paragraph("No leader should be pushed to tears for saying \"no.\" No people should live in fear because one man's ego demands their homeland. This is what Trump has reduced us to – a moment of national shame, where the United States bullies its closest allies while the world watches in disbelief."),

            lex.paragraph("To Vivian Motzfeldt: We see your strength. To Greenland: We see your dignity. To Denmark: We see your resolve. To fellow Americans: This is not who we're supposed to be."),

            lex.heading(2, "76 Years of Alliance, Threatened"),

            lex.paragraph("76 years ago, we founded NATO together to stop exactly this kind of thing – powerful countries seizing territory from smaller ones because they felt like it. Now our president threatens you with \"the easy way or the hard way\" while a Republican senator has to stand on the Senate floor and say \"I'm sick of stupid.\""),

            lex.paragraph("To our friends in Denmark and Greenland, the American people haven't lost our minds. Just \"Putin's poodle\" – as the European press calls him – at its helm. We stand with you."),

            lex.paragraph("This weekend, we heard your voices. Across Denmark and Greenland, thousands filled the streets in what one protester called \"an unseen level of resentment towards the U.S.\" In Copenhagen, over 15,000 people marched from City Hall to the U.S. Embassy, waving Danish and Greenlandic flags, wearing red \"Make America Go Away\" caps, and chanting \"Kalaallit Nunaat\" – Greenland's name in its own language. In Nuuk, roughly 5,000 turned out – nearly 10% of the island's entire population – holding signs reading \"Yankee go home\" and \"Greenland is not for sale.\""),

            lex.paragraph("The message was unified and unmistakable: we are not for sale, we will not be taken, and we will decide our own future."),

            lex.paragraph("For weeks, Trump has been escalating his rhetoric about seizing Greenland, going so far as to openly threaten military action against our NATO allies. On Saturday, he continued his role as bully-in-chief, slapping 10% tariffs on eight of America's closest allies until Denmark agrees to sell Greenland. The tariffs jump to 25% in June. The move provoked immediate fury. French President Emmanuel Macron declared that \"no intimidation nor threat will influence us.\" Sweden's prime minister said flatly: \"We will not let ourselves be blackmailed.\""),

            lex.paragraph("JD Vance – ever Trump's toady – set the tone for Motzfeldt's White House visit. He has been harshly critical of Denmark, accusing Copenhagen of \"neglect and inaction\" and declaring: \"You have not done a good job by the people of Greenland.\" He dismissed European criticism as \"bellyaching\" and, ironically, characterized Danish pushback as \"bullying\" – this from an administration threatening military force against an ally."),

            lex.paragraph("Vance's comments elicited outrage across Europe. Denmark's Foreign Minister responded: \"We do not appreciate the tone in which this is being delivered. This is not how you speak to close allies.\" Former Danish Prime Minister Helle Thorning-Schmidt called it \"a little bit insulting, to be honest, that we have stood side by side with America for decades.\""),

            lex.heading(2, "Republicans Break Ranks"),

            lex.paragraph("Trump's obsession with Greenland has even driven Republicans – who have spent much of the year in silent lockstep with the president – to finally speak out. Senator Thom Tillis (R-NC) wrote on social media that the tariffs were \"bad for America, bad for American businesses, and bad for America's allies. It's great for Putin, Xi and other adversaries who want to see NATO divided.\" He called the push to seize an ally's territory \"beyond stupid.\""),

            lex.paragraph("Representative Don Bacon (R-NE) went further, calling it \"utter buffoonery\" and likening it to something Russia would do. \"You don't treat allies that way,\" Bacon said. \"You do that with Russia or China, Iran – but don't treat your best friends like a piece of [excrement].\" Bacon warned that if Trump actually invaded Greenland, \"it would be the end of his presidency. Most Republicans know this is immoral and wrong. I will stand up against it.\""),

            lex.paragraph("Former Senate Republican Leader Mitch McConnell warned from the Senate floor that seizing Greenland would \"incinerate\" the NATO alliance and called it \"an unprecedented act of strategic self-harm.\""),

            lex.paragraph("So what's behind this? With 86% of Americans opposing military action against Greenland according to a new poll released this week, Congress broadly opposed, our closest allies outraged, and the entire enterprise threatening to shatter Western security cooperation – why is Trump so obsessed?"),

            lex.paragraph("The Trump administration's stated reason is \"national security.\" But as Tillis pointed out, that argument collapses under scrutiny. \"At one point we had 17 military installations in Greenland and they'd be happy to have us back,\" he said from the Senate floor. \"They're not refusing to have us have access to project power into the Arctic. We can do it without taking over a NATO country.\" You don't have to own territory to have bases there – we don't own South Korea, Japan, or Germany, but we have massive military presences in all of them. The logic is, as Tillis put it, \"silly on steroids.\""),

            lex.heading(2, "Ego and Grift"),

            lex.paragraph("So what's really driving this? With Trump, it's often impossible to untangle the delusions of grandeur – a desire to go down in history as some sort of imperialist conqueror – from the opportunities for grift. But we do know this: according to former National Security Advisor John Bolton, the man who first put the idea of \"buying Greenland\" into Trump's head was his longtime friend, billionaire Ronald Lauder, the heir to the Estée Lauder cosmetics fortune. And as Trump has ramped up his threats, Lauder has quietly been acquiring commercial holdings in Greenland, including stakes in companies pursuing water exports and mineral extraction."),

            lex.paragraph("And then there's ego – Trump's astoundingly unquenchable ego. A message that became public on Monday lays bare the pettiness at the core of this crisis. In a text to Norway's Prime Minister, Trump complained that he wasn't awarded the Nobel Peace Prize – and claimed this snub gave him license to abandon peace altogether. \"Considering your Country decided not to give me the Nobel Peace Prize for having stopped 8 Wars PLUS, I no longer feel an obligation to think purely of Peace,\" wrote Trump."),

            lex.paragraph("From there, he unleashed pure delusion: \"I have done more for NATO than any person since its founding, and now, NATO should do something for the United States. The World is not secure unless we have Complete and Total Control of Greenland.\" Asked Monday whether he would use military force, Trump replied: \"No comment.\""),

            lex.paragraph("The situation has grown so grave that even the Catholic archbishop for the U.S. military – a known conservative and former president of the U.S. Conference of Catholic Bishops – warned today that American troops could morally refuse orders to attack Greenland. \"It does not seem really reasonable that the United States would attack and occupy a friendly nation,\" Archbishop Timothy Broglio said in a BBC interview. \"It would be morally acceptable to disobey that order.\""),

            lex.paragraph("Trump's behavior has grown so erratic that members of Congress are openly questioning his mental fitness for office. Senator Chris Murphy called the Nobel Prize message \"the ramblings of a man who has lost touch with reality.\" Senator Ed Markey called for invoking the 25th Amendment. A CNN medical analyst urged \"a bipartisan congressional inquiry into presidential fitness.\""),

            lex.paragraph("And just hours after his unhinged letter to Norway became public, Trump posted an AI-generated image to social media showing a map of the Western Hemisphere with the American flag draped over not just Greenland, but Canada and Venezuela as well – explicitly threatening America's closest neighbor. Lars-Christian Brask, deputy speaker of the Danish parliament, asked the question now on many minds: \"Is the president capable of running the United States?\""),

            lex.paragraph("The answer, increasingly, appears to be no. What we're left with is an unraveling president threatening to blow up a 76-year alliance for reasons that benefit his billionaire friends, destabilize Western security, and – as multiple critics have noted – hand a massive win to Vladimir Putin."),

            lex.heading(2, "Where We Go From Here"),

            lex.paragraph("Fundamentally, it's up to Americans and our representatives in Congress to restrain Trump's erratic impulses, to stand up for the sovereignty of our allies, and to recognize that mutual respect matters."),

            lex.paragraph("For a year, Trump has tried to pull the U.S. out of the global community – withdrawing from 66 international institutions, slashing 86% of foreign aid that long served as an inexpensive way to build global soft power, creating a void that China and Russia have rushed to fill."),

            lex.paragraph("We're weaker for it, and less respected as a nation than at any point in modern history."),

            lex.paragraph("Trump's impulsivity, his delusions of grandeur, his malignant narcissism – it's been poisoning our own politics for over a decade. Now it's poisoning our relationships with the countries that have stood by us through two World Wars, the Cold War, and the War on Terror."),

            lex.paragraph("To Vivian Motzfeldt, to the people of Greenland, to our Danish friends: You should not have to be strong against us."),

            lex.paragraph("For 76 years, you have been our partners, our allies, our friends. You fought beside us. You trusted us. And now you are being bullied by the very country that was supposed to have your back. We are sorry."),

            lex.paragraph("The American people see what is happening, and overwhelmingly reject it. Trump does not speak for us. He never did. We stand with you."),

            lex.hr(),

            lex.callout("✊", takeActionHtml, "blue"),
            lex.callout("📚", resourcesHtml, "grey"),

            lex.heading(2, "Learn More"),

            lex.paragraph(
                lex.text("To read more about Trump's actions against Denmark and Greenland, visit "),
                lex.link("https://www.nytimes.com/2026/01/17/us/politics/trump-eu-tariffs-greenland.html", "the New York Times"),
                lex.text(".")
            ),

            lex.paragraph(
                lex.text("To read more about how Ronald Lauder encouraged Trump's imperial ambitions, visit "),
                lex.link("https://www.theguardian.com/us-news/2026/jan/15/ronald-lauder-billionaire-donor-donald-trump-ukraine-greenland", "the Guardian"),
                lex.text(".")
            ),

            lex.paragraph(
                lex.text("To read about Trump's letter to Norway, visit "),
                lex.link("https://www.theatlantic.com/ideas/2026/01/trump-letter-to-norway/685676/", "the Atlantic"),
                lex.text(".")
            )
        )
    };
}

// ============================================================================
// POST: lacore.txt
// ============================================================================
function buildLacore() {
    const takeActionHtml = `<p><strong>Take Action</strong></p>
<p>To learn more about Nancy Lacore's campaign and how to get involved, visit <a href="https://www.nancylacore.com/">her campaign website</a>.</p>
<p>For women considering running for office at any level, there are several organizations that can help including <a href="https://emergeamerica.org">Emerge America</a>, <a href="https://voterunlead.org/">Vote Run Lead</a>, and <a href="https://www.sheshouldrun.org">She Should Run</a>.</p>`;

    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For books for children about trailblazing female political leaders in the U.S. – both historically and in modern times – visit <a href="https://www.amightygirl.com/blog?p=11162">Remember the Ladies</a>.</p>
<p>For a children's book that gives groundbreaking women in the military, past and present, the respect they deserve, we highly recommend <a href="https://www.amightygirl.com/heroism-begins-with-her">"Heroism Begins With Her: Inspiring Stories of Bold, Brave, and Gutsy Women in the U.S. Military"</a> for ages 9 and up.</p>
<p>For more books for young readers that honor the service of women in the military, visit <a href="https://www.amightygirl.com/blog?p=12356">The Price of Peace</a>.</p>
<p>For books for children and teens about the importance of standing up for truth, decency, and justice, even in dark times, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
<p>To stay connected with A Mighty Girl, you can sign up for <a href="https://www.amightygirl.com/forms/newsletter">our free email newsletter</a>.</p>`;

    return {
        title: "Three-Star Admiral Fired by Hegseth Announces Run for Congress: \"I Am Not Done Serving\"",
        tags: [{ name: "#imported" }, { name: "Politics" }, { name: "Military" }, { name: "Women Leaders" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: http://fb-images.amightygirl.com/316489315054055_1313657254125277.jpg (Thanks to ABC News)"),

            lex.paragraph("Vice Admiral Nancy Lacore, one of the senior military leaders fired without cause by Defense Secretary Pete Hegseth last summer, announced on Tuesday that she's running for the Congressional seat of Republican Nancy Mace in South Carolina's 1st Congressional District – turning her dismissal from the Pentagon into a fight to flip a Republican House seat."),

            lex.paragraph("\"After decades of service to our country, a career that started as a Navy pilot and finished as a three-star admiral, I was removed from my position without cause,\" Lacore declared in her campaign announcement. \"I still have more to give, more to fight for, more work to do – and I am not done serving.\""),

            lex.blockquote("I still have more to give, more to fight for, more work to do – and I am not done serving."),

            lex.heading(2, "A Trailblazer's Career"),

            lex.paragraph("Lacore is a trailblazer in every sense: a 35-year Navy veteran who began her career as a helicopter pilot and rose to become a three-star admiral and the 16th Chief of the Navy Reserve, where she led more than 60,000 sailors. A native of Albany, New York, she followed in her father's footsteps by accepting an ROTC scholarship to the College of the Holy Cross, earning her naval aviator wings in 1993."),

            lex.paragraph("Over three and a half decades, she accumulated approximately 1,300 flight hours in military aircraft, deployed to Afghanistan in 2011, commanded Camp Lemonnier in Djibouti, and served as the 93rd Commandant of Naval District Washington before ascending to lead the Navy Reserve. Her awards include the Legion of Merit, Defense Meritorious Service Medal, four Meritorious Service Medals, and four Navy Commendation Medals."),

            lex.paragraph("Her firing on August 22, 2025 – exactly one year after taking command of the Navy Reserve – came alongside Lt. Gen. Jeffrey Kruse, who led the Defense Intelligence Agency, and Rear Adm. Milton Sands, who commanded the Navy SEALs. The Defense Department offered no explanation for her dismissal beyond the catchall \"loss of confidence,\" the same vague justification Hegseth has used to fire dozens of America's most senior military leaders."),

            lex.paragraph("Ironically, this unprecedented purge has been conducted by the least qualified Defense Secretary in modern history – a former Fox News TV host with no senior military command experience, no experience managing large organizations, and no previous government service at any level."),

            lex.heading(2, "\"A Recipe for an Authoritarian Military\""),

            lex.paragraph("This systematic dismantling of military leadership has alarmed national security experts across the political spectrum. Five former defense secretaries – including retired Gen. Jim Mattis, Trump's own first defense secretary – condemned the firings as \"reckless\" in a joint letter to Congress, asking for \"immediate hearings to assess the national security implications\" of the dismissals."),

            lex.paragraph("Former National Security Council member Kori Schake, a George W. Bush adviser, said the Trump administration is \"squandering an enormous amount of talent.\" Democratic Rep. Seth Moulton of Massachusetts, a Marine officer who served in Iraq and now sits on the House Armed Services Committee, was blunter: \"That's a recipe not just for a politicized military, but an authoritarian military. That's the way militaries work in Russia and China and North Korea.\""),

            lex.paragraph("In Lacore's case, her extensive military record and broader community service show the high caliber of leader that Hegseth has dismissed without cause. After returning from Afghanistan in 2012, she visited the Women in Military Service for America Memorial for the first time and found herself paging through a book devoted to the stories of women who died in Iraq and Afghanistan – and realized that even after 24 years in the Navy and her own deployment to a war zone, she had no idea how many women had been killed."),

            lex.paragraph("\"As a woman who had just served in Afghanistan, I really had no idea who had been killed, how many, what services,\" she said. \"And so, I was like, 'You know what, I can do something about this.'\""),

            lex.heading(2, "Valor Run"),

            lex.paragraph("So she did. In 2014, Lacore founded Valor Run, running 160 miles in 160 hours – one mile for each of the 160 American servicewomen who died in Iraq and Afghanistan – from Chesapeake, Virginia to the Women's Memorial at Arlington National Cemetery, raising $33,000 for military charities."),

            lex.paragraph("\"It's not about me running,\" she said at the time. \"It's about the people coming together and recognizing all the women who have died.\" The nonprofit ran for ten years, awarding more than $30,000 in scholarships to children whose mothers served in those wars."),

            lex.paragraph("Lacore's campaign is centered on putting people first – affordability, opportunity, and honoring service. \"Hard work should result in a stable life,\" she said. \"Americans deserve a lower cost of living – housing, healthcare, childcare, and daily essentials – so families, seniors, veterans, and young Americans can build secure futures.\" With four of her six children now in the workforce, she knows the challenges young people, in particular, are facing firsthand."),

            lex.heading(2, "Can She Flip the Seat?"),

            lex.paragraph("South Carolina's 1st District, which includes Charleston, Beaufort, and the surrounding Lowcountry, leans Republican – Trump won it by 13 points in 2024. But there's precedent for an upset: in 2018, Democrat Joe Cunningham flipped this very seat in one of the biggest upsets of the midterm cycle, becoming the first Democrat to represent the Charleston-based district since 1981. Cunningham lost narrowly to Mace in 2020, but Democrats believe that in a wave election year, with the right candidate, the seat could flip again."),

            lex.paragraph("Nancy Lacore – a decorated combat veteran, a three-star admiral, a mother of six, and the founder of a nonprofit to honor fallen servicewomen – may be exactly that candidate. As she declared: \"I've served my whole life, and I'm not done yet.\""),

            lex.hr(),

            lex.callout("✊", takeActionHtml, "blue"),
            lex.callout("📚", resourcesHtml, "grey"),

            lex.heading(2, "Learn More"),

            lex.paragraph(
                lex.text("To read more about Lacore's Congressional launch, visit "),
                lex.link("https://abcnews.go.com/Politics/navy-admiral-removed-hegseth-announces-run-congress/story", "ABC News"),
                lex.text(".")
            )
        )
    };
}

// ============================================================================
// POST: liuzzo.txt
// ============================================================================
function buildLiuzzo() {
    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For two in-depth accounts of Viola Liuzzo's story, we recommend <a href="https://www.amightygirl.com/from-selma-to-sorrow">"From Selma to Sorrow: The Life and Death of Viola Liuzzo"</a> and <a href="https://amzn.to/3K01D0a">"Selma and the Liuzzo Murder Trials"</a>.</p>
<p>For two books to introduce children to heroic girls and women of the famous Selma March, we highly recommend <a href="https://www.amightygirl.com/child-of-the-civil-rights-movement">"Child of the Civil Rights Movement"</a> for ages 4 to 8 and <a href="https://www.amightygirl.com/turning-15-on-the-road-to-freedom">"Turning 15 on the Road to Freedom: My Story of the Selma Voting Rights March"</a> for 12 and up.</p>
<p>To inspire children and teens with more true stories of girls and women who fought for change throughout history, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
<p>To introduce children and teens to more courageous women who helped lead the fight for equality, we've shared many reading recommendations in our blog post <a href="https://www.amightygirl.com/blog?p=11177">50 Inspiring Books on Girls & Women of the Civil Rights Movement</a>.</p>
<p>To stay connected with A Mighty Girl, you can sign up for <a href="https://www.amightygirl.com/forms/newsletter">our free email newsletter</a>.</p>`;

    return {
        title: "\"It's Everybody's Fight\": Viola Liuzzo, the Mother Who Gave Her Life for Civil Rights",
        tags: [{ name: "#imported" }, { name: "History" }, { name: "Civil Rights" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: http://fb-images.amightygirl.com/316489315054055_1311984714292531.jpg"),

            lex.paragraph("She was 39. A mother. A woman who looked at a community under siege – a community not her own – and decided its fight was her fight. She refused to look away. She got in her car to help. And she was shot in the head by men the state refused to hold accountable – while the system called her criminal and turned its scrutiny on her. This was 1965. This was Viola Liuzzo. Sixty years later, the echoes are deafening in Minneapolis."),

            lex.paragraph("Liuzzo was a Detroit civil rights activist who had traveled to Alabama in response to Dr. Martin Luther King, Jr.'s call for volunteers, telling her husband that the civil rights struggle was \"everybody's fight.\" After the historic Selma to Montgomery march, she was murdered by the Ku Klux Klan – the far-right, white supremacist terrorist organization."),

            lex.heading(2, "March 25, 1965"),

            lex.paragraph("On March 25, 1965, the final day of the Selma to Montgomery march, Liuzzo was using her car to shuttle marchers from Montgomery back to Selma, along with 19-year-old fellow activist Leroy Moton. When she stopped at a red light, a car filled with local Klan members pulled up alongside them. Seeing Liuzzo, a White woman, and Moton, a Black man, together, they followed. They pulled a gun and shot directly at Liuzzo. She was killed by a bullet to the head; Moton, covered in her blood, pretended to be dead when the Klan members investigated the crashed vehicle."),

            lex.paragraph("Liuzzo's murder shocked millions and, along with outrage at the violent treatment of Selma protesters, helped spur the signing of the historic 1965 Voting Rights Act five months later."),

            lex.paragraph("Liuzzo had grown up in deep poverty in Tennessee and was already an active member of the Detroit NAACP when she saw television footage of hundreds of civil rights activists beaten at the Edmund Pettus Bridge during the first attempted march on March 7, 1965. Horrified by \"Bloody Sunday,\" she decided to heed King's call."),

            lex.paragraph("Her husband was initially opposed, telling her that civil rights \"isn't your fight.\" She responded that \"it's everybody's fight\" and drove to Selma to volunteer during the five-day march. Liuzzo called her family nightly with updates. She was thrilled by the march's success and to be contributing to what she considered the most important fight of her time."),

            lex.blockquote("It's everybody's fight."),

            lex.heading(2, "The Aftermath"),

            lex.paragraph("After her death, prominent civil rights leaders – including King, James Farmer, and Roy Wilkins – attended Liuzzo's funeral in Detroit. The four Klan members were quickly arrested; one was a paid FBI informant and protected from prosecution. The other three were tried for murder in Alabama, but all-white juries refused to convict – the first trial ended in a hung jury, the second in acquittal. It was only after the federal government stepped in, charging them with conspiracy to violate Liuzzo's civil rights, that they were found guilty and sentenced to ten years in prison."),

            lex.paragraph("In an attempt to obscure the federal informant's presence in the car, FBI Director J. Edgar Hoover launched a smear campaign against Liuzzo – shifting scrutiny from the killers to the victim. He spread allegations that she was a drug addict and having an affair with Moton."),

            lex.paragraph("Critics questioned what kind of mother would leave her children to involve herself in such dangerous work – to involve herself in a fight that, they said, was not hers. As author Mary Stanton later wrote, \"The media took only days to completely transform Viola Liuzzo from a murder victim to an outside agitator and a symbol of reckless female defiance.\""),

            lex.blockquote("The media took only days to completely transform Viola Liuzzo from a murder victim to an outside agitator and a symbol of reckless female defiance."),

            lex.heading(2, "Hoover's Legacy of Abuse"),

            lex.paragraph("Hoover and the FBI's role was uncovered in 1978 when her children obtained FBI case documents under the Freedom of Information Act. What they found was part of a much larger pattern. Hoover had run the FBI for nearly five decades, building it into a powerful and secretive agency that operated largely without oversight. His COINTELPRO program – exposed after activists burglarized an FBI field office in 1971 – turned the FBI's machinery against civil rights organizations and their leaders: illegal surveillance, forged documents, disinformation."),

            lex.paragraph("Hoover called Martin Luther King Jr. \"the most dangerous Negro in America\" and authorized agents to send King an anonymous letter urging him to commit suicide. In 1975, the Senate's Church Committee investigated COINTELPRO and concluded that the FBI had engaged in a \"pattern of reckless disregard of activities that threatened our constitutional system.\""),

            lex.paragraph("The revelations were so damning that Congress passed reforms limiting FBI directors to a single ten-year term – a safeguard designed to ensure no one could ever again wield such unchecked power. Hoover's name became synonymous with the abuse of federal authority: surveillance as a weapon, disinformation as policy, and the criminalization of those who challenged the state."),

            lex.heading(2, "Her Legacy"),

            lex.paragraph("While her story was largely forgotten for many years, Liuzzo's commitment and sacrifice has received more recognition recently. She was posthumously awarded the 2017 Fred L. Shuttlesworth Human Rights Award, named in honor of the co-founder of the Southern Christian Leadership Conference, which honors individuals who contributed to civil and human rights."),

            lex.paragraph("The loss of their mother was devastating to her children, but they are deeply proud of how she lived and the legacy she left. Her daughter Mary Liuzzo Lilleboe says that when they obtained her mother's journal from the FBI, she saw Liuzzo had written, \"I can't sit back and watch my people suffer.\""),

            lex.paragraph("To Lilleboe, that passage sums up what drove her mother: \"She actually believed it when Christ said that the suffering and needy are our people. Mom saw all other human beings as her people.\""),

            lex.blockquote("She actually believed it when Christ said that the suffering and needy are our people. Mom saw all other human beings as her people."),

            lex.hr(),

            lex.callout("📚", resourcesHtml, "grey")
        )
    };
}

// ============================================================================
// POST: renee-good.txt
// ============================================================================
function buildReneeGood() {
    const takeActionHtml = `<p><strong>Take Action</strong></p>
<p>Call your representative at (202) 224-3121. Demand they cosponsor articles of impeachment against Kristi Noem. Renee Nicole Good deserves justice.</p>
<p>Protests demanding justice for Renee are being organized nationwide for this weekend – to find one in your area, visit <a href="https://tinyurl.com/yeyffdp8">this list of events</a>.</p>
<p>To help Renee's wife and son at this terrible time, there is a <a href="https://www.gofundme.com/f/support-for-renee-goods-wife-and-son">GoFundMe campaign</a>.</p>`;

    const resourcesHtml = `<p><strong>Resources</strong></p>
<p>For books for children and teens about the importance of standing up for truth, decency, and justice, even in dark times, visit <a href="https://www.amightygirl.com/blog?p=14364">Dissent Is Patriotic</a>.</p>
<p>For books for tweens and teens about girls living under real-life authoritarian regimes throughout history that will help them appreciate how precious democracy truly is, visit <a href="https://www.amightygirl.com/blog?p=32426">The Fragility of Freedom</a>.</p>
<p>To stay connected with A Mighty Girl, you can sign up for <a href="https://www.amightygirl.com/forms/newsletter">A Mighty Girl's newsletter</a>.</p>`;

    return {
        title: "\"They Killed My Wife\": Renee Nicole Good, Mother and Poet, Shot by ICE While Trying to Drive Away",
        tags: [{ name: "#imported" }, { name: "Immigration" }, { name: "Civil Rights" }, { name: "Justice" }],
        doc: lex.document(
            lex.paragraph("❓ TK [MISSING]: Featured image needed. Source: Facebook CDN image (Thanks to TRM)"),

            lex.paragraph("Renee Nicole Good was a 37-year-old mother of three, a poet, a wife, and she died an American hero. \"Loving, forgiving, and affectionate,\" her mother called her – the kind of person who did not turn away when she saw her neighbors in danger. She was a peaceful resistor, exercising the most sacred of American rights: to be present, to bear witness, to hold power accountable. Yesterday, she drove out to watch over her community as federal agents terrorized their Minneapolis neighborhood. When she attempted to leave, an ICE agent fired three shots through her open driver's window, striking her in the head."),

            lex.paragraph("A frame-by-frame analysis of the shooting footage by CBS News, conducted with retired ICE agent Eric Balliet, showed that the agent who murdered Renee deliberately walked into the path of her car before he opened fire. It was obvious to Balliet – a 25-year veteran who was himself injured in a vehicular assault in 2008 – that Renee's wheels were turned to the right and she was not trying to strike the agent."),

            lex.paragraph("\"She's trying to get around that vehicle. She's trying to get away,\" he observed. By positioning himself where he did, Balliet continued, the agent essentially created a pretext for shooting, noting: \"You're almost inducing a shooting if that person decides to flee.\""),

            lex.heading(2, "The Aftermath"),

            lex.paragraph("What happened next may be even more damning than the shooting itself. After Renee's car collided into a utility pole across the street, the agents refused to allow a doctor who was right there, begging to help, to administer first aid or even check for a pulse. \"The ICE agents told him to back up and stay on the sidewalk,\" a witness reported to Sahan Journal. It took ten more minutes for an ambulance to arrive but the agents refused to clear a path to Renee's car, forcing emergency responders to approach on foot."),

            lex.paragraph("\"They carried her body out, just like by her limbs, they didn't even have a stretcher,\" another witness said. \"She was carried out like a sack of potatoes.\" One neighbor who witnessed paramedics performing CPR on Good in a snowbank said they \"didn't rush her away, they didn't have sirens or anything.\""),

            lex.paragraph("Renee was already gone. She had died in her car surrounded by her six-year-old son's stuffed animals."),

            lex.paragraph("Her wife, Rebecca, rushed to Renee's side after the crash. A witness recounted how, covered in Renee's blood and brain matter, she collapsed in the snow sobbing and screaming: \"They killed my wife. I don't know what to do. We have a 6-year-old at school... we're new here, we don't have anyone.\""),

            lex.blockquote("They killed my wife. I don't know what to do. We have a 6-year-old at school... we're new here, we don't have anyone."),

            lex.heading(2, "The Administration's Lies"),

            lex.paragraph("The Trump administration wasted no time in spinning lies about Renee's murder – blatant, vile lies, easily refuted by the extensive video footage available from multiple angles."),

            lex.paragraph("Trump himself quickly turned to social media to post smears, calling the screaming woman \"obviously, a professional agitator\" – his sociopathic dismissal of a woman shrieking in agony and horror, her wife's blood still warm on her face, moments after watching her be executed at point-blank range. He then turned his venom on Renee, shamelessly lying that she had \"violently, willfully, and viciously ran over the ICE Officer, who seems to have shot her in self defense.\""),

            lex.paragraph("\"Self defense.\" It is the same lie they tell every time. In the last four months alone, DHS agents have fired on at least nine people while in their vehicles – claiming \"self-defense\" in every single case. In case after case, video evidence has later contradicted the government's account. The playbook is now familiar: shoot first, lie immediately, smear the victim before the body is cold."),

            lex.paragraph("The full weight of the federal government's propaganda machine is now trying to turn a poet, a mother, a woman who spent her life taking care of others, into some kind of violent assailant. It is despicable. It is a disgrace. Renee Nicole Good was one of the best of America – a person who refused to look away in the face of injustice."),

            lex.paragraph("We will not allow Renee's memory to be tarnished by the shameful lies of a rogue administration. So let us tell you about the woman they murdered."),

            lex.heading(2, "Who Was Renee Nicole Good?"),

            lex.paragraph("Originally from Colorado, Renee lived in Minneapolis with her wife and youngest child – a six-year-old boy – just blocks from where she was killed. She described herself on Instagram as \"poet and writer and wife and mom and shitty guitar strummer.\" She won an undergraduate poetry prize at Old Dominion University in 2020 for a poem called \"On Learning to Dissect Fetal Pigs.\" Her mother, Donna Ganger, called her \"one of the kindest people I've ever known. She was extremely compassionate. She's taken care of people all her life.\""),

            lex.blockquote("One of the kindest people I've ever known. She was extremely compassionate. She's taken care of people all her life."),

            lex.paragraph("Renee's murder by an ICE agent was extensively documented by multiple eye-witness videos – and they tell a very different story than the one the Trump administration fabricated. The footage shows her burgundy Honda Pilot stopped sideways in the street. With her window down, she waves an ICE vehicle past her. This is the \"violent rioter\" who was trying to \"kill\" federal agents – a woman politely waving them by. Then a gray pickup pulls up. Two masked agents get out; one yanks on her door handle and yells at her to \"get out of the f*cking car.\""),

            lex.paragraph("She reverses, turns her wheels to the right, and pulls away from the agents. \"She was probably terrified,\" her mother said later. A third agent walks toward the front of the vehicle. As the car begins to pull away – wheels turned right, clearly trying to go around him – he draws his weapon and fires three shots through the driver's side window as the car passes him. Her car continues forward and crashes into a utility pole across the street. After walking over to look at Renee's bloody body in the car, the agent who shot her quickly returns to his car and leaves the active crime scene."),

            lex.paragraph("No agents were in front of the car when shots were fired. No officer was run over. No officer appeared injured. The Guardian reported \"no visible sign in the videos\" of any injuries to ICE agents, and the agent who fired is seen on video, walking away and holstering his weapon moments later, unharmed. Yet Noem claimed he was \"hit by the vehicle\" and had to be treated at a hospital. Trump, with characteristic disregard for the truth, posted that \"based on the attached clip, it is hard to believe [the agent] is alive.\""),

            lex.paragraph("Kristi Noem went on to call Renee a \"domestic terrorist,\" claiming that she had \"attempted to run [the ICE officers] over and rammed them with her vehicle. An officer of ours acted quickly and defensively, shot, to protect himself and the people around him.\" Blaming her for her own murder, Vance monstrously called her death \"a tragedy of her own making.\" DHS spokesperson Tricia McLaughlin accused her of being a \"violent rioter\" who \"weaponized her vehicle\" to \"kill\" federal agents."),

            lex.heading(2, "Officials Respond"),

            lex.paragraph("Minneapolis Mayor Jacob Frey's response to the Trump administration's lies was unequivocal: \"Having seen the video myself, I want to tell everybody directly, that is bullshit. This was an agent recklessly using power that resulted in somebody dying, getting killed. The narrative that this was just done in self-defense is a garbage narrative. That is not true. It has no truth.\""),

            lex.blockquote("Having seen the video myself, I want to tell everybody directly, that is bullshit. This was an agent recklessly using power that resulted in somebody dying, getting killed."),

            lex.paragraph("Governor Tim Walz was equally direct: \"I've seen the video. Don't believe this propaganda machine.\" At a press conference, Walz called the shooting \"the consequences of governance designed to generate fear, headlines and conflict.\" He continued: \"We have someone dead, in their car, for no reason whatsoever. We've been warning for weeks that the Trump administration's dangerous, sensationalized operations are a threat to our public safety, that someone was going to get hurt. Just yesterday, I said exactly that.\""),

            lex.paragraph("Even Minneapolis Police Chief Brian O'Hara, careful not to prejudge the investigation, couldn't hide his concern: \"In any professional law enforcement agency in the country, I think they would tell you it's obviously very concerning whenever there's a shooting into a vehicle of someone who's not armed.\" He added that while deadly force \"is possible, and at times it is justified,\" \"most law enforcement agencies in the country have trained very intensely to try and minimize the risk\" of using deadly force."),

            lex.heading(2, "A Pattern of Misconduct"),

            lex.paragraph("Renee's killing, while shocking, should not be surprising given what we know about ICE's current workforce. Her murder is the culmination of a disturbing pattern of misconduct that experts have linked directly to the Trump administration's aggressive push to rapidly expand ICE's ranks."),

            lex.paragraph("Stephen Miller, Trump's deputy chief of staff, set a quota of 3,000 arrests per day in a meeting where he reportedly berated ICE officials and threatened to fire field office leaders who posted the lowest arrest numbers. To meet these demands, the administration has embarked on a frantic hiring surge, doubling its ranks in the past year, hiring over 12,000 new agents – a 120% increase that brought the agency from roughly 10,000 personnel to more than 22,000."),

            lex.paragraph("Multiple investigations have revealed the devastating consequences of this rushed expansion: training has been slashed from six months to as little as six weeks, the traditional interview process has been essentially eliminated in favor of online application reviews and provisional clearances, and recruits have been rushed to the training academy before background checks were completed. More than one-third of recruits have failed basic fitness tests, and roughly half have failed open-book exams on immigration and constitutional law."),

            lex.paragraph("History offers a cautionary tale: after a similar hiring surge at Customs and Border Protection in the late 2000s, misconduct arrests of border control officers rose 44 percent. Between 2005 and 2012, there were 2,170 misconduct arrests of CBP officers and agents – ranging from corruption to domestic violence to taking bribes to smuggle drugs and people – meaning one CBP officer or agent was arrested every single day for seven years. Even by 2017, a decade after the hiring surge, the pace had only slowed to one arrest every 36 hours."),

            lex.paragraph("Former ICE Director John Sandweg described what happened as a result of such rushed hiring practices: \"When we rushed to hire Border Patrol agents, we ended up getting individuals who just weren't well suited for some of the stressful encounters you have as a law enforcement agent. They resorted to force too quickly. They resorted to force that was unreasonable.\""),

            lex.heading(2, "Impunity"),

            lex.paragraph("This is not speculation. We saw this pattern in October in Chicago, when Border Patrol agent Charles Exum shot Marimar Martinez five times – leaving her with seven gunshot wounds – after she allegedly bumped his vehicle. Exum then drove the government SUV, a key piece of evidence, 1,100 miles back to Maine. When text messages from Exum surfaced in court, they revealed him boasting about his shooting skills to fellow agents: \"I fired 5 rounds, and she had 7 holes. Put that in your book boys.\""),

            lex.paragraph("When Exum learned he was being deployed to another city, he texted the group chat: \"Cool. I'm up for another round of 'f*ck around and find out.'\" The charges against Martinez were ultimately dismissed after a federal judge found serious discrepancies in the government's case and evidence handling."),

            lex.paragraph("He has no reason to fear consequences. Thanks to the Supreme Court, you effectively cannot sue ICE or Border Patrol agents for violating your constitutional rights. In 2022, in Egbert v. Boule, the Supreme Court ruled 6-3 that Border Patrol and ICE agents are categorically exempt from civil liability for constitutional violations they commit in the course of their work – even excessive force, even retaliation, even violence against American citizens on American soil. The ruling built on earlier decisions in Ziglar v. Abbasi (2017) and Hernández v. Mesa (2020) that steadily narrowed the ability of victims to seek damages from federal agents."),

            lex.paragraph("The ACLU has explained the consequences: \"By further cutting off the ability to seek money damages under Bivens, the court has narrowed the options available to seek justice for border agents' frequent violations of constitutional protections.\" A state trooper who conducts a warrantless arrest can be sued under Section 1983. An ICE agent doing the identical thing cannot be sued under Bivens. ICE agents now operate without fear of being sued for damages – a level of immunity that would be unthinkable for state or local police."),

            lex.paragraph("This means the agent who killed Renee Nicole Good faces no civil liability for his actions. Without the ability for victims' families to seek damages, agents operate with effective impunity. Congress could fix this by passing legislation to restore Bivens remedies or by amending Section 1983 to cover federal officers – but such legislation is unthinkable while Republicans control Congress."),

            lex.heading(2, "Blocking the Investigation"),

            lex.paragraph("Criminal prosecution remains theoretically possible. Hennepin County Attorney Mary Moriarty has confirmed her office has jurisdiction to charge the agent if warranted. Minneapolis City Council member Jason Chavez has called for the agent to be \"arrested and fired,\" saying: \"This was murder by ICE officials. They did not need to shoot somebody that was leaving the scene. The video shows ICE being untrained, unmanageable and not being able to deescalate a situation.\""),

            lex.paragraph("But even that narrow path to any accountability – any justice for a woman's murder – is closing. This morning, the Trump administration shut out Minnesota state investigators entirely. The FBI informed the Minnesota Bureau of Criminal Apprehension that the U.S. Attorney's Office had \"reversed course\" – just hours after agreeing to a joint investigation."),

            lex.paragraph("The state agency has been cut off from all case materials, scene evidence, and witness interviews. \"Without complete access to the evidence, witnesses and information collected, we cannot meet the investigative standards that Minnesota law and the public demands,\" BCA Superintendent Drew Evans said. \"As a result, the BCA has reluctantly withdrawn from the investigation.\""),

            lex.paragraph("This is a striking departure from standard practice. The FBI's own policy states that state and local agencies are \"not subordinate to the FBI\" and that investigative resources are typically \"pooled in a common effort.\""),

            lex.paragraph("Criminology professor Geoffrey Alpert said this case requires \"two thorough parallel investigations\" – one administrative by ICE, \"and then state officials should be conducting a thorough criminal investigation as well.\" Instead, Trump's FBI has seized sole control, blocking the very independent oversight mechanism that Minnesota created after George Floyd's murder to ensure accountability when officers use deadly force."),

            lex.paragraph("The implications are damning: the same federal government that deployed the agent, that immediately labeled Renee a \"domestic terrorist,\" that lied about what the video showed – is now the only entity investigating whether the shooting was justified."),

            lex.heading(2, "This Cannot Stand"),

            lex.paragraph("A woman is dead because she went outside to look out for her neighbors. And an ICE agent shot her in the head because she tried to drive away from masked men surrounding her car, yanking at her door."),

            lex.paragraph("This is what happens when a president spends weeks calling an ethnic community \"garbage\" and saying they \"contribute nothing.\" This is what happens when viral videos full of lies are used to justify deploying thousands of armed federal agents to terrorize American neighborhoods. This is what happens when training is cut, standards are lowered, and agents are rushed into the field without proper vetting. This is what happens when federal agents operate with effective immunity from accountability. This is what happens when no one stops them."),

            lex.paragraph("Governor Walz urged Minnesotans to remain calm, warning them not to \"take the bait\" from the Trump administration. \"Do not allow them to deploy federal troops into here,\" he said. \"Do not allow them to invoke the Insurrection Act. Do not allow them to declare martial law. Do not allow them to lie about the security and the decency of this state.\""),

            lex.paragraph("But calm cannot mean acceptance. This cannot stand."),

            lex.paragraph("Americans of all political stripes must recognize what is happening. This is not immigration enforcement. This is not fraud investigation. This is a federal agency operating with impunity in American cities, shooting American citizens in the street, lying about it immediately afterward, and facing no consequences."),

            lex.paragraph("Renee Nicole Good went outside to protect her neighbors. She will never come home. Her six-year-old will grow up without her. Do not allow her death to be in vain."),

            lex.paragraph("Call your elected officials. Demand accountability and a fair investigation. Demand that this rogue agency be reined in before more Americans die."),

            lex.paragraph("Rep. Robin Kelly is filing articles of impeachment against Kristi Noem. Illinois Governor JB Pritzker is calling for her resignation: \"For months, Trump's DHS has wreaked lawless havoc in our neighborhoods. Tear gassing infants, families, and police. Firing their weapons at peaceful citizens. Killing innocent people. It's brutal, unconstitutional, and out of control. It must stop. Kristi Noem must go. Now.\""),

            lex.hr(),

            lex.callout("✊", takeActionHtml, "blue"),
            lex.callout("📚", resourcesHtml, "grey"),

            lex.heading(2, "Learn More"),

            lex.paragraph(
                lex.text("There is now a very comprehensive compilation of the many witness videos taken of the scene before, during, and after Renee's killing that offers a clear and definitive analysis of how events unfolded, step by step, at "),
                lex.link("https://www.nytimes.com/video/us/100000010631041/minneapolis-ice-shooting-video.html", "the New York Times"),
                lex.text(".")
            ),

            lex.paragraph(
                lex.text("For the CBS expert video analysis, visit "),
                lex.link("https://www.cbsnews.com/minnesota/news/ice-shooting-minneapolis-retired-agent-video-analysis/", "CBS News"),
                lex.text(".")
            ),

            lex.paragraph(
                lex.text("To read more about how the Trump administration is blocking Minnesota officials from investigating Renee's murder, visit "),
                lex.link("https://www.nytimes.com/2026/01/08/us/minnesota-ice-shooting-news.html", "the New York Times"),
                lex.text(".")
            )
        )
    };
}

// ============================================================================
// MAIN: Create all posts
// ============================================================================
async function createPost(postData) {
    const token = generateToken(GHOST_ADMIN_KEY);

    const payload = {
        posts: [{
            title: postData.title,
            lexical: JSON.stringify(postData.doc),
            status: "draft",
            tags: postData.tags
        }]
    };

    const response = await fetch(`${GHOST_URL}/ghost/api/admin/posts/`, {
        method: 'POST',
        headers: {
            'Authorization': `Ghost ${token}`,
            'Content-Type': 'application/json',
            'Accept-Version': 'v5.0'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ghost API error ${response.status}: ${error}`);
    }

    const result = await response.json();
    return result.posts[0];
}

async function main() {
    const posts = [
        { name: 'dios-habla-hoy', builder: buildDiosHablaHoy },
        { name: 'graham', builder: buildGraham },
        { name: 'greenland', builder: buildGreenland },
        { name: 'lacore', builder: buildLacore },
        { name: 'liuzzo', builder: buildLiuzzo },
        { name: 'renee-good', builder: buildReneeGood }
    ];

    console.log(`Creating ${posts.length} posts...\n`);

    for (const { name, builder } of posts) {
        try {
            const data = builder();
            const post = await createPost(data);
            console.log(`✓ ${name}`);
            console.log(`  Title: ${post.title}`);
            console.log(`  ID: ${post.id}`);
            console.log(`  URL: ${GHOST_URL}/ghost/#/editor/post/${post.id}\n`);
        } catch (err) {
            console.error(`✗ ${name}: ${err.message}\n`);
        }
    }

    console.log('Done!');
}

main().catch(err => {
    console.error('Fatal error:', err.message);
    process.exit(1);
});
