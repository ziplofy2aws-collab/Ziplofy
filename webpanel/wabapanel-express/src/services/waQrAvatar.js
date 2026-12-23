'use strict';
const MAX_BYTES = 512 * 1024;
const TTL = { cached: 12 * 3600000, remote: 15 * 60000, unavailable: 6 * 3600000, retry: 2 * 60000 };

function avatarDue(contact, now = Date.now()) {
  const ttl = TTL[contact.qrAvatarStatus];
  return !ttl || !contact.qrAvatarCheckedAt || now - new Date(contact.qrAvatarCheckedAt).getTime() >= ttl;
}

function trustedPhotoUrl(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password &&
      (!url.port || url.port === '443') &&
      /(^|\.)(whatsapp\.net|whatsapp\.com|fbcdn\.net)$/i.test(url.hostname) ? url.href : '';
  } catch { return ''; }
}

async function cacheThumbnail(url, fetcher = fetch) {
  const res = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw Error('thumbnail download failed');
  if (!/^image\/(jpeg|png|webp|gif)(?:\s*;|$)/i.test(res.headers.get('content-type') || '')) throw Error('unexpected thumbnail format');
  if (Number(res.headers.get('content-length') || 0) > MAX_BYTES) throw Error('thumbnail too large');
  const reader = res.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > MAX_BYTES) throw Error('thumbnail too large');
      chunks.push(Buffer.from(value));
    }
  } finally { await reader.cancel().catch(() => {}); }
  const jpeg = await require('sharp')(Buffer.concat(chunks), { limitInputPixels: 16 * 1024 * 1024 })
    .resize(96, 96, { fit: 'cover', withoutEnlargement: true }).jpeg({ quality: 76 }).toBuffer();
  if (jpeg.length > 16 * 1024) throw Error('thumbnail too large');
  return 'data:image/jpeg;base64,' + jpeg.toString('base64');
}

function errorCode(error) {
  return Number(error?.output?.statusCode || error?.statusCode || error?.data?.statusCode || 0);
}

// Only use identifiers already associated with this contact by the connected
// WhatsApp session. Never substitute an unrelated photo or bypass privacy.
async function lookupQrAvatar(socket, jid, lid, download = cacheThumbnail) {
  const ids = [...new Set([typeof lid === 'string' && /^\d+@lid$/.test(lid) ? lid : null, jid].filter(Boolean))];
  let retry = false;
  for (const id of ids) {
    try {
      const raw = await socket.profilePictureUrl(id, 'preview', 7000);
      if (!raw) continue;
      const url = trustedPhotoUrl(raw);
      if (!url) { retry = true; continue; }
      try {
        return { status: 'cached', avatar: await download(url) };
      } catch {
        // A direct photo URL can still work on the user's network.
        return { status: 'remote', avatar: url };
      }
    } catch (error) {
      const code = errorCode(error);
      if (code === 401 || code === 403) return { status: 'unavailable' };
      if (code !== 404 && code !== 400) retry = true;
    }
  }
  return { status: retry ? 'retry' : 'unavailable' };
}

module.exports = { avatarDue, trustedPhotoUrl, lookupQrAvatar, cacheThumbnail };
