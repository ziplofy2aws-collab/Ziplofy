const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * SMTP resolution order:
 *  1. Workspace emailChannel (client's own mailbox, if configured)
 *  2. LEAD_SMTP_* env (platform-level Hostinger mailbox — same creds as codiic-server)
 */
function resolveSmtp(workspace) {
  const ch = workspace && workspace.emailChannel;
  if (ch && ch.smtpHost && ch.user && ch.pass) {
    const port = Number.parseInt(String(ch.smtpPort || '587'), 10) || 587;
    return {
      host: ch.smtpHost,
      port,
      secure: port === 465,
      user: ch.user,
      pass: ch.pass,
      from: ch.user,
      fromName: ch.fromName || '',
    };
  }
  const host = String(process.env.LEAD_SMTP_HOST || 'smtp.hostinger.com').trim();
  const port = Number.parseInt(String(process.env.LEAD_SMTP_PORT || '465'), 10) || 465;
  const user = String(process.env.LEAD_SMTP_USER || process.env.EMAIL_ADDRESS || '').trim();
  const pass = String(process.env.LEAD_SMTP_PASS || process.env.EMAIL_PASSWORD || '').replace(/\s+/g, '');
  if (!host || !user || !pass) return null;
  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    from: String(process.env.LEAD_SMTP_FROM || user).trim(),
    fromName: String(process.env.LEAD_SMTP_FROM_NAME || '').trim(),
  };
}

/**
 * Notify the store owner about a new AI-theme form lead.
 * Never throws — returns { sent, reason? }.
 *
 * @param {object} opts
 * @param {object} opts.workspace — lean workspace doc (may include emailChannel)
 * @param {string} opts.to — recipient email (store owner)
 * @param {string} opts.storeName
 * @param {object} opts.fields — {name,email,phone,message,subject,...}
 * @param {object} opts.extra — unmatched captured fields
 * @param {object} opts.meta — {section,page,theme}
 */
async function sendAiLeadEmail({ workspace, to, storeName, fields = {}, extra = {}, meta = {} }) {
  try {
    const smtp = resolveSmtp(workspace);
    if (!smtp) return { sent: false, reason: 'No SMTP configured (workspace emailChannel or LEAD_SMTP_* env)' };
    const recipient = String(to || '').trim();
    if (!recipient) return { sent: false, reason: 'Store owner email not found' };

    const rows = [];
    const addRow = (label, value) => {
      const v = String(value || '').trim();
      if (v) rows.push(`<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(v)}</p>`);
    };
    addRow('Name', fields.name);
    addRow('Email', fields.email);
    addRow('Phone', fields.phone);
    addRow('Subject', fields.subject);
    addRow('Message', fields.message);
    Object.entries(extra || {}).forEach(([k, v]) => addRow(k, v));
    const metaLine = [meta.section && `section: ${meta.section}`, meta.page && `page: ${meta.page}`, meta.theme && `theme: ${meta.theme}`]
      .filter(Boolean)
      .join(' • ');

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      requireTLS: !smtp.secure && smtp.port !== 465,
      family: 4,
      auth: { user: smtp.user, pass: smtp.pass },
    });

    await transporter.sendMail({
      from: smtp.fromName ? `"${smtp.fromName}" <${smtp.from}>` : smtp.from,
      to: recipient,
      replyTo: fields.email || undefined,
      subject: `New lead — ${storeName || 'Your store'}`,
      html: `
        <h2>New lead from your AI site</h2>
        ${rows.join('\n') || '<p>(empty submission)</p>'}
        <hr style="border:none;border-top:1px solid #eee;margin:16px 0" />
        <p style="color:#888;font-size:12px">${escapeHtml(metaLine) || 'AI-generated site form'}</p>
      `,
    });
    return { sent: true };
  } catch (e) {
    return { sent: false, reason: (e && e.message) || 'send failed' };
  }
}

module.exports = { sendAiLeadEmail };
