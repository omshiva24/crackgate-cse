'use client';
import { useEffect, useMemo, useState } from 'react';
import { SUB } from '@/lib/subjects';
import { record, saveTest } from './local';
import { judge, answerText, label, marksFor } from './judge';
import Answer from './Answer';

const pick = (arr, n) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Test({ sub, items, token, onExit }) {
  const s = SUB[sub];
  const [n, setN] = useState(Math.min(15, items.length)), [qs, setQs] = useState(null);
  const [cur, setCur] = useState(0), [val, setVal] = useState({}), [rev, setRev] = useState({}), [seen, setSeen] = useState({});
  const [end, setEnd] = useState(0), [now, setNow] = useState(Date.now()), [result, setResult] = useState(null);
  const total = useMemo(() => (qs || []).reduce((a, q) => a + q.m, 0), [qs]);

  function start() {
    const chosen = pick(items, n).sort((a, b) => a.m - b.m);
    const marks = chosen.reduce((a, q) => a + q.m, 0);
    setQs(chosen); setCur(0); setVal({}); setRev({}); setSeen({ [chosen[0].id]: 1 }); setEnd(Date.now() + Math.round(marks * 1.8) * 60000);
  }
  useEffect(() => { if (!qs || result) return; const iv = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(iv); }, [qs, result]);
  const leftS = Math.max(0, Math.round((end - now) / 1000));
  useEffect(() => { if (qs && !result && leftS === 0) submit(); }, [leftS]);
  function goto(i) { setCur(i); setSeen(x => ({ ...x, [qs[i].id]: 1 })); }
  function submit() {
    let score = 0, c = 0, w = 0, sk = 0;
    for (const q of qs) { const v = val[q.id]; if (!v) { sk++; continue; } const ok = judge(q.a, v); ok ? c++ : w++; score += marksFor(q, v); record(q.id, ok ? 'c' : 'w', v); }
    const used = Math.round(qs.reduce((a, q) => a + q.m, 0) * 1.8 * 60 - leftS);
    const r = { sub, at: Date.now(), score: Math.round(score * 100) / 100, total, c, w, sk, used, n: qs.length };
    saveTest(r); setResult(r); window.scrollTo(0, 0);
  }

  if (!qs) return (
    <div className="wrap" style={{ padding: '34px 22px', maxWidth: 640 }}>
      <button className="btn ghost sm" onClick={onExit}>← Back to practice</button>
      <h1 className="display" style={{ fontSize: 50, margin: '18px 0 8px' }}>Timed test: <span className="y">{s.short}</span></h1>
      <p className="muted">Random questions from all {items.length} {s.name} PYQs. GATE timing (1.8 minutes per mark) and GATE marking: wrong MCQ answers lose 1/3 or 2/3 of a mark; MSQ and NAT have no negative marks.</p>
      <div className="box" style={{ margin: '18px 0' }}>
        <b>How many questions?</b>
        <div className="row" style={{ marginTop: 10 }}>{[10, 15, 20, 30].filter(x => x <= items.length).map(x => <button key={x} className={'btn sm ' + (n === x ? 'pri' : 'ghost')} onClick={() => setN(x)}>{x}</button>)}</div>
      </div>
      <button className="btn pri" onClick={start}>Start test</button>
    </div>);

  if (result) return (
    <div className="wrap" style={{ padding: '30px 22px' }}>
      <h1 className="display" style={{ fontSize: 52, margin: '0 0 4px' }}>Your score: <span className="y">{result.score}</span> / {result.total}</h1>
      <div className="muted">{s.name} · {result.n} questions · time used {mmss(result.used)}</div>
      <div className="score"><div><b style={{ color: 'var(--green)' }}>{result.c}</b><span>correct</span></div><div><b style={{ color: 'var(--wrong)' }}>{result.w}</b><span>wrong</span></div><div><b>{result.sk}</b><span>skipped</span></div><div><b>{result.c + result.w ? Math.round(result.c / (result.c + result.w) * 100) : 0}%</b><span>accuracy</span></div></div>
      <div className="box" style={{ overflowX: 'auto' }}>
        <table className="t"><thead><tr><th>#</th><th>Question</th><th>Your answer</th><th>Official answer</th><th>Marks</th></tr></thead>
          <tbody>{qs.map((q, i) => { const v = val[q.id]; const mk = marksFor(q, v); return (
            <tr key={q.id}><td>{i + 1}</td><td>{label(q)} · {q.t}</td><td className="mono">{v ? (q.t === 'MSQ' ? v.split('').join(', ') : v) : '–'}</td><td className="mono">{answerText(q.a)}</td>
              <td className="mono" style={{ color: mk > 0 ? 'var(--green)' : mk < 0 ? 'var(--wrong)' : 'var(--mute)' }}>{mk > 0 ? '+' : ''}{Math.round(mk * 100) / 100}</td></tr>); })}</tbody></table>
      </div>
      <div className="row" style={{ marginTop: 16 }}><button className="btn pri" onClick={() => { setResult(null); setQs(null); }}>New test</button><button className="btn ghost" onClick={onExit}>Back to practice</button></div>
    </div>);

  const q = qs[cur];
  return (
    <div className="wrap">
      <div className="tbar">
        <b>{s.short} test</b><span className="muted">Q {cur + 1} of {qs.length} · {q.m} mark{q.m > 1 ? 's' : ''} · {q.t}</span>
        <span style={{ flex: 1 }} />
        <span className={'timer' + (leftS < 120 ? ' low' : '')} aria-label="Time left">{mmss(leftS)}</span>
        <button className="btn red sm" onClick={() => confirmSubmit()}>Submit</button>
      </div>
      <div className="lay">
        <section className="qcard">
          <div className="qhead"><span className="t">Question {cur + 1}</span><span className="chip">{q.t}</span><span className="sp" /><span className="muted" style={{ fontSize: 13 }}>{label(q)}</span></div>
          {Array.from({ length: q.img }, (_, i) => <div className="paper" key={i}><img src={`/api/img/${q.id}/${i + 1}?t=${encodeURIComponent(token || '')}`} alt={`Question ${cur + 1}`} /></div>)}
          <div className="ans">
            <Answer q={q} value={val[q.id] || ''} onChange={v => setVal(x => ({ ...x, [q.id]: v }))} />
            <div className="row">
              <button className="btn ghost" onClick={() => setVal(x => ({ ...x, [q.id]: '' }))}>Clear</button>
              <button className="btn ghost" onClick={() => { setRev(r => ({ ...r, [q.id]: !r[q.id] })); }}>{rev[q.id] ? 'Unmark review' : 'Mark for review'}</button>
              <button className="btn pri" style={{ marginLeft: 'auto' }} onClick={() => cur < qs.length - 1 ? goto(cur + 1) : confirmSubmit()}>{cur < qs.length - 1 ? 'Save & next' : 'Finish'}</button>
            </div>
          </div>
        </section>
        <aside className="side"><div className="box">
          <h4>Question palette</h4>
          <div className="palette">{qs.map((x, i) => <button key={x.id} className={[rev[x.id] ? 'rev' : val[x.id] ? 'ans' : seen[x.id] ? 'seen' : '', i === cur && 'cur'].filter(Boolean).join(' ')} onClick={() => goto(i)}>{i + 1}</button>)}</div>
          <div className="legend"><span><i style={{ background: 'rgba(61,220,132,.6)' }} />Answered</span><span><i style={{ background: 'rgba(179,136,255,.7)' }} />Review</span><span><i style={{ background: 'rgba(255,92,92,.35)' }} />Seen</span></div>
        </div></aside>
      </div>
    </div>);

  function confirmSubmit() {
    const un = qs.filter(x => !val[x.id]).length;
    if (!un || window.confirm(`${un} question${un > 1 ? 's are' : ' is'} unanswered. Submit anyway?`)) submit();
  }
}
