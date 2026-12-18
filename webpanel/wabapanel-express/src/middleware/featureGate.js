const User = require('../models/User');

// Catalog of admin-toggleable client features. Key -> label + client route (for the sidebar).
const FEATURE_CATALOG = [
  // Main
  { key: 'analytics', label: 'Analytics', path: '/client/analytics', group: 'Main' },
  { key: 'crm', label: 'Pipeline Board / CRM', path: '/client/pipelines', group: 'Main' },
  { key: 'mediaLibrary', label: 'Media Library', path: '/client/online-store/media-library', group: 'Main' },
  { key: 'onlineStore', label: 'Online Store / Website Builder', path: '/client/online-store', group: 'Main' },
  { key: 'ctwaAds', label: 'CTWA Ads', path: '/client/ctwa-ads', group: 'Main' },
  { key: 'apiAccess', label: 'API & Developers', path: '/client/api-docs', group: 'Main' },
  // Inbox
  { key: 'chat', label: 'WhatsApp Inbox / Chat', path: '/client/chat', group: 'Inbox' },
  { key: 'whatsappQr', label: 'WhatsApp QR Inbox', path: '/client/channels', group: 'Inbox' },
  { key: 'inboxInstagram', label: 'Instagram Inbox', path: '/client/chat?channel=instagram', group: 'Inbox' },
  { key: 'inboxFacebook', label: 'Facebook Inbox', path: '/client/chat?channel=facebook', group: 'Inbox' },
  { key: 'inboxTelegram', label: 'Telegram Inbox', path: '/client/chat?channel=telegram', group: 'Inbox' },
  { key: 'inboxEmail', label: 'Email Inbox', path: '/client/chat?channel=email', group: 'Inbox' },
  // Contacts
  { key: 'contacts', label: 'Contact Directory', path: '/client/contacts', group: 'Contacts' },
  { key: 'segments', label: 'Segments', path: '/client/segments', group: 'Contacts' },
  { key: 'tags', label: 'Tags', path: '/client/tags', group: 'Contacts' },
  { key: 'dataFields', label: 'Data Fields', path: '/client/data-fields', group: 'Contacts' },
  { key: 'importLogs', label: 'Import Logs', path: '/client/import-logs', group: 'Contacts' },
  { key: 'badges', label: 'Badges', path: '/client/badges', group: 'Contacts' },
  // Campaigns
  { key: 'templates', label: 'Message Templates', path: '/client/templates', group: 'Campaigns' },
  { key: 'broadcasts', label: 'Broadcast', path: '/client/broadcasts', group: 'Campaigns' },
  { key: 'smartBroadcast', label: 'Smart Broadcast (Advanced)', path: '/client/smart-broadcast', group: 'Campaigns', addon: true },
  { key: 'drips', label: 'Drip Campaigns', path: '/client/drips', group: 'Campaigns' },
  // Save Money
  { key: 'presetTemplates', label: 'Preset Templates', path: '/client/save-money/templates', group: 'Save Money' },
  { key: 'presetCampaigns', label: 'Preset Campaigns', path: '/client/save-money/campaigns', group: 'Save Money' },
  { key: 'qrCampaigns', label: 'Web WhatsApp Campaigns', path: '/client/save-money/qr-campaigns', group: 'Save Money' },
  // Automation
  { key: 'automations', label: 'Automation Flows', path: '/client/automations', group: 'Automation' },
  { key: 'botFlows', label: 'Bot Flow Builder', path: '/client/bot-flows', group: 'Automation' },
  { key: 'followups', label: 'AI Follow-ups', path: '/client/followups', group: 'Automation' },
  { key: 'quickReplies', label: 'Quick Replies', path: '/client/quick-replies', group: 'Automation' },
  { key: 'keywords', label: 'Keyword Triggers', path: '/client/keywords', group: 'Automation' },
  { key: 'appointments', label: 'Appointments', path: '/client/appointments', group: 'Automation' },
  { key: 'clinic', label: 'Clinic / Doctors', path: '/client/clinic/queue', group: 'Clinic', optIn: true },
  { key: 'edtech', label: 'Edtech / Institute', path: '/client/edtech', group: 'Edtech', optIn: true },
  // Sector modules (opt-in per industry via gateway onboarding / choose-services)
  { key: 'realEstate', label: 'Real Estate', path: '/client/real-estate', group: 'Real Estate', optIn: true },
  { key: 'agency', label: 'Agency / Consulting', path: '/client/agency', group: 'Agency', optIn: true },
  { key: 'legal', label: 'Legal Practice', path: '/client/legal', group: 'Legal', optIn: true },
  { key: 'hospitality', label: 'Hospitality', path: '/client/hospitality', group: 'Hospitality', optIn: true },
  { key: 'salon', label: 'Salon & Spa', path: '/client/salon', group: 'Salon', optIn: true },
  { key: 'serviceBusiness', label: 'Service Business', path: '/client/service-business', group: 'Service Business', optIn: true },
  { key: 'travel', label: 'Tour & Travel', path: '/client/travel', group: 'Tour & Travel', optIn: true },
  { key: 'tickets', label: 'Tickets', path: '/client/tickets', group: 'Automation' },
  { key: 'predefinedActions', label: 'Predefined Actions', path: '/client/predefined-actions', group: 'Automation' },
  // AI
  { key: 'aiChatbot', label: 'AI Chatbot', path: '/client/ai-settings', group: 'AI' },
  { key: 'aiCalling', label: 'AI Calling + Bulk AI Calls', path: '/client/ai-calling', group: 'AI' },
  { key: 'knowledgeBase', label: 'AI Knowledge Base', path: '/client/knowledge-base', group: 'AI' },
  // Leads & Commerce
  { key: 'leads', label: 'All Leads / Facebook Leads', path: '/client/leads', group: 'Leads & Commerce' },
  { key: 'forms', label: 'Lead Gen Forms', path: '/client/forms', group: 'Leads & Commerce' },
  { key: 'ecommerce', label: 'Catalogs / Orders / E-Commerce', path: '/client/catalogs', group: 'Leads & Commerce' },
  { key: 'shortLinks', label: 'Short Links', path: '/client/short-links', group: 'Leads & Commerce' },
  // Settings
  { key: 'teams', label: 'Teams / Agents', path: '/client/teams', group: 'Settings' },
  { key: 'integrations', label: 'Integrations', path: '/client/integrations', group: 'Settings' },
  { key: 'chatAppearance', label: 'Chat Appearance', path: '/client/chat-appearance', group: 'Settings' },
  { key: 'auditLog', label: 'Audit Log', path: '/client/audit-log', group: 'Settings' },
  // Add-ons (panel flag in SystemSettings.addons + per-client admin toggle)
  { key: 'igAutoDm', label: 'Instagram Auto DM', path: '/client/instagram-auto-dm', group: 'Add-ons', addon: true },
];

const FEATURE_KEYS = FEATURE_CATALOG.map((f) => f.key);
// Add-on keys are opt-in for clients; panel must also enable them in SystemSettings.addons.
const ADDON_KEYS = new Set(FEATURE_CATALOG.filter((f) => f.addon).map((f) => f.key));
// Industry / module flags that stay off until explicitly enabled (healthcare → clinic, education → edtech).
const OPT_IN_KEYS = new Set(FEATURE_CATALOG.filter((f) => f.optIn).map((f) => f.key));

// Defaults that previously came from the removed external store when locks were empty.
// smartBroadcast was unlocked by default; igAutoDm stays off until an admin enables it.
const DEFAULT_PANEL_ADDONS = { smartBroadcast: true };

// Panel-level add-on flags from SystemSettings.addons (local only — no external license server).
let panelAddonsCache = { at: 0, value: null };
const getPanelAddons = async () => {
  if (panelAddonsCache.value && Date.now() - panelAddonsCache.at < 30000) {
    return panelAddonsCache.value;
  }
  const out = {};
  for (const key of ADDON_KEYS) out[key] = DEFAULT_PANEL_ADDONS[key] === true;
  if (!ADDON_KEYS.size) return out;
  try {
    const SystemSettings = require('../models/SystemSettings');
    const st = await SystemSettings.findOne().select('addons').lean();
    const stored = (st && st.addons) || {};
    for (const key of ADDON_KEYS) {
      if (typeof stored[key] === 'boolean') out[key] = stored[key];
      else if (DEFAULT_PANEL_ADDONS[key] === true) out[key] = true;
      else out[key] = false;
    }
    panelAddonsCache = { at: Date.now(), value: out };
    return out;
  } catch {
    return out;
  }
};

// Industry -> its sector feature keys (clinic, edtech, realEstate, ...).
// Deriving here keeps existing accounts working even if the flag was never
// written to featureOverrides (e.g. sector keys added after signup).
const sectorKeysForIndustry = (industry) => {
  try {
    const { INDUSTRY_MODULE, MODULES } = require('../utils/gatewayModules');
    const mod = MODULES.find((m) => m.id === INDUSTRY_MODULE[industry]);
    return new Set(mod ? mod.keys : []);
  } catch {
    return new Set();
  }
};

// ---- Plan-based access ---------------------------------------------------
// An assigned, non-expired, active plan unlocks the panel — any price,
// including the seeded ₹0 "Free" plan. Users without a usable plan fall back
// to Free so accounts are never hard-locked. The plan's featureKeys decide
// which catalog features are on; admin featureOverrides can still disable
// individual keys on top.

const planDocCache = new Map(); // planId -> { at, doc }
const getPlanDoc = async (planId) => {
  const key = String(planId);
  const hit = planDocCache.get(key);
  if (hit && Date.now() - hit.at < 60000) return hit.doc;
  const Plan = require('../models/Plan');
  const doc = await Plan.findById(planId).lean();
  planDocCache.set(key, { at: Date.now(), doc });
  return doc;
};

let freePlanCache = { at: 0, doc: null };
const getFreePlanDoc = async () => {
  if (Date.now() - freePlanCache.at < 60000) return freePlanCache.doc;
  const Plan = require('../models/Plan');
  const doc = await Plan.findOne({ name: 'Free', status: 'active' }).lean();
  freePlanCache = { at: Date.now(), doc };
  return doc;
};

// owner: user doc/lean with plan + planExpiry. Returns { active, plan, reason }.
const resolvePlanState = async (owner) => {
  const expired = owner?.planExpiry && new Date(owner.planExpiry).getTime() <= Date.now();
  if (owner?.plan && !expired) {
    const plan = await getPlanDoc(owner.plan);
    if (plan && plan.status === 'active') return { active: true, plan, reason: 'active' };
  }
  const free = await getFreePlanDoc();
  if (free) return { active: true, plan: free, reason: 'active' };
  if (!owner?.plan) return { active: false, plan: null, reason: 'no_plan' };
  return { active: false, plan: null, reason: expired ? 'expired' : 'no_plan' };
};

// Small per-owner cache so a burst of API calls doesn't re-resolve the plan.
const ownerStateCache = new Map(); // ownerId -> { at, state }
const getOwnerPlanState = async (ownerId) => {
  const key = String(ownerId);
  const hit = ownerStateCache.get(key);
  if (hit && Date.now() - hit.at < 30000) return hit.state;
  const owner = await User.findById(ownerId).select('plan planExpiry').lean();
  const state = await resolvePlanState(owner);
  ownerStateCache.set(key, { at: Date.now(), state });
  return state;
};

// Resolves the effective feature map for a workspace owner.
// Plan gates first: no active paid plan or key not in the plan = locked.
// Then the existing rules: add-ons need panel + client flags, opt-in modules
// need explicit/industry enablement, admin overrides can disable any key.
const getOwnerFeatures = async (ownerId) => {
  const owner = await User.findById(ownerId).select('featureOverrides plan planExpiry').lean();
  const overrides = (owner && owner.featureOverrides) || {};
  const panelAddons = await getPanelAddons();
  const sectorKeys = sectorKeysForIndustry(overrides.industry);
  const planState = await resolvePlanState(owner);
  const planKeys = planState.active ? new Set(planState.plan.featureKeys || []) : null;
  const map = {};
  for (const key of FEATURE_KEYS) {
    if (!planKeys || !planKeys.has(key)) { map[key] = false; continue; }
    if (ADDON_KEYS.has(key)) map[key] = panelAddons[key] === true && overrides[key] === true;
    else if (OPT_IN_KEYS.has(key)) map[key] = overrides[key] === true || sectorKeys.has(key);
    else map[key] = overrides[key] !== false;
  }
  return map;
};

// Route middleware: blocks the request when the feature/add-on is not available for this client.
const requireFeature = (key) => async (req, res, next) => {
  try {
    if (req.user && (req.user.role === 'super_admin' || req.user.role === 'admin')) return next();
    const ownerId = req.workspace?.owner || req.user?._id;
    if (!ownerId) return next();
    // Plan gate: no active paid subscription = locked out of every feature.
    const planState = await getOwnerPlanState(ownerId);
    if (!planState.active) {
      return res.status(402).json({
        success: false,
        code: 'SUBSCRIPTION_REQUIRED',
        message: 'Your subscription is inactive or expired. Choose a plan to continue using the panel.',
      });
    }
    if (!(planState.plan.featureKeys || []).includes(key)) {
      return res.status(403).json({
        success: false,
        code: 'PLAN_UPGRADE_REQUIRED',
        message: `This feature is not included in your ${planState.plan.name} plan. Upgrade to unlock it.`,
      });
    }
    const owner = (req.user && String(req.user._id) === String(ownerId))
      ? req.user
      : await User.findById(ownerId).select('featureOverrides').lean();
    if (ADDON_KEYS.has(key)) {
      const panelAddons = await getPanelAddons();
      const licensed = panelAddons[key] === true;
      const enabled = owner?.featureOverrides?.[key] === true;
      if (!licensed || !enabled) {
        return res.status(403).json({ success: false, message: 'This add-on is not enabled for your account' });
      }
      return next();
    }
    if (OPT_IN_KEYS.has(key) && owner?.featureOverrides?.[key] !== true &&
        !sectorKeysForIndustry(owner?.featureOverrides?.industry).has(key)) {
      return res.status(403).json({ success: false, message: 'This feature is not enabled for your account' });
    }
    if (owner?.featureOverrides?.[key] === false) {
      return res.status(403).json({ success: false, message: 'This feature has been disabled by the administrator' });
    }
    next();
  } catch {
    next();
  }
};

// Grandfathering: Smart Broadcast used to be on for everyone. When it became an add-on,
// existing accounts keep it; only accounts created afterwards need an explicit assignment.
// Also persist panel-level smartBroadcast=true so the feature works without an external store.
const grandfatherSmartBroadcast = async () => {
  const SystemSettings = require('../models/SystemSettings');
  let settings = await SystemSettings.findOne();
  if (!settings) settings = await SystemSettings.create({});
  if (!settings.addons) settings.addons = {};
  if (typeof settings.addons.smartBroadcast !== 'boolean') {
    settings.addons.smartBroadcast = true;
    settings.markModified('addons');
    await settings.save();
  }
  if (settings.migrations?.smartBroadcastGrandfather) return;
  const r = await User.updateMany(
    { role: { $ne: 'agent' }, 'featureOverrides.smartBroadcast': { $exists: false } },
    { $set: { 'featureOverrides.smartBroadcast': true } }
  );
  settings.migrations = { ...(settings.migrations || {}), smartBroadcastGrandfather: true };
  settings.markModified('migrations');
  await settings.save();
  console.log('[FeatureGate] Smart Broadcast grandfathered for existing accounts:', r.modifiedCount);
};

// Numeric plan limits (contacts, botFlows, ...). Returns -1 for unlimited,
// 0 when the user has no active plan (everything blocked anyway).
const getOwnerPlanLimit = async (ownerId, limitKey) => {
  const state = await getOwnerPlanState(ownerId);
  if (!state.active) return 0;
  const v = Number(state.plan.limits?.[limitKey]);
  return Number.isFinite(v) ? v : -1;
};

module.exports = { FEATURE_CATALOG, FEATURE_KEYS, ADDON_KEYS, OPT_IN_KEYS, getOwnerFeatures, getOwnerPlanState, getOwnerPlanLimit, getPanelAddons, requireFeature, grandfatherSmartBroadcast };
