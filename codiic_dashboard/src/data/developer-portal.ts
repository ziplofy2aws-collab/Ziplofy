export const API_BASE = "https://api.codiic.com";
export const API_LOGIN = "https://gateway.codiic.com/login";
export const TEMPLATE_ENDPOINT = "/v1/messages/whatsapp/template";
export const WEBHOOK_SIGNATURE_HEADER = "X-Codiic-Signature";
export const API_LANGUAGES = ["cURL", "Node.js", "Python"] as const;
export type ApiLanguage = (typeof API_LANGUAGES)[number];

const TEMPLATE_PAYLOAD = {
  phone: "TEST_PHONE_E164",
  name: "Demo Customer",
  template_name: "order_confirmed_v1",
  language: "en",
  variables: ["ORD-DEMO-4921", "₹1,499"],
  crm_sync: { pipeline_stage: "Qualified", labels: ["API_Order", "Prepaid"] },
};

export const API_RESPONSE = JSON.stringify({
  status: "success",
  message_id: "wamid.example",
  contact_id: "cnt_example",
  crm_stage: "Qualified",
  timestamp: "2026-12-09T15:20:00Z",
}, null, 2);

const requestUrl = API_BASE + TEMPLATE_ENDPOINT;
const body = JSON.stringify(TEMPLATE_PAYLOAD, null, 2);
const backslash = String.fromCharCode(92);
const shellVariable = (name: string) => "$" + "{" + name + ":?Set " + name + "}";

export const API_SNIPPETS: Record<ApiLanguage, string> = {
  cURL: [
    "# Bash with jq. Set CODIIC_API_KEY and CODIIC_TEST_PHONE first.",
    'payload=$(jq -n --arg phone "' + shellVariable("CODIIC_TEST_PHONE") + '" ' + backslash,
    "  '" + body + " | .phone = $phone') || exit 1",
    "curl --fail-with-body --show-error --request POST " + backslash,
    "  " + requestUrl + " " + backslash,
    '  --header "Authorization: Bearer ' + shellVariable("CODIIC_API_KEY") + '" ' + backslash,
    '  --header "Content-Type: application/json" ' + backslash,
    '  --data "$payload"',
  ].join("\n"),
  "Node.js": [
    "// Run on your server. Use a test workspace and a recipient you control.",
    "const { CODIIC_API_KEY, CODIIC_TEST_PHONE } = process.env;",
    "if (!CODIIC_API_KEY || !CODIIC_TEST_PHONE) {",
    '  throw new Error("Set CODIIC_API_KEY and CODIIC_TEST_PHONE.");',
    "}",
    "",
    'const response = await fetch("' + requestUrl + '", {',
    '  method: "POST",',
    "  headers: {",
    '    Authorization: "Bearer " + CODIIC_API_KEY,',
    '    "Content-Type": "application/json",',
    "  },",
    "  body: JSON.stringify(" + body.replace('"TEST_PHONE_E164"', "CODIIC_TEST_PHONE").split("\n").map((line, index) => index === 0 ? line : "  " + line).join("\n") + "),",
    "});",
    'if (!response.ok) throw new Error("CODIIC HTTP " + response.status);',
    "const result = await response.json();",
  ].join("\n"),
  Python: [
    "# pip install requests",
    "import os",
    "import requests",
    "",
    'api_key = os.environ["CODIIC_API_KEY"]',
    'test_phone = os.environ["CODIIC_TEST_PHONE"]',
    "",
    "payload = " + body.replace('"TEST_PHONE_E164"', "test_phone"),
    "",
    "response = requests.post(",
    '    "' + requestUrl + '",',
    '    headers={"Authorization": f"Bearer {api_key}"},',
    "    json=payload,",
    "    timeout=15,",
    ")",
    "response.raise_for_status()",
    "result = response.json()",
  ].join("\n"),
};

export const API_RESOURCES = [
  { resource: "Contacts & CRM", paths: ["/v1/contacts", "/v1/contacts/{id}"], methods: ["GET", "POST", "PATCH", "DELETE"], module: "Contact Directory & CRM 360", detail: "Create or update contacts, labels, segments, and custom data fields." },
  { resource: "Pipelines & deals", paths: ["/v1/pipelines"], methods: ["GET", "POST", "PATCH"], module: "Pipeline Board & Stage/Pipeline", detail: "Work with pipelines and deal stages from your integration." },
  { resource: "WhatsApp messages", paths: ["/v1/messages/whatsapp", TEMPLATE_ENDPOINT], methods: ["POST"], module: "WhatsApp Inbox & Message Templates", detail: "Send approved templates and supported transactional or interactive messages." },
  { resource: "Orders & catalogs", paths: ["/v1/orders", "/v1/catalogs"], methods: ["GET", "POST", "PATCH"], module: "Order Management & Product Catalogs", detail: "Read catalogs and sync external orders into your workspace." },
  { resource: "Bookings & OPD", paths: ["/v1/appointments", "/v1/slots"], methods: ["GET", "POST", "PATCH"], module: "Appointments, Calendar & OPD Queue", detail: "Read availability, create bookings, or update appointment details." },
  { resource: "Automation flows", paths: ["/v1/automations/trigger"], methods: ["POST"], module: "Automation Flows & Bot Flow Builder", detail: "Start a configured flow from an external event." },
];

export const API_CAPABILITIES = [
  { title: "WhatsApp messaging", icon: "/integrations/whatsapp-business.png", detail: "Send approved order alerts, OTPs, or rich media templates through a supported WhatsApp connection." },
  { title: "CRM and pipeline sync", icon: "/icons/customer-crm.svg", detail: "Push contacts from your own forms or apps, update custom fields and labels, and move deals across the pipeline." },
  { title: "Orders and catalogs", icon: "/icons/product-library.svg", detail: "Bring external checkouts into Order Management, match catalog items, and trigger configured receipts." },
  { title: "Appointments and clinic OPD", icon: "/icons/professional-services.svg", detail: "Read available slots and connect a booking interface to Appointments, Calendar, and OPD Queue." },
  { title: "Signed event webhooks", icon: "/icons/workflow-automation.svg", detail: "Use verified event deliveries to keep your backend in sync with incoming messages, deal stages, and bookings." },
  { title: "Automation connectors", icon: "/icons/integrations.svg", detail: "Connect a verified webhook receiver or an approved connector in n8n, Make, Zapier, or Pabbly." },
];

export const WEBHOOK_EVENTS = [
  ["message.received", "An incoming message arrives on a connected channel."],
  ["message.status.updated", "A message changes delivery state, such as sent, delivered, or read."],
  ["contact.created", "A new workspace contact is created."],
  ["pipeline.stage_changed", "A deal moves to another pipeline stage."],
  ["order.created", "An order enters Order Management."],
  ["order.status_updated", "An existing order changes status."],
  ["appointment.booked", "An appointment is confirmed."],
  ["ticket.created", "A new support ticket is opened."],
] as const;

export const SIGNATURE_EXAMPLE = [
  'import { createHmac, timingSafeEqual } from "node:crypto";',
  "",
  "// Example for a plain hex HMAC of the raw body bytes.",
  "export function verifyWebhook(rawBody, signature, secret) {",
  "  if (typeof signature !== \"string\" || !secret) return false;",
  "  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;",
  "",
  '  const expected = createHmac("sha256", secret)',
  "    .update(rawBody)",
  "    .digest();",
  '  const received = Buffer.from(signature, "hex");',
  "  return timingSafeEqual(received, expected);",
  "}",
].join("\n");

export const QUICKSTART = [
  { title: "Generate a workspace key", detail: "Sign in and open Help & Resources → API & Developers. If enabled, create a workspace Bearer key with only the scopes your server needs. Store it as a server-side secret." },
  { title: "Test a request on your server", detail: "Confirm the endpoint, request body, and permitted method in your workspace reference. Use a test workspace and a number you control. Review the result and Audit Log where available." },
  { title: "Register a webhook", detail: "Provide a public HTTPS callback, subscribe to the events you need, and validate a test delivery with your webhook secret before processing real data." },
];

export const API_FAQ = [
  ["Is API access available on the Free plan?", "Open API & Developers to see your workspace’s API access and scopes. The public examples do not establish plan eligibility."],
  ["How do I verify a webhook?", "Hash the raw request bytes with HMAC-SHA256 using the webhook secret. Compare the result in constant time and use the exact header format documented for your workspace."],
  ["Can I trigger a Bot Flow from my backend?", "The reference preview includes POST /v1/automations/trigger. Confirm API access, a configured flow, the contact identifier, and the required field names before sending a request."],
  ["Can I call the API directly from a browser or mobile app?", "Keep your workspace Bearer key server-side. Send requests from your own authenticated backend and return only the data your client needs."],
] as const;
