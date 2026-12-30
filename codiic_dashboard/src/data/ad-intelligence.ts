export const AD_TOOLS = {
  builder: "https://crm-360.codiic.com/client/ai-landing-page",
  website: "https://crm-360.codiic.com/client/online-store",
  catalogs: "https://crm-360.codiic.com/client/catalogs",
  orders: "https://crm-360.codiic.com/client/orders",
  ctwa: "https://crm-360.codiic.com/client/ctwa-ads",
  forms: "https://crm-360.codiic.com/client/forms",
  bots: "https://crm-360.codiic.com/client/bot-flows",
  followups: "https://crm-360.codiic.com/client/followups",
  whatsapp: "https://crm-360.codiic.com/client/chat?channel=whatsapp",
  crm: "https://crm-360.codiic.com/client/crm",
};

export const NICHES = ["All niches", "D2C & Retail", "Clinics & Health", "Real Estate", "Coaching"] as const;
export const FORMATS = ["UGC video", "Carousel", "Static offer"] as const;
export const CTAS = ["Send WhatsApp Message", "Shop Now", "Learn More"] as const;

export const RADAR_SAMPLES = [
  {
    id: "retail-message", niche: "D2C & Retail", title: "Scaling creative", format: "UGC video", days: 42,
    indicator: "Low saturation", headline: "Order on WhatsApp & get 15% off", cta: "Send WhatsApp Message", image: "/images/industries/retail.jpg",
    metrics: [["Scale score", "94/100"], ["Estimated active ad sets", "18"], ["Destination", "Click-to-WhatsApp"]],
    route: ["Meta ad", "WhatsApp conversation", "CRM 360 lead"],
    breakdown: "The ad makes the discount clear before the click. The destination is a WhatsApp conversation where the team can share availability, product details, or a payment link.",
    next: "Create your own page around the offer and connect your own CTWA campaign.",
    action: { name: "Open AI Landing Page Builder", href: AD_TOOLS.builder },
  },
  {
    id: "retail-bundle", niche: "D2C & Retail", title: "Breakout product", format: "Carousel", days: 14,
    indicator: "+310% ad velocity", headline: "Buy 2, get 1 free", cta: "Shop Now", image: "/images/industries/hospitality.jpg",
    metrics: [["Saturation", "Early breakout"], ["Offer", "Bundle + COD"], ["Destination", "Single-page storefront"]],
    route: ["Carousel ad", "Bundle product page", "Catalog and orders"],
    breakdown: "The carousel gives each item a frame before presenting the bundle. The storefront repeats the offer and makes cash on delivery easy to find.",
    next: "Add your own products and bundle details to Product Catalogs, then link the products to your storefront and Order Management.",
    action: { name: "Open Product Catalogs", href: AD_TOOLS.catalogs },
  },
  {
    id: "clinic-consultation", niche: "Clinics & Health", title: "Consultation funnel", format: "Static offer", days: 64,
    indicator: "Long-running example", headline: "Find a consultation time that fits", cta: "Learn More", image: "/images/industries/services.jpg",
    metrics: [["Scale score", "91/100"], ["Capture", "Instant lead form"], ["Follow-up", "WhatsApp bot"]],
    route: ["Static ad", "Consultation form", "WhatsApp follow-up"],
    breakdown: "The ad offers a clear next step. The form requests basic contact and scheduling details, then a configured bot can ask for a preferred time.",
    next: "Create your own Lead Gen Form and set up permission-based WhatsApp follow-ups in Bot Flow Builder.",
    action: { name: "Open Bot Flow Builder", href: AD_TOOLS.bots },
  },
  {
    id: "property-visit", niche: "Real Estate", title: "Site-visit funnel", format: "Carousel", days: 31,
    indicator: "Offer-led carousel", headline: "Explore the floor plans", cta: "Send WhatsApp Message", image: "/images/industries/real-estate.jpg",
    metrics: [["Scale score", "83/100"], ["Offer", "Download floor plans"], ["Destination", "Click-to-WhatsApp"]],
    route: ["Property carousel", "WhatsApp enquiry", "CRM 360 lead"],
    breakdown: "Property images lead into a single enquiry action. The conversation can share floor plans and offer a site visit after collecting location and budget preferences.",
    next: "Connect a CTWA campaign to your own property enquiry flow.",
    action: { name: "Open CTWA Ads", href: AD_TOOLS.ctwa },
  },
  {
    id: "coaching-trial", niche: "Coaching", title: "Trial session funnel", format: "UGC video", days: 21,
    indicator: "Trial-class offer", headline: "Try your first class", cta: "Learn More", image: "/images/industries/education.jpg",
    metrics: [["Scale score", "78/100"], ["Offer", "Free introduction"], ["Destination", "Lead generation form"]],
    route: ["Short video", "Trial-class form", "CRM 360 follow-up"],
    breakdown: "The video explains who the class is for, then sends interested visitors to a short form. A follow-up can confirm the next available class.",
    next: "Create your own registration form and map its submissions to CRM 360.",
    action: { name: "Open Lead Gen Forms", href: AD_TOOLS.forms },
  },
] as const;

export const AD_CAPABILITIES = [
  { title: "Ad longevity and scaling", icon: "/icons/advertiser-tracker.svg", detail: "Explore public Meta creatives by niche, days active, format, and CTA. Compare 14-, 30-, or 60-day runs alongside visible changes in creative activity." },
  { title: "Product saturation", icon: "/icons/product-library.svg", detail: "Compare repeated products and hooks across advertisers. Use patterns in ad longevity and volume to prioritise early-stage products for testing." },
  { title: "Click-to-WhatsApp research", icon: "/integrations/whatsapp-business.png", detail: "Study public Facebook and Instagram creatives that use a WhatsApp CTA. Note how the offer sets up the customer’s first message." },
  { title: "Hook, copy, and angle breakdown", icon: "/icons/ad-library.svg", detail: "Compare headlines, primary text, CTA buttons, and formats such as UGC videos, carousels, and static offer cards." },
  { title: "Funnel and offer breakdown", icon: "/icons/competitors.svg", detail: "Follow the visible destination after the click. Compare the landing page structure, offer, pricing, and lead capture across storefront, form, and WhatsApp paths." },
  { title: "Build in CODIIC", icon: "/icons/magic-ai-search.svg", detail: "Use what you learned to build your own page, set up a catalog and order workflow, or connect a WhatsApp funnel to CRM 360." },
];

export const AD_WORKFLOW = [
  { title: "Find a creative worth testing", detail: "Start with your niche. Compare ad longevity, the number of advertisers using a similar offer, and how often those creatives change. Shortlist a small set to review.", links: [] },
  { title: "Break down the hook and destination", detail: "Note the opening promise, audience, format, offer, and CTA. Follow the visible path to a storefront, Lead Gen Form, or WhatsApp conversation.", links: [{ name: "CTWA Ads", href: AD_TOOLS.ctwa }, { name: "Lead Gen Forms", href: AD_TOOLS.forms }] },
  { title: "Build and measure your own funnel", detail: "Generate an original branded landing page or add your own product to the catalog. Connect Bot Flow Builder and AI Follow-ups where appropriate, then use CRM 360 and Order Management to measure results.", links: [{ name: "AI Landing Page Builder", href: AD_TOOLS.builder }, { name: "Product Catalogs", href: AD_TOOLS.catalogs }, { name: "Order Management", href: AD_TOOLS.orders }, { name: "Bot Flow Builder", href: AD_TOOLS.bots }, { name: "AI Follow-ups", href: AD_TOOLS.followups }, { name: "CRM 360", href: AD_TOOLS.crm }] },
];

export const AD_FAQ = [
  ["How do I know if an ad or product is profitable?", "Longevity, changes in ad activity, and repeated offers help you decide what to investigate. To establish profitability, check your own customer acquisition cost, conversion rate, order value, and margin."],
  ["Does it work for clinics, services, and coaches?", "The preview includes lead-generation and Click-to-WhatsApp examples for clinics, real estate, and coaching alongside retail campaigns. Use the niche and destination filters to compare paths."],
  ["Can I build a similar landing page inside CODIIC?", "Use AI Landing Page Builder to create an original version for your brand. Connect your own Lead Gen Form, Product Catalog, or WhatsApp flow, and track qualified enquiries in CRM 360."],
  ["Can I use the research module today?", "This page previews the research experience with illustrative examples. Live research availability depends on workspace access. You can open the linked CODIIC dashboard tools with an eligible account."],
] as const;
