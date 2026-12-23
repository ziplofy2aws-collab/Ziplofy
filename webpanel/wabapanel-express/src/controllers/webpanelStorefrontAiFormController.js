const mongoose = require('mongoose');
const WebpanelStore = require('../models/WebpanelStore');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const Form = require('../models/Form');
const Contact = require('../models/Contact');
const Tag = require('../models/Tag');
const WebpanelStoreContactSubmission = require('../models/WebpanelStoreContactSubmission');
const { sendAiLeadEmail } = require('../utils/aiLeadEmail.util');
const { notifyWorkspace } = require('../utils/notify.util');

const CANONICAL_FIELDS = ['name', 'email', 'phone', 'message', 'subject'];
const MIN_FILL_MS = 1500;

function normalizeFields(body) {
  const raw = body && typeof body === 'object' && body.fields && typeof body.fields === 'object'
    ? body.fields
    : body && typeof body === 'object'
      ? body
      : {};
  const fields = {};
  const extra = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    const val = typeof v === 'string' ? v.trim() : String(v);
    if (!val) return;
    const key = String(k).trim().toLowerCase();
    if (CANONICAL_FIELDS.includes(key)) fields[key] = val.slice(0, 2000);
    else if (val.length <= 500) extra[k.slice(0, 60)] = val;
  });
  return { fields, extra };
}

/** Find-or-create the per-store lead bucket that powers /client/forms + CRM. */
async function resolveLeadForm(store) {
  const name = `Website leads — ${store.storeName || 'Store'}`;
  let form = await Form.findOne({ workspace: store.workspace, name });
  if (!form) {
    form = await Form.create({
      workspace: store.workspace,
      name,
      description: 'Auto-created — captures forms on your AI-generated site',
      fields: [
        { id: 'name', type: 'text', label: 'Name', order: 0 },
        { id: 'email', type: 'email', label: 'Email', order: 1 },
        { id: 'phone', type: 'phone', label: 'Phone', order: 2 },
        { id: 'message', type: 'textarea', label: 'Message', order: 3 },
      ],
      autoCreateContact: true,
      system: true,
      status: 'active',
      submissions: [],
      submissionCount: 0,
    });
  }
  return form;
}

/**
 * Public AI-theme form capture — feeds /client/forms responses + CRM contacts +
 * WebpanelStoreContactSubmission, and emails the store owner.
 * POST /api/storefront/:storeId/ai-form-submissions
 */
const createAiFormSubmission = async (req, res) => {
  try {
    const { storeId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(storeId)) {
      return res.status(400).json({ success: false, message: 'Invalid store id' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

    /* spam guards — honeypot must stay empty, humans need ≥1.5s to fill a form */
    if (body.hp) return res.status(200).json({ success: true, message: 'Submitted' });
    const elapsed = Number(body.t);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS) {
      return res.status(400).json({ success: false, message: 'Submission rejected' });
    }

    const { fields, extra } = normalizeFields(body);
    if (!fields.email && !fields.phone && !fields.name) {
      return res.status(400).json({ success: false, message: 'Please fill at least one field' });
    }

    const store = await WebpanelStore.findById(storeId).select('_id userId workspace status storeName').lean();
    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }
    if (store.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Store is suspended' });
    }

    /* Older stores may not carry workspace — fall back to the owner's workspace. */
    let workspace = null;
    if (store.workspace) {
      workspace = await Workspace.findById(store.workspace).select('_id emailChannel owner').lean();
    }
    if (!workspace && store.userId) {
      workspace = await Workspace.findOne({ owner: store.userId }).select('_id emailChannel owner').lean();
    }
    const workspaceId = workspace?._id || null;

    const meta = {
      section: String(body.section || '').slice(0, 80),
      page: String(body.page || '').slice(0, 200),
      theme: String(body.theme || '').slice(0, 80),
    };

    /* --- CRM contact upsert — only when a phone was captured (matches the existing
           Form→Contact semantics: contacts are WhatsApp-addressable entities;
           email-only leads live in Form responses) --- */
    let contactId = null;
    if (workspaceId && fields.phone) {
      const contact = await Contact.findOneAndUpdate(
        { workspace: workspaceId, phone: fields.phone },
        {
          workspace: workspaceId,
          name: fields.name || '',
          phone: fields.phone,
          email: fields.email || '',
          source: 'form',
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ).lean();
      contactId = contact?._id || null;

      /* --- Mark as an All Leads entry: find-or-create 'lead' + 'website'
             tags and attach missing ones (best-effort — never fails the lead) --- */
      if (contactId) {
        try {
          const tagIds = [];
          for (const tn of ['lead', 'website']) {
            const t = await Tag.findOneAndUpdate(
              { workspace: workspaceId, name: tn },
              { $setOnInsert: { workspace: workspaceId, name: tn } },
              { upsert: true, new: true }
            );
            tagIds.push(t._id);
          }
          const have = new Set((contact.tags || []).map(String));
          const fresh = tagIds.filter(id => !have.has(String(id)));
          if (fresh.length) {
            await Contact.updateOne({ _id: contactId }, { $addToSet: { tags: { $each: fresh } } });
            await Tag.updateMany({ _id: { $in: fresh } }, { $inc: { contactCount: 1 } });
          }
        } catch (_) { /* tagging is best-effort */ }
      }
    }

    /* --- Form bucket → /client/forms "Website leads — <store>" --- */
    let leadForm = null;
    if (workspaceId) {
      leadForm = await resolveLeadForm({ ...store, workspace: workspaceId });
      leadForm.submissions.push({
        data: { ...fields, ...extra, _meta: { store: storeId, ...meta } },
        contact: contactId || undefined,
        submittedAt: new Date(),
      });
      leadForm.submissionCount = (leadForm.submissionCount || 0) + 1;
      await leadForm.save();
    }

    /* --- Mirror into the contact-submission status pipeline --- */
    const submission = await WebpanelStoreContactSubmission.create({
      store: storeId,
      name: fields.name || '',
      email: fields.email || '',
      phone: fields.phone || '',
      message: fields.message || fields.subject || '',
      status: 'pending',
      source: 'ai-theme',
      section: meta.section,
      page: meta.page,
      extra,
    });

    /* --- In-app bell notification — best-effort, never fails the request --- */
    await notifyWorkspace(workspaceId, {
      type: 'lead',
      title: `New lead — ${fields.name || fields.email || fields.phone || 'website form'}`,
      body: [fields.email, fields.phone, meta.section ? `via ${meta.section}` : '']
        .filter(Boolean)
        .join(' · '),
      link: '/client/leads',
      meta: { submission: submission._id, store: storeId },
    });

    /* --- Owner notification — best-effort, never fails the request --- */
    let emailResult = { sent: false, reason: 'skipped' };
    try {
      const owner = store.userId ? await User.findById(store.userId).select('email').lean() : null;
      emailResult = await sendAiLeadEmail({
        workspace,
        to: owner?.email || '',
        storeName: store.storeName,
        fields,
        extra,
        meta,
      });
      if (emailResult.sent) {
        submission.emailSent = true;
        await submission.save();
      }
    } catch (e) {
      emailResult = { sent: false, reason: (e && e.message) || 'notify failed' };
    }

    return res.status(201).json({
      success: true,
      message: 'Submitted — we will get back to you soon',
      data: { _id: submission._id, emailSent: emailResult.sent },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit form',
    });
  }
};

module.exports = { createAiFormSubmission };
