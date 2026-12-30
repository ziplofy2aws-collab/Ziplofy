type TextPair = readonly [title: string, description: string];

export type BookingSolutionContent = {
  image: string;
  audience: string;
  headline: readonly [lead: string, emphasis: string];
  description: string;
  heroExample: string;
  benefits: readonly string[];
  signup: string;
  demoLink: string;
  audienceTitle: string;
  outcomes: readonly TextPair[];
  demoTitle: string;
  scenarios: readonly [{ label: string; title: string; message: string }, { label: string; title: string; message: string }, { label: string; title: string; message: string }];
  bookingLabel: string;
  times: readonly [string, string];
  bookingConfirmation: string;
  reminders: string;
  stages: readonly [string, string, string];
  comparisonTitle: string;
  comparisons: readonly TextPair[];
  featureTitle: string;
  features: readonly { title: string; items: readonly TextPair[] }[];
  setup: readonly TextPair[];
  segments: readonly TextPair[];
  faqs: readonly TextPair[];
  close: readonly [lead: string, emphasis: string];
  closeText: string;
  closeButton: string;
};

export const educationSolution = {
  image: "/images/industries/education.jpg",
  audience: "For coaching institutes, schools, edtech & training academies",
  headline: ["Boost student enrolments with a website that", "counsels & follows up for you."],
  description: "Showcase your courses, batches, and faculty. Capture student and parent inquiries, book demo classes, and follow up on WhatsApp from one admissions workspace.",
  heroExample: "Free demo class booked",
  benefits: ["No coding required", "Course pages & demo booking", "WhatsApp admissions CRM"],
  signup: "Launch Your Academy Site Free",
  demoLink: "See How Admission Automation Works",
  audienceTitle: "Built for coaching centres, skill academies, test-prep institutes, and online educators",
  outcomes: [
    ["Answer inquiries promptly", "Share course details and common answers on WhatsApp."],
    ["Remind students about demos", "Send the session link or campus directions before the class."],
    ["Keep admissions moving", "Follow up with undecided students and track each next step in CRM 360."],
  ],
  demoTitle: "See how a course inquiry becomes a demo booking",
  scenarios: [
    { label: "Share the syllabus", title: "A student asks about a new batch", message: "Hi Aarav, here’s the syllabus for the Foundation programme, along with batch timings and the fee structure. Are you looking for an online or classroom batch?" },
    { label: "Book a demo class", title: "The student chooses a time", message: "Choose an available demo class. The confirmation can include a Meet link or directions to campus." },
    { label: "Follow up after the demo", title: "A counsellor marks the demo attended", message: "Thanks for attending the demo, Aarav. Here’s the upcoming batch schedule and instalment information. Reply if you’d like to speak with a counsellor." },
  ],
  bookingLabel: "Demo class",
  times: ["10:30 AM", "4:00 PM"],
  bookingConfirmation: "Hi Aarav, your Foundation demo is confirmed for Saturday at {time} IST. Your session link is included in the confirmation. We’ll remind you 24 hours and 1 hour before class.",
  reminders: "24 hours and 1 hour before",
  stages: ["Brochure Sent", "Demo Booked", "Demo Attended"],
  comparisonTitle: "Give every admissions inquiry a next step.",
  comparisons: [
    ["Student inquiries arrive while counsellors are busy.", "Configured WhatsApp replies can share the right course brochure and capture the student’s preferences."],
    ["Counsellors repeat the same answers about fees, syllabus, and batches.", "Let an AI admissions assistant answer common questions and route detailed discussions to a counsellor."],
    ["Students forget demos or need more time to decide.", "Send session reminders, then follow up with the next batch date or fee options."],
  ],
  featureTitle: "From course discovery to enrolment.",
  features: [
    { title: "Course & batch showcase", items: [
      ["Mobile-first programme pages", "Show syllabus, start dates, faculty, student results, and testimonials."],
      ["Admission campaign pages", "Use your domain for crash courses, summer camps, test series, or scholarship exam pages."],
      ["Brochure and fee-sheet requests", "Capture inquiry details and send the requested PDF or schedule on WhatsApp."],
    ] },
    { title: "Demo classes & counselling bookings", items: [
      ["Self-serve scheduling", "Share slots for free demos, campus visits, and one-to-one counselling through your site or a WhatsApp booking link."],
      ["Session reminders", "Schedule reminders with a Zoom or Meet link, or a campus map pin."],
      ["Seat and deadline alerts", "Notify registered leads about batch availability or upcoming early-bird deadlines."],
    ] },
    { title: "AI admissions replies & follow-ups", items: [
      ["Reply from connected channels", "Answer website inquiries, Click-to-WhatsApp messages, and Instagram keyword requests such as SYLLABUS."],
      ["Qualify and route inquiries", "Ask about exam goals, current class, or preferred format, then route the inquiry to the right counsellor."],
      ["Admission follow-up sequences", "Share faculty introductions, student stories, and instalment details while applicants are deciding."],
    ] },
    { title: "Admissions CRM 360 & team inbox", items: [
      ["Visual admissions pipeline", "Track New Inquiry, Brochure Sent, Demo Booked, Demo Attended, Fee Link Sent, and Enrolled."],
      ["Shared counsellor inbox", "Assign leads from WhatsApp, Instagram, Facebook lead ads, and email while keeping the conversation history in one place."],
      ["Batch announcements and re-enrolment", "Send relevant exam alerts, scholarship invites, and next-level course offers to eligible contacts."],
    ] },
  ],
  setup: [
    ["Publish your academy website", "Choose a template and add courses, batch schedules, and brochures on your custom domain."],
    ["Connect WhatsApp, lead sources & calendar", "Link WhatsApp Business, Instagram, Meta lead forms, and counsellor availability."],
    ["Activate admissions flows", "Configure syllabus delivery, demo reminders, and follow-up messages."],
  ],
  segments: [
    ["Competitive exam & test-prep coaching", "Capture ad inquiries, share study plans and mock tests, and promote upcoming crash-course batches."],
    ["Skill training, IT & vocational academies", "Ask about career goals, book counselling sessions, and share placement highlights."],
    ["K–12 tuition, schools & hobby classes", "Share admissions criteria, schedule campus visits, and send seat-confirmation reminders."],
    ["Online courses & cohort programmes", "Use Instagram keyword replies and WhatsApp reminders to bring prospects to webinars."],
  ],
  faqs: [
    ["Can I send course brochures and fee structures on WhatsApp?", "Yes. Configure a flow to send your PDF, syllabus, or batch calendar when a student submits a form or sends a message through a connected ad."],
    ["Can multiple counsellors use the same WhatsApp number?", "Yes. Assign conversations to your team and track inquiry ownership and admission stages in CRM 360."],
    ["Can I connect Facebook and Instagram lead sources?", "Yes. Use supported Meta Lead Forms, Click-to-WhatsApp ads, and Instagram Auto DMs to capture inquiries and trigger configured replies."],
    ["Can I remind students about demo classes and scholarship tests?", "Yes. Schedule reminders with a session link or campus directions so students know when and where to join."],
  ],
  close: ["Give more student inquiries", "a path to admission."],
  closeText: "Build an academy website that shares course details, books demos, and keeps admissions conversations moving.",
  closeButton: "Create Your Academy Site Free",
} satisfies BookingSolutionContent;

export const hospitalitySolution = {
  image: "/images/industries/hospitality.jpg",
  audience: "For salons, spas, cafés, restaurants & boutique stays",
  headline: ["Fill more tables, chairs & rooms with a website that", "follows up for you."],
  description: "Showcase your menu, treatments, or stay packages. Take bookings online and use WhatsApp for reminders, feedback requests, and relevant offers that bring guests back.",
  heroExample: "Table reservation confirmed",
  benefits: ["No coding required", "Digital menus & booking calendar", "WhatsApp guest CRM"],
  signup: "Build Your Business Site Free",
  demoLink: "See How Guest Automation Works",
  audienceTitle: "Built for salons, spas, cafés, restaurants, and boutique hospitality businesses",
  outcomes: [
    ["Keep reservations on track", "Send confirmations and reminders with directions and rescheduling links."],
    ["Give guests a reason to return", "Plan considerate reminders and offers around past visits and preferences."],
    ["Ask for honest feedback", "Send a warm thank-you and review link after the visit."],
  ],
  demoTitle: "See what happens before and after a guest visits",
  scenarios: [
    { label: "Share the menu", title: "A guest asks about tonight’s specials", message: "Hi Priya, here’s our dinner menu and today’s specials. If you’re planning to visit, you can check available tables right here." },
    { label: "Reserve a table", title: "The guest picks a time", message: "Choose a table time. The confirmation can include the venue address and a link to change the reservation." },
    { label: "Follow up after the visit", title: "The host marks the visit complete", message: "Thanks for visiting, Priya. If you’d like to tell us how it went, here’s our Google review link. We hope to welcome you again soon." },
  ],
  bookingLabel: "Table for two",
  times: ["6:30 PM", "8:00 PM"],
  bookingConfirmation: "Hi Priya, your table for two is confirmed for Saturday at {time} IST. Your confirmation includes the location and rescheduling link. We’ll remind you 24 hours and 2 hours before arrival.",
  reminders: "24 hours and 2 hours before",
  stages: ["Menu Shared", "Reservation Confirmed", "Visit Completed"],
  comparisonTitle: "Stay in touch from the first question to the next visit.",
  comparisons: [
    ["Menu, slot, and room inquiries arrive when your front desk is busy.", "Share the digital menu, service list, or availability with a configured WhatsApp reply."],
    ["Late cancellations leave tables and chairs empty.", "Make it easy to confirm, reschedule, or cancel from a reminder so your team can see availability."],
    ["A guest has a great visit, then never hears from you again.", "Follow up with a thank-you or an opt-in rebooking reminder based on the guest’s last visit."],
  ],
  featureTitle: "From a digital menu to a repeat visit.",
  features: [
    { title: "Digital menus, treatments & stays", items: [
      ["Mobile-first menus and catalogues", "Show treatments, packages, menus, or room categories with prices, photos, and booking actions."],
      ["Custom domain and QR links", "Publish on your own domain and use QR codes to share menus, ordering pages, or booking links at tables and reception."],
      ["Seasonal updates", "Edit prices, specials, and festive packages as your offerings change."],
    ] },
    { title: "Slots, tables & room bookings", items: [
      ["Self-serve reservations", "Share booking links for stylists, spa slots, dinner tables, or stay inquiries on your site or through WhatsApp."],
      ["Confirmations and reminders", "Send a WhatsApp confirmation and reminders, such as 24 hours and 2 hours before arrival, with a map link."],
      ["Rescheduling and cancellations", "Let guests change their plans from a link and keep your front-desk calendar current."],
    ] },
    { title: "AI concierge & inquiry replies", items: [
      ["Reply on connected channels", "Answer form inquiries, Click-to-WhatsApp messages, and Instagram keywords such as MENU."],
      ["Guest questions and recommendations", "Use AI to answer common questions about parking, group bookings, bridal services, and check-in times."],
      ["Incomplete booking reminders", "Follow up with eligible guests who asked about rates or slots and haven’t confirmed."],
    ] },
    { title: "Guest CRM 360 & repeat visits", items: [
      ["Post-visit feedback", "Send a thank-you with a Google review link after a completed visit and invite guests to share honest feedback."],
      ["Rebooking reminders", "Set a reminder for a trim or facial after four to six weeks, or share a weekend dining offer."],
      ["Birthday and VIP offers", "Use preferences and guest segments to send relevant vouchers or festive offers to opted-in guests."],
    ] },
  ],
  setup: [
    ["Create your digital menu or service site", "Choose a template, add your menu, services, or rooms, and connect your domain."],
    ["Connect WhatsApp, Instagram & availability", "Link your channels and set staff, table, or reservation availability."],
    ["Activate guest and loyalty flows", "Configure booking reminders, feedback requests, and repeat-visit offers."],
  ],
  segments: [
    ["Salons, spas & grooming studios", "Accept stylist bookings, send reminders, and schedule rebooking messages after the visit."],
    ["Cafés, bakeries & restaurants", "Share QR menus, take reservations, and send weekend specials to eligible guests."],
    ["Boutique hotels, resorts & homestays", "Showcase rooms, capture direct stay inquiries, and share check-in instructions with a map pin."],
    ["Fitness, yoga & wellness studios", "Book trial classes, send class reminders, and follow up on membership renewals."],
  ],
  faqs: [
    ["Can guests book salon appointments or tables through WhatsApp?", "Yes. Share a booking link in a WhatsApp flow or let guests choose an available date and time on your website."],
    ["Can we send our menu or brochure PDF automatically?", "Yes. Set up supported WhatsApp or Instagram keyword triggers to send a menu, rate card, bridal brochure, or stay guide."],
    ["How does the automated review request work?", "Mark the visit complete, then use a configured follow-up to send a thank-you and Google review link that asks for honest feedback."],
    ["Can we send festive or weekend offers to past guests?", "Yes. Group eligible, opted-in guests by preferences, birthday month, or VIP status and send a WhatsApp broadcast using approved templates where required."],
  ],
  close: ["Give first-time guests", "a reason to come back."],
  closeText: "Launch a website that brings together reservations, reminders, guest feedback, and repeat-visit campaigns.",
  closeButton: "Create Your Business Site Free",
} satisfies BookingSolutionContent;
