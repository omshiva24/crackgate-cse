'use client';
import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ITEM, PRICE, DAYS, UPI } from '@/lib/subjects';
import { saveOrder, saveToken, syncOrders, orders, left } from './local';

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function refFor(sub) {
  const k = `cg:ref:${sub}`;
  let r = sessionStorage.getItem(k);
  if (!r) { const a = crypto.getRandomValues(new Uint8Array(6)); r = Array.from(a, b => ALPHA[b % ALPHA.length]).join(''); sessionStorage.setItem(k, r); }
  return r;
}

export default function UnlockSheet({ sub, count, onClose, onUnlocked }) {
  const s = ITEM[sub], papers = sub === 'papers';
  const title = papers ? `Unlock all ${count} locked papers` : `Unlock ${s.name}`;
  const existing = useMemo(() => orders().find(o => o.sub === sub && o.status === 'pending'), [sub]);
  const [step, setStep] = useState(existing ? 3 : 1);
  const [ref, setRef] = useState(''), [qr, setQr] = useState('');
  const [utr, setUtr] = useState(''), [name, setName] = useState(''), [phone, setPhone] = useState('');
  const [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(existing || null), [copied, setCopied] = useState('');

  const uri = ref && `upi://pay?pa=${UPI.pa}&pn=${encodeURIComponent(UPI.pn)}&am=${PRICE}.00&cu=INR&tn=${encodeURIComponent(`CrackGATE ${s.note || s.short} ${ref}`)}`;
  useEffect(() => { setRef(refFor(sub)); }, [sub]);
  useEffect(() => { if (uri) QRCode.toDataURL(uri, { margin: 1, width: 400, color: { dark: '#0B1029', light: '#FFFFFF' } }).then(setQr); }, [uri]);

  // While waiting, check the order every 25 seconds (and whenever the tab comes back).
  useEffect(() => {
    if (step !== 3 || !order) return;
    let stop = false;
    const tick = async () => {
      const list = await syncOrders(); const o = list.find(x => x.id === order.id);
      if (!stop && o) { setOrder({ ...o }); if (o.status === 'approved') onUnlocked?.(); }
    };
    tick(); const iv = setInterval(() => document.visibilityState === 'visible' && tick(), 25000);
    const vis = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', vis);
    return () => { stop = true; clearInterval(iv); document.removeEventListener('visibilitychange', vis); };
  }, [step, order?.id]);

  const copy = (t, k) => { navigator.clipboard?.writeText(t); setCopied(k); setTimeout(() => setCopied(''), 1500); };
  async function submit(e) {
    e.preventDefault(); setErr(null); setBusy(true);
    try {
      const r = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub, utr, name, phone, ref }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
      const o = { id: d.id, sub, status: 'pending', createdAt: d.createdAt }; saveOrder(o); setOrder(o); setStep(3);
      sessionStorage.removeItem(`cg:ref:${sub}`);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }

  return (
    <div className="scrim" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <h3>{title}</h3>
        <div className="muted" style={{ fontSize: 14 }}>{papers ? `GATE CS 2022–2026 papers with answers, explanations and tricks` : `All ${count} PYQs · official answers`} · ₹{PRICE} for {DAYS} days</div>
        <div className="tabs3" aria-hidden="true"><span className={step >= 1 ? 'on' : ''} /><span className={step >= 2 ? 'on' : ''} /><span className={step >= 3 ? 'on' : ''} /></div>

        {step === 1 && <>
          <b style={{ fontSize: 17 }}>Pay ₹{PRICE} with any UPI app</b>
          <div className="qrbox">
            {qr ? <img src={qr} alt={`UPI QR code to pay ₹${PRICE} to ${UPI.pn}`} /> : <div style={{ width: 200, height: 200 }} />}
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="muted" style={{ fontSize: 14 }}>Scan with Google Pay, PhonePe, Paytm or any UPI app. The amount and note are filled in for you.</div>
              <div className="upi"><span>{UPI.pa}</span><button className="btn ghost sm" onClick={() => copy(UPI.pa, 'upi')}>{copied === 'upi' ? 'Copied' : 'Copy'}</button></div>
              <div className="muted" style={{ fontSize: 13 }}>Paying to <b style={{ color: 'var(--text)' }}>{UPI.pn}</b> · note <b className="mono" style={{ color: 'var(--yel)' }}>{ref}</b></div>
              <a className="btn ghost sm" href={uri || '#'}>Open UPI app on this phone</a>
            </div>
          </div>
          <button className="btn pri" style={{ width: '100%' }} onClick={() => setStep(2)}>I have paid ₹{PRICE}</button>
        </>}

        {step === 2 && <form onSubmit={submit}>
          <b style={{ fontSize: 17 }}>Tell us which payment is yours</b>
          <label className="field"><span>UPI reference number (UTR)</span>
            <input className="input mono" inputMode="numeric" value={utr} onChange={e => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="12-digit number" autoFocus />
            <small>Open the payment in your UPI app. Google Pay calls it “UPI transaction ID”, PhonePe “UTR”, Paytm “UPI Ref. No.”</small></label>
          <label className="field"><span>Your name (as in your UPI app)</span>
            <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={50} placeholder="e.g. Priya S" /></label>
          <label className="field"><span>Phone (optional)</span>
            <input className="input" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Only to contact you if the payment can't be found" /></label>
          {err && <div className="err">{err}</div>}
          <div className="row" style={{ marginTop: 6 }}>
            <button type="button" className="btn ghost" onClick={() => setStep(1)}>Back</button>
            <button className="btn pri" style={{ flex: 1 }} disabled={busy || utr.length !== 12 || name.trim().length < 2}>{busy ? <span className="spin" /> : 'Submit for approval'}</button>
          </div>
        </form>}

        {step === 3 && order && <>
          {order.status === 'approved' ? (
            <div className="okbox"><b style={{ fontSize: 18, color: '#fff' }}>Unlocked ✓</b><div style={{ marginTop: 4 }}>{s.name} is open: {left(order.exp)}.</div>
              <button className="btn pri" style={{ width: '100%', marginTop: 14 }} onClick={onClose}>{papers ? 'Open the papers' : 'Start practising'}</button></div>
          ) : order.status === 'rejected' ? (
            <div className="err"><b>Payment could not be confirmed.</b><div>{order.note || 'The payment was not found.'} If you paid, check the 12-digit UPI reference and submit again.</div>
              <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => { setStep(1); setOrder(null); }}>Try again</button></div>
          ) : (
            <div>
              <div className="row"><span className="spin" /><b style={{ fontSize: 17 }}>Waiting for approval</b></div>
              <p className="muted" style={{ fontSize: 14.5 }}>P Om Shiva checks each payment by hand and approves it. Your {DAYS} days start when it is approved. This page updates by itself, and you can close it.</p>
              <div className="upi"><span>Order ID: <b style={{ color: 'var(--yel)' }}>{order.id}</b></span><button className="btn ghost sm" onClick={() => copy(order.id, 'id')}>{copied === 'id' ? 'Copied' : 'Copy'}</button></div>
              <p className="muted" style={{ fontSize: 13 }}>Keep this ID. It opens what you paid for on another device through “Restore access”.</p>
            </div>
          )}
        </>}
      </div>
    </div>
  );
}
