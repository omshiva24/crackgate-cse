import { questionsOf, isFree } from '@/lib/bank';
import { SUB } from '@/lib/subjects';
import { verify } from '@/lib/token';
import { answerOf } from '@/lib/vault';

// Returns a subject's question list. Answers are included only for questions the caller may open.
export async function POST(req) {
  const { sub, token } = await req.json().catch(() => ({}));
  if (!SUB[sub]) return Response.json({ error: 'Unknown subject' }, { status: 400 });
  const t = verify(token);
  const open = !!(t && t.s === sub);
  const items = questionsOf(sub).map(q => {
    const can = open || isFree(q);
    const base = { id: q.id, y: q.y, s: q.s, n: q.n, pn: q.pn, t: q.t, m: q.m, img: q.img, free: isFree(q) };
    return can ? { ...base, a: answerOf(q.id) } : { ...base, locked: true };
  });
  return Response.json({ sub, unlocked: open, exp: open ? t.exp : null, items }, { headers: { 'Cache-Control': 'no-store' } });
}
