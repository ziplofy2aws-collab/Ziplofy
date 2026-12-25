const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Plan = require('../models/Plan');
const WebpanelStore = require('../models/WebpanelStore');
const GatewayConsumedTicket = require('../models/GatewayConsumedTicket');
const generateToken = require('../utils/generateToken');
const { assertGatewaySignature, gatewaySecret } = require('../utils/gatewayHmac');
const {
  normalizeSelectedModules,
  defaultLaunchModules,
  featureOverridesForModules,
  INDUSTRY_MODULE,
  MODULES,
} = require('../utils/gatewayModules');
const { resolveLaunchPath } = require('../utils/gatewaySync');

async function provisionVendor(req, res) {
  try {
    assertGatewaySignature(req);
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim() || email.split('@')[0] || 'User';
    const phone = String(req.body.phone || '').trim();
    const businessName = String(req.body.businessName || '').trim();
    const industry = String(req.body.industry || '');
    const industryKind = String(req.body.industryKind || '');
    const platformUserId = String(req.body.platformUserId || '').trim();
    const softProvision = req.body.softProvision !== false;

    if (!email) {
      return res.status(400).json({ success: false, message: 'email is required' });
    }

    const freePlan = await Plan.findOne({ price: 0, status: 'active' });
    let user = await User.findOne({ email });

    // Industry locks on first selection — re-provisioning never overwrites it.
    const effectiveIndustry = String(user?.featureOverrides?.industry || '').trim() || industry;
    const sectorMod = MODULES.find((m) => m.id === INDUSTRY_MODULE[effectiveIndustry]);
    const selectedModules = normalizeSelectedModules(
      effectiveIndustry,
      Array.isArray(req.body.selectedModules) && req.body.selectedModules.length
        ? req.body.selectedModules
        : defaultLaunchModules(effectiveIndustry)
    );

    const baseOverrides = featureOverridesForModules(selectedModules, effectiveIndustry);
    if (sectorMod) for (const key of sectorMod.keys) baseOverrides[key] = true;
    // Soft provision: profile/workspace completed later in CRM.
    if (baseOverrides.profileComplete == null) baseOverrides.profileComplete = false;

    if (!user) {
      user = await User.create({
        name,
        email,
        phone,
        authProvider: 'gateway',
        role: 'vendor',
        plan: freePlan?._id,
        walletBillingExempt: true,
        emailVerified: true,
        companyName: businessName,
        platformUserId,
        featureOverrides: baseOverrides,
      });
    } else {
      if (phone && !user.phone) user.phone = phone;
      if (businessName && !user.companyName) user.companyName = businessName;
      if (platformUserId) user.platformUserId = platformUserId;
      user.featureOverrides = {
        ...(user.featureOverrides || {}),
        ...baseOverrides,
        profileComplete: Boolean(user.featureOverrides?.profileComplete),
      };
      user.markModified('featureOverrides');
      await user.save();
    }

    // Soft provision: do not auto-create workspace or store.
    let workspace = null;
    let store = null;
    if (!softProvision) {
      // Legacy path kept for non-soft callers.
      if (user.currentWorkspace) {
        workspace = await Workspace.findById(user.currentWorkspace);
      }
    } else if (user.currentWorkspace) {
      workspace = await Workspace.findById(user.currentWorkspace);
    }

    store = await WebpanelStore.findOne({ userId: user._id });

    const workspaceCount = await Workspace.countDocuments({
      $or: [{ owner: user._id }, { 'members.user': user._id }],
    });
    const launchPath = resolveLaunchPath(user, workspaceCount);

    return res.json({
      success: true,
      productUserId: user._id.toString(),
      productWorkspaceId: workspace?._id?.toString() || '',
      productStoreId: store?._id?.toString() || '',
      launchPath,
      industryKind: industryKind === 'service' || industryKind === 'ecommerce' ? industryKind : '',
    });
  } catch (err) {
    const status = err.status || 500;
    console.error('[gateway provision-vendor]', err);
    return res.status(status).json({ success: false, message: err.message || 'Provision failed' });
  }
}

async function buildWebpanelSsoPayload(productUserId, launchPath) {
  const user = await User.findById(productUserId);
  if (!user) return null;

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id);
  await user.populate('currentWorkspace');
  await user.populate('plan');
  const workspaces = await Workspace.find({
    $or: [{ owner: user._id }, { 'members.user': user._id }],
  });

  let features = {};
  try {
    const { getOwnerFeatures } = require('../middleware/featureGate');
    const ownerId = user.currentWorkspace?.owner || user._id;
    features = await getOwnerFeatures(ownerId);
  } catch { /* noop */ }

  const resolvedLaunch = launchPath || resolveLaunchPath(user, workspaces.length);

  return {
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      staffType: user.staffType || '',
      permissions: user.permissions || [],
      currentWorkspace: user.currentWorkspace,
      plan: user.plan,
      walletBalance: user.walletBalance,
      companyName: user.companyName,
      address: user.address,
      gstNumber: user.gstNumber,
      preferredTimezone: user.preferredTimezone,
      preferredLanguage: user.preferredLanguage,
      platformUserId: user.platformUserId,
      featureOverrides: {
        selectedModules: Array.isArray(user.featureOverrides?.selectedModules)
          ? user.featureOverrides.selectedModules
          : undefined,
        industry: user.featureOverrides?.industry,
        profileComplete: Boolean(user.featureOverrides?.profileComplete),
      },
    },
    workspaces,
    features,
    launchPath: resolvedLaunch,
  };
}

async function exchangeGatewaySso(req, res) {
  try {
    const ticket = String(req.body.ticket || '');
    if (!ticket) return res.status(400).json({ success: false, message: 'ticket is required' });
    const secret = gatewaySecret();
    if (!secret) return res.status(500).json({ success: false, message: 'GATEWAY_SSO_SECRET is not configured' });

    let decoded;
    try {
      decoded = jwt.verify(ticket, secret);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired ticket' });
    }

    if (decoded.typ !== 'gateway-sso' || decoded.dest !== 'webpanel' || !decoded.jti || !decoded.productUserId) {
      return res.status(401).json({ success: false, message: 'Invalid ticket' });
    }

    try {
      await GatewayConsumedTicket.create({
        jti: decoded.jti,
        productUserId: decoded.productUserId,
      });
    } catch (err) {
      if (err && err.code === 11000) {
        return res.status(401).json({
          success: false,
          message: 'Sign-in ticket already used. Please log in again.',
        });
      }
      throw err;
    }

    const payload = await buildWebpanelSsoPayload(decoded.productUserId, decoded.launchPath);
    if (!payload) return res.status(404).json({ success: false, message: 'User not found' });
    return res.json({ success: true, data: payload });
  } catch (err) {
    console.error('[gateway sso exchange]', err);
    return res.status(500).json({ success: false, message: err.message || 'SSO failed' });
  }
}

module.exports = { provisionVendor, exchangeGatewaySso };
