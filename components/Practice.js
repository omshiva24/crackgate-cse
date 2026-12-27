'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SUB, PRICE, DAYS, PREVIEW } from '@/lib/subjects';
import { tokens, progress, record, bookmarks, toggleBookmark, syncOrders, orders, left } from './local';
import { judge, answerText, label } from './judge';
import Explain from './Explain';
import Answer from './Answer';
import UnlockSheet from './UnlockSheet';
import Test from './Test';
import { Footer } from './Home';

const Bm = ({ on }) => <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d="M6 3h12v18l-6-4-6 4z" /></svg>;

export default function Practice({ sub }) {
  const s = SUB[sub];
  const [data, setData] = useState(null), [token, setToken] = useState(null), [err, setErr] = useState(null);
  const [prog, setProg] = useState({}), [bm, setBm] = useState({});
  const [f, setF] = useState({ y: 'all', t: 'all', m: 'all', st: 'all' });
  const [cur, setCur] = useState(0), [val, setVal] = useState({}), [checked, setChecked] = useState({});
  const [unlock, setUnlock] = useState(false), [zoom, setZoom] = useState(null), [test, setTest] = useState(false), [wait, setWait] = useState(false);

  const load = useCallback(async () => {
    await syncOrders();
    const t = tokens()[sub]?.token || null; setToken(t);
    setWait(orders().some(o => o.sub === sub && o.status === 'pending'));
    try {
      const r = await fetch('/api/questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub, token: t }), cache: 'no-store' });
      if (!r.ok) throw new Error('Could not load questions.'); setData(await r.json());
    } catch (e) { setErr(e.message); }
  }, [sub]);
  useEffect(() => { setProg(progress()); setBm(bookmarks()); load(); const u = () => load(); window.addEventListener('cg:update', u); return () => window.removeEventListener('cg:update', u); }, [load]);

  const items = data?.items || [];
  const years = useMemo(() => [...new Set(items.map(q => q.y))], [items]);
  const list = useMemo(() => items.filter(q => (f.y === 'all' || q.y === +f.y) && (f.t === 'all' || q.t === f.t) && (f.m === 'all' || q.m === +f.m) &&
    (f.st === 'all' || (f.st === 'new' ? !prog[q.id] : f.st === 'wrong' ? prog[q.id]?.r === 'w' : f.st === 'bm' ? bm[q.id] : f.st === 'free' ? q.free : true))), [items, f, prog, bm]);
  useEffect(() => { setCur(0); }, [f]);
  const q = list[Math.min(cur, list.length - 1)];
  const go = d => setCur(c => Math.max(0, Math.min(list.length - 1, c + d)));

  function check() {
    if (!q || q.locked) return;
    const v = val[q.id]; if (v === undefined || v === '') return;
    const ok = judge(q.a, v); record(q.id, ok ? 'c' : 'w', v); setProg(progress()); setChecked(c => ({ ...c, [q.id]: true }));
  }
  useEffect(() => {
    const k = e => {
      if (test || unlock || e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
      else if (q && !q.locked && q.t !== 'NAT' && /^[a-d]$/i.test(e.key) && !checked[q.id]) { const L = e.key.toUpperCase(); setVal(v => ({ ...v, [q.id]: q.t === 'MSQ' ? ((v[q.id] || '').includes(L) ? (v[q.id] || '').replace(L, '') : [...((v[q.id] || '') + L)].sort().join('')) : L })); }
      else if (e.key === 'Enter') check();
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  if (err) return <div className="wrap" style={{ padding: 40 }}><div className="err">{err}</div></div>;
  if (!data) return <div className="wrap" style={{ padding: 60, display: 'grid', placeItems: 'center' }}><span className="spin" /></div>;
  const open = data.unlocked, total = items.length;
  const done = items.filter(x => prog[x.id]).length, right = items.filter(x => prog[x.id]?.r === 'c').length;
  if (test) return <Test sub={sub} items={items.filter(x => !x.locked && x.a?.k !== 'mta')} token={token} onExit={() => { setTest(false); setProg(progress()); }} />;
  const isChecked = q && (checked[q.id]);
  const prev = q && prog[q.id];

  return (<>
    <div className="wrap">
      <div className="ph">
        <div>
          <Link href="/#subjects" className="muted" style={{ textDecoration: 'none', fontSize: 14 }}>← All subjects</Link>
          <h1 className="display"><span className="dot" style={{ background: s.color, width: 16, height: 16, marginRight: 12, verticalAlign: 8 }} />{s.name}</h1>
          <div className="row" style={{ marginTop: 10 }}>
            {open ? <span className="chip ok">Unlocked · {left(data.exp)}</span>
              : wait ? <button className="chip wait" onClick={() => setUnlock(true)}><span className="spin" style={{ width: 12, height: 12, borderWidth: 2 }} />Waiting for approval</button>
                : <><span className="chip lock">{PREVIEW} free of {total}</span><button className="btn pri sm" onClick={() => setUnlock(true)}>Unlock all {total} · ₹{PRICE} for {DAYS} days</button></>}
            {open && <button className="btn ghost sm" onClick={() => setTest(true)}>Take a timed test</button>}
          </div>
          {data.explained > 0 && <div className="muted" style={{ fontSize: 13, marginTop: 10 }}>Step-by-step explanations ready for {data.explained === total ? `all ${total}` : `${data.explained} of ${total}`} questions{data.explained < total ? ', more added every day' : ''}.</div>}
        </div>
        <div className="stats">
          <div><b>{total}</b><span>questions</span></div>
          <div><b>{done}</b><span>attempted</span></div>
          <div><b>{done ? Math.round(right / done * 100) : 0}%</b><span>accuracy</span></div>
        </div>
      </div>

      <div className="filters">
        <select className="sel" aria-label="Year" value={f.y} onChange={e => setF({ ...f, y: e.target.value })}><option value="all">All years</option>{years.map(y => <option key={y} value={y}>GATE {y}</option>)}</select>
        <select className="sel" aria-label="Question type" value={f.t} onChange={e => setF({ ...f, t: e.target.value })}><option value="all">All types</option><option value="MCQ">MCQ</option><option value="MSQ">MSQ</option><option value="NAT">NAT</option></select>
        <select className="sel" aria-label="Marks" value={f.m} onChange={e => setF({ ...f, m: e.target.value })}><option value="all">1 & 2 marks</option><option value="1">1 mark</option><option value="2">2 marks</option></select>
        <select className="sel" aria-label="Status" value={f.st} onChange={e => setF({ ...f, st: e.target.value })}><option value="all">All questions</option><option value="new">Not attempted</option><option value="wrong">Got wrong</option><option value="bm">Bookmarked</option>{!open && <option value="free">Free questions</option>}</select>
        <span className="muted" style={{ fontSize: 14 }}>{list.length} shown</span>
      </div>

      {list.length === 0 ? <div className="box">No questions match these filters.</div> :
        <div className="lay">
          <section className="qcard" aria-live="polite">
            <div className="qhead">
              <span className="t">{label(q)}</span>
              <span className="chip">{q.t}</span><span className="chip">{q.m} mark{q.m > 1 ? 's' : ''}</span>
              {q.free && !open && <span className="chip lock">Free</span>}
              <span className="sp" />
              <span className="muted" style={{ fontSize: 13 }}>{Math.min(cur, list.length - 1) + 1} / {list.length}</span>
              {!q.locked && <button className={'iconbtn' + (bm[q.id] ? ' on' : '')} aria-label="Bookmark" onClick={() => { toggleBookmark(q.id); setBm(bookmarks()); }}><Bm on={bm[q.id]} /></button>}
            </div>
            {q.locked ? (
              <div className="locked">
                <div className="chip lock">Locked</div>
                <h3>{total - PREVIEW} more {s.short} questions</h3>
                <p className="muted" style={{ maxWidth: 440, margin: '0 auto 18px' }}>Unlock every {s.name} PYQ from {Math.min(...years)} to {Math.max(...years)} with official answers, filters and timed tests for {DAYS} days.</p>
                <button className="btn pri" onClick={() => setUnlock(true)}>{wait ? 'See my payment status' : `Unlock for ₹${PRICE}`}</button>
              </div>
            ) : (<>
              {Array.from({ length: q.img }, (_, i) => (
                <div className="paper" key={i} onClick={() => setZoom(`/api/img/${q.id}/${i + 1}?t=${encodeURIComponent(token || '')}`)}>
                  <img src={`/api/img/${q.id}/${i + 1}?t=${encodeURIComponent(token || '')}`} alt={`${label(q)} question${q.img > 1 ? `, part ${i + 1}` : ''}`} loading="eager" />
                </div>))}
              <div className="ans">
                {q.a.k === 'mta' && <div className="muted" style={{ fontSize: 14 }}>Note: the official key gave marks to all candidates for this question.</div>}
                <Answer q={q} value={val[q.id] ?? (isChecked ? prev?.v : '')} onChange={v => setVal(x => ({ ...x, [q.id]: v }))} checked={isChecked} disabled={isChecked} />
                {isChecked ? (
                  <div className={'verdict ' + (judge(q.a, val[q.id]) ? 'c' : 'w')}>
                    <div><b>{judge(q.a, val[q.id]) ? 'Correct ✓' : 'Not quite'}</b>Official answer: <b className="mono" style={{ display: 'inline' }}>{answerText(q.a)}</b>{q.a.o?.length > 1 || q.a.r?.length > 1 ? <span className="muted"> (the official key accepts any of these)</span> : null}</div>
                  </div>
                ) : prev && <div className="muted" style={{ fontSize: 13 }}>Last time you got this {prev.r === 'c' ? 'right' : 'wrong'}.</div>}
                {isChecked && <Explain q={q} value={val[q.id]} />}
                <div className="row">
                  <button className="btn ghost" onClick={() => go(-1)} disabled={cur === 0}>← Prev</button>
                  {isChecked ? <button className="btn ghost" onClick={() => { setChecked(c => ({ ...c, [q.id]: false })); setVal(v => ({ ...v, [q.id]: '' })); }}>Try again</button>
                    : <button className="btn pri" onClick={check} disabled={!val[q.id]}>Check answer</button>}
                  <button className="btn ghost" onClick={() => go(1)} disabled={cur >= list.length - 1} style={{ marginLeft: 'auto' }}>Next →</button>
                </div>
              </div>
            </>)}
          </section>

          <aside className="side">
            <div className="box">
              <h4>Questions</h4>
              <div className="palette">
                {list.map((x, i) => <button key={x.id} aria-label={`${label(x)}${x.locked ? ', locked' : ''}`} className={[prog[x.id]?.r, i === Math.min(cur, list.length - 1) && 'cur', x.locked && 'lk'].filter(Boolean).join(' ')} onClick={() => setCur(i)}>{i + 1}</button>)}
              </div>
              <div className="legend"><span><i style={{ background: 'rgba(61,220,132,.6)' }} />Right</span><span><i style={{ background: 'rgba(255,92,92,.6)' }} />Wrong</span><span><i style={{ background: 'rgba(255,255,255,.12)' }} />Not tried</span>{!open && <span><i style={{ background: '#FFD98A' }} />Locked</span>}</div>
            </div>
            <div className="box muted" style={{ fontSize: 13 }}>Keys: <b className="mono">A–D</b> choose · <b className="mono">Enter</b> check · <b className="mono">← →</b> move. Tap a question image to zoom.</div>
          </aside>
        </div>}
    </div>
    {unlock && <UnlockSheet sub={sub} count={total} onClose={() => { setUnlock(false); load(); }} onUnlocked={load} />}
    {zoom && <div className="zoom" onClick={() => setZoom(null)} role="dialog" aria-label="Zoomed question"><p className="hint">Scroll to read · tap anywhere to close</p><img src={zoom} alt="Zoomed question" /></div>}
    <Footer />
  </>);
}
