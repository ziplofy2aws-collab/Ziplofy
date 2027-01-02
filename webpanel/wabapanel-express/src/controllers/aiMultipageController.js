const AISettings = require('../models/AISettings');
const Workspace = require('../models/Workspace');
const AiMultipageSite = require('../models/AiMultipageSite');
const { resolveAiCreds } = require('../services/aiResolver');

/* -------------------------------------------------------------------------- */
/* Curated vertical presets & high-res Unsplash imagery                       */
/* -------------------------------------------------------------------------- */

const PALETTE_PRESETS = {
  'luxury-navy': {
    navBg: '#0c1824',
    navText: '#ffffff',
    pageBg: '#f9f8f4',
    surface: '#ffffff',
    text: '#111827',
    muted: '#64748b',
    accent: '#c89b3c',
    buttonBg: '#0c1824',
    buttonText: '#ffffff',
  },
  'emerald-clinical': {
    navBg: '#0b2b26',
    navText: '#ffffff',
    pageBg: '#f5f9f8',
    surface: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    accent: '#00896f',
    buttonBg: '#00896f',
    buttonText: '#ffffff',
  },
  'royal-academy': {
    navBg: '#111827',
    navText: '#ffffff',
    pageBg: '#f8f9fc',
    surface: '#ffffff',
    text: '#111827',
    muted: '#64748b',
    accent: '#4f46e5',
    buttonBg: '#111827',
    buttonText: '#ffffff',
  },
  'warm-editorial': {
    navBg: '#1f1916',
    navText: '#ffffff',
    pageBg: '#fbf8f3',
    surface: '#ffffff',
    text: '#1c1917',
    muted: '#78716c',
    accent: '#b45309',
    buttonBg: '#1f1916',
    buttonText: '#ffffff',
  },
};

function detectVertical(category = '', engagement = []) {
  const c = String(category || '').toLowerCase();
  const e = (Array.isArray(engagement) ? engagement : []).join(' ').toLowerCase();
  if (c.includes('tour') || c.includes('travel') || c.includes('trip') || c.includes('holiday') || c.includes('vacation')) {
    return 'tour';
  }
  if (c.includes('medical') || c.includes('health') || c.includes('clinic') || c.includes('doctor')) {
    return 'medical';
  }
  if (c.includes('education') || c.includes('course') || c.includes('academy') || c.includes('school')) {
    return 'education';
  }
  if (c.includes('store') || c.includes('shop') || c.includes('commerce') || e.includes('buy product')) {
    return 'store';
  }
  return 'store';
}

function buildFallbackSite({ category, businessName, engagement, description, paletteId }) {
  const vertical = detectVertical(category, engagement);
  const engList = Array.isArray(engagement) && engagement.length ? engagement : ['Buy products'];
  const palette =
    PALETTE_PRESETS[paletteId] ||
    (vertical === 'medical'
      ? PALETTE_PRESETS['emerald-clinical']
      : vertical === 'education'
        ? PALETTE_PRESETS['royal-academy']
        : PALETTE_PRESETS['luxury-navy']);

  if (vertical === 'tour') {
    const brand = (businessName || 'VAYORA').trim();
    const items = [
      {
        id: 'bali-wellness-escape',
        title: 'Bali Luxury Villa & Island Escape',
        badge: 'Most Popular',
        price: 899,
        originalPrice: 1199,
        priceUnit: '/person',
        category: 'International',
        type: 'Luxury Escapes',
        duration: '5 Days / 4 Nights',
        location: 'Ubud & Seminyak, Bali',
        rating: 4.9,
        reviewsCount: '2.4k',
        imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Unwind in private infinity-pool villas surrounded by emerald rice terraces, private temple tours, sunset dining, and curated Balinese wellness rituals.',
        highlights: [
          '5-Star Private Pool Villa Stay',
          'Airport Chauffeur & Private Guided Tours',
          'Daily Breakfast & Sunset Cliffside Dinner',
        ],
        includes: ['Flights', 'Luxury Stay', 'Guided Tours'],
        schedule: [
          { title: 'Day 1 • Arrival & Ubud Private Villa', detail: 'VIP airport pickup, welcome spa ritual, and candlelight dinner.' },
          { title: 'Day 2 • Tegalalang & Sacred Temples', detail: 'Private guided cultural tour and local culinary tasting.' },
          { title: 'Day 3 • Nusa Penida Yacht Excursion', detail: 'Full-day private boat trip with snorkeling and coastal lunch.' },
          { title: 'Day 4–5 • Seminyak Beach Club & Departure', detail: 'Leisure morning, boutique shopping, and private airport transfer.' },
        ],
        reviews: [
          { author: 'Aarav Mehta', rating: 5, comment: 'Every transfer, villa, and excursion was effortless and unforgettable.' },
          { author: 'Simran Kaur', rating: 5, comment: 'Best honeymoon trip we could have imagined.' },
        ],
      },
      {
        id: 'swiss-alps-scenic-rail',
        title: 'Swiss Alps & Glacier Express Journey',
        badge: 'Best Seller',
        price: 1299,
        originalPrice: 1599,
        priceUnit: '/person',
        category: 'Europe',
        type: 'Scenic & Cultural',
        duration: '6 Days / 5 Nights',
        location: 'Zurich, Lucerne & Zermatt',
        rating: 4.9,
        reviewsCount: '1.8k',
        imageUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Ride panoramic alpine trains across snow-capped peaks, stay in lakeside heritage chalets, and explore Jungfraujoch and Matterhorn viewpoints.',
        highlights: ['First-Class Swiss Travel Pass', 'Matterhorn & Jungfraujoch Tickets', '4-Star Boutique Alpine Hotels'],
        includes: ['Rail Pass', 'Boutique Stay', 'Breakfast'],
        schedule: [
          { title: 'Day 1–2 • Zurich & Lake Lucerne', detail: 'Lakeside cruise and Mount Pilatus cable car.' },
          { title: 'Day 3–4 • Glacier Express to Zermatt', detail: 'Panoramic dining car and Matterhorn glacier paradise.' },
          { title: 'Day 5–6 • Interlaken & Departure', detail: 'Alpine village walk and scenic return transfer.' },
        ],
        reviews: [{ author: 'Karan Verma', rating: 5, comment: 'Scenic rail bookings and hotels were spotless.' }],
      },
      {
        id: 'kashmir-himalayan-retreat',
        title: 'Kashmir Valley & Gulmarg Retreat',
        badge: 'Trending',
        price: 549,
        originalPrice: 699,
        priceUnit: '/person',
        category: 'Domestic',
        type: 'Family Holidays',
        duration: '5 Days / 4 Nights',
        location: 'Srinagar, Gulmarg & Pahalgam',
        rating: 4.8,
        reviewsCount: '2.1k',
        imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Glide across Dal Lake on a luxury heritage houseboat, ride the Gulmarg Gondola, and enjoy private valley drives with local Kashmiri hospitality.',
        highlights: ['Luxury Dal Lake Houseboat Stay', 'Gulmarg Gondola Phase 1 & 2', 'Private SUV & Dedicated Guide'],
        includes: ['Houseboat', 'Private SUV', 'Meals'],
        schedule: [
          { title: 'Day 1 • Srinagar Shikara & Houseboat', detail: 'Sunset shikara ride and traditional Wazwan dinner.' },
          { title: 'Day 2–3 • Gulmarg & Pahalgam', detail: 'Gondola ascent and meadow valley excursion.' },
        ],
        reviews: [{ author: 'Priya Nair', rating: 5, comment: 'Magical hospitality and seamless logistics for our family.' }],
      },
      {
        id: 'maldives-overwater-villa',
        title: 'Maldives Overwater Lagoon Escape',
        badge: 'Luxury Pick',
        price: 1499,
        originalPrice: 1899,
        priceUnit: '/person',
        category: 'International',
        type: 'Luxury Escapes',
        duration: '4 Days / 3 Nights',
        location: 'South Male Atoll, Maldives',
        rating: 5.0,
        reviewsCount: '1.3k',
        imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Step straight from your private overwater villa into turquoise coral reefs with all-inclusive dining, seaplane transfers, and sunset dolphin cruises.',
        highlights: ['Overwater Pool Villa', 'Speedboat / Seaplane Transfers', 'All-Inclusive Dining & Snorkeling'],
        includes: ['Transfers', 'Overwater Villa', 'All Meals'],
        schedule: [
          { title: 'Day 1 • Atoll Arrival & Reef Swim', detail: 'Seaplane transfer and welcome sunset cocktails.' },
          { title: 'Day 2–4 • Island Dining & Water Sports', detail: 'Coral reef snorkeling, spa session, and private sandbank dinner.' },
        ],
        reviews: [{ author: 'Rohan Desai', rating: 5, comment: 'Pure paradise from landing to departure.' }],
      },
      {
        id: 'dubai-desert-skyline',
        title: 'Dubai Skyline & Luxury Desert Safari',
        badge: 'Top Rated',
        price: 699,
        originalPrice: 899,
        priceUnit: '/person',
        category: 'International',
        type: 'Adventure & City',
        duration: '4 Days / 3 Nights',
        location: 'Downtown Dubai & Marina',
        rating: 4.8,
        reviewsCount: '1.7k',
        imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Experience Burj Khalifa At The Top, a private luxury marina yacht cruise, and a golden-hour dune safari with royal desert camp dining.',
        highlights: ['5-Star Downtown Hotel', 'Private Yacht & Burj Khalifa Tickets', 'VIP Desert Safari & BBQ Dinner'],
        includes: ['Visa Assist', '5-Star Hotel', 'City & Safari'],
        schedule: [
          { title: 'Day 1–2 • Downtown & Marina Yacht', detail: 'Burj Khalifa observatory and evening yacht cruise.' },
          { title: 'Day 3–4 • Desert Conservation Safari', detail: 'Dune drive, falcon show, and starlit dinner.' },
        ],
        reviews: [{ author: 'Neha Joshi', rating: 5, comment: 'Everything was VIP and timed to perfection.' }],
      },
      {
        id: 'goa-coastal-boutique',
        title: 'South Goa Boutique Beach & Wellness',
        badge: 'Weekend Hit',
        price: 349,
        originalPrice: 449,
        priceUnit: '/person',
        category: 'Domestic',
        type: 'Family Holidays',
        duration: '4 Days / 3 Nights',
        location: 'South Goa & Fontainhas',
        rating: 4.8,
        reviewsCount: '1.5k',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Relax at a secluded beachfront resort in South Goa with private heritage walks, spice plantation lunch, and sunset catamaran sailing.',
        highlights: ['Beachfront Boutique Resort', 'Private Sunset Catamaran', 'Heritage Quarter Culinary Walk'],
        includes: ['Beach Resort', 'Airport Transfers', 'Experiences'],
        schedule: [
          { title: 'Day 1–2 • Beachfront Leisure & Catamaran', detail: 'Resort check-in and sunset cruise.' },
          { title: 'Day 3–4 • Old Goa Heritage Walk', detail: 'Curated local cuisine and private departure.' },
        ],
        reviews: [{ author: 'Devika Rao', rating: 5, comment: 'Peaceful, refined, and wonderfully curated.' }],
      },
    ];

    return {
      brandName: brand,
      tagline: description || 'Curated luxury journeys, bespoke holiday packages, and seamless travel concierge.',
      category: 'Tour & travel',
      engagement: engList,
      palette,
      ctaLabel: 'Book Your Trip',
      actionLabel: 'Book This Trip',
      main: {
        eyebrow: 'CURATED DESTINATIONS',
        headline: 'Explore Our Handpicked Destinations',
        subheadline:
          description ||
          'From private island villas to scenic alpine railways, discover tailor-made tours with transparent pricing and 24/7 concierge care.',
        primaryCta: 'Explore Packages',
        secondaryCta: 'Book Your Trip',
        featuredTitle: 'Top Destinations',
        featuredCards: items.slice(0, 5).map((it) => ({
          id: it.id,
          title: it.location.split(',')[0],
          subtitle: `${it.duration} • From $${it.price}`,
          imageUrl: it.imageUrl,
        })),
        stats: [
          { value: '120+', label: 'Global Destinations' },
          { value: '4.9/5', label: 'Traveler Rating' },
          { value: '24/7', label: 'Concierge Support' },
          { value: '100%', label: 'Customizable Itineraries' },
        ],
      },
      collection: {
        title: 'Curated Tour Packages',
        subtitle: 'Filter by destination region, travel style, and budget to book your ideal getaway.',
        filterTitle: 'Filter Packages',
        categoryLabel: 'Region',
        typeLabel: 'Travel Style',
        categories: ['International', 'Europe', 'Domestic'],
        types: ['Luxury Escapes', 'Scenic & Cultural', 'Family Holidays', 'Adventure & City'],
        maxPrice: 2000,
        items,
      },
      booking: {
        mode: 'appointment',
        badgeText: 'Instant Confirmation',
        tabDetailsLabel: 'Itinerary',
        socialProofCount: '18,000+ Happy Travelers',
        socialProofSub: 'Rated 4.9/5 for luxury stays & seamless itineraries',
        timeSlots: ['Next Weekend', 'Next Month', 'Flexible Dates', 'Custom Group'],
      },
      enquiry: {
        eyebrow: 'PLAN YOUR JOURNEY',
        headline: 'Send Us a Travel Enquiry',
        subtitle: 'Tell us your dream destination and dates — our travel designers will craft a custom itinerary within 2 hours.',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
        imageCaption: 'Every great journey begins with a single conversation.',
        contactStrip: [
          { label: 'Travel Desk', value: '+1 (800) 555-0148' },
          { label: 'Email Us', value: `concierge@${brand.toLowerCase().replace(/[^a-z0-9]/g, '') || 'vayora'}.com` },
          { label: 'Concierge Hours', value: 'Mon–Sun, 8 AM – 10 PM' },
          { label: 'Flagship Lounge', value: 'Connaught Place, New Delhi' },
        ],
        queryTypes: ['Custom Holiday Package', 'Honeymoon & Luxury Escape', 'Group / Corporate Tour', 'Visa & Flight Assistance'],
      },
      login: {
        title: 'Traveler Portal',
        subtitle: 'Sign in to access your confirmed itineraries, flight vouchers, and saved wishlists.',
        benefits: [
          'Download hotel vouchers & day-by-day itineraries',
          'Track trip bookings & payment milestones',
          '24/7 WhatsApp & concierge support while traveling',
        ],
      },
    };
  }

  if (vertical === 'medical') {
    const brand = (businessName || 'AURELIA CLINIC').trim();
    const items = [
      {
        id: 'full-health-checkup',
        title: 'Comprehensive Executive Health Checkup',
        badge: 'Best Seller',
        price: 149,
        originalPrice: 199,
        priceUnit: '/session',
        category: 'Diagnostics',
        type: 'Preventive Care',
        duration: '90 Mins • Same-Day Report',
        location: 'Main Clinic & Home Sample',
        rating: 4.9,
        reviewsCount: '2.1k',
        imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Complete 65-biomarker preventive screening with senior physician consultation, cardiac ECG, metabolic panel, and personalized wellness roadmap.',
        highlights: [
          '65+ Essential Blood & Metabolic Biomarkers',
          '1-on-1 Senior Physician Review',
          'Same-Day Digital Report & Care Plan',
        ],
        includes: ['Lab Tests Included', 'Doctor Consult', 'Digital Report'],
        schedule: [
          { title: 'Step 1 • Sample Collection', detail: 'Fast, painless phlebotomy at our clinic lounge or at your doorstep.' },
          { title: 'Step 2 • Cardiac & Vitals Screening', detail: 'ECG, blood pressure, BMI, and pulmonary function assessment.' },
          { title: 'Step 3 • Physician Consultation', detail: '30-minute review with a board-certified specialist and tailored action plan.' },
        ],
        reviews: [
          { author: 'Dr. Meera K.', rating: 5, comment: 'Spotless facility, zero wait time, and thorough follow-up.' },
          { author: 'Rohan Malhotra', rating: 5, comment: 'Booked online in 30 seconds and got my full report by evening.' },
        ],
      },
      {
        id: 'cardiology-consult',
        title: 'Specialist Cardiology Consultation',
        badge: 'Trending',
        price: 89,
        originalPrice: 120,
        priceUnit: '/visit',
        category: 'Cardiology',
        type: 'In-Clinic',
        duration: '45 Mins • ECG Included',
        location: 'Heart Care Wing',
        rating: 4.9,
        reviewsCount: '1.4k',
        imageUrl: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Comprehensive cardiovascular assessment with a senior cardiologist including 12-lead ECG, risk profiling, and medication optimization.',
        highlights: [
          '12-Lead Digital ECG Analysis',
          'Personalized Heart-Health Protocol',
          'Priority Diagnostic Imaging Access',
        ],
        includes: ['Specialist Visit', 'ECG Included', 'Follow-Up Chat'],
        schedule: [
          { title: 'Step 1 • Vitals & ECG', detail: 'Complete resting cardiac rhythm and blood pressure check.' },
          { title: 'Step 2 • Specialist Evaluation', detail: 'Detailed evaluation of symptoms, family history, and lifestyle.' },
        ],
        reviews: [
          { author: 'Ananya Verma', rating: 5, comment: 'Very patient doctor who explained every detail clearly.' },
        ],
      },
      {
        id: 'dermatology-skin-renewal',
        title: 'Clinical Dermatology & Skin Analysis',
        badge: 'Popular',
        price: 79,
        originalPrice: 99,
        priceUnit: '/visit',
        category: 'Dermatology',
        type: 'In-Clinic',
        duration: '40 Mins • AI Skin Scan',
        location: 'Aesthetics Suite',
        rating: 4.8,
        reviewsCount: '980',
        imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Evidence-based dermatology consultation with high-resolution skin imaging and custom clinical skincare prescription.',
        highlights: ['HD Dermatoscopy Imaging', 'Custom Clinical Regimen', '14-Day Follow-Up Included'],
        includes: ['Skin Scan', 'Dermatologist', 'Care Plan'],
        schedule: [
          { title: 'Step 1 • Digital Skin Mapping', detail: 'Non-invasive UV and hydration imaging.' },
          { title: 'Step 2 • Treatment Plan', detail: 'Tailored medical skincare or procedure recommendation.' },
        ],
        reviews: [{ author: 'Priya Nair', rating: 5, comment: 'Visible improvement within three weeks.' }],
      },
      {
        id: 'dental-smile-care',
        title: 'Dental Wellness & Whitening Package',
        badge: 'New',
        price: 119,
        originalPrice: 159,
        priceUnit: '/session',
        category: 'Dental',
        type: 'In-Clinic',
        duration: '60 Mins • Pain-Free',
        location: 'Dental Studio',
        rating: 4.9,
        reviewsCount: '1.1k',
        imageUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Complete ultrasonic scaling, digital oral checkup, and enamel-safe brightening performed by gentle cosmetic dentists.',
        highlights: ['Digital Intraoral Scan', 'Ultrasonic Cleaning', 'Enamel-Safe Polish'],
        includes: ['Oral Checkup', 'Deep Clean', 'Aftercare Kit'],
        schedule: [
          { title: 'Step 1 • Oral Exam', detail: 'Full dental screening and sensitivity check.' },
          { title: 'Step 2 • Cleaning & Polish', detail: 'Gentle ultrasonic scaling and brightening finish.' },
        ],
        reviews: [{ author: 'Kabir Shah', rating: 5, comment: 'Completely painless and super welcoming staff.' }],
      },
      {
        id: 'video-telehealth-consult',
        title: 'Instant Video Doctor Consultation',
        badge: 'Fast Track',
        price: 39,
        originalPrice: 55,
        priceUnit: '/call',
        category: 'General Medicine',
        type: 'Telehealth',
        duration: '25 Mins • HD Video',
        location: 'Online Anywhere',
        rating: 4.8,
        reviewsCount: '3.4k',
        imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Connect with a licensed physician from home within minutes, complete with instant digital prescription and lab orders.',
        highlights: ['Available 7 Days a Week', 'Instant Digital Prescription', 'Free 3-Day Chat Follow-Up'],
        includes: ['HD Video Call', 'E-Prescription', 'Chat Follow-Up'],
        schedule: [
          { title: 'Step 1 • Pick a Slot', detail: 'Choose an immediate or scheduled 25-minute video slot.' },
          { title: 'Step 2 • Consult & Prescription', detail: 'Receive your signed prescription immediately after the call.' },
        ],
        reviews: [{ author: 'Sneha Gupta', rating: 5, comment: 'Saved me a trip across town — effortless experience.' }],
      },
      {
        id: 'physio-recovery-plan',
        title: 'Orthopedic Physiotherapy & Mobility',
        badge: 'Recommended',
        price: 69,
        originalPrice: 89,
        priceUnit: '/session',
        category: 'Physiotherapy',
        type: 'In-Clinic',
        duration: '50 Mins • 1-on-1 Rehab',
        location: 'Rehab Center',
        rating: 4.9,
        reviewsCount: '870',
        imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Targeted sports injury and posture rehabilitation led by certified physiotherapists with guided home recovery exercises.',
        highlights: ['Posture & Gait Assessment', 'Manual Therapy Included', 'Custom Home Exercise Plan'],
        includes: ['Assessment', 'Manual Therapy', 'Exercise Plan'],
        schedule: [
          { title: 'Step 1 • Mobility Assessment', detail: 'Range-of-motion and pain-source diagnostic check.' },
          { title: 'Step 2 • Guided Therapy', detail: 'Hands-on decompression and strengthening session.' },
        ],
        reviews: [{ author: 'Vikram Joshi', rating: 5, comment: 'My shoulder pain disappeared after four sessions.' }],
      },
    ];

    return {
      brandName: brand,
      tagline: description || 'Modern multispecialty care — book appointments, diagnostics, and consultations online.',
      category: category || 'Medical & health',
      engagement: engList,
      palette,
      ctaLabel: 'Book Appointment',
      actionLabel: 'Book Appointment',
      main: {
        eyebrow: 'TRUSTED CLINICAL CARE',
        headline: 'Care. Diagnose. Heal.',
        subheadline:
          description || 'Book board-certified specialists, preventive checkups, and telehealth visits in minutes.',
        primaryCta: 'Explore All Services',
        secondaryCta: 'Book Appointment',
        featuredTitle: 'Our Specialties',
        featuredCards: items.slice(0, 5).map((it) => ({
          id: it.id,
          title: it.category,
          subtitle: it.type,
          imageUrl: it.imageUrl,
        })),
        stats: [
          { value: '25k+', label: 'Patients Treated' },
          { value: '45+', label: 'Specialist Doctors' },
          { value: '4.9★', label: 'Patient Rating' },
          { value: 'Same Day', label: 'Digital Reports' },
        ],
      },
      collection: {
        title: 'Medical Services & Packages',
        subtitle: 'Explore preventive checkups, specialist consultations, and personalized care plans.',
        filterTitle: 'Filter Services',
        categoryLabel: 'Department',
        typeLabel: 'Visit Type',
        categories: ['Diagnostics', 'Cardiology', 'Dermatology', 'Dental', 'General Medicine', 'Physiotherapy'],
        types: ['Preventive Care', 'In-Clinic', 'Telehealth'],
        maxPrice: 300,
        items,
      },
      booking: {
        mode: 'appointment',
        badgeText: 'Instant Confirmation',
        tabDetailsLabel: 'Care Steps',
        socialProofCount: '+12k Happy Patients',
        socialProofSub: 'Have Booked With Us',
        timeSlots: ['09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM', '06:00 PM'],
      },
      enquiry: {
        eyebrow: 'PATIENT SUPPORT DESK',
        headline: "We're Here to Help",
        subtitle: 'Fill in the form below and our medical care coordinators will respond within 2 hours.',
        imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80',
        imageCaption: 'Compassionate Care, Always Within Reach',
        contactStrip: [
          { label: 'Call Us', value: '+91 98765 43210' },
          { label: 'Email Us', value: `care@${brand.toLowerCase().replace(/[^a-z0-9]/g, '') || 'clinic'}.com` },
          { label: 'Clinic Hours', value: 'Mon – Sat : 8 AM – 9 PM' },
          { label: 'Visit Us', value: 'Health Plaza, New Delhi' },
        ],
        queryTypes: ['Book an Appointment', 'Lab Reports & Diagnostics', 'Insurance & Billing', 'Second Opinion'],
      },
      login: {
        title: 'Patient Portal',
        subtitle: 'Sign in to view your upcoming appointments, lab reports, and digital prescriptions.',
        benefits: [
          'Instant access to lab reports & prescriptions',
          'Reschedule or book follow-up appointments',
          'Direct messaging with your care team',
        ],
      },
    };
  }

  if (vertical === 'education') {
    const brand = (businessName || 'LUMINA ACADEMY').trim();
    const items = [
      {
        id: 'fullstack-ai-bootcamp',
        title: 'Full-Stack & AI Engineering Cohort',
        badge: 'Best Seller',
        price: 399,
        originalPrice: 549,
        priceUnit: '/course',
        category: 'Technology',
        type: 'Live Cohort',
        duration: '12 Weeks • Live + Projects',
        location: 'Online Live',
        rating: 4.9,
        reviewsCount: '3.2k',
        imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Master modern web architecture, TypeScript, cloud deployment, and production AI workflows with weekly mentor code reviews and career placement support.',
        highlights: [
          '6 Production Capstone Projects',
          'Weekly 1-on-1 Mentor Code Reviews',
          'Verified Certificate & Placement Support',
        ],
        includes: ['Live Classes', 'Mentor Support', 'Certificate'],
        schedule: [
          { title: 'Weeks 1–4 • Modern Frontend & Systems', detail: 'React, Next.js, TypeScript, and scalable UI systems.' },
          { title: 'Weeks 5–8 • Backend APIs & Databases', detail: 'Node.js, auth, MongoDB/Postgres, and cloud deployment.' },
          { title: 'Weeks 9–12 • AI Integration & Capstone', detail: 'Build and launch a real-world AI product with mentor review.' },
        ],
        reviews: [
          { author: 'Aarav Sharma', rating: 5, comment: 'Landed a senior engineer offer two weeks after graduating.' },
          { author: 'Neha Patel', rating: 5, comment: 'Best structured live cohort I have ever taken.' },
        ],
      },
      {
        id: 'product-design-mastery',
        title: 'UI/UX & Design Systems Mastery',
        badge: 'Trending',
        price: 249,
        originalPrice: 349,
        priceUnit: '/course',
        category: 'Design',
        type: 'Live Cohort',
        duration: '8 Weeks • Portfolio Ready',
        location: 'Online Live',
        rating: 4.9,
        reviewsCount: '1.9k',
        imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Go from wireframes to polished Figma design systems and interactive prototypes with real client critiques.',
        highlights: ['Figma Component Architecture', '3 Case Study Portfolios', 'Live Design Critiques'],
        includes: ['Figma Kits', 'Live Critiques', 'Certificate'],
        schedule: [
          { title: 'Weeks 1–4 • UX Research & Visual Craft', detail: 'Typography, hierarchy, and responsive layout grids.' },
          { title: 'Weeks 5–8 • Design Systems & Case Studies', detail: 'Tokenized component libraries and portfolio storytelling.' },
        ],
        reviews: [{ author: 'Riya Kapoor', rating: 5, comment: 'My portfolio went from amateur to agency-grade.' }],
      },
      {
        id: 'data-science-analytics',
        title: 'Applied Data Science & Python',
        badge: 'Popular',
        price: 299,
        originalPrice: 399,
        priceUnit: '/course',
        category: 'Data & AI',
        type: 'Self-Paced',
        duration: '10 Weeks • Flexible',
        location: 'Online Self-Paced',
        rating: 4.8,
        reviewsCount: '2.4k',
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Hands-on Python, SQL, machine learning, and executive dashboards built around real enterprise datasets.',
        highlights: ['Real Business Datasets', 'SQL + Python Notebooks', 'Lifetime Access'],
        includes: ['HD Lessons', 'Datasets', 'Certificate'],
        schedule: [
          { title: 'Module 1 • Python & SQL Foundations', detail: 'Data wrangling, cleaning, and exploratory analysis.' },
          { title: 'Module 2 • Predictive Modeling', detail: 'Forecasting, classification, and visual storytelling.' },
        ],
        reviews: [{ author: 'Siddharth Rao', rating: 5, comment: 'Clear explanations and practical notebooks.' }],
      },
      {
        id: 'digital-growth-marketing',
        title: 'Performance Marketing & Brand Growth',
        badge: 'New',
        price: 199,
        originalPrice: 279,
        priceUnit: '/course',
        category: 'Business',
        type: 'Live Cohort',
        duration: '6 Weeks • Weekend',
        location: 'Online Live',
        rating: 4.8,
        reviewsCount: '1.1k',
        imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Learn Meta Ads, Google Search, funnel optimization, and CRM retention playbooks from seasoned growth leaders.',
        highlights: ['Live Ad Account Breakdowns', 'Conversion Funnel Templates', 'Weekly Q&A'],
        includes: ['Playbooks', 'Live Q&A', 'Certificate'],
        schedule: [
          { title: 'Weeks 1–3 • Paid Acquisition', detail: 'Creative testing, audience structure, and ROAS tracking.' },
          { title: 'Weeks 4–6 • Retention & Lifecycle', detail: 'WhatsApp, email, and landing page conversion lifts.' },
        ],
        reviews: [{ author: 'Karan Mehta', rating: 5, comment: 'Doubled our agency client ROAS using these templates.' }],
      },
      {
        id: 'mentorship-1on1-session',
        title: '1-on-1 Career & Portfolio Mentorship',
        badge: '1-on-1',
        price: 59,
        originalPrice: 85,
        priceUnit: '/session',
        category: 'Mentorship',
        type: '1-on-1 Session',
        duration: '60 Mins • Personal Mentor',
        location: 'Video Call',
        rating: 5.0,
        reviewsCount: '920',
        imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Book a dedicated 60-minute mentorship session for mock interviews, resume audits, or project architecture advice.',
        highlights: ['Recorded Session Replay', 'Actionable 30-Day Roadmap', 'Resume & LinkedIn Audit'],
        includes: ['60 Min Call', 'Recording', 'Action Plan'],
        schedule: [
          { title: 'Before Call • Goal Intake', detail: 'Share your portfolio, resume, or topic ahead of time.' },
          { title: 'Live Session • Deep Dive', detail: 'Direct feedback and step-by-step career strategy.' },
        ],
        reviews: [{ author: 'Divya Menon', rating: 5, comment: 'Worth every penny — gave me total clarity.' }],
      },
      {
        id: 'ielts-communication-lab',
        title: 'Executive Communication & Leadership',
        badge: 'Featured',
        price: 179,
        originalPrice: 229,
        priceUnit: '/course',
        category: 'Leadership',
        type: 'Live Cohort',
        duration: '5 Weeks • Small Batch',
        location: 'Online Live',
        rating: 4.9,
        reviewsCount: '740',
        imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=700&q=80',
        ],
        overview:
          'Speak with confidence in boardrooms, client pitches, and interviews through live speaking drills and coach feedback.',
        highlights: ['Small 12-Student Batches', 'Live Pitch Simulations', 'Personal Voice Feedback'],
        includes: ['Small Batch', 'Coach Review', 'Certificate'],
        schedule: [
          { title: 'Weeks 1–2 • Clarity & Structure', detail: 'Storytelling frameworks for high-stakes presentations.' },
          { title: 'Weeks 3–5 • Live Simulations', detail: 'Executive Q&A handling and persuasive delivery.' },
        ],
        reviews: [{ author: 'Manish Arora', rating: 5, comment: 'Transformed how I lead client meetings.' }],
      },
    ];

    return {
      brandName: brand,
      tagline: description || 'Career-defining cohorts, self-paced courses, and 1-on-1 mentorship built for outcomes.',
      category: category || 'Education & courses',
      engagement: engList,
      palette,
      ctaLabel: 'Enroll Now',
      actionLabel: 'Book Seat / Enroll',
      main: {
        eyebrow: 'FEATURED PROGRAMS',
        headline: 'Learn. Build. Excel.',
        subheadline:
          description || 'Join mentor-led cohorts, practical courses, and 1-on-1 sessions designed for real career growth.',
        primaryCta: 'Explore All Courses',
        secondaryCta: 'Book a Demo',
        featuredTitle: 'Popular Tracks',
        featuredCards: items.slice(0, 5).map((it) => ({
          id: it.id,
          title: it.category,
          subtitle: it.type,
          imageUrl: it.imageUrl,
        })),
        stats: [
          { value: '18k+', label: 'Active Learners' },
          { value: '94%', label: 'Completion Rate' },
          { value: '4.9★', label: 'Student Reviews' },
          { value: '60+', label: 'Industry Mentors' },
        ],
      },
      collection: {
        title: 'Our Courses & Cohorts',
        subtitle: 'Browse live cohorts, self-paced tracks, and 1-on-1 mentorship sessions.',
        filterTitle: 'Filter Courses',
        categoryLabel: 'Subject',
        typeLabel: 'Format',
        categories: ['Technology', 'Design', 'Data & AI', 'Business', 'Mentorship', 'Leadership'],
        types: ['Live Cohort', 'Self-Paced', '1-on-1 Session'],
        maxPrice: 600,
        items,
      },
      booking: {
        mode: 'enrollment',
        badgeText: 'Next Batch Open',
        tabDetailsLabel: 'Curriculum',
        socialProofCount: '+18k Happy Students',
        socialProofSub: 'Have Enrolled With Us',
        timeSlots: ['Weekday Evening', 'Weekend Morning', 'Self-Paced Start Today'],
      },
      enquiry: {
        eyebrow: 'ADMISSIONS COUNSELLING',
        headline: "We're Here to Help",
        subtitle: 'Fill in the form below and our academic counsellors will reach out within 24 hours.',
        imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
        imageCaption: 'Let’s Map Out Your Next Career Milestone',
        contactStrip: [
          { label: 'Call Us', value: '+91 98765 43210' },
          { label: 'Email Us', value: `admissions@${brand.toLowerCase().replace(/[^a-z0-9]/g, '') || 'academy'}.com` },
          { label: 'Counselling Hours', value: 'Mon – Sat : 9 AM – 8 PM' },
          { label: 'Campus', value: 'Knowledge Hub, Bengaluru' },
        ],
        queryTypes: ['Course Syllabus & Fees', 'Scholarship & EMI', 'Corporate Team Training', 'Book Free Demo Class'],
      },
      login: {
        title: 'Student Portal',
        subtitle: 'Sign in to access your enrolled courses, live class links, assignments, and certificates.',
        benefits: [
          'Join live classes & watch HD recordings',
          'Track assignments & mentor feedback',
          'Download verified course certificates',
        ],
      },
    };
  }

  // Default: Online store
  const brand = (businessName || 'MAISON AURA').trim();
  const items = [
    {
      id: 'artisan-leather-weekender',
      title: 'Artisan Full-Grain Weekender Bag',
      badge: 'Best Seller',
      price: 249,
      originalPrice: 329,
      priceUnit: '/piece',
      category: 'Bags & Travel',
      type: 'Signature',
      duration: 'Express 2-Day Delivery',
      location: 'In Stock • Free Shipping',
      rating: 4.9,
      reviewsCount: '2.5k',
      imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Handcrafted from vegetable-tanned full-grain leather with brushed brass hardware, padded 16-inch laptop sleeve, and cabin-approved dimensions.',
      highlights: [
        '100% Full-Grain Vegetable-Tanned Leather',
        'Padded 16" Laptop & Shoe Compartment',
        '5-Year Craftsmanship Warranty',
      ],
      includes: ['Free Shipping', '5-Year Warranty', 'Gift Packaging'],
      schedule: [
        { title: 'Materials & Craft', detail: 'Ethically sourced full-grain hide stitched with waxed linen thread.' },
        { title: 'Dimensions & Capacity', detail: '52cm × 26cm × 28cm (38L) — fits all airline overhead cabins.' },
        { title: 'Shipping & Returns', detail: 'Dispatched within 24 hours with 30-day hassle-free returns.' },
      ],
      reviews: [
        { author: 'Arjun Kapoor', rating: 5, comment: 'The leather quality rivals bags triple the price.' },
        { author: 'Megha Rao', rating: 5, comment: 'Arrived in two days in gorgeous gift packaging.' },
      ],
    },
    {
      id: 'chronograph-minimal-watch',
      title: 'Chronograph Minimalist Watch',
      badge: 'Trending',
      price: 189,
      originalPrice: 249,
      priceUnit: '/piece',
      category: 'Watches',
      type: 'Luxury',
      duration: 'Express 2-Day Delivery',
      location: 'In Stock • Limited Edition',
      rating: 4.8,
      reviewsCount: '1.8k',
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Sapphire crystal dial paired with Japanese quartz precision and interchangeable Italian leather strap.',
      highlights: ['Scratch-Resistant Sapphire Glass', '5 ATM Water Resistant', '2-Year International Warranty'],
      includes: ['Free Shipping', '2-Year Warranty', 'Extra Strap'],
      schedule: [
        { title: 'Movement & Glass', detail: 'Precision quartz movement under domed anti-reflective sapphire.' },
        { title: 'Care & Warranty', detail: 'Covered for 24 months with complimentary battery replacement.' },
      ],
      reviews: [{ author: 'Devansh Gill', rating: 5, comment: 'Clean, timeless, and gets compliments daily.' }],
    },
    {
      id: 'studio-anc-headphones',
      title: 'Studio Wireless ANC Headphones',
      badge: 'Luxury',
      price: 299,
      originalPrice: 379,
      priceUnit: '/piece',
      category: 'Audio & Tech',
      type: 'Luxury',
      duration: 'Next-Day Dispatch',
      location: 'In Stock • Free Shipping',
      rating: 4.9,
      reviewsCount: '1.2k',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Reference-grade 40mm drivers with adaptive active noise cancellation, 45-hour battery life, and memory-foam earcups.',
      highlights: ['45-Hour Battery Life', 'Adaptive Noise Cancellation', 'USB-C Fast Charge'],
      includes: ['Hard Case', 'Free Shipping', '2-Year Warranty'],
      schedule: [
        { title: 'Acoustic Engineering', detail: 'Balanced studio soundstage tuned for long listening sessions.' },
        { title: 'In the Box', detail: 'Headphones, braided USB-C cable, travel case, and flight adapter.' },
      ],
      reviews: [{ author: 'Tanya Sen', rating: 5, comment: 'Unreal comfort and crystal-clear sound on flights.' }],
    },
    {
      id: 'botanical-skincare-ritual',
      title: 'Botanical Glow Skincare Ritual Set',
      badge: 'New',
      price: 89,
      originalPrice: 119,
      priceUnit: '/set',
      category: 'Lifestyle',
      type: 'Essentials',
      duration: 'Express 2-Day Delivery',
      location: 'In Stock • Dermatologist Tested',
      rating: 4.9,
      reviewsCount: '940',
      imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Three-step hydrating botanical cleanser, vitamin C radiance serum, and barrier-repair cream in recyclable glass.',
      highlights: ['Clean Vegan Formula', 'Dermatologist Approved', '30-Day Money-Back Guarantee'],
      includes: ['3 Full-Size Bottles', 'Free Shipping', 'Sample Kit'],
      schedule: [
        { title: 'Clean Ingredients', detail: 'Cold-pressed botanicals, niacinamide, and squalane — zero parabens.' },
      ],
      reviews: [{ author: 'Shreya Das', rating: 5, comment: 'My skin feels noticeably softer from week one.' }],
    },
    {
      id: 'artisan-pour-over-set',
      title: 'Ceramic Pour-Over Coffee Set',
      badge: 'Featured',
      price: 119,
      originalPrice: 149,
      priceUnit: '/set',
      category: 'Home & Living',
      type: 'Essentials',
      duration: 'Express 2-Day Delivery',
      location: 'In Stock • Hand-Glazed',
      rating: 4.8,
      reviewsCount: '680',
      imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Wheel-thrown stoneware dripper, carafe, and two tasting cups designed for effortless cafe-grade mornings at home.',
      highlights: ['Dishwasher & Microwave Safe', 'Hand-Glazed Stoneware', 'Includes 100 Paper Filters'],
      includes: ['Carafe + 2 Cups', '100 Filters', 'Free Shipping'],
      schedule: [
        { title: 'Crafted in Small Batches', detail: 'High-fired ceramic retains ideal brewing temperature.' },
      ],
      reviews: [{ author: 'Nikhil V.', rating: 5, comment: 'Looks like a piece of art on our kitchen counter.' }],
    },
    {
      id: 'merino-tailored-knit',
      title: 'Fine Merino Tailored Knit',
      badge: 'Limited',
      price: 139,
      originalPrice: 179,
      priceUnit: '/piece',
      category: 'Apparel',
      type: 'Signature',
      duration: 'Express 2-Day Delivery',
      location: 'All Sizes S–XXL',
      rating: 4.9,
      reviewsCount: '1.0k',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
      ],
      overview:
        'Breathable superfine Australian merino wool knit tailored for effortless year-round layering.',
      highlights: ['100% Extra-Fine Merino Wool', 'Naturally Odor Resistant', 'Free Size Exchanges'],
      includes: ['Free Shipping', '30-Day Returns', 'Garment Bag'],
      schedule: [
        { title: 'Fit & Sizing', detail: 'True-to-size modern tailored drape; free exchange on any size.' },
      ],
      reviews: [{ author: 'Rohan S.', rating: 5, comment: 'Incredibly soft and holds its shape after washing.' }],
    },
  ];

  return {
    brandName: brand,
    tagline: description || 'Curated everyday essentials crafted to last — shop online with express delivery.',
    category: category || 'Online store',
    engagement: engList,
    palette,
    ctaLabel: 'Shop Collection',
    actionLabel: 'Buy Now',
    main: {
      eyebrow: 'FEATURED COLLECTION',
      headline: 'Craft. Style. Everyday.',
      subheadline:
        description || 'Discover thoughtfully designed products crafted for quality, durability, and effortless daily living.',
      primaryCta: 'Explore All Products',
      secondaryCta: 'Shop Now',
      featuredTitle: 'Signature Categories',
      featuredCards: items.slice(0, 5).map((it) => ({
        id: it.id,
        title: it.category,
        subtitle: it.type,
        imageUrl: it.imageUrl,
      })),
      stats: [
        { value: '15k+', label: 'Happy Customers' },
        { value: '48h', label: 'Express Dispatch' },
        { value: '4.9★', label: 'Verified Reviews' },
        { value: '30 Days', label: 'Easy Returns' },
      ],
    },
    collection: {
      title: 'Our Signature Collection',
      subtitle: 'Explore handcrafted products, best sellers, and limited-edition releases.',
      filterTitle: 'Filter Products',
      categoryLabel: 'Category',
      typeLabel: 'Edition',
      categories: ['Bags & Travel', 'Watches', 'Audio & Tech', 'Lifestyle', 'Home & Living', 'Apparel'],
      types: ['Signature', 'Luxury', 'Essentials'],
      maxPrice: 500,
      items,
    },
    booking: {
      mode: 'purchase',
      badgeText: 'In Stock • Fast Delivery',
      tabDetailsLabel: 'Specifications',
      socialProofCount: '+15k Happy Customers',
      socialProofSub: 'Have Ordered This Collection',
      timeSlots: ['Standard Delivery (Free)', 'Express 2-Day Delivery', 'Same-Day Store Pickup'],
    },
    enquiry: {
      eyebrow: 'DROP US A MESSAGE',
      headline: "We're Here to Help",
      subtitle: 'Fill in the form below and our customer concierge will get back to you within 24 hours.',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
      imageCaption: 'Crafted With Care, Delivered to Your Door',
      contactStrip: [
        { label: 'Call Us', value: '+91 98765 43210' },
        { label: 'Email Us', value: `hello@${brand.toLowerCase().replace(/[^a-z0-9]/g, '') || 'store'}.com` },
        { label: 'Our Hours', value: 'Mon – Sat : 9 AM – 8 PM' },
        { label: 'Flagship Studio', value: 'New Delhi, India' },
      ],
      queryTypes: ['Order & Shipping Status', 'Bulk / Corporate Gifting', 'Product Question', 'Returns & Warranty'],
    },
    login: {
      title: 'Customer Login',
      subtitle: 'Sign in to track your orders, manage saved addresses, and access exclusive member drops.',
      benefits: [
        'Real-time order tracking & invoices',
        'Faster 1-click checkout & saved wishlist',
        'Early access to limited-edition launches',
      ],
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Provider-agnostic JSON LLM call                                            */
/* -------------------------------------------------------------------------- */

function parseJsonLoose(text) {
  if (!text) return null;
  const cleaned = String(text)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callLlmJson(creds, systemPrompt, userPrompt) {
  if (!creds || !creds.apiKey) return null;
  const provider = String(creds.provider || '').toLowerCase();
  const model = creds.model || (provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');

  if (provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(creds.apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
    const data = await resp.json();
    const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return parseJsonLoose(txt);
  }

  if (provider === 'anthropic') {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': creds.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: model || 'claude-3-5-sonnet-latest',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!resp.ok) throw new Error(`Anthropic HTTP ${resp.status}`);
    const data = await resp.json();
    const txt = data?.content?.[0]?.text || '';
    return parseJsonLoose(txt);
  }

  // OpenAI / DeepSeek / xAI / Azure compatible
  let baseUrl = 'https://api.openai.com/v1/chat/completions';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${creds.apiKey}` };
  if (provider === 'deepseek') baseUrl = 'https://api.deepseek.com/v1/chat/completions';
  else if (provider === 'xai') baseUrl = 'https://api.x.ai/v1/chat/completions';
  else if (provider === 'azure' && creds.azureEndpoint) {
    baseUrl = `${creds.azureEndpoint.replace(/\/$/, '')}/openai/deployments/${creds.azureDeployment || model}/chat/completions?api-version=${creds.azureApiVersion || '2024-02-15-preview'}`;
    delete headers.Authorization;
    headers['api-key'] = creds.apiKey;
  }

  const resp = await fetch(baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) throw new Error(`LLM HTTP ${resp.status}`);
  const data = await resp.json();
  const txt = data?.choices?.[0]?.message?.content || '';
  return parseJsonLoose(txt);
}

function mergeWithFallback(aiJson, fallback) {
  if (!aiJson || typeof aiJson !== 'object') return fallback;
  const fallbackItems = fallback.collection.items;
  const rawItems = Array.isArray(aiJson?.collection?.items) && aiJson.collection.items.length
    ? aiJson.collection.items
    : fallbackItems;

  const mergedItems = rawItems.slice(0, 6).map((item, idx) => {
    const fb = fallbackItems[idx % fallbackItems.length];
    return {
      ...fb,
      ...item,
      id: String(item.id || fb.id || `item-${idx + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      price: Number(item.price) > 0 ? Number(item.price) : fb.price,
      originalPrice: Number(item.originalPrice) > 0 ? Number(item.originalPrice) : fb.originalPrice,
      rating: Number(item.rating) > 0 ? Math.min(5, Number(item.rating)) : fb.rating,
      imageUrl: fb.imageUrl,
      gallery: fb.gallery,
      highlights: Array.isArray(item.highlights) && item.highlights.length ? item.highlights.slice(0, 4) : fb.highlights,
      includes: Array.isArray(item.includes) && item.includes.length ? item.includes.slice(0, 3) : fb.includes,
      schedule: Array.isArray(item.schedule) && item.schedule.length ? item.schedule.slice(0, 4) : fb.schedule,
      reviews: Array.isArray(item.reviews) && item.reviews.length ? item.reviews.slice(0, 3) : fb.reviews,
    };
  });

  const featuredCards = mergedItems.slice(0, 5).map((it) => ({
    id: it.id,
    title: it.category || it.title,
    subtitle: it.type || it.location,
    imageUrl: it.imageUrl,
  }));

  return {
    ...fallback,
    brandName: aiJson.brandName || fallback.brandName,
    tagline: aiJson.tagline || fallback.tagline,
    ctaLabel: aiJson.ctaLabel || fallback.ctaLabel,
    actionLabel: aiJson.actionLabel || fallback.actionLabel,
    palette: { ...fallback.palette, ...(aiJson.palette && typeof aiJson.palette === 'object' ? aiJson.palette : {}) },
    main: {
      ...fallback.main,
      ...(aiJson.main && typeof aiJson.main === 'object' ? aiJson.main : {}),
      featuredCards,
      stats:
        Array.isArray(aiJson?.main?.stats) && aiJson.main.stats.length >= 3
          ? aiJson.main.stats.slice(0, 4)
          : fallback.main.stats,
    },
    collection: {
      ...fallback.collection,
      ...(aiJson.collection && typeof aiJson.collection === 'object' ? aiJson.collection : {}),
      categories: Array.from(new Set(mergedItems.map((i) => i.category).filter(Boolean))),
      types: Array.from(new Set(mergedItems.map((i) => i.type).filter(Boolean))),
      items: mergedItems,
    },
    booking: {
      ...fallback.booking,
      ...(aiJson.booking && typeof aiJson.booking === 'object' ? aiJson.booking : {}),
    },
    enquiry: {
      ...fallback.enquiry,
      ...(aiJson.enquiry && typeof aiJson.enquiry === 'object' ? aiJson.enquiry : {}),
      imageUrl: fallback.enquiry.imageUrl,
      contactStrip:
        Array.isArray(aiJson?.enquiry?.contactStrip) && aiJson.enquiry.contactStrip.length >= 4
          ? aiJson.enquiry.contactStrip.slice(0, 4)
          : fallback.enquiry.contactStrip,
      queryTypes:
        Array.isArray(aiJson?.enquiry?.queryTypes) && aiJson.enquiry.queryTypes.length
          ? aiJson.enquiry.queryTypes.slice(0, 5)
          : fallback.enquiry.queryTypes,
    },
    login: {
      ...fallback.login,
      ...(aiJson.login && typeof aiJson.login === 'object' ? aiJson.login : {}),
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Route handlers                                                             */
/* -------------------------------------------------------------------------- */

const GENERATE_SYSTEM_PROMPT = `You are a senior product designer building a 5-page commercial/service website JSON specification.
Return STRICT JSON only matching the exact keys of the provided template:
- brandName, tagline, ctaLabel, actionLabel
- main: { eyebrow, headline (3-5 punchy words), subheadline, primaryCta, secondaryCta, featuredTitle, stats: [{value, label}] }
- collection: { title, subtitle, filterTitle, categoryLabel, typeLabel, items: [6 items with id, title, badge, price (number), originalPrice (number), priceUnit, category, type, duration, location, rating (4.6-5.0), reviewsCount, overview, highlights (3 strings), includes (3 short labels), schedule ([{title, detail}]), reviews ([{author, rating, comment}])] }
- booking: { mode ("purchase"|"appointment"|"enrollment"), badgeText, tabDetailsLabel, socialProofCount, socialProofSub, timeSlots (3-5 strings) }
- enquiry: { eyebrow, headline, subtitle, imageCaption, contactStrip ([4 {label, value}]), queryTypes (4 strings) }
- login: { title, subtitle, benefits (3 strings) }

Rules:
- Tailor EVERY word, item, price, slot, and query type specifically to the user's business name, category, description, and engagement mode (buy products / book appointments / book services).
- Never invent image URLs — keep copy crisp, authentic, and high-converting.`;

exports.generate = async (req, res) => {
  try {
    const {
      category = 'Online store',
      businessName = '',
      engagement = ['Buy products'],
      description = '',
      paletteId = '',
      prompt = '',
    } = req.body || {};

    const fallback = buildFallbackSite({
      category,
      businessName,
      engagement,
      description,
      paletteId,
    });

    const workspaceId = req.workspace?._id || req.workspaceId;
    let creds = null;
    try {
      const [ws, aiSettings] = await Promise.all([
        workspaceId ? Workspace.findById(workspaceId).lean() : null,
        workspaceId ? AISettings.findOne({ workspace: workspaceId }).lean() : null,
      ]);
      creds = await resolveAiCreds(ws, aiSettings);
    } catch {
      creds = null;
    }

    if (!creds) {
      return res.json({ success: true, data: { siteData: fallback, ai: false } });
    }

    try {
      const userPrompt = JSON.stringify({
        businessName: fallback.brandName,
        category,
        engagement,
        description,
        customPrompt: String(prompt || '').trim() || undefined,
        exampleStructure: {
          brandName: fallback.brandName,
          tagline: fallback.tagline,
          ctaLabel: fallback.ctaLabel,
          actionLabel: fallback.actionLabel,
          main: { ...fallback.main, featuredCards: undefined },
          collection: {
            ...fallback.collection,
            items: fallback.collection.items.slice(0, 2).map(({ imageUrl, gallery, ...rest }) => rest),
          },
          booking: fallback.booking,
          enquiry: { ...fallback.enquiry, imageUrl: undefined },
          login: fallback.login,
        },
      });
      const aiJson = await callLlmJson(creds, GENERATE_SYSTEM_PROMPT, userPrompt);
      const siteData = mergeWithFallback(aiJson, fallback);
      return res.json({ success: true, data: { siteData, ai: Boolean(aiJson) } });
    } catch (err) {
      console.warn('[ai-multipage] LLM generate failed, using preset:', err?.message || err);
      return res.json({ success: true, data: { siteData: fallback, ai: false } });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Generation failed' });
  }
};

exports.refine = async (req, res) => {
  try {
    const { siteData, instruction = '', activePage = 'main' } = req.body || {};
    if (!siteData || typeof siteData !== 'object') {
      return res.status(400).json({ success: false, message: 'siteData is required' });
    }
    const cleanInstruction = String(instruction || '').trim();
    if (!cleanInstruction) {
      return res.status(400).json({ success: false, message: 'instruction is required' });
    }

    const workspaceId = req.workspace?._id || req.workspaceId;
    let creds = null;
    try {
      const [ws, aiSettings] = await Promise.all([
        workspaceId ? Workspace.findById(workspaceId).lean() : null,
        workspaceId ? AISettings.findOne({ workspace: workspaceId }).lean() : null,
      ]);
      creds = await resolveAiCreds(ws, aiSettings);
    } catch {
      creds = null;
    }

    if (!creds) {
      return res.json({
        success: true,
        data: { siteData, ai: false, note: 'AI credentials not configured; kept current site.' },
      });
    }

    const systemPrompt = `You are editing an existing 5-page website JSON specification.
Apply the user's requested change cleanly (focusing on "${activePage}" or global brand/palette if requested).
Return the COMPLETE updated JSON object with the exact same structure. Do NOT remove pages or image URLs.`;

    try {
      const updated = await callLlmJson(
        creds,
        systemPrompt,
        JSON.stringify({ activePage, instruction: cleanInstruction, siteData })
      );
      const merged = mergeWithFallback(updated, siteData);
      return res.json({
        success: true,
        data: { siteData: merged, ai: Boolean(updated), note: 'Applied your changes.' },
      });
    } catch (err) {
      console.warn('[ai-multipage] refine failed:', err?.message || err);
      return res.json({
        success: true,
        data: { siteData, ai: false, note: 'AI could not apply the edit right now.' },
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Refine failed' });
  }
};

exports.listSites = async (req, res) => {
  try {
    const workspaceId = req.workspace?._id || req.workspaceId;
    const sites = await AiMultipageSite.find({ workspace: workspaceId })
      .sort({ updatedAt: -1 })
      .limit(25)
      .lean();
    return res.json({ success: true, data: sites });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.saveSite = async (req, res) => {
  try {
    const workspaceId = req.workspace?._id || req.workspaceId;
    const { id, businessName, category, engagement, description, siteData, status } = req.body || {};
    if (!siteData || typeof siteData !== 'object') {
      return res.status(400).json({ success: false, message: 'siteData is required' });
    }
    const name = String(businessName || siteData.brandName || 'Multipage Website').trim().slice(0, 140);

    let doc;
    if (id) {
      doc = await AiMultipageSite.findOneAndUpdate(
        { _id: id, workspace: workspaceId },
        {
          businessName: name,
          category: category || siteData.category || 'Online store',
          engagement: Array.isArray(engagement) ? engagement : siteData.engagement || ['Buy products'],
          description: description || '',
          status: status === 'published' ? 'published' : 'draft',
          siteData,
        },
        { new: true }
      );
    }
    if (!doc) {
      doc = await AiMultipageSite.create({
        workspace: workspaceId,
        createdBy: req.user?._id,
        businessName: name,
        category: category || siteData.category || 'Online store',
        engagement: Array.isArray(engagement) ? engagement : siteData.engagement || ['Buy products'],
        description: description || '',
        status: status === 'published' ? 'published' : 'draft',
        siteData,
      });
    }
    return res.json({ success: true, data: doc });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteSite = async (req, res) => {
  try {
    const workspaceId = req.workspace?._id || req.workspaceId;
    await AiMultipageSite.findOneAndDelete({ _id: req.params.id, workspace: workspaceId });
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
