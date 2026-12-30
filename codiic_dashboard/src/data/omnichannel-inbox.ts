export const INBOX_LOGIN = "https://gateway.codiic.com/login";

const WHATSAPP = "/integrations/whatsapp-business.png";
const TELEGRAM = "/integrations/telegram.svg";

export const CHANNELS = [
  {
    name: "WhatsApp Inbox", short: "WhatsApp Cloud", logo: WHATSAPP, connection: "Meta WhatsApp Cloud API",
    description: "Use your connected business number to reply with interactive buttons, share product catalogs, and send approved templates and broadcasts. Verified business status depends on Meta eligibility.",
    contact: "Riya Mehta", initials: "RM", message: "Hi, do you have the linen set in medium?", reply: "Yes, medium is available. I can share the catalog and help you place the order.",
  },
  {
    name: "WhatsApp QR Inbox", short: "WhatsApp QR", logo: WHATSAPP, connection: "QR connection / coexistence",
    description: "Connect an eligible existing WhatsApp Business app number through QR or the coexistence setup available in your dashboard. Continue using your phone app while your team handles synced conversations.",
    contact: "Kabir Shah", initials: "KS", message: "Can you confirm when my order will arrive?", reply: "I can check your order status and share the latest delivery update here.",
  },
  {
    name: "Instagram Inbox", short: "Instagram", logo: "/integrations/instagram.svg", connection: "Instagram Direct and Auto DM",
    description: "Bring DMs and story replies into the queue. Set up a comment-to-DM trigger in Instagram Auto DM to move an enquiry from a public post into a private conversation.",
    contact: "Ananya Rao", initials: "AR", message: "I saw your story. Can I book a trial this weekend?", reply: "Yes. I can share the available trial slots and help you book one.",
  },
  {
    name: "Facebook Inbox", short: "Facebook", logo: "/integrations/facebook.svg", connection: "Messenger and Facebook leads",
    description: "Sync messages from a connected Facebook Page and follow up on enquiries from Click-to-Message campaigns or Facebook lead ads when those sources are connected.",
    contact: "Dev Patel", initials: "DP", message: "I saw the ad for your business plan. What is included?", reply: "I can send the plan details and help you choose the right option.",
  },
  {
    name: "Telegram Bot Inbox", short: "Telegram Bot", logo: TELEGRAM, connection: "Telegram bot",
    description: "Connect a Telegram bot for community questions and customer support. Let your configured bot answer routine enquiries and pass conversations to your team when needed.",
    contact: "Meera Joshi", initials: "MJ", message: "How do I get access to the community?", reply: "I can share the joining steps and help you get access.",
  },
  {
    name: "Personal Telegram Inbox", short: "Telegram Personal", logo: TELEGRAM, connection: "Personal Telegram connection",
    description: "Bring direct one-to-one messages from a connected personal Telegram account into the same queue for your authorised team.",
    contact: "Ishaan Das", initials: "ID", message: "Can we move our meeting to tomorrow?", reply: "I can check tomorrow’s calendar and send you an available time.",
  },
  {
    name: "Email Inbox", short: "Email", logo: null, connection: "Connected email inbox",
    description: "Bring support and sales emails alongside chat threads so the team can reply from one queue and see email activity in the customer timeline.",
    contact: "Nisha Verma", initials: "NV", message: "Could you email the invoice for my last order?", reply: "I can find the order and send the invoice to your email address.",
  },
];

export const INBOX_WORKFLOW = [
  {
    title: "Receive and match the customer", module: "Channel Config · Contact Directory",
    icon: "/icons/integrations.svg",
    description: "A message reaches a connected channel and appears in the shared queue. If CODIIC can match it to an existing contact, the sidebar shows that CRM 360 profile, including previous chats, orders, labels, and pipeline stage.",
  },
  {
    title: "Let AI or a bot respond first", module: "Keyword Triggers · Bot Flow Builder · AI Follow-ups",
    icon: "/icons/magic-ai-search.svg",
    description: "Configure Keyword Triggers, Bot Flow Builder, or AI Follow-ups to greet customers, answer FAQs from your Knowledge Base and AI Settings, qualify intent, or share a product catalog before an agent opens the thread.",
  },
  {
    title: "Route the thread to the right team", module: "Agents · Organization Teams · Audit Log",
    icon: "/icons/workflow-automation.svg",
    description: "Assign conversations to a rep or to Sales, Support, Billing, or Clinic Desk. Live viewer, assignment, and typing indicators help agents avoid duplicate replies. Use Audit Log to review ownership changes.",
  },
  {
    title: "Reply and take action in the thread", module: "Quick Replies · Message Templates · Orders · Tickets",
    icon: "/icons/product-library.svg",
    description: "Insert a saved response, send an approved WhatsApp template or Short Link, share a product, create an order, book an appointment, or escalate the issue to a ticket from the conversation.",
  },
  {
    title: "Update the customer record", module: "CRM 360 · Labels · Segments · Pipeline Board",
    icon: "/icons/sales-pipeline.svg",
    description: "Apply labels, add the contact to a segment, and move the deal to the next pipeline stage from the inbox sidebar. The next agent can pick up with the latest context.",
  },
];

export const INBOX_CAPABILITIES = [
  { title: "Dual WhatsApp mode", module: "WhatsApp Inbox + WhatsApp QR Inbox", detail: "Run official Cloud API messaging and connect an existing Business app number through the supported QR or coexistence setup.", icon: WHATSAPP },
  { title: "Multi-agent assignment", module: "Agents + Organization Teams", detail: "Set clear ownership by person or department, check who is handling a thread, and review assignments in Audit Log.", icon: "/icons/customer-crm.svg" },
  { title: "Saved replies and templates", module: "Quick Replies + Preset Templates", detail: "Use saved shortcuts for common answers such as pricing, business hours, addresses, and refund policies. Send approved templates when needed.", icon: "/icons/portfolio.svg" },
  { title: "AI support after hours", module: "AI Follow-ups + Knowledge Base", detail: "Answer common questions from approved content after hours and follow up with leads who stop responding.", icon: "/icons/magic-ai-search.svg" },
  { title: "Commerce and booking in chat", module: "Product Catalogs + Appointments", detail: "Share product cards, log orders, and schedule time slots while the conversation stays open.", icon: "/icons/product-library.svg" },
  { title: "Branded website chat", module: "Chat Appearance", detail: "Match your website chat widget to your brand colours and route new enquiries to the same team queue.", icon: "/icons/website-builder.svg" },
];
