'use client';
// Everything the student owns lives in their browser: access tokens, orders, progress, bookmarks.
const K = { tok: 'cg:tok', ord: 'cg:ord', prog: 'cg:prog', bm: 'cg:bm', tests: 'cg:tests' };
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const ping = () => window.dispatchEvent(new Event('cg:update'));

export function tokens() {
  const t = read(K.tok, {}), now = Date.now();
  for (const s in t) if (!t[s]?.exp || t[s].exp < now) delete t[s];
  return t;
}
export function saveToken(sub, token, exp, orderId) { const t = read(K.tok, {}); t[sub] = { token, exp, orderId }; write(K.tok, t); ping(); }
export const orders = () => read(K.ord, []);
export function saveOrder(o) { const l = orders().filter(x => x.id !== o.id); l.unshift(o); write(K.ord, l.slice(0, 40)); ping(); }
export const progress = () => read(K.prog, {});
export function record(id, r, v) { const p = progress(); p[id] = { r, v, at: Date.now() }; write(K.prog, p); }
export const bookmarks = () => read(K.bm, {});
export function toggleBookmark(id) { const b = bookmarks(); if (b[id]) delete b[id]; else b[id] = 1; write(K.bm, b); return !!b[id]; }
export const tests = () => read(K.tests, []);
export function saveTest(t) { write(K.tests, [t, ...tests()].slice(0, 30)); }

// Ask the server about every order still waiting, and store any access that was approved.
export async function syncOrders() {
  const list = orders(); let changed = false;
  for (const o of list) {
    if (o.status !== 'pending' && !(o.status === 'approved' && !tokens()[o.sub])) continue;
    try {
      const r = await fetch(`/api/order/${o.id}`, { cache: 'no-store' }); if (!r.ok) continue;
      const s = await r.json();
      if (s.status !== o.status || s.token) { Object.assign(o, { status: s.status, exp: s.exp, note: s.note }); changed = true; }
      if (s.token) saveToken(s.sub, s.token, s.exp, s.id);
    } catch {}
  }
  if (changed) { write(K.ord, list); ping(); }
  return list;
}
export function left(exp) {
  const ms = exp - Date.now(); if (ms <= 0) return 'expired';
  const d = Math.floor(ms / 86400e3), h = Math.floor(ms % 86400e3 / 3600e3), m = Math.floor(ms % 3600e3 / 60e3);
  return d ? `${d}d ${h}h left` : h ? `${h}h ${m}m left` : `${m}m left`;
}
export const ago = t => { const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : `${Math.floor(s / 86400)} d ago`; };
