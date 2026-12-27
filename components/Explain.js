'use client';
// Simple-words explanation shown after a question is checked:
// your mistake (if you picked a wrong option), how to get the answer, why each other option is wrong, and the usual trap.
import { Fragment } from 'react';

// Tiny formatter: `code`, **bold**, x^{2} superscript, a_{i} subscript.
function rich(text) {
  const out = []; const re = /(`[^`]+`|\*\*[^*]+\*\*|\^\{[^}]+\}|_\{[^}]+\})/g; let last = 0, m, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t[0] === '`') out.push(<code key={k++}>{t.slice(1, -1)}</code>);
    else if (t[0] === '*') out.push(<b key={k++}>{t.slice(2, -2)}</b>);
    else if (t[0] === '^') out.push(<sup key={k++}>{t.slice(2, -1)}</sup>);
    else out.push(<sub key={k++}>{t.slice(2, -1)}</sub>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
const lines = t => t.split('\n').map((l, i, a) => <Fragment key={i}>{rich(l)}{i < a.length - 1 && <br />}</Fragment>);

export default function Explain({ q, value }) {
  const x = q.x;
  if (!x) return <div className="expl soon">A simple step-by-step explanation for this question is being written and will appear here soon.</div>;
  const picked = q.t === 'NAT' || !value ? [] : [...value];
  // Some MSQs have more than one accepted answer: use the one the user picked if it is accepted.
  const alts = q.a.k === 'msq' ? q.a.o.map(s => [...s]) : [];
  const same = k => k.length === picked.length && k.every(L => picked.includes(L));
  const key = q.a.k === 'mcq' ? q.a.o : q.a.k === 'msq' ? (alts.find(same) || alts[0]) : [];
  const wrongPick = picked.filter(L => !key.includes(L) && x.o?.[L]);
  const missed = q.a.k === 'msq' ? key.filter(L => !picked.includes(L) && x.o?.[L]) : [];
  const shown = new Set([...wrongPick, ...missed]);
  const opts = x.o ? Object.keys(x.o).sort().filter(L => !shown.has(L)) : [];
  return (
    <div className="expl">
      <h4>Explanation</h4>
      {wrongPick.length > 0 && (
        <div className="xmiss">
          <b>Where it went wrong</b>
          {wrongPick.map(L => <p key={L}><span className="xl w">{L}</span><span><b style={{ display: 'inline', fontSize: 'inherit' }}>You chose {L}, which is wrong.</b> {lines(x.o[L])}</span></p>)}
          {missed.map(L => <p key={L}><span className="xl c">{L}</span><span><b style={{ display: 'inline', fontSize: 'inherit' }}>You missed this one, it is also correct.</b> {lines(x.o[L])}</span></p>)}
        </div>
      )}
      <div className="xsec">
        <h5>{q.t === 'NAT' ? 'How to solve it' : 'Why this is the answer'}</h5>
        <ol>{x.s.map((st, i) => <li key={i}>{lines(st)}</li>)}</ol>
      </div>
      {opts.length > 0 && (
        <div className="xsec">
          <h5>{q.t === 'MSQ' ? (shown.size ? 'The other options' : 'Each option, one by one') : 'Why the other options are wrong'}</h5>
          <ul className="xopts">
            {opts.map(L => <li key={L}><span className={'xl ' + (key.includes(L) ? 'c' : 'w')}>{L}</span><span>{lines(x.o[L])}</span></li>)}
          </ul>
        </div>
      )}
      {x.m && <div className="xtrap"><b>Common mistake</b><p>{lines(x.m)}</p></div>}
    </div>
  );
}
