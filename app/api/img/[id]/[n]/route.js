import { byId, isFree } from '@/lib/bank';
import { verify } from '@/lib/token';
import { image } from '@/lib/vault';

export async function GET(req, { params }) {
  const { id, n } = await params;
  const q = byId.get(id), k = Number(n);
  if (!q || !/^CS-\d{4}(-S\d)?-Q\d+$/.test(id) || !Number.isInteger(k) || k < 1 || k > q.img) return new Response('Not found', { status: 404 });
  if (!isFree(q)) {
    const t = verify(new URL(req.url).searchParams.get('t'));
    if (!t || t.s !== q.sub) return new Response('Locked', { status: 403 });
  }
  const buf = image(id, k);
  return new Response(buf, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, max-age=86400', 'X-Robots-Tag': 'noindex' } });
}
