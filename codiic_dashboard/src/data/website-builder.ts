import {
  BookOpen, CalendarDays, FileText, Globe, Images, Layers3, LayoutTemplate, ListTree,
  MessageCircle, PanelsTopLeft, ShieldCheck, ShoppingBag, Sparkles, UsersRound,
} from "lucide-react";

export const BUILDER_LOGIN = "https://gateway.codiic.com/login";

export const THEMES = [
  { id: "retail", artwork: "/icons/retail-ecommerce.svg", category: "Retail & D2C", name: "Fieldwork Supply", headline: "Everyday pieces, made to last.", action: "Shop the collection", description: "Showcase products and bring your catalog and checkout together." },
  { id: "real-estate", artwork: "/icons/real-estate.svg", category: "Real Estate", name: "Skyline Estates", headline: "Find a place that feels like home.", action: "Book a site visit", description: "Show properties, capture enquiries, and collect visit requests." },
  { id: "services", artwork: "/icons/professional-services.svg", category: "Service Business", name: "Apex Consulting", headline: "Move your business forward.", action: "Book a consultation", description: "Explain your services and let visitors request a consultation." },
  { id: "agencies", artwork: "/icons/portfolio.svg", category: "Agencies", name: "Nova Studio", headline: "Good ideas deserve great design.", action: "Start a project", description: "Present your portfolio, client proof, and project enquiry form." },
  { id: "education", category: "Education", name: "BrightPath Academy", headline: "Find your next course.", action: "Explore courses", description: "Organise course pages and send admissions enquiries to your CRM." },
  { id: "hospitality", category: "Hospitality", name: "Bistro & Brew", headline: "Make time for a good meal.", action: "Reserve a table", description: "Publish your menu and collect table reservations online." },
];

export const WORKFLOW = [
  {
    title: "Choose how to start",
    location: "Main Hub",
    steps: [
      ["Start with a theme", "Open Themes, filter by industry, and preview the layout. In your dashboard, select Use Theme to create an editable copy in your workspace."],
      ["Generate a landing page with AI", "Open AI Landing Page Builder and enter your business type, offer, and target audience. Use the generated headlines, sections, and calls to action as a first draft."],
    ],
  },
  {
    title: "Design your page",
    location: "Website",
    steps: [
      ["Arrange your sections", "Add, reorder, and edit a Hero Banner, Product Grid, Lead Capture Form, Client Proof, FAQ Accordion, or Pricing Table in the visual editor."],
      ["Apply your brand and preview", "Set global colours, fonts, and logos. Upload photos and video to Media Library, then check Desktop, Tablet, and Mobile previews before publishing."],
    ],
  },
  {
    title: "Add pages and menus",
    location: "Pages · Blogs · Menus · Policies",
    steps: [
      ["Build the rest of your site", "Create service, about, and campaign pages. Edit page titles, descriptions, and slugs, and publish search-friendly articles in Blogs."],
      ["Set up navigation and policies", "Organise header and footer links in Menus. Draft your Privacy Policy, Terms & Conditions, and applicable shipping and refund policies, then link them in your footer."],
    ],
  },
  {
    title: "Connect business tools",
    location: "Catalogs · Lead Gen Forms · Appointments",
    steps: [
      ["Sell from your catalog", "Link catalog items to a Product Grid so purchases go to Order Management."],
      ["Capture and follow up on enquiries", "Embed a Lead Gen Form to capture contacts in CRM 360. Configure an automation or AI follow-up to route leads and send a WhatsApp message."],
      ["Take appointments online", "Connect a booking widget to Appointments, or to OPD Queue for clinic workflows, so visitors can choose available slots."],
    ],
  },
  {
    title: "Connect a domain and publish",
    location: "Domains · Website",
    steps: [
      ["Verify your domain", "Select Add domain in Domains, enter your .com or .in address, and add the DNS records shown in the dashboard. Wait for verification and automatic SSL provisioning."],
      ["Publish and test the live site", "Select Publish Live in Website and then Open store. Check the public URL, submit a test form, and verify any checkout or booking flow you enabled."],
    ],
  },
];

export const MODULES = [
  { name: "Website", artwork: "/icons/website-builder.svg", role: "Visual editor", detail: "Drag-and-drop blocks, preview layouts across devices, autosave drafts, and publish from the studio.", icon: PanelsTopLeft },
  { name: "Themes", artwork: "/icons/shop-library.svg", role: "Template library", detail: "Preview industry templates and clone a storefront or landing page into your workspace.", icon: LayoutTemplate },
  { name: "AI Landing Page Builder", artwork: "/icons/magic-ai-search.svg", role: "Copy and layout generator", detail: "Turn a campaign brief into an editable page with headlines, sections, and calls to action.", icon: Sparkles },
  { name: "Media Library", artwork: "/icons/portfolio.svg", role: "Asset manager", detail: "Store product photos, banners, icons, and videos in one place and reuse them across pages.", icon: Images },
  { name: "Pages", role: "Page and SEO manager", detail: "Create, duplicate, or hide pages and edit their SEO titles, descriptions, and URL slugs.", icon: FileText },
  { name: "Blogs", role: "Content editor", detail: "Write and publish articles alongside your website pages.", icon: BookOpen },
  { name: "Menus", role: "Navigation builder", detail: "Reorder header and footer links, add external URLs, and organise dropdowns.", icon: ListTree },
  { name: "Policies", role: "Policy page editor", detail: "Manage Privacy, Terms of Service, Shipping, and Refund pages and link them in your navigation.", icon: ShieldCheck },
  { name: "Domains", artwork: "/icons/integrations.svg", role: "Custom domain and SSL", detail: "Map your domain to CODIIC with the dashboard’s DNS instructions and provision SSL after verification.", icon: Globe },
];

export const VISITOR_FLOWS = [
  {
    title: "Lead form", icon: UsersRound, result: "A website enquiry becomes a follow-up in your sales pipeline.",
    steps: [
      ["Website", "A visitor submits a Lead Gen Form."],
      ["CRM 360", "Contact Directory creates or updates the contact. Your configured workflow adds a deal to the Pipeline Board."],
      ["Automation or AI Follow-ups", "A configured WhatsApp greeting or follow-up is sent."],
    ],
  },
  {
    title: "Product order", icon: ShoppingBag, result: "Your team can find the order and help the buyer from the same workspace.",
    steps: [
      ["Website checkout", "A visitor buys an item linked from Product Catalogs."],
      ["Order Management", "The checkout creates an order with the buyer and purchased items."],
      ["WhatsApp Inbox", "A configured order confirmation is sent, and your team can continue the conversation in the inbox."],
    ],
  },
  {
    title: "Appointment", icon: CalendarDays, result: "An online booking becomes a reserved slot in your team’s calendar.",
    steps: [
      ["Booking widget", "A visitor chooses an available appointment slot."],
      ["Appointments or Calendar", "The slot is reserved. Clinics can handle the visit through their configured OPD Queue."],
      ["WhatsApp reminder", "Your configured reminder sends a message before the appointment."],
    ],
  },
];

export const STUDIO_BLOCKS = [
  { name: "Hero Banner", detail: "Your headline and main call to action", icon: LayoutTemplate },
  { name: "Product Grid", detail: "Products linked from your catalog", icon: ShoppingBag },
  { name: "Lead Capture Form", detail: "A form connected to CRM 360", icon: UsersRound },
  { name: "Client Proof / Testimonials", detail: "Reviews and testimonials", icon: MessageCircle },
  { name: "FAQ Accordion", detail: "Answers to common questions", icon: ListTree },
  { name: "Pricing Table", detail: "Plans, prices, and what’s included", icon: Layers3 },
];
