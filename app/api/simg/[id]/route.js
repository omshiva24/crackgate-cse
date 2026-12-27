import { PAPER_BY_ID } from '@/lib/papers';
import { verify } from '@/lib/token';
import { simage } from '@/lib/vault';

export const runtime = 'nodejs';

// A picture from a paper's Excel sheet. Free paper: open to everyone. Other papers: only with a valid "papers" access token.
export async function GET(req, { params }) {
  const { id } = await params;
  const m = /^(CS-\d{4}(?:-S\d)?)-(\d)-(\d{1,3})$/.exec(id || '');
  const p = m && PAPER_BY_ID[m[1]];
  if (!p) return new Response('Not found', { status: 404 });
  if (!p.free) {
    const t = verify(new URL(req.url).searchParams.get('t'));
    if (!t || t.s !== 'papers') return new Response('Locked', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  let buf;
  try { buf = simage(id); } catch { return new Response('Not found', { status: 404 }); }
  return new Response(buf, { headers: {
    'Content-Type': 'image/png', 'Content-Disposition': 'inline', 'X-Robots-Tag': 'noindex',
    'Cache-Control': p.free ? 'private, max-age=86400' : 'private, no-store',
  } });
}
