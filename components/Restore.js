'use client';
import { useState } from 'react';
import { saveOrder, saveToken, left } from './local';
import { ITEM } from '@/lib/subjects';

// Open a paid subject (or the 5-year papers) on another phone or browser using the Order ID.
export default function Restore({ onClose }) {
  const [id, setId] = useState(''), [msg, setMsg] = useState(null), [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await fetch(`/api/order/${id.trim().toUpperCase()}`, { cache: 'no-store' }); const s = await r.json();
      if (!r.ok) throw new Error(s.error || 'Could not find that order.');
      saveOrder({ id: s.id, sub: s.sub, status: s.status, createdAt: s.createdAt, exp: s.exp, note: s.note });
      if (s.token) { saveToken(s.sub, s.token, s.exp, s.id); setMsg({ ok: true, t: `${ITEM[s.sub]?.name || 'Your access'} is open on this device (${left(s.exp)}).` }); }
      else setMsg({ ok: s.status === 'pending', t: s.status === 'pending' ? 'This order is still waiting for approval. It will open here automatically once approved.' : s.status === 'expired' ? 'This order\u2019s 4 days are over.' : `This order was not approved${s.note ? `: ${s.note}` : '.'}` });
    } catch (err) { setMsg({ ok: false, t: err.message }); }
    setBusy(false);
  }
  return (
    <div className="scrim" onClick={e => e.target === e.currentTarget && onClose()}>
      <form className="sheet" onSubmit={go}>
        <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
        <h3>Restore access</h3>
        <p className="muted" style={{ marginTop: 4 }}>Paid on another phone or cleared your browser? Enter the Order ID you got after paying.</p>
        <label className="field"><span>Order ID</span>
          <input className="input mono" value={id} onChange={e => setId(e.target.value)} placeholder="CG7KQ2M9AB" maxLength={10} autoFocus /></label>
        {msg && <div className={msg.ok ? 'okbox' : 'err'}>{msg.t}</div>}
        <button className="btn pri" style={{ width: '100%', marginTop: 8 }} disabled={busy || id.trim().length < 10}>{busy ? <span className="spin" /> : 'Restore'}</button>
      </form>
    </div>
  );
}
