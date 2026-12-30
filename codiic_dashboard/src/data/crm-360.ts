export const CRM_LOGIN = "https://gateway.codiic.com/login";

export const PIPELINE_STAGES = [
  { name: "New Inquiry", accent: "bg-[#dcebe2] text-[#28553f]", dot: "bg-[#5a9874]" },
  { name: "Qualified", accent: "bg-[#e3ecfb] text-[#274e85]", dot: "bg-[#5c80c2]" },
  { name: "Proposal Sent", accent: "bg-[#f6ecd5] text-[#6d521a]", dot: "bg-[#b88b35]" },
  { name: "Closed Won", accent: "bg-[#ddefdc] text-[#26623d]", dot: "bg-[#3b9559]" },
];

export const DEAL_SOURCES = {
  ctwa: { name: "CTWA Ad", icon: "/integrations/whatsapp-business.png" },
  website: { name: "Website Form", icon: "/icons/website-builder.svg" },
  instagram: { name: "Instagram DM", icon: "/integrations/instagram.svg" },
  facebook: { name: "Facebook Lead", icon: "/integrations/facebook.svg" },
};

export const DEMO_DEALS = [
  { id: "riya", name: "Riya Mehta", organisation: "Fieldwork Retail", source: "ctwa", value: 72000, stage: 0, agent: "Mira", initials: "MS", city: "Mumbai", requirement: "Launch a connected storefront" },
  { id: "arjun", name: "Arjun Shah", organisation: "Northline Studio", source: "website", value: 48000, stage: 0, agent: "Aman", initials: "AP", city: "Pune", requirement: "Manage enquiries from campaign pages" },
  { id: "ananya", name: "Ananya Rao", organisation: "Oak & Clay", source: "instagram", value: 55000, stage: 1, agent: "Mira", initials: "MS", city: "Bengaluru", requirement: "Sync Instagram and website leads" },
  { id: "dev", name: "Dev Patel", organisation: "Skyline Realty", source: "facebook", value: 30000, stage: 1, agent: "Zara", initials: "ZK", city: "Ahmedabad", requirement: "Track site visits and property enquiries" },
  { id: "meera", name: "Meera Joshi", organisation: "BrightPath Academy", source: "website", value: 60000, stage: 2, agent: "Aman", initials: "AP", city: "Delhi", requirement: "Automate admissions follow-ups" },
  { id: "kabir", name: "Kabir Das", organisation: "Harbour Health", source: "ctwa", value: 45000, stage: 3, agent: "Zara", initials: "ZK", city: "Kolkata", requirement: "Route clinic appointments by team" },
] as const;

export const CRM_CAPABILITIES = [
  { title: "360° customer timeline", description: "See WhatsApp chats, Instagram DMs, email, form submissions, orders, bookings, notes, and tickets on one contact record.", icon: "/icons/customer-crm.svg" },
  { title: "Drag-and-drop Pipeline Board", description: "Move deals through custom stages, see the value in each column, and spot where enquiries are stalling.", icon: "/icons/sales-pipeline.svg" },
  { title: "Custom stages, fields, and labels", description: "Capture property budgets, course interests, GST numbers, or clinic-specific fields. Group contacts with labels and dynamic segments.", icon: "/icons/portfolio.svg" },
  { title: "Ad and form lead sync", description: "Bring Facebook Lead Ads, Click-to-WhatsApp enquiries, and Website Lead Gen Form submissions into the same queue after setup.", icon: "/icons/integrations.svg" },
  { title: "Stage-triggered follow-ups", description: "Use changes to stages or labels to trigger configured WhatsApp messages, drip campaigns, or AI follow-ups.", icon: "/icons/workflow-automation.svg" },
  { title: "Lead reports and conversion tracking", description: "Track new leads by source, see where deals drop off, and review agent response times and closed revenue.", icon: "/icons/analytics-reports.svg" },
];

export const CRM_WORKFLOW = [
  { title: "Capture leads", module: "Lead Gen Forms · Inbox · All Leads · Import Logs", description: "Capture leads from website forms, AI landing page forms, connected inboxes, Facebook Lead Ads, and Click-to-WhatsApp ads. Bring existing contacts in by CSV and review Import Logs for errors." },
  { title: "Match and enrich contacts", module: "Contact Directory · Data Fields · CRM 360", description: "Use available phone numbers and emails to match new activity to an existing contact. When an Instagram enquiry and a later website form can be matched, both appear in the same timeline. Map incoming values into your custom fields." },
  { title: "Create and assign deals", module: "Pipeline Board · Stage/Pipeline · Agents", description: "Route new leads into the first stage of the selected pipeline. Set up assignment rules for agents or organisation teams so each deal has a clear owner." },
  { title: "Follow up as stages change", module: "Automation Flows · Drip Campaigns · AI Follow-ups", description: "Use a stage change or contact label as a trigger. For example, moving a deal to Proposal Sent can start a WhatsApp follow-up sequence that you configured." },
  { title: "Keep context in the inbox", module: "Omnichannel Inbox · Orders · Appointments · Tickets", description: "Open a conversation and see the customer’s current stage, orders, appointments, and tickets. Update fields, add a note, or move the deal while you’re still in the thread." },
];

export const CRM_MODULES = [
  { name: "CRM 360", group: "Contacts", detail: "Customer timeline with chats, form submissions, orders, appointments, tickets, labels, and notes." },
  { name: "Contact Directory", group: "Contacts", detail: "Search, bulk edit, import, and export contacts. Use available phone numbers, emails, or linked social identities to identify duplicates." },
  { name: "Data Fields", group: "Contacts", detail: "Add fields such as budget, property type, course, patient age, or GST number." },
  { name: "Segments & Labels", group: "Contacts", detail: "Group contacts manually or by rules for targeted broadcasts and follow-up sequences." },
  { name: "Pipeline Board", group: "Lead CRM", detail: "Move deals through Kanban stages and see their value, source, and assigned agent." },
  { name: "Stage/Pipeline", group: "Lead CRM", detail: "Set up separate funnels for Sales, Admissions, or Clinic OPD. Customise stage names and probabilities." },
  { name: "Lead Dashboard & Lead Report", group: "Lead CRM", detail: "Track lead sources, conversion by stage, response times, and revenue closed." },
  { name: "All Leads & Import Logs", group: "Leads & Commerce", detail: "Review incoming form and ad leads, CSV import results, and row-level errors." },
];
