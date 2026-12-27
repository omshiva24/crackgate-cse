'use client';
import { useCallback, useEffect, useState } from 'react';
import { ITEM, PRICE } from '@/lib/subjects';
import { ago } from './local';

export default function Admin() {
  const [tok, setTok] = useState(null), [pw, setPw] = useState(''), [err, setErr] = useState(null);
  const [data, setData] = useState(null), [busy, setBusy] = useState(''), [loading, setLoading] = useState(false);
  useEffect(() => { setTok(sessionStorage.getItem('cg:adm')); }, []);

  const load = useCallback(async () => {
    if (!tok) return; setLoading(true);
    const r = await fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${tok}` }, cache: 'no-store' });
    if (r.status === 401) { sessionStorage.removeItem('cg:adm'); setTok(null); setLoading(false); return; }
    const d = await r.json(); if (r.ok) setData(d); else setErr(d.error); setLoading(false);
  }, [tok]);
  useEffect(() => { load(); const iv = setInterval(() => document.visibilityState === 'visible' && load(), 30000); return () => clearInterval(iv); }, [load]);

  async function login(e) {
    e.preventDefault(); setErr(null);
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    const d = await r.json(); if (!r.ok) return setErr(d.error);
    sessionStorage.setItem('cg:adm', d.token); setTok(d.token); setPw('');
  }
  async function decide(id, decision) {
    let note;
    if (decision === 'reject') { note = window.prompt('Reason shown to the student:', 'Payment with this UPI reference was not found.'); if (note === null) return; }
    if (decision === 'delete' && !window.confirm('Delete this order completely? Use this only for spam or test orders.')) return;
    setBusy(id);
    const r = await fetch('/api/admin/decide', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` }, body: JSON.stringify({ id, decision, note }) });
    const d = await r.json(); if (!r.ok) setErr(d.error); setBusy(''); load();
  }

  if (!tok) return (
    <div className="wrap" style={{ maxWidth: 440, padding: '60px 22px' }}>
      <form className="box" onSubmit={login} style={{ padding: 24 }}>
        <h1 className="display" style={{ fontSize: 40, margin: '0 0 6px' }}>Admin</h1>
        <p className="muted" style={{ marginTop: 0 }}>Approve student payments for CrackGATE CSE.</p>
        <label className="field"><span>Password</span><input className="input" type="password" value={pw} onChange={e => setPw(e.target.value)} autoFocus /></label>
        {err && <div className="err">{err}</div>}
        <button className="btn pri" style={{ width: '100%' }} disabled={!pw}>Log in</button>
      </form>
    </div>);

  const approved = (data?.recent || []).filter(o => o.status === 'approved');
  return (
    <div className="wrap" style={{ padding: '26px 22px 60px' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="display" style={{ fontSize: 46, margin: 0 }}>Payments</h1>
        <div className="row">{loading && <span className="spin" />}<button className="btn ghost sm" onClick={load}>Refresh</button><button className="btn ghost sm" onClick={() => { sessionStorage.removeItem('cg:adm'); setTok(null); }}>Log out</button></div>
      </div>
      {err && <div className="err">{err}</div>}
      <div className="score">
        <div><b className="y">{data?.pending.length ?? '–'}</b><span>waiting for you</span></div>
        <div><b>{approved.length}</b><span>approved (recent)</span></div>
        <div><b>₹{approved.reduce((a, o) => a + (o.amount || PRICE), 0)}</b><span>approved amount (recent)</span></div>
        <div><b>{data?.total ?? '–'}</b><span>orders in total</span></div>
      </div>
      <p className="muted" style={{ fontSize: 14 }}>For each order, open Google Pay (or your bank app), find a ₹{PRICE} payment with the same UPI reference number (or the note shown), then tap Approve. Access lasts 4 days from approval.</p>

      <h2 style={{ margin: '24px 0 12px' }}>Waiting ({data?.pending.length || 0})</h2>
      {data && data.pending.length === 0 && <div className="box muted">Nothing waiting. New orders appear here automatically.</div>}
      <div className="grid">
        {data?.pending.map(o => (
          <div key={o.id} className="ocard">
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="chip"><span className="dot" style={{ background: ITEM[o.sub]?.color }} />{ITEM[o.sub]?.short}</span><span className="muted" style={{ fontSize: 13 }}>{ago(o.createdAt)}</span></div>
            <div><div className="muted" style={{ fontSize: 12 }}>UPI reference (UTR)</div><div className="utr">{o.utr}</div></div>
            <div style={{ fontSize: 14 }}><b>{o.name}</b>{o.phone && <> · <a href={`tel:${o.phone}`}>{o.phone}</a></>}<br /><span className="muted">₹{o.amount} · note <b className="mono">{o.ref || '–'}</b> · {o.id}</span></div>
            <div className="row"><button className="btn green sm" style={{ flex: 1 }} disabled={busy === o.id} onClick={() => decide(o.id, 'approve')}>Approve</button><button className="btn ghost sm" disabled={busy === o.id} onClick={() => decide(o.id, 'reject')}>Reject</button><button className="btn ghost sm" disabled={busy === o.id} onClick={() => decide(o.id, 'delete')} title="Delete spam or test order">Delete</button></div>
          </div>))}
      </div>

      <h2 style={{ margin: '34px 0 12px' }}>Recent decisions</h2>
      <div className="box" style={{ overflowX: 'auto' }}>
        <table className="t"><thead><tr><th>When</th><th>Subject</th><th>Name</th><th>UTR</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>{(data?.recent || []).map(o => <tr key={o.id}><td>{ago(o.decidedAt || o.createdAt)}</td><td>{ITEM[o.sub]?.short}</td><td>{o.name}</td><td className="mono">{o.utr}</td><td className="mono">{o.id}</td>
            <td>{o.status === 'approved' ? <span className="chip ok">approved</span> : <span className="chip" style={{ color: '#FF9A9A' }}>{o.status}</span>}</td>
            <td><button className="btn ghost sm" disabled={busy === o.id} onClick={() => decide(o.id, 'delete')} aria-label={`Delete order ${o.id}`}>Delete</button></td></tr>)}</tbody></table>
        {data && !data.recent.length && <div className="muted">No decisions yet.</div>}
      </div>
    </div>);
}
