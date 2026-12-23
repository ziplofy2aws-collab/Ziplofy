// One-time seed of the two subscription plans (Starter / Pro) with their
// feature gates, usage limits and monthly+yearly pricing. Runs once at server
// startup (tracked in SystemSettings.migrations.planSeedV2) — afterwards the
// admin can edit the plans freely in the admin panel and this never overwrites.
// V2: paid plans ship with a 7-day free trial (plain trial, no card required).

const STARTER_KEYS = [
  // AI Website Builder, Lead Dashboard, CRM, Normal Chatbots, WhatsApp Integration
  'onlineStore',
  'leads',
  'crm',
  'botFlows',
  'chat',
  'contacts',
  'templates',
];

const UNLIMITED = {
  contacts: -1, templateBots: -1, messageBots: -1, campaigns: -1, aiPrompts: -1,
  agents: -1, conversations: -1, teams: -1, botFlows: -1, customFields: -1,
  tags: -1, whatsappForms: -1, aiCallingAgents: -1, appointmentBookings: -1,
  facebookAdsCampaigns: -1, kanbanFunnels: -1, segments: -1,
};

const seedSubscriptionPlans = async () => {
  const SystemSettings = require('../models/SystemSettings');
  const Plan = require('../models/Plan');
  const { FEATURE_KEYS } = require('../middleware/featureGate');

  // Free plan — the "dummy" ₹0 plan that unlocks everything. Ensured on every
  // boot: created if missing, repaired if it exists but unlocks nothing
  // (empty featureKeys — e.g. an older dev seed). Admin-set keys are kept.
  const FREE_SPEC = {
    description: 'Free plan — every feature unlocked',
    price: 0,
    yearlyPrice: 0,
    quarterlyPrice: 0,
    currency: 'INR',
    interval: 'lifetime',
    isPopular: false,
    featureKeys: [...FEATURE_KEYS],
    limits: { ...UNLIMITED },
    featureList: ['Everything unlocked — all features included'],
    status: 'active',
  };
  const freePlan = await Plan.findOne({ name: 'Free' });
  if (!freePlan) {
    await Plan.create({ name: 'Free', ...FREE_SPEC });
    console.log(`[PlanSeed] Created "Free" plan (${FEATURE_KEYS.length} features)`);
  } else if (!Array.isArray(freePlan.featureKeys) || freePlan.featureKeys.length === 0) {
    await Plan.updateOne({ _id: freePlan._id }, { $set: FREE_SPEC });
    console.log(`[PlanSeed] Upgraded "Free" plan to unlock all ${FEATURE_KEYS.length} features`);
  }

  const settings = await SystemSettings.findOne();
  if (settings?.migrations?.planSeedV2) return;

  const specs = [
    {
      name: 'Starter',
      description: 'Perfect for small businesses getting started with WhatsApp',
      price: 599,
      yearlyPrice: 5990, // 2 months free vs monthly
      quarterlyPrice: 0, // monthly + yearly only
      currency: 'INR',
      interval: 'monthly',
      isPopular: false,
      trialDays: 7,
      featureKeys: STARTER_KEYS,
      limits: {
        ...UNLIMITED,
        contacts: 500, // WhatsApp Integration: maximum 500 contacts
        botFlows: 2,   // 2 normal chatbots
      },
      featureList: [
        'AI Website Builder — AI-assisted website creation',
        'Lead Dashboard — lead tracking and overview',
        'CRM — customer relationship management',
        '2 Normal Chatbots',
        'WhatsApp Integration — maximum 500 contacts',
      ],
    },
    {
      name: 'Pro',
      description: 'Everything your business needs to grow — all features unlocked',
      price: 1999,
      yearlyPrice: 19990, // 2 months free vs monthly
      quarterlyPrice: 0,
      currency: 'INR',
      interval: 'monthly',
      isPopular: true,
      trialDays: 7,
      featureKeys: [...FEATURE_KEYS], // every catalog feature
      limits: { ...UNLIMITED },
      featureList: [
        'Website Builder — standard, AI, multi-page, theme-based, multiple business websites',
        'Lead Management CRM — dashboard, pipelines, stages, segments, personalized analytics',
        'WhatsApp Conversations — integration and customer conversations',
        'Chatbots — normal and AI chatbots',
        'Omnichannel Unified Inbox — WhatsApp, Instagram, Facebook, Telegram, email',
        'Smart Broadcasting — broadcast messaging',
        'Catalog & Order Booking',
        'Business OS — business operations tools',
        'CTWA Ads — Click-to-WhatsApp advertising',
        'One-click Reports — business reports',
        'Campaigns — web and Facebook campaigns',
        'Automation — appointments, tickets, bulk calls, AI follow-ups, bot builder, quick replies',
        'Lead & Commerce — Facebook leads, product catalog, order management',
        'Instagram Auto DM — automated Instagram direct messages',
        'AI Calling — AI-powered calling',
      ],
    },
  ];

  for (const spec of specs) {
    const existing = await Plan.findOne({ name: spec.name });
    if (existing) {
      await Plan.updateOne({ _id: existing._id }, { $set: { ...spec, status: 'active' } });
      console.log(`[PlanSeed] Updated "${spec.name}" plan (${spec.featureKeys.length} features)`);
    } else {
      await Plan.create({ ...spec, status: 'active' });
      console.log(`[PlanSeed] Created "${spec.name}" plan (${spec.featureKeys.length} features)`);
    }
  }

  if (settings) {
    settings.migrations = { ...(settings.migrations || {}), planSeedV2: true };
    settings.markModified('migrations');
    await settings.save();
  }
};

module.exports = { seedSubscriptionPlans };
