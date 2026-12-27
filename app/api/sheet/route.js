import { PAPER } from '@/lib/papers';
import { verify } from '@/lib/token';
import { sheetOf } from '@/lib/vault';

export const runtime = 'nodejs';

// The Excel sheets of one paper. The access check happens here, on the server:
// for a locked paper nothing from the sheet is sent, not even one cell.
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const p = PAPER[String(b.paper || '')];
  if (!p) return Response.json({ error: 'Unknown paper' }, { status: 400 });
  const t = verify(b.token);
  const open = p.free || !!(t && t.s === 'papers');
  const head = { paper: p.slug, free: !!p.free, unlocked: open, exp: !p.free && open ? t.exp : null };
  const h = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  if (!open) return Response.json(head, { headers: h });
  return Response.json({ ...head, ...sheetOf(p.id) }, { headers: h });
}
