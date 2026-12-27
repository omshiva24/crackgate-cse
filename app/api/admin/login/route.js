import crypto from 'crypto';
import { sign } from '@/lib/token';

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  const real = process.env.ADMIN_PASSWORD || '';
  const a = crypto.createHash('sha256').update(String(password || '')).digest(), b = crypto.createHash('sha256').update(real).digest();
  if (!real || !crypto.timingSafeEqual(a, b)) {
    await new Promise(r => setTimeout(r, 900));
    return Response.json({ error: 'Wrong password.' }, { status: 401 });
  }
  return Response.json({ token: sign({ adm: 1, exp: Date.now() + 12 * 3600e3 }) });
}
