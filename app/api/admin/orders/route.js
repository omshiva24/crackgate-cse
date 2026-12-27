import { adminFrom } from '@/lib/token';
import { listAll, readJSON } from '@/lib/store';

export async function GET(req) {
  if (!adminFrom(req)) return Response.json({ error: 'Please log in again.' }, { status: 401 });
  const pend = await listAll('pending/');
  const pending = (await Promise.all(pend.map(b => readJSON(`orders/${b.pathname.slice(8)}.json`)))).filter(Boolean).sort((a, b) => a.createdAt - b.createdAt);
  const all = (await listAll('orders/')).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const recent = (await Promise.all(all.slice(0, 80).map(b => readJSON(b.pathname)))).filter(Boolean).filter(o => o.status !== 'pending');
  return Response.json({ pending, recent, total: all.length }, { headers: { 'Cache-Control': 'no-store' } });
}
