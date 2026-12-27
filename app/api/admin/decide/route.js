import { adminFrom } from '@/lib/token';
import { readJSON, writeJSON, remove } from '@/lib/store';
import { DAYS } from '@/lib/subjects';

export async function POST(req) {
  if (!adminFrom(req)) return Response.json({ error: 'Please log in again.' }, { status: 401 });
  const { id, decision, note } = await req.json().catch(() => ({}));
  if (!/^CG[A-Z0-9]{8}$/.test(String(id)) || !['approve', 'reject'].includes(decision)) return Response.json({ error: 'Bad request.' }, { status: 400 });
  const o = await readJSON(`orders/${id}.json`);
  if (!o) return Response.json({ error: 'Order not found.' }, { status: 404 });
  if (o.status !== 'pending') return Response.json({ error: `Already ${o.status}.`, order: o }, { status: 409 });
  const now = Date.now();
  Object.assign(o, decision === 'approve' ? { status: 'approved', decidedAt: now, exp: now + DAYS * 86400e3 } : { status: 'rejected', decidedAt: now, note: String(note || 'Payment not found').slice(0, 140) });
  await writeJSON(`orders/${id}.json`, o);
  await remove(`pending/${id}`);
  return Response.json({ order: o });
}
