'use client';
// Shows a paper's Excel file as it is: same sheets, cells, widths, heights, colours, borders and pictures.
// It is only drawn in the page. There is no download, and the server sends nothing for a locked paper.
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRICE, DAYS } from '@/lib/subjects';
import { LOCKED } from '@/lib/papers';
import { tokens, syncOrders, orders, left } from './local';
import UnlockSheet from './UnlockSheet';
import { Footer } from './Home';

const RH = 22, CW = 46;   // height of the A, B, C… row and width of the 1, 2, 3… column (like Excel)
const colName = c => { let s = ''; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
const K = (r, c) => r * 1000 + c;
const thicker = (a, b) => (!a ? b : !b ? a : b[0] > a[0] ? b : a);
const line = x => (x ? `${x[0]}px ${x[2]} ${x[1]}` : undefined);
const sum = (a, i, j) => { let t = 0; for (let k = i; k < j; k++) t += a[k] || 0; return t; };

function Grid({ sh, token, zoom, box }) {
  const cells = useMemo(() => new Map(sh.cells.map(([r, c, v, s]) => [K(r, c), [v, s]])), [sh]);
  const { top, covered } = useMemo(() => {
    const top = new Map(), covered = new Set();
    for (const [r1, c1, r2, c2] of sh.merges) { top.set(K(r1, c1), [r2 - r1 + 1, c2 - c1 + 1]); for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (r !== r1 || c !== c1) covered.add(K(r, c)); }
    return { top, covered };
  }, [sh]);
  const pics = useMemo(() => { const m = new Map(); for (const p of sh.imgs) { const k = K(p.r, p.c); m.set(k, [...(m.get(k) || []), p]); } return m; }, [sh]);
  const st = (r, c) => { const x = cells.get(K(r, c)); return x && x[1] != null ? sh.styles[x[1]] : null; };

  // Frozen panes from the file, as long as they leave room to scroll on this screen.
  let fr = sh.fr, fc = sh.fc;
  while (fr > 0 && (RH + sum(sh.rows, 0, fr)) * zoom > box.h * 0.38) fr--;
  while (fc > 0 && (CW + sum(sh.cols, 0, fc)) * zoom > box.w * 0.6) fc--;
  const topOf = r => RH + sum(sh.rows, 0, r - 1), leftOf = c => CW + sum(sh.cols, 0, c - 1);

  const rows = [];
  for (let r = 1; r <= sh.rows.length; r++) {
    const tds = [];
    const fzr = r <= fr;
    tds.push(<th key={0} className="xr" style={fzr ? { top: topOf(r), zIndex: 6 } : undefined}>{r}</th>);
    for (let c = 1; c <= sh.cols.length; c++) {
      const k = K(r, c);
      if (covered.has(k)) continue;
      const [rs, cs] = top.get(k) || [1, 1];
      const s = st(r, c) || {}, v = cells.get(k)?.[0];
      const w = sum(sh.cols, c - 1, c - 1 + cs), h = sum(sh.rows, r - 1, r - 1 + rs);
      const R = thicker(s.R, st(r, c + cs)?.L), B = thicker(s.B, st(r + rs, c)?.T);
      const num = typeof v === 'number';
      const fzc = c <= fc;
      const tdStyle = { position: fzr || fzc ? 'sticky' : 'relative', top: fzr ? topOf(r) : undefined, left: fzc ? leftOf(c) : undefined, zIndex: fzr && fzc ? 4 : fzr ? 3 : fzc ? 2 : undefined, background: s.bg || '#fff' };
      const inner = {
        width: w, height: h, borderRight: line(R) || (sh.grid ? '1px solid #E1E1E1' : undefined), borderBottom: line(B) || (sh.grid ? '1px solid #E1E1E1' : undefined),
        borderLeft: c === 1 ? line(s.L) : undefined, borderTop: r === 1 ? line(s.T) : undefined,
        justifyContent: s.v === 'top' ? 'flex-start' : s.v === 'center' || s.v === 'centerContinuous' ? 'center' : 'flex-end',
        textAlign: s.h === 'center' || s.h === 'centerContinuous' ? 'center' : s.h === 'right' ? 'right' : s.h === 'left' ? 'left' : s.h === 'justify' ? 'justify' : num ? 'right' : 'left',
        fontFamily: `${s.f ? `"${s.f}", ` : ''}Calibri, Carlito, Arial, sans-serif`, fontSize: `${s.z || 11}pt`, fontWeight: s.b ? 700 : 400, fontStyle: s.i ? 'italic' : undefined,
        textDecoration: s.u ? 'underline' : undefined, color: s.k || '#000', whiteSpace: s.w ? 'pre-wrap' : 'pre',
      };
      tds.push(
        <td key={c} colSpan={cs > 1 ? cs : undefined} rowSpan={rs > 1 ? rs : undefined} style={tdStyle}>
          <div className="xin" style={inner}>{v ?? ''}</div>
          {(pics.get(k) || []).map(p => <img key={p.id} className="ximg" src={`/api/simg/${p.id}${token ? `?t=${encodeURIComponent(token)}` : ''}`} alt="" draggable={false} loading="lazy" style={{ left: p.x, top: p.y, width: p.w, height: p.h }} />)}
        </td>);
    }
    rows.push(<tr key={r} style={{ height: sh.rows[r - 1] }}>{tds}</tr>);
  }
  return (
    <table className="xt" style={{ zoom }}>
      <colgroup><col style={{ width: CW }} />{sh.cols.map((w, i) => <col key={i} style={{ width: w }} />)}</colgroup>
      <thead><tr style={{ height: RH }}><th className="xc0" />{sh.cols.map((w, i) => <th key={i} className="xc" style={i < fc ? { left: leftOf(i + 1), zIndex: 8 } : undefined}>{w ? colName(i + 1) : ''}</th>)}</tr></thead>
      <tbody>{rows}</tbody>
    </table>);
}

export default function SheetView({ paper }) {
  const [data, setData] = useState(null), [token, setToken] = useState(null), [err, setErr] = useState(null);
  const [tab, setTab] = useState(0), [zoom, setZoom] = useState(1), [box, setBox] = useState({ w: 1200, h: 700 });
  const [unlock, setUnlock] = useState(false), [wait, setWait] = useState(false);
  const ref = useRef(null);

  const load = useCallback(async () => {
    await syncOrders();
    const t = paper.free ? null : (tokens().papers?.token || null); setToken(t);
    setWait(orders().some(o => o.sub === 'papers' && o.status === 'pending'));
    try {
      const r = await fetch('/api/sheet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paper: paper.slug, token: t }), cache: 'no-store' });
      if (!r.ok) throw new Error('Could not open this paper. Please refresh the page.'); setData(await r.json());
    } catch (e) { setErr(e.message); }
  }, [paper.slug, paper.free]);
  useEffect(() => { load(); const u = () => load(); window.addEventListener('cg:update', u); return () => window.removeEventListener('cg:update', u); }, [load]);
  useEffect(() => { setZoom(window.innerWidth < 700 ? 0.5 : window.innerWidth < 1100 ? 0.8 : 1); }, []);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current); return () => ro.disconnect();
  }, [data?.unlocked]);

  if (err) return <div className="wrap" style={{ padding: 40 }}><div className="err">{err}</div></div>;
  if (!data) return <div className="wrap" style={{ padding: 60, display: 'grid', placeItems: 'center' }}><span className="spin" /></div>;
  const open = data.unlocked;
  const sheet = unlock && <UnlockSheet sub="papers" count={LOCKED.length} onClose={() => setUnlock(false)} onUnlocked={load} />;
  const z = d => setZoom(x => Math.min(1.5, Math.max(0.3, Math.round((x + d) * 10) / 10)));

  return (<>
    <div className="wrap">
      <div className="ph">
        <div>
          <Link href="/papers" className="muted" style={{ textDecoration: 'none', fontSize: 14 }}>← All papers</Link>
          <h1 className="display">{paper.name}</h1>
          <div className="muted" style={{ marginTop: 6 }}>Conducted by {paper.by} on {paper.date}</div>
        </div>
        <div className="row">
          {paper.free ? <span className="chip ok">Free paper</span>
            : open ? <span className="chip ok">Unlocked · {left(data.exp)}</span>
              : wait ? <button className="chip wait" onClick={() => setUnlock(true)}><span className="spin" style={{ width: 12, height: 12, borderWidth: 2 }} />Waiting for approval</button>
                : <><span className="chip lock">Locked</span><button className="btn pri sm" onClick={() => setUnlock(true)}>Unlock all {LOCKED.length} papers · ₹{PRICE} for {DAYS} days</button></>}
        </div>
      </div>
      {!open && <section className="qcard" style={{ marginTop: 18 }}>
        <div className="locked">
          <div className="chip lock">Locked</div>
          <h3>{wait ? 'Your payment is being checked' : `Open ${paper.name} and 6 more papers`}</h3>
          <p className="muted" style={{ maxWidth: 460, margin: '0 auto 18px' }}>{wait ? 'This paper opens here by itself once your payment is approved.' : `One payment of ₹${PRICE} opens all ${LOCKED.length} locked papers (2026 CS2 to 2022) for ${DAYS} days.`}</p>
          <button className="btn pri" onClick={() => setUnlock(true)}>{wait ? 'See my payment status' : `Unlock for ₹${PRICE}`}</button>
          <div style={{ marginTop: 16 }}><Link href="/papers/2026-cs1" className="muted" style={{ fontSize: 14 }}>Open GATE CS 2026 CS1 first. It is free.</Link></div>
        </div>
      </section>}
    </div>
    {open && <div className="xbook">
      <div className="xbar">
        <span className="xlogo" aria-hidden="true">X</span><b>{data.file}</b>
        <span style={{ flex: 1 }} />
        <button onClick={() => z(-0.1)} aria-label="Zoom out">−</button><span className="xz">{Math.round(zoom * 100)}%</span><button onClick={() => z(0.1)} aria-label="Zoom in">+</button>
      </div>
      <div className="xwrap" ref={ref} onContextMenu={e => e.preventDefault()} onDragStart={e => e.preventDefault()}>
        <Grid key={tab} sh={data.sheets[tab]} token={token} zoom={zoom} box={box} />
      </div>
      <div className="xtabs" role="tablist">{data.sheets.map((s, i) => <button key={s.name} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{s.name}</button>)}</div>
    </div>}
    <Footer />{sheet}
  </>);
}
