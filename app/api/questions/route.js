import { questionsOf, isFree } from '@/lib/bank';
import { SUB } from '@/lib/subjects';
import { verify } from '@/lib/token';
import { answerOf, explOf } from '@/lib/vault';

// Returns a subject's question list. Answers and explanations are included only for questions the caller may open.
export async function POST(req) {
  const { sub, token } = await req.json().catch(() => ({}));
  if (!SUB[sub]) return Response.json({ error: 'Unknown subject' }, { status: 400 });
  const t = verify(token);
  const open = !!(t && t.s === sub);
  const items = questionsOf(sub).map(q => {
    const can = open || isFree(q);
    const base = { id: q.id, y: q.y, s: q.s, n: q.n, pn: q.pn, t: q.t, m: q.m, img: q.img, free: isFree(q) };
    return can ? { ...base, a: answerOf(q.id), x: explOf(q.id) || null } : { ...base, locked: true };
  });
  const explained = questionsOf(sub).filter(q => explOf(q.id)).length;
  return Response.json({ sub, unlocked: open, exp: open ? t.exp : null, explained, items }, { headers: { 'Cache-Control': 'no-store' } });
}
