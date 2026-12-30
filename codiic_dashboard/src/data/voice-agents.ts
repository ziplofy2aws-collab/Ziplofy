export const VOICE_SCENARIOS = [
  {
    "id": "lead",
    "label": "Lead qualification",
    "mode": "Inbound · Real estate",
    "title": "A late-night property enquiry",
    "intro": "A prospective buyer calls at 11:30 PM about a three-bedroom flat. The agent uses the Knowledge Base, then captures two qualification fields.",
    "outcome": "Lead qualified",
    "destination": "CRM 360 → Pipeline Board",
    "results": [
      [
        "Budget",
        "₹85 lakh"
      ],
      [
        "Move-in timeline",
        "3 months"
      ],
      [
        "Next action",
        "WhatsApp brochure"
      ]
    ],
    "icon": "/icons/real-estate.svg",
    "lines": [
      [
        "Caller",
        "Hi, is the three bedroom flat still available?"
      ],
      [
        "Agent",
        "Yes. Prices start at eighty lakh rupees. May I ask your budget and when you plan to move?"
      ],
      [
        "Caller",
        "Around eighty five lakh, and within three months."
      ],
      [
        "Agent",
        "Thank you. I’ll share the brochure on WhatsApp and pass your details to our sales team."
      ]
    ]
  },
  {
    "id": "order",
    "label": "COD confirmation",
    "mode": "Outbound · Retail & D2C",
    "title": "Verify a ₹1,899 COD order",
    "intro": "A new cash-on-delivery order triggers an outbound call. The agent checks the delivery details before marking the order as verified.",
    "outcome": "COD order verified",
    "destination": "Order Management",
    "results": [
      [
        "Order total",
        "₹1,899"
      ],
      [
        "Payment method",
        "Cash on delivery"
      ],
      [
        "Next action",
        "WhatsApp confirmation"
      ]
    ],
    "icon": "/icons/sales-tracker.svg",
    "lines": [
      [
        "Agent",
        "Hello, I’m calling to confirm your cash on delivery order for one thousand eight hundred and ninety nine rupees."
      ],
      [
        "Caller",
        "Yes, that’s my order."
      ],
      [
        "Agent",
        "Should we deliver to the Lake Road address on the order?"
      ],
      [
        "Caller",
        "Yes, that’s correct."
      ],
      [
        "Agent",
        "Thank you. Your order is verified. We’ll send the confirmation on WhatsApp."
      ]
    ]
  },
  {
    "id": "booking",
    "label": "Appointment booking",
    "mode": "Inbound · Clinic OPD",
    "title": "Book an evening consultation",
    "intro": "A caller asks for an evening slot. The agent checks the clinic’s calendar, books an available appointment, and sets up a reminder.",
    "outcome": "Appointment booked",
    "destination": "Appointments → Calendar / OPD Queue",
    "results": [
      [
        "Time",
        "6:15 PM"
      ],
      [
        "Visit type",
        "Consultation"
      ],
      [
        "Next action",
        "WhatsApp reminder"
      ]
    ],
    "icon": "/icons/professional-services.svg",
    "lines": [
      [
        "Caller",
        "Hello, is there an evening appointment available today?"
      ],
      [
        "Agent",
        "There’s a consultation slot at six fifteen this evening. Would you like me to book it?"
      ],
      [
        "Caller",
        "Yes, please. Six fifteen works."
      ],
      [
        "Agent",
        "You’re booked for six fifteen. We’ll send the appointment details and a reminder on WhatsApp."
      ]
    ]
  }
];

export const VOICE_DIRECTIONS = [
  {
    title: "Inbound AI receptionist", mode: "Incoming calls", icon: "/icons/customer-crm.svg",
    items: [
      ["After-hours and overflow coverage", "Answer calls on a connected number outside business hours or when the team is busy. Call capacity and response times depend on the calling setup."],
      ["Answers grounded in your Knowledge Base", "Use approved FAQs, pricing, product details, clinic hours, and brochures. Offer a callback if the information is missing."],
      ["Escalation to an agent", "Define when to take a message or request a warm transfer. Pass the reason and prior conversation to the receiving team when transfer is available."],
    ],
  },
  {
    title: "Outbound AI caller", mode: "Bulk AI Calls and event triggers", icon: "/icons/workflow-automation.svg",
    items: [
      ["Follow up on fresh enquiries", "Connect Lead Gen Forms, Facebook leads, or an eligible Click-to-WhatsApp lead to a callback workflow once contact and calling permissions are in place."],
      ["Reach a segment from one campaign", "Use eligible contacts in Segments for renewals, event reminders, or payment follow-ups. Set calling hours and retry limits."],
      ["Verify orders and confirm attendance", "Trigger a COD verification after checkout or schedule a reminder before an appointment. Route address changes and rescheduling to your configured workflow."],
    ],
  },
];

export const VOICE_SYNC = [
  { title: "CRM 360 call history", icon: "/icons/customer-crm.svg", detail: "Review call duration, disposition, and a summary in the customer timeline. Recordings, transcripts, and sentiment labels depend on the calling setup and recording policy." },
  { title: "Pipeline updates", icon: "/icons/sales-pipeline.svg", detail: "Map call outcomes to your deal stages and custom fields. A qualified enquiry can move from New Inquiry to Qualified." },
  { title: "Orders and appointments", icon: "/icons/sales-tracker.svg", detail: "Read back a COD order from Order Management, or use Appointments, Calendar, or OPD Queue to book an available slot." },
  { title: "WhatsApp follow-up", icon: "/integrations/whatsapp-business.png", detail: "Use Automation Flows and approved templates to send a booking confirmation, catalog, payment link, or Google Maps location after a call." },
  { title: "Call analytics and lead reports", icon: "/icons/analytics-reports.svg", detail: "See pickup rates, call duration, qualification outcomes, and agent transfers once call reporting is enabled." },
];

export const VOICE_SETUP = [
  { title: "Set up the agent", module: "Knowledge Base · AI Calling Settings", detail: "Add FAQs, prices, products, opening hours, and approved scripts. Choose where your agent should confirm information, accept an interruption, or hand the call over. Select the voice and language options available for your setup." },
  { title: "Choose what starts a call", module: "Bulk AI Calls · Automation Flows · Segments", detail: "Connect an inbound number, a lead form, a new order or appointment event, or an eligible outbound segment. Set the calling hours, retry rules, and the fields the agent should capture." },
  { title: "Test, then go live", module: "CRM 360 · Pipeline Board · WhatsApp Inbox", detail: "Run a test call for common questions and exceptions. Verify the CRM summary, deal stage, order or booking outcome, and WhatsApp follow-up before enabling a workflow." },
];

export const VOICE_FAQ = [
  ["What will the agent sound like?", "The public samples are browser-read examples of the conversation flow. They do not demonstrate production voice quality, latency, pauses, or interruption handling. Check those in a live demo when access is available."],
  ["Which languages are planned?", "Indian English, Hindi, and Hinglish are planned for voice configurations. Confirm the available voices and code-switching for your account during a demo. The sample scripts on this page are in English."],
  ["Can a call trigger a WhatsApp message?", "The illustrated flow triggers a configured WhatsApp template after the call. Common examples include booking confirmations, payment links, and product brochures. Timing depends on the automation and connected channel."],
  ["What happens when the agent cannot answer?", "Configure the agent to take a callback message or request an agent handoff. The exact transfer behaviour depends on the number, calling provider, and team availability."],
  ["Can I start a live voice campaign now?", "This page is an early-access preview. Live inbound and outbound calling depend on enablement for your workspace, and the examples here use sample data."],
];
