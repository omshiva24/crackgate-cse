// Orders live in a private Vercel Blob store (one small JSON file per order).
// For local testing set LOCAL_STORE=/some/folder to use plain files instead.
import { put, get, list, del } from '@vercel/blob';
import fs from 'fs/promises';
import path from 'path';

const LOCAL = process.env.LOCAL_STORE;
const PRIV = { access: 'private', addRandomSuffix: false };
const lp = p => path.join(LOCAL, p);

export async function readJSON(p) {
  if (LOCAL) { try { return JSON.parse(await fs.readFile(lp(p), 'utf8')); } catch { return null; } }
  const r = await get(p, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}
export async function writeJSON(p, obj) {
  if (LOCAL) { await fs.mkdir(path.dirname(lp(p)), { recursive: true }); return fs.writeFile(lp(p), JSON.stringify(obj)); }
  await put(p, JSON.stringify(obj), { ...PRIV, allowOverwrite: true, contentType: 'application/json' });
}
// Writes only if the file does not exist yet. Returns false when it already exists.
export async function claim(p, text) {
  if (LOCAL) { await fs.mkdir(path.dirname(lp(p)), { recursive: true }); try { await fs.writeFile(lp(p), text, { flag: 'wx' }); return true; } catch { return false; } }
  try {
    await put(p, text, { ...PRIV, allowOverwrite: false, contentType: 'text/plain' });
    return true;
  } catch (e) {
    if (/exist/i.test(String(e?.message || e))) return false;
    throw e;
  }
}
export async function listAll(prefix, max = 500) {
  if (LOCAL) {
    try { const dir = lp(prefix); const names = await fs.readdir(dir); return Promise.all(names.map(async n => ({ pathname: prefix + n, uploadedAt: (await fs.stat(path.join(dir, n))).mtime }))); } catch { return []; }
  }
  let cursor, out = [];
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out = out.concat(r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && out.length < max);
  return out;
}
export const remove = p => (LOCAL ? fs.unlink(lp(p)).catch(() => {}) : del(p).catch(() => {}));
