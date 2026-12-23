const Notification = require('../models/Notification');
const Workspace = require('../models/Workspace');

/**
 * Best-effort workspace notification — never throws into the request path.
 * `store` may be a WebpanelStore doc/lean object; older stores have no
 * `workspace`, so we fall back to the owner's workspace (same rule the
 * submission controllers use).
 */
async function resolveStoreWorkspace(store) {
  if (!store) return null;
  if (store.workspace) return store.workspace;
  if (store.userId) {
    const ws = await Workspace.findOne({ owner: store.userId }).select('_id').lean();
    return ws?._id || null;
  }
  return null;
}

async function notifyWorkspace(workspaceId, { type = 'general', title, body = '', link = '', meta = {} }) {
  try {
    if (!workspaceId || !title) return null;
    return await Notification.create({
      workspace: workspaceId,
      type,
      title: String(title).slice(0, 160),
      body: String(body || '').slice(0, 500),
      link: String(link || '').slice(0, 300),
      meta,
    });
  } catch (_) {
    return null;
  }
}

async function notifyStoreLead(store, { title, body = '', link = '/client/leads', meta = {} }) {
  try {
    const workspaceId = await resolveStoreWorkspace(store);
    return await notifyWorkspace(workspaceId, { type: 'lead', title, body, link, meta });
  } catch (_) {
    return null;
  }
}

module.exports = { notifyWorkspace, notifyStoreLead, resolveStoreWorkspace };
