// Signed, expiring tokens (HMAC-SHA256). No database lookup is needed to check them.
import crypto from 'crypto';

const secret = () => {
  const s = process.env.TOKEN_SECRET;
  if (!s && process.env.VERCEL_ENV === 'production') throw new Error('TOKEN_SECRET is not set');
  return s || 'local-dev-secret';
};
const mac = p => crypto.createHmac('sha256', secret()).update(p).digest('base64url');

export function sign(obj) {
  const p = Buffer.from(JSON.stringify(obj)).toString('base64url');
  return `${p}.${mac(p)}`;
}
export function verify(tok) {
  if (typeof tok !== 'string' || tok.length > 600) return null;
  const [p, s] = tok.split('.');
  if (!p || !s) return null;
  const e = mac(p);
  if (e.length !== s.length || !crypto.timingSafeEqual(Buffer.from(e), Buffer.from(s))) return null;
  try {
    const o = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (o.exp && Date.now() > o.exp) return null;
    return o;
  } catch { return null; }
}
export function adminFrom(req) {
  const h = req.headers.get('authorization') || '';
  const o = verify(h.replace(/^Bearer\s+/i, ''));
  return o && o.adm === 1 ? o : null;
}
export const accessToken = order => sign({ o: order.id, s: order.sub, exp: order.exp });
