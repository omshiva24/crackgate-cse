import { readJSON } from '@/lib/store';
import { accessToken } from '@/lib/token';

// Order status for the student. Returns the access token once the owner has approved the payment.
export async function GET(req, { params }) {
  const { id } = await params;
  if (!/^CG[A-Z0-9]{8}$/.test(id)) return Response.json({ error: 'Order ID looks wrong. It starts with CG and has 10 characters.' }, { status: 400 });
  const o = await readJSON(`orders/${id}.json`);
  if (!o) return Response.json({ error: 'No order with this ID.' }, { status: 404 });
  const out = { id: o.id, sub: o.sub, status: o.status, createdAt: o.createdAt, decidedAt: o.decidedAt || null, exp: o.exp || null, note: o.note || null };
  if (o.status === 'approved') {
    if (Date.now() < o.exp) out.token = accessToken(o); else out.status = 'expired';
  }
  return Response.json(out, { headers: { 'Cache-Control': 'no-store' } });
}
