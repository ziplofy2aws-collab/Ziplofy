const mongoose = require('mongoose');
const WebpanelStore = require('../models/WebpanelStore');
const Workspace = require('../models/Workspace');
const Form = require('../models/Form');
const Contact = require('../models/Contact');
const Tag = require('../models/Tag');
const { notifyWorkspace } = require('../utils/notify.util');

async function resolveStoreAndForm(storeId, formId) {
  if (!mongoose.Types.ObjectId.isValid(storeId)) {
    return { error: { status: 400, message: 'Invalid store id' } };
  }
  if (!mongoose.Types.ObjectId.isValid(formId)) {
    return { error: { status: 400, message: 'Invalid form id' } };
  }

  const store = await WebpanelStore.findById(storeId).select('_id workspace userId status storeName').lean();
  if (!store) {
    return { error: { status: 404, message: 'Store not found' } };
  }
  if (store.status === 'suspended') {
    return { error: { status: 403, message: 'Store is suspended' } };
  }

  /* Older stores may not carry workspace — fall back to the owner's workspace. */
  let storeWorkspace = store.workspace;
  if (!storeWorkspace && store.userId) {
    const ws = await Workspace.findOne({ owner: store.userId }).select('_id').lean();
    storeWorkspace = ws?._id || null;
  }

  const form = await Form.findById(formId)
    .select('name description fields status workspace autoCreateContact')
    .lean();
  if (!form || form.status !== 'active') {
    return { error: { status: 404, message: 'Form not found or inactive' } };
  }
  if (!storeWorkspace || String(form.workspace) !== String(storeWorkspace)) {
    return { error: { status: 404, message: 'Form not found for this store' } };
  }

  return { store, form };
}

/**
 * GET /api/storefront/:storeId/lead-gen-forms/:formId
 */
const getStorefrontLeadGenForm = async (req, res) => {
  try {
    const { storeId, formId } = req.params;
    const resolved = await resolveStoreAndForm(storeId, formId);
    if (resolved.error) {
      return res.status(resolved.error.status).json({
        success: false,
        message: resolved.error.message,
      });
    }

    const { form } = resolved;
    return res.json({
      success: true,
      data: {
        _id: form._id,
        name: form.name,
        description: form.description || '',
        fields: (form.fields || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load form',
    });
  }
};

/**
 * POST /api/storefront/:storeId/lead-gen-forms/:formId/submit
 */
const submitStorefrontLeadGenForm = async (req, res) => {
  try {
    const { storeId, formId } = req.params;
    const resolved = await resolveStoreAndForm(storeId, formId);
    if (resolved.error) {
      return res.status(resolved.error.status).json({
        success: false,
        message: resolved.error.message,
      });
    }

    const { form } = resolved;
    const submissionData = req.body && typeof req.body === 'object' ? req.body : {};

    const formDoc = await Form.findById(formId);
    if (!formDoc) {
      return res.status(404).json({ success: false, message: 'Form not found' });
    }

    formDoc.submissions.push({ data: submissionData, submittedAt: new Date() });
    formDoc.submissionCount += 1;
    await formDoc.save();

    /* In-app bell notification — best-effort, never fails the submission. */
    await notifyWorkspace(formDoc.workspace, {
      type: 'lead',
      title: `New lead — ${submissionData.name || formDoc.name || 'form submission'}`,
      body: [submissionData.email, submissionData.phone, formDoc.name ? `via ${formDoc.name}` : '']
        .filter(Boolean)
        .join(' · '),
      link: '/client/leads',
      meta: { form: formDoc._id, store: storeId },
    });

    if (formDoc.autoCreateContact && submissionData.phone) {
      const contact = await Contact.findOneAndUpdate(
        { workspace: formDoc.workspace, phone: submissionData.phone },
        {
          workspace: formDoc.workspace,
          name: submissionData.name || '',
          phone: submissionData.phone,
          email: submissionData.email || '',
          source: 'form',
        },
        { upsert: true, new: true }
      ).lean();

      /* Mark as an All Leads entry — find-or-create 'lead' + 'website' tags
         (best-effort — never fails the submission). */
      if (contact?._id) {
        try {
          const tagIds = [];
          for (const tn of ['lead', 'website']) {
            const t = await Tag.findOneAndUpdate(
              { workspace: formDoc.workspace, name: tn },
              { $setOnInsert: { workspace: formDoc.workspace, name: tn } },
              { upsert: true, new: true }
            );
            tagIds.push(t._id);
          }
          const have = new Set((contact.tags || []).map(String));
          const fresh = tagIds.filter((id) => !have.has(String(id)));
          if (fresh.length) {
            await Contact.updateOne({ _id: contact._id }, { $addToSet: { tags: { $each: fresh } } });
            await Tag.updateMany({ _id: { $in: fresh } }, { $inc: { contactCount: 1 } });
          }
        } catch (_) { /* tagging is best-effort */ }
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Form submitted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit form',
    });
  }
};

module.exports = {
  getStorefrontLeadGenForm,
  submitStorefrontLeadGenForm,
};
