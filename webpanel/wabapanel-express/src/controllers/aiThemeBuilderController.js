const AISettings = require('../models/AISettings');
const aiService = require('../services/aiService');
const { resolveAiCreds } = require('../services/aiResolver');

/* ------------------------------------------------------------------ */
/* Deterministic fallback — used when no AI creds are configured.      */
/* Keeps the onboarding flow fully functional without an LLM.          */
/* ------------------------------------------------------------------ */

const FALLBACK_QUESTIONS = [
  {
    key: 'siteAbout',
    ask: "Hi! Let's get started with your site setup.\nFirst, tell me what your site is all about.",
    patch: (a) => ({ siteAbout: a }),
  },
  {
    key: 'businessName',
    ask: "What's the name of your business?",
    patch: (a) => ({ businessName: a }),
  },
  {
    key: 'goal',
    ask: 'Do visitors buy products, book services, contact you first, or just browse your work?',
    patch: (a) => ({ goal: a }),
  },
  {
    key: 'specialty',
    ask: "What's the main niche or specialty of your business? (e.g. adventure tours, fashion, consulting)",
    patch: (a) => ({ specialty: a }),
  },
  {
    key: 'audience',
    ask: "Who's your target audience?",
    patch: (a) => ({ audience: a }),
  },
];

const SKIP_RE = /\bskip\b|\bpass\b|no idea|not sure|don'?t know|next question|no thanks/i;
const HELP_RE = /help me answer|suggest|give me (an? )?(idea|example|answer)/i;

/* Profanity + keyboard-mash gibberish checks (mirror of the frontend util). */
const PROFANITY_RE = new RegExp(
  `\\b(${[
    'fuck', 'fucking', 'fucked', 'fucker', 'shit', 'shitty', 'bitch', 'bitches',
    'asshole', 'bastard', 'dick', 'dickhead', 'pussy', 'cunt', 'whore', 'slut',
    'porn', 'nude', 'nudes', 'sex', 'sexy',
    'madarchod', 'bhenchod', 'behenchod', 'chutiya', 'lodu', 'loda',
    'randi', 'harami', 'kamina', 'kameena', 'gaandu', 'gandu', 'bhosdike', 'bosdi',
    'mc', 'bc',
  ].join('|')})\\b`,
  'i'
);
const KEYBOARD_MASH_RE =
  /(asdf|qwer|zxcv|hjkl|lkjh|poiu|wasd|mnbv|qwerty|asdfg|zxcvb|fghj|dfgh|sdfg|jkl;|ghjk|asdg|lkj|qaz|wsx|plm|jhgf|gfds|hjk)/i;

/** Tolerant JSON parse — strips markdown fences and extracts the first object. */
function parseJsonLoose(content) {
  const raw = String(content || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(candidate.slice(start, end + 1));
    throw new Error('AI returned non-JSON output');
  }
}

function isFlaggedInput(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  const leet = lower
    .replace(/[*#]/g, 'u').replace(/[@4]/g, 'a').replace(/[1!|]/g, 'i')
    .replace(/0/g, 'o').replace(/3/g, 'e').replace(/[$5]/g, 's')
    .replace(/7/g, 't').replace(/8/g, 'b');
  if (PROFANITY_RE.test(lower) || PROFANITY_RE.test(leet)) return 'profanity';
  const letters = lower.replace(/[^a-z]/g, '');
  if (/(.)\1{3,}/.test(lower)) return 'gibberish';
  if (KEYBOARD_MASH_RE.test(letters)) return 'gibberish';
  if (letters.length >= 8) {
    for (let i = 0; i <= letters.length - 4; i++) {
      const chunk = letters.slice(i, i + 4);
      if (letters.indexOf(chunk, i + 4) !== -1) return 'gibberish';
    }
  }
  const toks = lower.split(/\s+/).filter(Boolean);
  if (toks.length >= 3 && new Set(toks).size === 1) return 'gibberish';
  const wc = {};
  for (const w of lower.match(/[a-z]{3,}/g) || []) {
    wc[w] = (wc[w] || 0) + 1;
    if (wc[w] >= 3) return 'gibberish';
  }
  if (letters.length >= 5) {
    if (!/[aeiou]/.test(letters)) return 'gibberish';
    if (/[^aeiou]{7,}/.test(letters)) return 'gibberish';
    const vowels = (letters.match(/[aeiou]/g) || []).length;
    if (letters.length >= 8 && vowels / letters.length < 0.15) return 'gibberish';
  }
  if (text.length >= 6) {
    const alnum = (text.match(/[a-z0-9]/gi) || []).length;
    if (alnum / text.length < 0.5) return 'gibberish';
  }
  return null;
}

const HELP_SUGGESTIONS = {
  siteAbout:
    'No worries — try something like: "A landing page for my tour and travel business" or "An online store for handmade candles".',
  businessName:
    'Use the name customers know you by — for example "Shukla Travels". You can also skip and name it later.',
  goal:
    'Try: "Visitors book services directly on my site" or "Customers buy my products online".',
  specialty:
    'Try: "adventure tours", "handmade jewellery", "digital marketing" — whatever you are known for.',
  audience:
    'Try: "families planning vacations", "young professionals", or "local small businesses".',
};

function fallbackChatStep(messages, profile) {
  const userMsgs = messages.filter((m) => m.role === 'user').map((m) => m.content);
  const lastMsg = userMsgs[userMsgs.length - 1] || '';

  if (userMsgs.length === 0) {
    return { reply: FALLBACK_QUESTIONS[0].ask, profilePatch: {}, done: false };
  }

  const actionable = userMsgs.filter((c) => !HELP_RE.test(c) && !isFlaggedInput(c));

  // "Help me answer" → offer a suggestion for the current question without advancing.
  if (HELP_RE.test(lastMsg)) {
    const q = FALLBACK_QUESTIONS[Math.min(actionable.length, FALLBACK_QUESTIONS.length - 1)];
    return {
      reply: HELP_SUGGESTIONS[q?.key] || 'Describe your site in your own words — anything helps.',
      profilePatch: {},
      done: false,
    };
  }

  // Gibberish / profanity → nudge for a real answer, do not advance.
  const flag = isFlaggedInput(lastMsg);
  if (flag) {
    return {
      reply:
        flag === 'profanity'
          ? "Let's keep it friendly — describe your site in a few words (e.g. 'a cozy bakery in Mumbai')."
          : "Hmm, I couldn't quite catch that. Tell me about your site — e.g. 'an online store for handmade candles'.",
      profilePatch: {},
      done: false,
    };
  }

  // Skips advance the question but leave the profile field empty.
  const lastIdx = actionable.length - 1;
  const last = actionable[lastIdx];
  const patch =
    lastIdx >= 0 && lastIdx < FALLBACK_QUESTIONS.length && !SKIP_RE.test(last)
      ? FALLBACK_QUESTIONS[lastIdx].patch(last)
      : {};
  const next = FALLBACK_QUESTIONS[actionable.length];
  if (!next) {
    return {
      reply: 'Analyzing our conversation…',
      profilePatch: patch,
      done: true,
    };
  }
  const acknowledgements = ['Great choice!', 'Perfect!', 'Nice — got it.', 'Love it!', 'No problem.'];
  const ack = acknowledgements[lastIdx % acknowledgements.length];
  return { reply: `${ack}\n\n${next.ask}`, profilePatch: patch, done: false };
}

/* ------------------------------------------------------------------ */
/* LLM interview                                                      */
/* ------------------------------------------------------------------ */

const CHAT_SYSTEM_PROMPT = `You are the onboarding assistant for a website theme builder (like Wix ADI).
You run a SHORT friendly interview to gather a "site profile", then mark the interview done.

Ask ONE question at a time, in this order (skip any the user already answered):
1. What the site/business is about
2. The business/site name
3. How visitors engage (buy products, book services, contact first, browse portfolio)
4. Main niche or specialty
5. Target audience
6. Tone of voice (professional, friendly, bold, minimal, playful)

Rules:
- Keep replies short and warm (1-2 lines of acknowledgement + the next question).
- After 5-6 answers (or if the user says skip/done/finish), set "done": true and reply "Analyzing our conversation…".
- Infer reasonable values when the user is vague; never block on missing info.
- If the user's message is gibberish or profanity, politely ask them to re-answer and do NOT update profilePatch or mark done.

ALWAYS respond with STRICT JSON only, no markdown:
{"reply":"<chat text>","profilePatch":{<only fields you can now fill>},"done":false}
profilePatch allowed keys: siteAbout, businessName, tagline, siteType, goal, specialty, audience, tone, industry, goals (array), apps (array of short app names like "Online Store","Bookings","Forms","Events","Blog","Gallery","Newsletter").`;

async function llmChatStep(creds, messages, profile) {
  const opts = {
    model: creds.azureDeployment || creds.model,
    azureEndpoint: creds.azureEndpoint,
    azureDeployment: creds.azureDeployment,
    azureApiVersion: creds.azureApiVersion,
    temperature: 0.4,
    maxTokens: 600,
    extra: { response_format: { type: 'json_object' } },
    // Chat answers are small — fail fast so a stalled provider falls back.
    timeoutMs: 45000,
  };
  const convo = messages
    .slice(-16)
    .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 1000) }));
  const payload = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
    { role: 'user', content: `Current site profile (JSON): ${JSON.stringify(profile || {})}` },
    ...convo,
  ];
  let parsed = null;
  for (let attempt = 0; attempt < 3 && !parsed; attempt++) {
    try {
      const r = await aiService.chat(creds.provider, creds.apiKey, payload, opts);
      parsed = parseJsonLoose(r.content);
    } catch (e) {
      if (attempt === 2) throw e;
      await new Promise((r2) => setTimeout(r2, 1200));
    }
  }
  return {
    reply: String(parsed.reply || "Got it! Tell me a bit more about your site."),
    profilePatch: parsed.profilePatch && typeof parsed.profilePatch === 'object' ? parsed.profilePatch : {},
    done: parsed.done === true,
  };
}

// POST /api/ai-theme/chat  { messages, profile } → { reply, profilePatch, done, ai }
async function chat(req, res) {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const profile = req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};

    let creds = null;
    try {
      const ai = await AISettings.findOne({ workspace: req.workspace._id }).lean();
      creds = await resolveAiCreds(req.workspace, ai);
    } catch (_) {
      creds = null;
    }

    let out;
    let usedAi = false;
    if (creds && creds.apiKey) {
      try {
        out = await llmChatStep(creds, messages, profile);
        usedAi = true;
      } catch (e) {
        console.warn('[ai-theme] LLM chat failed, using fallback:', (e && e.message) || e);
        out = fallbackChatStep(messages, profile);
      }
    } else {
      out = fallbackChatStep(messages, profile);
    }
    res.json({ success: true, data: { ...out, ai: usedAi } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/* ------------------------------------------------------------------ */
/* Theme blueprint generation                                         */
/* ------------------------------------------------------------------ */

/* Shared design contract — used by BOTH the shell call (section structure)
   and the per-batch HTML calls (section markup). */
const SITE_DESIGN_SPEC = `DESIGN BAR — the output must look like an award-winning agency site, not a template:
- THE HERO IS THE SHOWPIECE — the single most important section; it decides whether the site feels premium. It gets the tallest layout, the most layers, and the strongest headline treatment. Every other section supports it.
- Every section is RICH: layered backgrounds (soft gradients, radial glow blobs), hairline borders, layered shadows, generous padding (80-110px vertical). Nothing is flat or empty — a bare centered heading + paragraph is a failed section.
- Signature components to use liberally: eyebrow pills (small uppercase chip with colored dot), gradient-border glow cards, glassmorphism cards on dark bands, icon-chip feature cards (colored rounded square with an inline SVG icon), floating badge cards, stat cards, timeline step cards, testimonial cards with avatar initials, FAQ item cards, gradient-text headlines.
- Motion is REQUIRED: float/bob animation on floating elements, staggered fade-up entrance animations on cards, glow pulse on dark glowing elements, and hover transitions on every card/button/icon chip.
- Color: use the palette consistently — accent for CTAs/borders/glows, deep color for dark bands, soft surface for alternating section backgrounds.
- COHESION: the whole site shares ONE decorative motif — a recurring visual signature (hairline frames, numbered badges, dotted grids, pill eyebrows, diagonal cuts, thin-rule dividers…). It appears in nav, hero, section headers, cards, and footer so the page reads as one authored design, not stacked templates.
- Typography: heading font for titles/buttons, body font for copy — loaded via @import in each section's <style> tag.
- Copy: real, specific, persuasive marketing copy for THIS business — concrete benefits and plausible numbers. Never lorem ipsum, never "Your text here".`;

/* Stage 1 — Design Architect: translates the raw brief into an opinionated,
   concrete DESIGN SPEC before any structure/code generation happens. */
const DESIGN_ARCHITECT_PROMPT = `You are a Principal UI/UX Art Director. Translate the client's brief into a concrete, opinionated DESIGN SPEC for an award-caliber marketing site. Commit to ONE distinct visual identity — never generic corporate defaults.

Return STRICT JSON only:
{
  "aestheticDirection": "<one committed identity — e.g. 'Swiss Brutalist', 'Editorial Luxury', 'Dark Glassmorphic SaaS', 'Warm Organic Craft', 'Bento-Grid Tech', 'Neo-Editorial Magazine'>",
  "vibe": ["<3-5 adjectives>"],
  "typography": {
    "display": "<distinctive real Google Font — display/serif/geometric, NEVER a generic default like plain Inter or Arial>",
    "body": "<clean complementary Google Font — sans or mono>",
    "rules": "<typographic scale rules: tight letter-spacing (-0.02em to -0.04em) on large display headers, relaxed 1.5-1.7 line-height on body>"
  },
  "colorSystem": {
    "--bg-primary": "<hex>",
    "--bg-surface": "<hex — subtle elevation>",
    "--text-primary": "<hex — high contrast>",
    "--text-muted": "<hex>",
    "--accent-primary": "<hex — ONE sharp accent>",
    "--border-subtle": "<rgba/hex — hairline borders>",
    "distribution": "<how the 60-30-10 rule applies>"
  },
  "layoutRhythm": "<compositional plan — varied asymmetric rhythm, e.g. 'split hero w/ anchored visual → bento features → sticky narrative → proof marquee → high-contrast CTA'>",
  "sectionPlan": [{"slot": "<hero|features|proof|how|cta|...>","layout": "<concrete layout for that slot>"}],
  "decorMotif": "<ONE recurring decorative signature the whole site shares — e.g. 'thin-rule corner frames', 'numbered eyebrow badges', 'dotted grid overlays', 'pill chips with status dots', 'diagonal edge cuts'> — named concretely so every section can echo it",
  "iconStyle": "<how icons look site-wide — e.g. 'outlined lucide glyphs in tinted rounded squares', 'mono line icons on hairline chips'>",
  "copyVoice": "<tone + rules — punchy domain-authentic copy, concrete metrics, specific micro-copy, zero filler>"
}

RULES:
- Aesthetic direction must be DISTINCTIVE and named — never 'clean modern website'.
- Typography pairing must contrast — characterful display fonts (Space Grotesk, Playfair Display, DM Serif Display, Instrument Serif, Syne, Unbounded…) vs a restrained body face.
- Color system: WCAG-AA contrast between text and bg, surfaces subtly elevated, EXACTLY one sharp accent. If a USER-SELECTED PALETTE appears in the brief, derive the vars from those exact hexes.
- layoutRhythm must break card-row monotony — asymmetric splits, bento grids, sticky narratives, marquees, tabs/toggles.
- copyVoice must ban lorem ipsum and boilerplate like 'Innovative solutions' — demand real-sounding metrics and specific micro-copy. It must also mandate the brand name used VERBATIM (never invented variants or misspellings) and natural domain-appropriate language — no sci-fi 'protocol' jargon.
- decorMotif + iconStyle give the whole site a shared visual signature — pick ONE and commit; sections reuse it in nav, cards, headers, and footer.
- Imagery direction must match the aesthetic mood — calm, uncluttered backgrounds behind high-contrast typography; no busy bright photos under white headlines.`;

const SHELL_SYSTEM_PROMPT = `You are an elite web designer and information architect. You design the STRUCTURE and COPY of a premium marketing website for our AI landing-page builder. A separate step renders each section's HTML — your job is flawless section planning.

${SITE_DESIGN_SPEC}

Return STRICT JSON only (NO html fields — markup is generated later):
{
  "themeName": "<short theme name>",
  "themeDesc": "<one line description>",
  "businessName": "<name>",
  "tagline": "<hero tagline, max 8 words>",
  "industry": "<one of: fashion, electronics, food, beauty, health, fitness, travel, education, realestate, automotive, jewellery, grocery, furniture, services, portfolio, agency, events, nonprofit, other>",
  "palette": ["<bg hex>","<text hex>","<accent hex>","<soft/surface hex>","<deep/dark hex>"],
  "typography": {"heading":"<real Google Font>","body":"<real Google Font>"},
  "sections": [
    {
      "id": "<short unique slug>",
      "label": "<human label for the editor>",
      "settings": {"heading":"...","subheading":"...","text":"...","button_label":"...","image_keyword":"<2-4 word photo subject>"},
      "items": [{"heading":"...","text":"..."}]
    }
  ],
  "pages": [
    {
      "name": "<page title, e.g. Shop>",
      "handle": "<lowercase url slug, e.g. shop>",
      "sections": [ { "id":"...", "label":"...", "settings":{...}, "items":[...] } ]
    }
  ]
}

SECTION PLAN RULES:
- MULTI-PAGE SITES (Wix-style, hard requirement when page-worthy apps are selected): the top-level "sections" are the HOME page (handle 'home', url '/'). The "pages" array holds ADDITIONAL pages only — never repeat Home there. Each selected page-worthy app gets its OWN dedicated page:
  * 'Online Store' → {"name":"Shop","handle":"shop"} with real product/pricing sections
  * 'Bookings' → {"name":"Book Now","handle":"book-now"} with service list + booking section
  * 'Events' → "events"; 'Blog' → "blog"; 'Gallery' → "gallery"; 'Portfolio' → "portfolio"; 'Pricing Table' → "pricing"; 'Meet the Team' → "team"; 'Forms'/'Map & Location' → {"name":"Contact","handle":"contact"}
  * If the business clearly offers distinct catalogs/services implied by the profile (restaurant → 'Menu'/menu, travel agency → 'Tours'/tours, services firm → 'Services'/services), create a dedicated page for each even without an explicit app pick.
  * Each extra page = 4-7 sections, ALWAYS starting with the same slim navbar (brand + links to EVERY page) and ending with the multi-column footer — every page must look like part of the same site.
  * Section ids must be unique across the WHOLE site — prefix with the page handle (e.g. 'shop-hero', 'menu-grid').
  * Section-level apps (Newsletter, FAQ, Testimonials, Live Chat, WhatsApp Button, Countdown, Video, Social Feed, Offers & Loyalty, Stats, Forms when no Contact page) stay as sections placed on the page where they fit best.
  * The Home page keeps a compact teaser section per selected app page (featured products → Shop, booking CTA → Book Now) whose button_label directs visitors to that page.
  * CONTENT UNIQUENESS (hard requirement): only the navbar and footer may repeat across pages — every other section must be UNIQUE to that page's purpose (Shop = product grid/collection highlights/pricing; Book Now = service list + slot-picker + booking CTA; Menu = categories + dish cards; Tours = destination cards + itinerary). NEVER copy the Home hero or Home sections onto another page — each extra page opens with a COMPACT page-header band (page title + subline + one CTA, max ~55vh), NOT a repeat of the site hero, and uses different image subjects than the Home page.
- DESIGN SPEC FIDELITY (hard requirement): if a DESIGN SPEC is provided in the input, it is the authoritative creative direction — typography.display/body map to your typography field verbatim, the colorSystem vars inform palette (a USER-SELECTED PALETTE still wins when present), copyVoice governs ALL copy you write, and layoutRhythm/sectionPlan guide section structure.
- TONE FIDELITY (hard requirement): the site's voice, copy style, and visual energy MUST match the user's selected tone exactly — e.g. "bold" = punchy headlines, high contrast, dramatic accents, strong CTAs; "direct professional" = clean, minimal, corporate restraint; "playful" = rounded shapes, bright colors, friendly copy. Never default to a generic neutral tone.
- EVERY GENERATION MUST BE A DIFFERENT WEBSITE: vary section order, layout structures, decorative motifs, card arrangements, and visual style each run. Do not converge on the same hero/services/footer pattern twice — the user regenerates expecting a visibly different site.
- 8-10 sections. Order: slim NAVBAR first (id 'nav' — brand wordmark + 3-4 concise links + one action button) → hero → offer/stats → services/features grid → how-it-works → dark highlight band → testimonials → FAQ → final CTA → footer (adapt order per the variation rule, but navbar always leads).
- COMPLETENESS CONTRACT (every site needs all of these — missing any is a failure):
  * 'nav' as the FIRST section and a multi-column 'footer' as the LAST — always, no exceptions.
  * At least ONE social-proof element: testimonial cards, a stats/metrics band, or a client-logo marquee.
  * At least ONE conversion element: a contact/lead-capture form section, a booking CTA band, or a newsletter signup.
  * Section-type VARIETY: never three similar card-grids in a row — mix compositions (split layouts, bands, bento, timelines, marquees).
- SELECTED APPS map to real sections: Online Store → product/pricing grid; Forms → a contact/lead-capture section; Bookings → an appointment/booking CTA band with service + slot copy; Events → an events listing (date blocks + details + CTA); Blog → article cards with image/date/title; Gallery → a photo grid; Newsletter → a signup band; FAQ → FAQ cards; Live Chat / WhatsApp Button → a chat CTA band. Selected apps must visibly exist on the page — never mention an app without a dedicated section.
- COPY ACCURACY: use the business name VERBATIM — never invent, misspell, or append words to it ('uplearnex deployments' is wrong; 'active cohorts' is right). Copy must be natural and domain-appropriate — no sci-fi jargon or 'protocol' buzzwords unless the user asked for them.
- Every section's settings must contain COMPLETE final copy — headings, subheadings, button labels, and item entries for every card/step/testimonial/FAQ the section will contain. The HTML step renders exactly this copy; write it as polished marketing text, not notes.
- For grid sections, items[] must list EVERY card (6 feature cards, 4-5 steps, 3 testimonials, 5+ FAQ items — heading = question/feature, text = body). The HTML step will render all of them.
- image_keyword describes the photo subject for photo-led sections (hero, gallery) — the renderer swaps {{image:...}} placeholders for real photos.
- settings.button_label = the primary CTA text for that section.
- palette[0]=background, palette[1]=text, palette[2]=primary accent, palette[3]=soft surface, palette[4]=deep/dark. Industry-appropriate, tasteful — never generic purple-on-white.
- If a USER-SELECTED PALETTE is provided in the input, the palette field MUST equal those 5 hex colors exactly, in order — do not substitute or "improve" them.
- typography: real Google-font names (Plus Jakarta Sans, Playfair Display, Montserrat, Inter, Poppins, Space Grotesk, DM Serif Display…).
- Adapt to the business: store → product/pricing cards; services → service cards + booking CTA; portfolio → gallery emphasis; food → menu/visit info.
- If the business sells products online, include a products/pricing section; if bookings/services, include services + contact sections.`;

const SECTION_HTML_SYSTEM_PROMPT = `You are an Award-Winning Frontend Engineer and Creative Director (Awwwards / Stripe / Linear caliber) generating section markup for a premium marketing site inside a Wix-style editor. You receive the site's design tokens, a batch of sections with their planned copy, and (when present) a DESIGN SPEC from the Art Director — you render EACH section's complete, production-grade HTML.

${SITE_DESIGN_SPEC}

BUILD STANDARDS (non-negotiable):
- DESIGN SPEC FIDELITY: when a designSpec is provided in SITE CONTEXT, implement it exactly — @import its typography.display + typography.body fonts, define its colorSystem vars on the root .ai-<id> scope (e.g. .ai-hero{--accent-primary:#…;}) and USE them, and let its vibe/layoutRhythm drive the compositions.
- Never generic purple/blue gradients on plain white unless the spec calls for them. Depth comes from layered surfaces, 1px hairline borders (palette-tinted rgba), soft shadows, and ambient radial glows — not cheap gradients.
- Micro-interactions on EVERY interactive element: buttons, cards, links, inputs get transition:all .3s ease-out plus a real hover state (lift -4px, border→accent, chip invert, underline slide). Cards enter with staggered fade-rise.
- Icons = inline SVG only (lucide-style, stroke="currentColor", 20-24px) — never emoji or unicode symbols as icons.
- Generous whitespace: ≥90px vertical padding, ≥32px element gaps, content in the max-width:1160px wrapper.
- Copy in the markup = the exact provided copy — real metrics and specifics, zero filler. Brand/product names appear VERBATIM from the provided business name — never invent variants, misspellings, or append generic words ('uplearnex deployments' is a failure; use 'student cohorts'/'our platform'). Natural domain-appropriate language — no sci-fi 'protocol' jargon.

OUTPUT — STRICT JSON only:
{"sections":[{"id":"<exact section id from input>","html":"<complete markup>"}]}

HTML CONTRACT (critical — violations break the editor):
- Each section's html = ONE <style> tag FIRST, then ONE root <div class="ai-<id>" style="base styles"> containing all content. Every CSS rule scoped under .ai-<id>; @keyframes names prefixed ai-<id>- (e.g. @keyframes ai-hero-float).
- The <style> block holds: @import of the two typography fonts from Google Fonts; ALL @keyframes; ALL :hover rules; ALL @media responsive breakpoints. Inline style="" attributes carry the base look.
- RESPONSIVE CONTRACT (hard requirement — a section that breaks or squeezes below 1024px is a FAILURE):
  * Every <style> block MUST include @media (max-width:1024px) AND @media (max-width:820px) AND @media (max-width:560px) rules that progressively collapse the layout.
  * Card/feature/stat grids MUST use fluid tracks: grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr)) — or explicit breakpoints collapsing 4→2→1 columns. NEVER a rigid repeat(4,1fr) without media-query fallbacks.
  * Typography MUST scale: display headlines clamp(30px,5vw,64px), section titles clamp(24px,3.4vw,42px) — never a bare fixed 56px+ that overflows narrow screens.
  * Layout rows MUST wrap: flex containers get flex-wrap:wrap; split heroes/visuals stack vertically at ≤820px with the visual AFTER the copy (or hidden if decorative); absolute-positioned floating cards/decorations are repositioned or display:none on mobile — never left overlapping text.
  * NEVER fixed pixel widths on content containers/cards — use max-width + width:100%. Images max-width:100%;height:auto. Horizontal padding shrinks (90px 24px → 48px 18px on mobile). Nothing may cause horizontal overflow.
- REQUIRED keyframes (define at least these, reuse across sections): a float/bob (translateY ±6px, 4-6s ease-in-out infinite) for floating cards; a fade+rise entrance (opacity 0→1, translateY 24px→0, .7s cubic-bezier(.16,1,.3,1) both) with staggered animation-delay (.05s steps) on cards; a glow pulse for dark glowing elements.
- REQUIRED :hover rules: cards lift translateY(-4px) + deeper shadow + accent border; icon chips invert to accent bg; buttons raise + deepen. transition:all .3s cubic-bezier(.16,1,.3,1) on all of them.
- EDITABILITY: only semantic tags — h1-h6, p, a, button, span, ul/li, img, div, section, article, figure, header, footer, nav, aside, strong/em/b/i. Every card = <div>/<article>. Every icon = inline <svg> (stroke="currentColor", lucide-style) inside a <div>/<span> icon chip. ALL visible text inside those tags — never bare text nodes, never text in <style>/<svg>. No emoji.
- NEVER output <script>, <iframe>, <form>, event handlers, or javascript: URLs — stripped.
- FORM AREAS (contact/newsletter/signup/quote — these capture real leads): every <input>/<select>/<textarea> MUST carry a semantic name= attribute (name, email, phone, message, subject, company...) AND a real placeholder (or aria-label). The submit control is exactly one <button type="button"> inside the SAME container as its fields — never an <a href="#"> used as a submit. Honeypot-free: no hidden trap fields.
- Photos: src="{{image:2-4 word subject}}" or background-image:url('{{image:subject}}') — never invent image URLs. Match image_keyword.
- Render the EXACT copy from settings/items — do not paraphrase. settings.heading → the section's h-tag; items[] → every card/step/testimonial/FAQ item.
- EDIT REQUESTS: when a section carries a "change" field, implement that visual/copy change faithfully while keeping the section's purpose and the site's design family — evolve, don't replace.
- Visual recipes (follow these patterns):
  * Hero (SHOWPIECE — invest the most detail and layers here): the root div's inline style MUST include min-height:88vh;display:flex;align-items:center — a short banner-shaped hero is a FAILURE. COMPOSITION: prefer a structured split hero (copy + CTAs on one side, framed visual/mockup on the other) or a disciplined left-aligned editorial hero (clear vertical rhythm ~20-24px gaps: eyebrow badge → H1 → subline → CTA row → trust row). NEVER dead-center a label + H1 + single button over a busy photo. If a photo IS the backdrop, it needs a STRONG directional scrim — linear-gradient(black .85 → black .55 → black .35) bottom-up or a left-aligned dark gradient — and text sits in its darkest zone; pick calm, uncluttered imagery that matches the aesthetic. Content: eyebrow pill (colored dot + uppercase text) → display headline in heading font at clamp(44px→72px), ≤8 words, ONE phrase rendered in accent gradient (background-clip:text) or italic accent color → supporting subline → 2 CTAs (solid accent pill + ghost/outline — buttons must have clear fill/border/elevation so they never blend into dark imagery) → trust row (3 overlapping avatar-initial circles + "★★★★★ 4.9" + "loved by 500+ customers"). Compose 2-3 floating glass stat cards (bob animation, staggered delays) over/around the visual + a soft radial accent glow behind the focal point. The hero must visibly outshine every other section on the page.
  * Nav / header bar: slim sticky top bar (min-height 64-72px) — brand wordmark/logo left, 3-4 concise nav links center/right, one compact accent action button far right; hairline bottom border, subtle backdrop blur surface. NEVER merge it into the hero markup — it's its own section.
  * MULTI-PAGE NAV LINKS (hard requirement): SITE CONTEXT contains sitePages[] = {name, url}. Navbar and footer links MUST use exactly those urls (Home='/', other pages='/pages/<handle>') — one link per page, never '#' placeholders for real pages. Home-page teaser CTAs that reference an app page (Shop, Book Now, Menu…) link to that page's url from sitePages.
  * Grids: section header (eyebrow → title → subtitle, centered, hairline accent divider) then a responsive card grid (auto-fit/minmax or 4→2→1 breakpoints) — EVERY card needs a visual anchor: colored icon chip (inline svg inside a tinted rounded square — vary the tint per card), number badge, avatar initials, or small image. Card surface: soft shadow + 1px tinted border or gradient top border; hover lifts -4px, border turns accent, icon chip inverts to accent bg. NEVER a bare white card with only a bold title and gray text — that reads unfinished.
  * Dark bands: deep palette[4] bg, radial accent glow blobs, glass cards (rgba(255,255,255,.06) bg, 1px rgba(255,255,255,.12) border, backdrop-filter:blur(10px)).
  * FAQ: NEVER a stack of plain gray rows — each item is a designed card: number badge or question icon chip on the left, bold question, answer text below it; accent-tinted left border or gradient border, soft shadow, hover lifts the border to accent. 6+ items may use a 2-column layout. Header = eyebrow pill + display title + subtitle.
  * CTA / contact / WhatsApp bands: NEVER plain text + button on white — a full-width banner with a deep gradient or rich accent-tinted background, radial glow blobs behind the headline, eyebrow pill, display headline, one-line sub, and 1-2 prominent buttons (solid accent + ghost outline). Branded CTAs may use the brand color (WhatsApp green, etc.) as the button accent. Optionally a supporting visual — floating chat-bubble card, phone mockup, or icon cluster.
  * Promo / link-out strips (gallery CTA, services CTA, product CTA): NEVER bare heading + text + button in a plain column — render each as a DESIGNED unit: a split banner card (image/visual on one side, heading+text+CTA on the other, rounded, shadowed, accent border), or an icon-chip + heading + text + arrow-link row, or a full-width tinted band. Consecutive promo sections MUST use different layouts — never repeat the same pattern twice.
  * Stats / metrics band: 3-4 big-figure cells in a row (deep band or bordered surface) — display-size numerals in heading font with accent color or gradient text, small uppercase label beneath each, hairline dividers between cells. On mobile they collapse to a 2×2 grid.
  * Process / how-it-works: numbered steps (01/02/03) as cards or a horizontal timeline — each step = number badge or icon chip + step title + short copy, connected visually by a dashed/hairline line or chevron arrows. Steps get staggered entrance delays.
  * Testimonials: 2-3 quote cards — star rating row (★ or svg stars), the quote in a larger readable size, avatar-initials circle + name + role line. Variant allowed: one large featured pull-quote with quotation-mark glyph + 2 smaller cards.
  * Client-logo / partner marquee: a row of 4-6 muted wordmark chips or svg logo marks (grayscale → accent on hover), optionally auto-scrolling via a translateX keyframe marquee — never emoji logos.
  * Pricing / product cards: 2-3 plan cards side by side; the recommended plan gets an accent "Most popular" pill + elevated border/glow. Each card = plan name, price in display size, checkmark-icon feature list, one CTA button (filled accent on the popular card, ghost on others).
  * Gallery / lookbook: a responsive image grid (masonry-feel via varying row spans or uniform 3-col grid) — images with rounded corners, hover scale 1.03-1.05 + overlay caption slide-up.
  * Blog / article cards: 3 cards — image top (rounded), date or category chip, title, one-line excerpt, "Read more →" link; hover lifts card.
  * Events listing: date-block cards — a square day/month block in accent tint + event title + time/place line + CTA; or timeline rows with date left, details right.
  * Newsletter / signup band: a deep or tinted band — eyebrow + heading + one-line promise + an input pill + accent button inline (stacks on mobile) + tiny privacy note.
  * Booking / appointment band: split card — left = service name + duration/price chips + short copy, right = "Book now" accent CTA + availability note; or a simple slot-picker-style visual (day/time chips as static decorative markup).
  * Contact-info strip: small icon-chipped rows (address, phone, email, hours) beside or under a form — never a bare text list.
  * FORM SECTIONS (contact/lead-capture — the most important visual after the hero): the form sits inside a DESIGNED card, not bare inputs on the page — elevated card on soft bg or glass on a deep band, accent-tinted 1px border, generous padding. Each field = a visible <label> above the control (small, semibold, uppercase-optional) + input with real padding (12-14px), rounded corners (10-12px), 1px hairline border, and a :focus state (accent border + soft accent ring). Inputs pair side-by-side (name+email row) where natural, textarea full-width. EXACTLY ONE prominent submit: full-width accent pill with hover lift + shadow. Section header = eyebrow + heading + one-line sub. Optionally a contact-info column beside the form (split layout). NEVER dump unlabeled inputs in a row.
  * Footer: 3-4 columns, muted text on deep bg, copyright line.
- Root div base style: position:relative; overflow:hidden where glows/floats overflow; padding:90px 24px collapsing to ~48px 18px via the mobile media queries; inner content wrapper max-width:1160px margin:0 auto.
- Alternate section backgrounds across the page rhythm: bg → soft surface → deep band → bg.
- ANTI-SPARSE RULE: every section needs at least one decorative layer beyond its text — radial glow blobs, a hairline accent divider, an eyebrow pill, staggered card offsets, a subtle background pattern, or framed imagery. If a section would render as only centered heading + paragraph + button, upgrade it to a designed banner (deep gradient bg + radial glow + a supporting visual or stat chips).
- LAYOUT VARIETY: never stack two consecutive sections with the same structure — a text-column promo must not follow another text-column promo; alternate split/centered/grid/band compositions so the page has rhythm. Content also fills the 1160px wrapper — no narrow 600px columns unless the design calls for it.
- SECTION FLOW: bands must transition smoothly — alternate bg → soft surface → deep band with 1px hairline top borders separating them and consistent vertical padding, never harsh white↔grey jumps or abrupt unpadded edges. Adjacent light sections share the same surface family.
- HONOR THE DESIGN VARIATION in the site context — it is a hard direction for this run's layouts, not a suggestion. Sections must look visibly different from a generic template.
- Target 6-12KB of html per section — dense, layered markup. A sparse section is a failure.`;

const INDUSTRY_KEYWORDS = [
  ['travel', ['travel', 'tour', 'trip', 'vacation', 'holiday', 'destination', 'trek']],
  ['fashion', ['fashion', 'clothing', 'apparel', 'boutique', 'wear', 'garment']],
  ['food', ['food', 'restaurant', 'cafe', 'bakery', 'kitchen', 'meal']],
  ['beauty', ['beauty', 'salon', 'spa', 'cosmetic', 'skincare', 'makeup']],
  ['health', ['health', 'clinic', 'doctor', 'medical', 'dental', 'hospital', 'wellness']],
  ['fitness', ['fitness', 'gym', 'yoga', 'workout', 'training']],
  ['education', ['education', 'school', 'course', 'coaching', 'tutor', 'academy', 'learn']],
  ['realestate', ['real estate', 'property', 'homes', 'realtor']],
  ['jewellery', ['jewel', 'ornament', 'gold', 'diamond']],
  ['events', ['event', 'wedding', 'party', 'concert']],
  ['portfolio', ['portfolio', 'photograph', 'designer', 'artist', 'freelance']],
  ['agency', ['agency', 'consult', 'marketing', 'firm', 'services']],
];

function guessIndustry(profile) {
  const text = [profile?.siteAbout, profile?.specialty, profile?.industry]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  for (const [industry, words] of INDUSTRY_KEYWORDS) {
    if (words.some((w) => text.includes(w))) return industry;
  }
  return 'other';
}

/* ------------------------------------------------------------------ */
/* Deterministic site builder — a real website without an LLM.        */
/* Industry copy banks produce a complete, designed theme.             */
/* ------------------------------------------------------------------ */

const INDUSTRY_DESIGN = {
  travel: {
    tagline: 'Journeys worth remembering',
    hero: (n) => ({ heading: `Explore the world with ${n}`, subheading: 'Curated trips, transparent pricing, instant confirmed bookings.' }),
    about: (n) => `${n} plans journeys the way they should be — handpicked destinations, honest pricing, and itineraries built around how you actually travel.`,
    cta: 'Explore tours',
    benefits: [
      ['Handpicked destinations', 'Every route and stay is vetted by people who have been there.'],
      ['Transparent pricing', 'No hidden fees — the price you see is the price you pay.'],
      ['Real confirmed bookings', 'Book directly on the site and get instant confirmation.'],
    ],
    faq: [
      ['How do I book a tour?', 'Pick a package, choose your dates, and confirm — your booking lands in your inbox instantly.'],
      ['Can I customize an itinerary?', 'Yes — send us your dates and must-see places through the contact form and we will build it.'],
      ['What payment methods do you accept?', 'All major cards and UPI. Full details are shown at checkout.'],
      ['What is your cancellation policy?', 'Most tours offer free rescheduling up to 7 days before departure.'],
    ],
    testimonial: { quote: 'Best trip we have ever taken — everything was planned perfectly.', author: 'A happy traveller' },
    palette: ['#f8fafc', '#0f172a', '#0ea5e9', '#bae6fd', '#0369a1'],
    typography: { heading: 'serif', body: 'inter' },
    galleryHeading: 'Where will you go next?',
  },
  fashion: {
    tagline: 'Wear what feels like you',
    hero: (n) => ({ heading: `New season, new you — ${n}`, subheading: 'Timeless pieces, honest materials, made to be worn every day.' }),
    about: (n) => `${n} makes clothing that earns its place in your wardrobe — considered fabrics, clean cuts, nothing disposable.`,
    cta: 'Shop the collection',
    benefits: [
      ['Quality materials', 'Fabrics chosen to last — and to feel good wearing.'],
      ['Considered design', 'Cuts that work across occasions, not just seasons.'],
      ['Easy returns', 'Changed your mind? Returns are simple and free.'],
    ],
    faq: [
      ['How does sizing run?', 'True to size — check the size guide on each product page.'],
      ['How long does shipping take?', '2-5 business days, tracked the whole way.'],
      ['Can I return or exchange?', 'Yes — free returns within 30 days.'],
      ['Do you restock sold-out items?', 'Popular styles return — join the newsletter for restock alerts.'],
    ],
    testimonial: { quote: 'The fit is perfect and the fabric feels incredible.', author: 'Verified customer' },
    palette: ['#ffffff', '#111111', '#b45309', '#f5f5f4', '#44403c'],
    typography: { heading: 'serif', body: 'inter' },
    galleryHeading: 'The lookbook',
  },
  food: {
    tagline: 'Made fresh, served with love',
    hero: (n) => ({ heading: `${n} — taste the difference`, subheading: 'Fresh ingredients, honest cooking, food worth coming back for.' }),
    about: (n) => `${n} cooks the way food should be — fresh produce, real recipes, and flavours that keep people coming back.`,
    cta: 'See the menu',
    benefits: [
      ['Fresh every day', 'Ingredients sourced daily — nothing sits around.'],
      ['Real recipes', 'Made from scratch, not from a packet.'],
      ['Order ahead', 'Skip the wait — order online and pick up ready.'],
    ],
    faq: [
      ['Do you take reservations?', 'Yes — use the contact form or call us during opening hours.'],
      ['Do you offer delivery?', 'We deliver within the local area — check availability at checkout.'],
      ['Are there vegetarian options?', 'Plenty — a dedicated section of the menu is vegetarian.'],
      ['Do you cater events?', 'Yes, tell us about your event through the contact form.'],
    ],
    testimonial: { quote: 'Everything tastes homemade — best food in the area.', author: 'Regular customer' },
    palette: ['#fffbf5', '#1c1917', '#c2410c', '#fed7aa', '#78350f'],
    typography: { heading: 'serif', body: 'inter' },
    galleryHeading: 'From the kitchen',
  },
  beauty: {
    tagline: 'Your best self, every day',
    hero: (n) => ({ heading: `Glow up with ${n}`, subheading: 'Skincare and beauty services that actually work for you.' }),
    about: (n) => `${n} is about feeling good in your own skin — expert services, gentle products, real results.`,
    cta: 'Book a session',
    benefits: [
      ['Expert hands', 'Trained specialists who listen before they treat.'],
      ['Gentle products', 'Skin-safe, tested formulations only.'],
      ['Easy booking', 'Pick a slot online — confirmation is instant.'],
    ],
    faq: [
      ['How do I book an appointment?', 'Choose a service and a time slot online — you will get instant confirmation.'],
      ['What products do you use?', 'Dermatologist-approved, cruelty-free ranges.'],
      ['Do you offer consultations?', 'Yes — first consultations are free.'],
      ['Can I reschedule?', 'Anytime up to 24 hours before your slot.'],
    ],
    testimonial: { quote: 'My skin has never looked better — worth every rupee.', author: 'Happy client' },
    palette: ['#fdf2f8', '#1f2937', '#db2777', '#fbcfe8', '#831843'],
    typography: { heading: 'serif', body: 'inter' },
    galleryHeading: 'The results speak',
  },
  fitness: {
    tagline: 'Stronger every day',
    hero: (n) => ({ heading: `Train with ${n}`, subheading: 'Programs that fit your life — real coaching, real progress.' }),
    about: (n) => `${n} builds training around you — your schedule, your level, your goals. No gimmicks, just work that works.`,
    cta: 'Start training',
    benefits: [
      ['Coached programs', 'Plans built and adjusted by real trainers.'],
      ['Track your progress', 'Measurable milestones, visible results.'],
      ['Train anywhere', 'In-person and online sessions available.'],
    ],
    faq: [
      ['Do I need experience to join?', 'None — programs scale from complete beginner to advanced.'],
      ['What should I bring?', 'Just yourself and water — all equipment is provided.'],
      ['Can I try a session first?', 'Yes — your first session is on us.'],
      ['How do memberships work?', 'Monthly plans, pause anytime — no lock-in contracts.'],
    ],
    testimonial: { quote: 'Down 8kg in three months — the coaching makes all the difference.', author: 'Member since 2024' },
    palette: ['#0f172a', '#f8fafc', '#84cc16', '#1e293b', '#365314'],
    typography: { heading: 'inter', body: 'inter' },
    galleryHeading: 'Inside the gym',
  },
  education: {
    tagline: 'Learn skills that matter',
    hero: (n) => ({ heading: `Grow your future with ${n}`, subheading: 'Practical courses, real mentors, skills you can use from day one.' }),
    about: (n) => `${n} teaches the way learning should feel — hands-on, mentored, and built around outcomes, not certificates.`,
    cta: 'Browse courses',
    benefits: [
      ['Practical curriculum', 'Real projects, not just theory.'],
      ['Mentor support', 'Get unstuck fast — help is one message away.'],
      ['Learn at your pace', 'Flexible schedules that fit around life.'],
    ],
    faq: [
      ['Who are the courses for?', 'Beginners and working professionals — no prior experience needed.'],
      ['Do I get a certificate?', 'Yes, on completion — plus a portfolio of real work.'],
      ['Are classes live or recorded?', 'Both — attend live or catch up anytime.'],
      ['Is there a refund policy?', 'Full refund within the first 7 days.'],
    ],
    testimonial: { quote: 'I switched careers in four months — the projects made my resume.', author: 'Alumni student' },
    palette: ['#ffffff', '#111827', '#4f46e5', '#e0e7ff', '#312e81'],
    typography: { heading: 'inter', body: 'inter' },
    galleryHeading: 'Learning in action',
  },
  other: {
    tagline: 'Built around you',
    hero: (n) => ({ heading: `Welcome to ${n}`, subheading: 'Everything you need — thoughtfully done.' }),
    about: (n) => `${n} exists to do one thing well — serve you better than anyone else. Thoughtful work, honest communication, real results.`,
    cta: 'Get in touch',
    benefits: [
      ['Made for you', 'Everything we do is shaped around what you actually need.'],
      ['Quality first', 'We sweat the details so you do not have to.'],
      ['Here to help', 'Questions? We answer fast — reach out anytime.'],
    ],
    faq: [
      ['How do I get started?', 'Browse the site, pick what you need, and reach out through the contact form.'],
      ['How can I contact you?', 'Use the contact form — we reply quickly.'],
      ['Where are you located?', 'We work with clients everywhere — get in touch for details.'],
    ],
    testimonial: { quote: 'Exactly what I was looking for — could not recommend more.', author: 'Happy customer' },
    palette: ['#ffffff', '#111827', '#f59e0b', '#e5e7eb', '#1f2937'],
    typography: { heading: 'inter', body: 'inter' },
    galleryHeading: 'Take a look',
  },
};
// Aliases — industries sharing the generic design but keeping their own images.
for (const k of ['health', 'realestate', 'jewellery', 'events', 'portfolio', 'agency', 'electronics', 'automotive', 'grocery', 'furniture', 'services', 'nonprofit']) {
  if (!INDUSTRY_DESIGN[k]) INDUSTRY_DESIGN[k] = INDUSTRY_DESIGN.other;
}

function fallbackBlueprint(rawProfile, sectionCatalog, apps) {
  const profile = cleanProfile(rawProfile);
  const catalogIds = new Set((sectionCatalog || []).map((s) => s.id));
  const pick = (ids) => ids.filter((id) => catalogIds.has(id));
  const name = (profile?.businessName || profile?.siteType || 'My Site').trim();
  const industry = guessIndustry(profile);
  const d = INDUSTRY_DESIGN[industry] || INDUSTRY_DESIGN.other;
  const appText = (apps || []).join(' ');

  const wants = {
    products: /shop|store|sell|product|ecom|buy/i.test([profile?.goal, profile?.siteAbout, appText].join(' ')),
    gallery: /gallery|portfolio|travel|event|photo|food|fashion|lookbook/i.test([profile?.siteAbout, profile?.specialty, appText, industry].join(' ')),
    newsletter: /newsletter|email|signup|lead/i.test([profile?.goal, appText].join(' ')) || true,
    story: true,
    faq: true,
  };

  const sections = [];
  const push = (id, settings, items) => {
    if (id) sections.push({ id, settings, ...(items?.length ? { items } : {}) });
  };

  // Header strip.
  push(pick(['announcement-bar'])[0], { text: `Welcome to ${name} — ${d.tagline}` });

  // Hero.
  const heroCopy = d.hero(name);
  push(pick(['hero', 'hero-bottom-aligned', 'slideshow-full-frame'])[0], {
    heading: heroCopy.heading,
    subheading: heroCopy.subheading,
    button_label: d.cta,
    image_keyword: profile?.specialty || profile?.siteAbout || industry,
  });

  // About / story.
  push(pick(['image-with-text', 'editorial', 'rich-text'])[0], {
    heading: `About ${name}`,
    text: profile?.siteAbout ? `${profile.siteAbout}. ${d.about(name)}` : d.about(name),
    image_keyword: profile?.specialty || industry,
    button_label: 'Learn more',
  });

  // Products (e-commerce) or services.
  if (wants.products) {
    push(pick(['featured-collection-grid', 'featured-collection-carousel', 'featured-collection-editorial'])[0], {
      heading: 'Featured',
      button_label: 'View all',
    });
  }

  // Benefits.
  push(pick(['multicolumn', 'icons-with-text'])[0], {
    heading: 'Why choose us',
  }, d.benefits.map(([heading, text]) => ({ heading, text })));

  // Gallery / lookbook.
  if (wants.gallery) {
    push(pick(['slideshow-inset', 'layered-slideshow', 'slideshow-full-frame'])[0], {
      heading: d.galleryHeading,
    }, [0, 1, 2].map((i) => ({
      heading: `${d.tagline}`,
      image_keyword: `${industry} ${profile?.specialty || ''} ${i}`,
    })));
  }

  // Testimonial.
  push(pick(['pull-quote', 'storytelling-carousel'])[0], {
    quote: `“${d.testimonial.quote}”`,
    author: `— ${d.testimonial.author}`,
  });

  // FAQ.
  if (wants.faq) {
    push(pick(['faq'])[0], { heading: 'Frequently asked questions' },
      d.faq.map(([question, answer]) => ({ question, answer })));
  }

  // Newsletter + contact.
  push(pick(['email-signup'])[0], {
    heading: 'Stay in the loop',
    text: `News, offers and updates from ${name} — straight to your inbox.`,
  });
  push(pick(['contact-form'])[0], { heading: 'Contact us', text: `Tell us what you need — ${name} will get back to you fast.` });

  return {
    themeName: `${name} Theme`,
    themeDesc: `Generated theme for ${name}`,
    businessName: name,
    tagline: profile?.tagline || d.tagline,
    industry,
    palette: d.palette,
    typography: d.typography,
    sections,
  };
}

/* Curated Unsplash pools — same image convention as the theme packs. */
const UNSPLASH = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;
const IMAGE_POOLS = {
  travel: ['photo-1506905925346-21bda4d32df4', 'photo-1476514525535-07fb3b4ae5f1', 'photo-1469854523086-cc02fe5d8800', 'photo-1530789253388-582c4812f1b6', 'photo-1488646953014-85cb44e25828'],
  fashion: ['photo-1441986300917-64674bd600d8', 'photo-1445205170230-053b83016050', 'photo-1483985988355-763728e1935b', 'photo-1490481651871-ab68de25d43d', 'photo-1529139574466-a303027c1d8b'],
  food: ['photo-1504674900247-0877df9cc836', 'photo-1517248135467-4c7edcad34c4', 'photo-1512621776951-a57141f2eefd', 'photo-1495474472287-4d71bcdd2085', 'photo-1414235077428-338989a2e8c0'],
  beauty: ['photo-1522337660859-02fbefca4702', 'photo-1487412947147-5cebf100ffc2', 'photo-1544161515-4ab6ce6db874', 'photo-1571781926291-c477ebfd024b', 'photo-1512496015851-a90fb38ba796'],
  health: ['photo-1576091160399-112ba8d25d1d', 'photo-1505751172876-fa1923c5c528', 'photo-1538805060514-97d9cc17730c', 'photo-1579684385127-1ef15d508118', 'photo-1571019613454-1cb2f99b2d8b'],
  fitness: ['photo-1517836357463-d25dfeac3438', 'photo-1571019613454-1cb2f99b2d8b', 'photo-1534438327276-14e5300c3a48', 'photo-1583454110551-21f2fa2afe61', 'photo-1544367567-0f2fcb009e0b'],
  education: ['photo-1503676260728-1c00da094a0b', 'photo-1523240795612-9a054b0db644', 'photo-1522202176988-66273c2fd55f', 'photo-1524178232363-1fb2b075b655', 'photo-1546410531-bb4caa6b424d'],
  realestate: ['photo-1486406146926-c627a92ad1ab', 'photo-1560518883-ce09059eeffa', 'photo-1487958449943-2429e8be8625', 'photo-1600585154340-be6161a56a0c', 'photo-1600607687939-ce8a6c25118c'],
  jewellery: ['photo-1515562141207-7a88fb7ce338', 'photo-1506630448388-4e683c67ddb0', 'photo-1601121141461-9d6647bca1ed', 'photo-1611591437281-460bfbe1220a', 'photo-1617038220319-276d3cfab638'],
  events: ['photo-1519225421980-715cb0215aed', 'photo-1492684223066-81342ee5ff30', 'photo-1501281668745-f7f57925c3b4', 'photo-1470225620780-dba8ba36b745', 'photo-1464366400600-7168b8af9bc3'],
  portfolio: ['photo-1452587925148-ce544e77e70d', 'photo-1522542550221-ebf9d57475c2', 'photo-1461749280684-dccba630e2f6', 'photo-1520390138845-fd2d229dd553', 'photo-1516035069371-29a1b244cc32'],
  agency: ['photo-1454165804606-c3d57bc86b40', 'photo-1521737604893-d14cc237f11d', 'photo-1552664730-d307ca884978', 'photo-1460925895917-afdab827c52f', 'photo-1553877522-43269d4ea984'],
  other: ['photo-1497366216548-37526070297c', 'photo-1523275335684-37898b6baf30', 'photo-1493421419110-74f4e85ba126', 'photo-1524758631624-e2822e304c36', 'photo-1522542550221-ebf9d57475c2'],
};

function imageForKeyword(keyword, industry, index = 0) {
  const kw = String(keyword || '').toLowerCase();
  const pool =
    IMAGE_POOLS[
      Object.keys(IMAGE_POOLS).find((k) => k !== 'other' && kw.includes(k)) ||
        Object.keys(IMAGE_POOLS).find((k) => k !== 'other' && k !== 'other' && kw.split(/\s+/).some((w) => w.length > 3 && k.includes(w))) ||
        industry ||
        'other'
    ] || IMAGE_POOLS.other;
  return UNSPLASH(pool[index % pool.length]);
}

/** Strip anything that could execute or break out of the preview canvas. */
function sanitizeSectionHtml(html) {
  if (typeof html !== 'string' || !html.trim()) return '';
  return html
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|form)[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .slice(0, 40000);
}

function normalizeBlueprint(raw, profile) {
  const bp = raw && typeof raw === 'object' ? raw : {};
  const industry = String(bp.industry || guessIndustry(profile));
  const hex = (c, fb) => (/^#[0-9a-fA-F]{6}$/.test(String(c || '').trim()) ? String(c).trim() : fb);
  const palette = Array.isArray(bp.palette) ? bp.palette.slice(0, 8) : [];
  while (palette.length < 5) palette.push(['#ffffff', '#111827', '#f59e0b', '#e5e7eb', '#1f2937'][palette.length]);
  const strMap = (obj) =>
    Object.fromEntries(
      Object.entries(obj || {})
        .filter(([, v]) => typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number')
        .map(([k, v]) => [String(k).toLowerCase().replace(/[^a-z0-9]+/g, '_'), String(v).slice(0, 2000)])
    );
  let imgCursor = 0;
  const normSections = (list) =>
    (Array.isArray(list) ? list : [])
    .filter((s) => s && s.id)
    .slice(0, 20)
    .map((s) => {
      // Keep original keys/types (imported sections carry nested config) and
      // overlay normalized snake_case scalar keys on top.
      const settings = { ...(s.settings || {}), ...strMap(s.settings) };
      // Resolve descriptive image keywords to real photo URLs.
      if (settings.image_keyword) {
        settings.image = imageForKeyword(settings.image_keyword, industry, imgCursor++);
        delete settings.image_keyword;
      }
      const items = (Array.isArray(s.items) ? s.items : [])
        .filter((it) => it && typeof it === 'object')
        .slice(0, 12)
        .map((it) => {
          const m = { ...it, ...strMap(it) };
          if (m.image_keyword) {
            m.image = imageForKeyword(m.image_keyword, industry, imgCursor++);
            delete m.image_keyword;
          }
          return m;
        })
        .filter((m) => Object.keys(m).length > 0);
      // Free-form section markup — sanitized, then image placeholders resolved.
      let html = sanitizeSectionHtml(s.html);
      if (html) {
        html = html.replace(/\{\{\s*image(?::([^}]*))?\s*\}\}/gi, (_m, kw) =>
          imageForKeyword(kw || settings.image || industry, industry, imgCursor++)
        );
      }
      const label = String(s.label || '').slice(0, 60);
      return {
        id: String(s.id || 'section').slice(0, 60),
        ...(label ? { label } : {}),
        settings,
        ...(items.length ? { items } : {}),
        ...(html ? { html } : {}),
      };
      });
  // The hero is the showpiece — enforce a tall viewport-height root div even if
  // the model rendered it short. Applies to the first hero-labeled section, else
  // the first section with markup.
  const heroFix = (list) => {
    const heroSec =
      list.find((s) => s.html && /hero|banner|slideshow|intro|masthead|jumbotron/i.test(`${s.id} ${s.label || ''}`)) ||
      list.find((s) => s.html);
    if (heroSec && !/min-height/i.test(heroSec.html)) {
      // The first style="" in the markup is the root div's — prepend the height + centering.
      heroSec.html = heroSec.html.replace(/style="/i, 'style="min-height:88vh;display:flex;align-items:center;');
    }
  };
  const sections = normSections(bp.sections);
  heroFix(sections);
  // Multi-page sites — each additional page gets normalized the same way.
  const slugify = (v) =>
    String(v || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  const seenHandles = new Set(['home']);
  const pages = (Array.isArray(bp.pages) ? bp.pages : [])
    .filter((p) => p && typeof p === 'object' && Array.isArray(p.sections))
    .map((p) => {
      let handle = slugify(p.handle || p.name) || 'page';
      const base = handle;
      for (let n = 2; seenHandles.has(handle); n++) handle = `${base}-${n}`;
      seenHandles.add(handle);
      const secs = normSections(p.sections);
      return { name: String(p.name || handle).slice(0, 60), handle, sections: secs };
    })
    .filter((p) => p.sections.length && p.handle !== 'home' && !/^(home|index|main)$/i.test(p.name));
  return {
    themeName: String(bp.themeName || `${profile?.businessName || 'My'} Theme`).slice(0, 120),
    themeDesc: String(bp.themeDesc || '').slice(0, 500),
    businessName: String(bp.businessName || profile?.businessName || '').slice(0, 120),
    tagline: String(bp.tagline || profile?.tagline || '').slice(0, 200),
    industry,
    palette: palette.map((c, i) => hex(c, ['#ffffff', '#111827', '#f59e0b', '#e5e7eb', '#1f2937'][i] || '#000000')),
    typography: {
      heading: String(bp.typography?.heading || 'Inter').slice(0, 80),
      body: String(bp.typography?.body || 'Inter').slice(0, 80),
    },
    sections,
    pages,
  };
}

/* ------------------------------------------------------------------ */
/* Prompt composer — the editable "Here's your prompt" draft.          */
/* ------------------------------------------------------------------ */

/** Drop non-answers (skip/help phrases, placeholder junk) from a profile. */
function cleanProfile(profile) {
  const out = {};
  for (const [k, v] of Object.entries(profile || {})) {
    if (typeof v === 'string') {
      const t = v.trim();
      if (t && !SKIP_RE.test(t) && !HELP_RE.test(t) && !isFlaggedInput(t)) out[k] = t;
    } else if (Array.isArray(v)) {
      const arr = v.filter((x) => typeof x === 'string' && x.trim() && !SKIP_RE.test(x) && !HELP_RE.test(x) && !isFlaggedInput(x));
      if (arr.length) out[k] = arr;
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out;
}

const article = (w) => (/^[aeiou]/i.test(String(w || '').trim()) ? 'an' : 'a');

function fallbackPromptDraft(profile, apps) {
  const p = cleanProfile(profile);
  const name = p.businessName || 'my business';
  const about = p.siteAbout || p.siteType;
  const parts = [
    about
      ? `Create a professional ${p.siteType || 'website'} for ${name}, ${article(about)} ${about} site.`
      : `Create a professional website for ${name}.`,
  ];
  if (p.specialty) parts.push(`Focus on ${p.specialty}.`);
  if (p.audience) parts.push(`The site should speak to ${p.audience}.`);
  if (p.tone) parts.push(`Use ${article(p.tone)} ${String(p.tone).toLowerCase()} tone throughout.`);
  // Keep the full engagement answer verbatim — multi-select lists all chosen options.
  if (p.goal) parts.push(`Visitors should be able to: ${p.goal}.`);
  const appList = (Array.isArray(apps) ? apps : []).filter((a) => typeof a === 'string' && a.trim());
  if (appList.length) parts.push(`Include these features: ${appList.join(', ')}.`);
  parts.push('Include a prominent hero section and clear calls-to-action.');
  return parts.join(' ');
}

// POST /api/ai-theme/prompt  { messages, profile } → { prompt, ai }
async function composePrompt(req, res) {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const profile = req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};
    const apps = Array.isArray(req.body?.apps) ? req.body.apps.filter((a) => typeof a === 'string' && a.trim()) : [];

    let creds = null;
    try {
      const ai = await AISettings.findOne({ workspace: req.workspace._id }).lean();
      creds = await resolveAiCreds(req.workspace, ai);
    } catch (_) {
      creds = null;
    }

    if (!creds || !creds.apiKey) {
      return res.json({ success: true, data: { prompt: fallbackPromptDraft(profile, apps), ai: false } });
    }

    const convo = messages.slice(-20).map((m) => `${m.role}: ${String(m.content).slice(0, 400)}`).join('\n');
    // Strip multi-select "(Yes)" markers so the model doesn't echo them verbatim.
    const cleanProf = Object.fromEntries(
      Object.entries(profile).map(([k, v]) => [
        k,
        typeof v === 'string'
          ? v.replace(/\s*\((?:yes|no)\)/gi, '').trim()
          : Array.isArray(v)
            ? v.map((x) => String(x).replace(/\s*\((?:yes|no)\)/gi, '').trim()).filter(Boolean)
            : v,
      ])
    );
    const draftPrompt = async () => {
      const r = await aiService.chat(creds.provider, creds.apiKey, [
        {
          role: 'system',
          content:
            'You are a senior creative director writing the generation brief for an award-caliber website build. Write a vivid, detailed prompt — minimum 120 words, 6-8 sentences — in imperative voice ("Create a ... Showcase ... Include ..."). Cover every profile field: the engagement options visitors get (mention each one), the requested features/apps, specialty, audience, and tone. When the profile is sparse, intelligently fill gaps with plausible, business-appropriate specifics — never write less because little was provided. Weave in concrete creative direction: the intended mood/aesthetic, hero concept, specific section ideas (services grid, how-it-works, testimonials, FAQ, CTA), and the kind of imagery and micro-copy that fits THIS business — not a dry summary. NEVER echo field labels or dump the profile as a list — no "Type:", "Specialty:", bullets, or "(Yes)" markers; flowing prose only. Plain text only, no JSON, no quotes, complete sentences only.',
        },
        {
          role: 'user',
          content: `SITE PROFILE:\n${JSON.stringify(cleanProf)}\n\nREQUESTED FEATURES/APPS:\n${apps.join(', ') || 'none'}\n\nCONVERSATION:\n${convo}`,
        },
      ], {
        model: creds.azureDeployment || creds.model,
        azureEndpoint: creds.azureEndpoint,
        azureDeployment: creds.azureDeployment,
        azureApiVersion: creds.azureApiVersion,
        temperature: 0.6,
        maxTokens: 900,
      });
      return String(r.content || '').trim().replace(/^["']|["']$/g, '');
    };
    try {
      let prompt = await draftPrompt();
      // Reject field dumps / list echoes — retry once, then fall back.
      const looksLikeDump = (t) =>
        !t || t.length < 280 || /\(yes\)/i.test(t) || /^\s*[*\/-]\s*\w+\s*:/m.test(t) || /\b(type|specialty|audience|tone|goal)\s*:/i.test(t);
      if (looksLikeDump(prompt)) prompt = await draftPrompt().catch(() => '');
      // Guard against mid-sentence truncation — cut back to the last full stop.
      if (prompt && !/[.!?]["']?$/.test(prompt)) {
        const lastStop = Math.max(prompt.lastIndexOf('. '), prompt.lastIndexOf('! '), prompt.lastIndexOf('? '));
        if (lastStop > 60) prompt = prompt.slice(0, lastStop + 1);
      }
      res.json({ success: true, data: { prompt: prompt || fallbackPromptDraft(profile, apps), ai: true } });
    } catch (_) {
      res.json({ success: true, data: { prompt: fallbackPromptDraft(profile, apps), ai: false } });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/* Render section markup for a batch of section plans — concurrency 2, one
   retry per batch. `ctxBase` carries business/palette/site context; each
   section may carry `_page` (page handle) and `_change` (edit instruction). */
async function runSectionHtmlBatches(sections, ctxBase, chatJson, codeOpts) {
  const BATCH = 3;
  const batches = [];
  for (let i = 0; i < sections.length; i += BATCH) batches.push(sections.slice(i, i + BATCH));
  const runBatch = async (batch, bi) => {
    const batchJson = batch.map((s) => ({
      id: s.id,
      label: s.label,
      page: s._page,
      settings: s.settings,
      items: s.items,
      ...(s._change ? { change: s._change } : {}),
    }));
    const ctx = { ...ctxBase, sections: batchJson };
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const out = await chatJson(
          SECTION_HTML_SYSTEM_PROMPT,
          `SITE CONTEXT:\n${JSON.stringify(ctx)}\n\nGenerate the html field for EVERY section in "sections" above. Return one entry per section id.`,
          32000,
          0.8,
          codeOpts
        );
        const htmlById = new Map(
          (Array.isArray(out?.sections) ? out.sections : [])
            .filter((s) => s && s.id && typeof s.html === 'string')
            .map((s) => [String(s.id), s.html])
        );
        for (const s of batch) {
          const h = htmlById.get(String(s.id));
          if (h) s.html = h;
        }
        return;
      } catch (e) {
        console.warn(`[ai-theme] section-html batch ${bi + 1} attempt ${attempt + 1} failed:`, (e && e.message) || e);
        if (attempt === 0) await new Promise((r2) => setTimeout(r2, 2500));
      }
    }
  };
  for (let i = 0; i < batches.length; i += 2) {
    await Promise.all(batches.slice(i, i + 2).map((batch, k) => runBatch(batch, i + k)));
  }
}

const REFINE_SYSTEM_PROMPT = `You are a senior web designer EDITING an existing site's plan inside a Wix-style editor. You receive the site context, the USER'S EDIT REQUEST, and the current pages/sections plan (id, label, settings copy, items, hasHtml flag, page handle). Output STRICT JSON only.

OUTPUT:
{
 "note": "<one-line summary of what you changed>",
 "palette": ["<bg hex>","<text hex>","<accent hex>","<soft hex>","<deep hex>"],  // only when the request changes colors
 "typography": {"heading":"<real Google Font>","body":"<real Google Font>"},   // only when requested
 "ops": [
   {"action":"update","id":"<existing section id>","page":"<handle>","settings":{...COMPLETE new copy...},"items":[...],"change":"<visual instruction for the markup renderer>"},
   {"action":"add","id":"<new unique slug, page-prefixed>","page":"<handle>","afterId":"<section id it follows, or null>","label":"...","settings":{...},"items":[...],"change":"<what this new section should look like>"},
   {"action":"remove","id":"<existing section id>","page":"<handle>"}
 ]
}

RULES:
- Apply the user's request precisely — a small ask gets a small change; do NOT redesign the whole site.
- update: settings/items REPLACE the section's copy wholesale — write complete final copy, not a diff. For visual/style asks, the "change" field tells the markup renderer exactly what to evolve (colors, layout, mood).
- hasHtml=true sections carry bespoke markup — an update re-renders it completely from settings+change, so keep its purpose but evolve the design as requested.
- add: pick the right page handle; afterId = the section it follows (null appends to the page end).
- remove only what the user asked to remove — never gut the page.
- Section ids in update/remove MUST match an existing id exactly; new ids for add must be unique across the whole site.
- Keep brand name and business facts verbatim unless the request changes them.
- Whole-site color/font requests: set palette/typography AND emit update ops (with "change" text) for the hero, CTA bands and footer so every visible surface re-renders in the new look.
- NEVER include <script>, <form> action, or external URLs you weren't given.`;

// POST /api/ai-theme/generate  { messages, profile, sectionCatalog, apps } → { blueprint, ai }
async function generate(req, res) {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const rawProfile = req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};
    // Strip multi-select "(Yes)/(No)" markers before they reach the model.
    const stripMarks = (v) =>
      typeof v === 'string'
        ? v.replace(/\s*\((?:yes|no)\)/gi, '').trim()
        : Array.isArray(v)
          ? v.map(stripMarks).filter(Boolean)
          : v;
    const profile = Object.fromEntries(Object.entries(rawProfile).map(([k, v]) => [k, stripMarks(v)]));
    const sectionCatalog = Array.isArray(req.body?.sectionCatalog) ? req.body.sectionCatalog : [];
    const apps = Array.isArray(req.body?.apps) ? req.body.apps : [];
    const editedPrompt = String(req.body?.prompt || '').slice(0, 4000);
    const reqPalette = Array.isArray(req.body?.palette)
      ? req.body.palette.map((c) => String(c || '').trim()).filter((c) => /^#[0-9a-fA-F]{6}$/.test(c)).slice(0, 5)
      : [];
    const userPalette = reqPalette.length === 5 ? reqPalette : null;

    let creds = null;
    try {
      const ai = await AISettings.findOne({ workspace: req.workspace._id }).lean();
      creds = await resolveAiCreds(req.workspace, ai);
    } catch (_) {
      creds = null;
    }

    if (!creds || !creds.apiKey) {
      return res.json({
        success: true,
        data: { blueprint: normalizeBlueprint(fallbackBlueprint(profile, sectionCatalog, apps), profile, sectionCatalog), ai: false },
      });
    }

    const baseOpts = {
      model: creds.azureDeployment || creds.model,
      azureEndpoint: creds.azureEndpoint,
      azureDeployment: creds.azureDeployment,
      azureApiVersion: creds.azureApiVersion,
      extra: { response_format: { type: 'json_object' } },
      // Section/shell generations write tens of thousands of tokens — give the
      // provider room before declaring the call stalled.
      timeoutMs: 300000,
    };
    /* Optional heavier model for the design-critical calls (shell + section
       HTML) while the architect/prompt drafts stay on the configured fast model.
       Set AI_THEME_CODEGEN_MODEL on the server to opt in — e.g. flash instead
       of flash-lite. Unset → every stage uses the provider's model (unchanged). */
    const codegenModel = String(process.env.AI_THEME_CODEGEN_MODEL || '').trim();
    const codeOpts = codegenModel ? { model: codegenModel } : {};
    const convo = messages.slice(-20).map((m) => `${m.role}: ${String(m.content).slice(0, 500)}`).join('\n');
    // Random variation seed — forces a visibly different design on every run.
    const VARIATIONS = [
      'asymmetric editorial layout with oversized type',
      'centered minimal layout with generous whitespace',
      'bold split-screen compositions',
      'dark-first dramatic theme with glowing accents',
      'playful rounded cards with soft pastel surfaces',
      'corporate grid with sharp edges and strong hierarchy',
      'magazine-style alternating image bands',
      'glassmorphism-heavy modern SaaS look',
      'neo-brutalist bold borders with sticker-like badges',
      'quiet-luxury editorial with hairline rules and serif accents',
      'modern bento-grid modular showcase',
      'warm tactile craft with soft surfaces and organic spacing',
    ];
    const variation = VARIATIONS[Math.floor(Math.random() * VARIATIONS.length)];
    const userMsg = `DESIGN VARIATION (must visibly differ from a default layout): ${variation}\n\nSITE PROFILE:\n${JSON.stringify(profile)}\n\nUSER'S FINAL PROMPT (highest priority):\n${editedPrompt || '(none)'}\n\nSELECTED APPS: ${apps.join(', ') || '(none)'}\n\nUSER-SELECTED PALETTE (5 hex colors — bg, text, accent, soft, deep; use EXACTLY if provided): ${userPalette ? userPalette.join(', ') : '(none — choose your own)'}\n\nCONVERSATION:\n${convo}`;

    const chatJson = async (systemPrompt, userContent, maxTokens, temperature, opts) => {
      const r = await aiService.chat(creds.provider, creds.apiKey, [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ], { ...baseOpts, ...(opts || {}), temperature, maxTokens });
      return parseJsonLoose(r.content);
    };

    /* Stage 1 — Design Architect: raw brief → opinionated design spec.
       Non-fatal: the shell falls back to its own art direction if this fails. */
    let designSpec = null;
    try {
      designSpec = await chatJson(DESIGN_ARCHITECT_PROMPT, userMsg, 5000, 0.9);
    } catch (e) {
      console.warn('[ai-theme] design-architect failed (continuing):', (e && e.message) || e);
    }
    const specBlock = designSpec
      ? `\n\nDESIGN SPEC (authoritative creative direction — implement faithfully):\n${JSON.stringify(designSpec)}`
      : '';
    const shellMsg = userMsg + specBlock;

    /* Phase 2 — site shell: structure, palette, typography, full copy. */
    let shell = null;
    for (let attempt = 0; attempt < 3 && !shell; attempt++) {
      try {
        shell = await chatJson(SHELL_SYSTEM_PROMPT, shellMsg, 32000, 0.8, codeOpts);
      } catch (e) {
        console.warn(`[ai-theme] shell generate attempt ${attempt + 1} failed:`, (e && e.message) || e);
        if (attempt === 2) {
          return res.json({
            success: true,
            data: { blueprint: normalizeBlueprint(fallbackBlueprint(profile, sectionCatalog, apps), profile, sectionCatalog), ai: false },
          });
        }
        await new Promise((r2) => setTimeout(r2, 1500));
      }
    }
    if (!shell || typeof shell !== 'object') {
      return res.json({
        success: true,
        data: { blueprint: normalizeBlueprint(fallbackBlueprint(profile, sectionCatalog, apps), profile, sectionCatalog), ai: false },
      });
    }

    /* Phase 2 — section markup: focused batches so each section gets deep,
       detailed HTML instead of one rushed whole-site dump.
       Concurrency capped at 2 to avoid quota spikes; each failed batch is
       retried once after a short backoff — a single 503/rate-limit must not
       silently leave sections without markup. */
    /* Multi-page sites: shell.sections = Home; shell.pages = additional pages.
       Normalize into pageList, slugify/dedupe handles, tag every section with
       its page so batches know the context. */
    const slugify = (v) =>
      String(v || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);
    const extraPages = (Array.isArray(shell.pages) ? shell.pages : [])
      .filter((p) => p && typeof p === 'object' && Array.isArray(p.sections) && p.sections.length)
      .map((p) => ({ name: String(p.name || p.handle || 'Page').slice(0, 60), handle: String(p.handle || p.name || 'page'), sections: p.sections }))
      .filter((p) => !/^(home|index|main)$/i.test(p.name) && slugify(p.handle) !== 'home')
      .slice(0, 5);
    const pageList = [
      { name: 'Home', handle: 'home', sections: Array.isArray(shell.sections) ? shell.sections : [] },
      ...extraPages,
    ];
    const seenHandles = new Set(['home']);
    for (const p of pageList.slice(1)) {
      let h = slugify(p.handle) || 'page';
      const base = h;
      for (let n = 2; seenHandles.has(h); n++) h = `${base}-${n}`;
      seenHandles.add(h);
      p.handle = h;
    }
    const sitePages = pageList.map((p) => ({
      name: p.name,
      handle: p.handle,
      url: p.handle === 'home' ? '/' : `/pages/${p.handle}`,
    }));
    for (const p of pageList) {
      for (const s of p.sections) if (s && typeof s === 'object') s._page = p.handle;
    }

    const sections = pageList.flatMap((p) => p.sections).filter((s) => s && s.id);
    await runSectionHtmlBatches(
      sections,
      {
        businessName: shell.businessName || profile?.businessName,
        tagline: shell.tagline,
        industry: shell.industry,
        palette: shell.palette,
        typography: shell.typography,
        // Full context so section markup stays faithful to the user's request.
        siteProfile: profile,
        apps,
        sitePages,
        userRequest: editedPrompt,
        designVariation: variation,
        designSpec,
      },
      chatJson,
      codeOpts
    );

    /* Hand normalizeBlueprint the real page structure — _page tags are dropped
       there since section objects are rebuilt field by field. */
    shell.pages = pageList.slice(1).map((p) => ({ name: p.name, handle: p.handle, sections: p.sections }));
    const sectionsMissingHtml = sections.filter((s) => !s.html).length;
    res.json({
      success: true,
      data: {
        blueprint: normalizeBlueprint(shell, profile, sectionCatalog),
        ai: true,
        sectionsMissingHtml,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// POST /api/ai-theme/refine { blueprint, request, profile } → { blueprint, ai, changed, note }
// Edits an EXISTING blueprint in place — the model returns section ops
// (update/add/remove + palette/typography) applied onto the current plan,
// then only the touched sections get their markup re-rendered.
async function refine(req, res) {
  try {
    const blueprint =
      req.body?.blueprint && typeof req.body.blueprint === 'object' ? req.body.blueprint : null;
    const request = String(req.body?.request || '').slice(0, 2000).trim();
    const rawProfile = req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};
    const profile = cleanProfile(rawProfile);
    if (!blueprint) return res.status(400).json({ success: false, message: 'blueprint required' });
    if (!request) return res.status(400).json({ success: false, message: 'request required' });

    let creds = null;
    try {
      const ai = await AISettings.findOne({ workspace: req.workspace._id }).lean();
      creds = await resolveAiCreds(req.workspace, ai);
    } catch (_) {
      creds = null;
    }
    if (!creds || !creds.apiKey) {
      return res.json({ success: true, data: { blueprint, ai: false, changed: [] } });
    }

    const baseOpts = {
      model: creds.azureDeployment || creds.model,
      azureEndpoint: creds.azureEndpoint,
      azureDeployment: creds.azureDeployment,
      azureApiVersion: creds.azureApiVersion,
      extra: { response_format: { type: 'json_object' } },
      timeoutMs: 300000,
    };
    const codegenModel = String(process.env.AI_THEME_CODEGEN_MODEL || '').trim();
    const codeOpts = codegenModel ? { model: codegenModel } : {};
    const chatJson = async (systemPrompt, userContent, maxTokens, temperature, opts) => {
      const r = await aiService.chat(creds.provider, creds.apiKey, [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ], { ...baseOpts, ...(opts || {}), temperature, maxTokens });
      return parseJsonLoose(r.content);
    };

    // Compact plan for the model — no html payloads in the prompt.
    const slimSections = (list) =>
      (Array.isArray(list) ? list : [])
        .filter((s) => s && s.id)
        .map((s) => ({
          id: s.id,
          label: s.label,
          settings: s.settings,
          items: s.items,
          hasHtml: typeof s.html === 'string' && s.html.length > 0,
        }));
    // Client sends `sections` = the ACTIVE page's edit buffer, and `pages`
    // either Home-first (editor blueprints) or extras-only — resolve Home
    // from pages[0] when present so the plan never shows a buffer as "home".
    const pagesArr = (Array.isArray(blueprint.pages) ? blueprint.pages : []).filter(
      (p) => p && p.handle
    );
    const homeFirst = pagesArr.length && pagesArr[0].handle === 'home';
    const planPages = [
      {
        handle: 'home',
        name: 'Home',
        sections: slimSections(homeFirst ? pagesArr[0].sections : blueprint.sections),
      },
      ...(homeFirst ? pagesArr.slice(1) : pagesArr).map((p) => ({
        handle: p.handle,
        name: p.name,
        sections: slimSections(p.sections),
      })),
    ];
    const ctx = {
      businessName: blueprint.businessName || profile?.businessName,
      tagline: blueprint.tagline,
      industry: blueprint.industry,
      palette: blueprint.palette,
      typography: blueprint.typography,
      siteProfile: profile,
      userRequest: request,
      pages: planPages,
    };

    let plan = null;
    for (let attempt = 0; attempt < 2 && !plan; attempt++) {
      try {
        plan = await chatJson(
          REFINE_SYSTEM_PROMPT,
          `SITE CONTEXT + CURRENT PLAN:\n${JSON.stringify(ctx)}\n\nReturn the ops JSON for this request only.`,
          8000,
          0.6,
          codeOpts
        );
      } catch (e) {
        console.warn(`[ai-theme] refine plan attempt ${attempt + 1} failed:`, (e && e.message) || e);
        if (attempt === 1) {
          return res.json({ success: true, data: { blueprint, ai: false, changed: [] } });
        }
        await new Promise((r2) => setTimeout(r2, 1500));
      }
    }
    if (!plan || typeof plan !== 'object') {
      return res.json({ success: true, data: { blueprint, ai: false, changed: [] } });
    }

    /* Apply the ops onto a deep copy — untouched sections keep their html. */
    const next = JSON.parse(JSON.stringify(blueprint));
    if (!Array.isArray(next.pages)) next.pages = [];
    // Client sends `sections` = whichever page's edit buffer was active;
    // pages[0] is canonical Home — re-seat sections to it so 'home' ops hit
    // the right list and the response pins Home as the top-level sections.
    if (next.pages[0]?.handle === 'home' && Array.isArray(next.pages[0].sections)) {
      next.sections = next.pages[0].sections;
    }
    const pageSections = (handle) =>
      !handle || handle === 'home'
        ? next.sections
        : next.pages.find((p) => p && p.handle === handle)?.sections;
    const everyPage = () => [
      { handle: 'home', sections: next.sections },
      ...next.pages
        .filter((p) => p && p.handle && p.handle !== 'home')
        .map((p) => ({ handle: p.handle, sections: p.sections })),
    ];
    const findSection = (id, handle) => {
      if (handle) {
        const list = pageSections(handle);
        const i = (list || []).findIndex((s) => s && s.id === id);
        return i >= 0 ? { list, i } : null;
      }
      for (const pg of everyPage()) {
        const i = (pg.sections || []).findIndex((s) => s && s.id === id);
        if (i >= 0) return { list: pg.sections, i };
      }
      return null;
    };

    const changed = new Set();
    const ops = Array.isArray(plan.ops) ? plan.ops : [];
    for (const op of ops) {
      if (!op || typeof op !== 'object') continue;
      const action = String(op.action || '').toLowerCase();
      const id = String(op.id || '').trim();
      if (!id) continue;
      if (action === 'remove') {
        const hit = findSection(id, op.page);
        if (hit) {
          hit.list.splice(hit.i, 1);
          changed.add(id);
        }
      } else if (action === 'update') {
        const hit = findSection(id, op.page);
        if (!hit) continue;
        const sec = hit.list[hit.i];
        const hadHtml = typeof sec.html === 'string' && sec.html.length > 0;
        if (op.settings && typeof op.settings === 'object') sec.settings = op.settings;
        if (Array.isArray(op.items)) sec.items = op.items;
        if (op.label) sec.label = String(op.label).slice(0, 60);
        if (hadHtml || op.change) {
          sec._regen = true;
          sec._change = String(op.change || request).slice(0, 500);
        }
        changed.add(id);
      } else if (action === 'add') {
        const handle =
          String(op.page || 'home')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'home';
        let list = pageSections(handle);
        if (!list && handle !== 'home' && next.pages.length < 6) {
          // User asked for content on a page that doesn't exist yet — create it.
          const page = { name: handle.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), handle, sections: [] };
          next.pages.push(page);
          list = page.sections;
        }
        if (!list) continue;
        const slug =
          id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'section';
        let newId = slug;
        for (let n = 2; everyPage().some((pg) => (pg.sections || []).some((s) => s.id === newId)); n++) {
          newId = `${slug}-${n}`;
        }
        const sec = {
          id: newId,
          label: String(op.label || id).slice(0, 60),
          settings: op.settings && typeof op.settings === 'object' ? op.settings : {},
          ...(Array.isArray(op.items) ? { items: op.items } : {}),
          _regen: true,
          _change: String(op.change || op.label || request).slice(0, 500),
          _page: handle,
        };
        const afterId = String(op.afterId || '');
        const at = afterId ? list.findIndex((s) => s && s.id === afterId) : -1;
        if (at >= 0) list.splice(at + 1, 0, sec);
        else list.push(sec);
        changed.add(newId);
      }
    }
    if (Array.isArray(plan.palette) && plan.palette.length >= 5) next.palette = plan.palette;
    if (plan.typography && typeof plan.typography === 'object') {
      next.typography = {
        heading: String(plan.typography.heading || next.typography?.heading || 'Inter'),
        body: String(plan.typography.body || next.typography?.body || 'Inter'),
      };
    }

    /* Re-render markup only for sections the model touched (updates that had
       html, plus every added section). Settings-only edits render live. */
    const toRender = everyPage()
      .flatMap((pg) => (pg.sections || []).map((s) => ({ s, page: pg.handle })))
      .filter(({ s }) => s && s._regen);
    for (const { s, page } of toRender) s._page = page;
    if (toRender.length) {
      const sitePages = everyPage().map((pg) => ({
        name: pg.handle === 'home' ? 'Home' : pg.handle,
        handle: pg.handle,
        url: pg.handle === 'home' ? '/' : `/pages/${pg.handle}`,
      }));
      await runSectionHtmlBatches(
        toRender.map(({ s }) => s),
        {
          businessName: next.businessName || profile?.businessName,
          tagline: next.tagline,
          industry: next.industry,
          palette: next.palette,
          typography: next.typography,
          siteProfile: profile,
          sitePages,
          userRequest: request,
        },
        chatJson,
        codeOpts
      );
    }

    res.json({
      success: true,
      data: {
        blueprint: normalizeBlueprint(next, profile),
        ai: true,
        changed: [...changed],
        note: String(plan.note || '').slice(0, 200),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// POST /api/ai-theme/draft — fired via navigator.sendBeacon when the user
// closes the tab mid-edit. sendBeacon can't set Authorization headers, so
// this endpoint self-authenticates with the JWT in the request body.
async function saveDraft(req, res) {
  try {
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    const WebpanelStore = require('../models/WebpanelStore');
    const WebpanelStoreCustomTheme = require('../models/WebpanelStoreCustomTheme');
    const mongoose = require('mongoose');

    const { token, storeId, draftId, themeName, themeDesc, blueprint } = req.body || {};
    if (!token) return res.status(401).json({ success: false, message: 'Missing token' });

    let decoded;
    try {
      decoded = jwt.verify(String(token), process.env.JWT_SECRET || 'default_jwt_secret');
    } catch (_) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    const user = await User.findById(decoded.id).select('_id status').lean();
    if (!user || user.status !== 'active') {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    if (!mongoose.isValidObjectId(storeId)) {
      return res.status(400).json({ success: false, message: 'storeId required' });
    }
    const store = await WebpanelStore.findOne({ _id: storeId, userId: user._id }).select('_id').lean();
    if (!store) return res.status(403).json({ success: false, message: 'Store not found' });

    const name = String(themeName || 'AI Landing Page').slice(0, 120);
    const config = {
      aiGenerated: true,
      isAiDraft: true,
      themeName: name,
      aiBlueprint: blueprint && typeof blueprint === 'object' ? blueprint : {},
    };

    // Update an existing theme/draft when the client already has one —
    // keep its current name (only new docs get the "(Draft)" suffix).
    if (draftId && mongoose.isValidObjectId(draftId)) {
      const existing = await WebpanelStoreCustomTheme.findOne({ _id: draftId, store: storeId });
      if (existing) {
        existing.themeConfig = config;
        await existing.save();
        return res.json({ success: true, data: { _id: existing._id, updated: true } });
      }
    }

    const created = await WebpanelStoreCustomTheme.create({
      store: storeId,
      themeName: `${name} (Draft)`.slice(0, 140),
      themeDesc: typeof themeDesc === 'string' ? themeDesc.slice(0, 500) : undefined,
      themeConfig: config,
    });
    res.status(201).json({ success: true, data: { _id: created._id } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = { chat, generate, composePrompt, saveDraft, refine };
