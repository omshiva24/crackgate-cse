// Checking answers against the official key.
export function judge(a, v) {
  if (!a) return false;
  if (a.k === 'mta') return true;
  if (a.k === 'mcq') return a.o.includes(v);
  if (a.k === 'msq') return typeof v === 'string' && v.length > 0 && a.o.includes([...v].sort().join(''));
  if (a.k === 'nat') { const x = parseFloat(v); return Number.isFinite(x) && a.r.some(([lo, hi]) => x >= lo - 1e-9 && x <= hi + 1e-9); }
  return false;
}
const f = x => (Number.isInteger(x) ? String(x) : String(+x.toFixed(4)));
export function answerText(a) {
  if (!a) return '';
  if (a.k === 'mta') return 'Marks to all (official key)';
  if (a.k === 'mcq') return a.o.join(' or ');
  if (a.k === 'msq') return a.o.map(s => s.split('').join(', ')).join('   or   ');
  return a.r.map(([lo, hi]) => (lo === hi ? f(lo) : `${f(lo)} to ${f(hi)}`)).join('  or  ');
}
export function label(q) {
  return `GATE ${q.y}${q.s ? ` · Set ${q.s}` : ''} · Q${q.pn || q.n}`;
}
// GATE marking: MCQ wrong answers lose 1/3 (1-mark) or 2/3 (2-mark); MSQ and NAT have no negative marks.
export function marksFor(q, v) {
  if (v === undefined || v === null || v === '') return 0;
  if (judge(q.a, v)) return q.m;
  return q.t === 'MCQ' && q.a.k !== 'mta' ? -(q.m === 1 ? 1 / 3 : 2 / 3) : 0;
}
