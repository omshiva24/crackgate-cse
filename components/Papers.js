'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PAPERS, LOCKED, TAB } from '@/lib/papers';
import { PRICE, DAYS } from '@/lib/subjects';
import { tokens, orders, syncOrders, left } from './local';
import UnlockSheet from './UnlockSheet';
import { Footer } from './Home';

// What the student has on this device: papers access and a waiting order.
export function usePapersAccess() {
  const [st, setSt] = useState({ tok: null, wait: false, ready: false });
  useEffect(() => {
    const load = () => setSt({ tok: tokens().papers || null, wait: orders().some(o => o.sub === 'papers' && o.status === 'pending'), ready: true });
    load(); syncOrders().then(load);
    window.addEventListener('cg:update', load); return () => window.removeEventListener('cg:update', load);
  }, []);
  return st;
}

// The 8 papers as cards, newest first. Used on the home page and on /papers.
export function PaperGrid({ tok, wait }) {
  return (
    <div className="grid pgrid">
      {PAPERS.map(p => {
        return (
          <Link key={p.id} href={`/papers/${p.slug}`} className="card pcard">
            <div className="top">
              <span className="yr">{p.year}</span>{p.set && <span className="set">{p.set}</span>}
              <span style={{ flex: 1 }} />
              {p.free ? <span className="chip ok">Free</span> : tok ? <span className="chip ok">Open</span> : wait ? <span className="chip wait">Waiting</span> : <span className="chip lock">Locked</span>}
            </div>
            <p className="bl">Conducted by {p.by} on {p.date}</p>
            <div className="meta"><span>65 questions · 100 marks</span><span className="popen">Open paper</span></div>
          </Link>);
      })}
    </div>
  );
}

// The one offer: a single payment opens the 7 locked papers.
export function PapersOffer({ tok, wait, onUnlock }) {
  return (
    <div className="poffer">
      <div>
        <b>{tok ? `All ${LOCKED.length} locked papers are open on this device` : `One payment opens all ${LOCKED.length} locked papers`}</b>
        <p>{tok ? `Your access ends in ${left(tok.exp).replace(' left', '')}. Keep your Order ID to open the papers on another device through “Restore access”.`
          : `GATE CS 2026 CS1 is free for everyone. ₹${PRICE} opens 2026 CS2, 2025 CS1 and CS2, 2024 CS1 and CS2, 2023 and 2022 for ${DAYS} days`}</p>
      </div>
      {!tok && <button className="btn pri" onClick={onUnlock}>{wait ? 'See my payment status' : `Unlock all ${LOCKED.length} papers · ₹${PRICE} for ${DAYS} days`}</button>}
    </div>
  );
}

export default function Papers() {
  const { tok, wait } = usePapersAccess();
  const [unlock, setUnlock] = useState(false);
  return (<>
    <main className="wrap">
      <div className="ph" style={{ display: 'block' }}>
        <Link href="/" className="muted" style={{ textDecoration: 'none', fontSize: 14 }}>← Home</Link>
        <h1 className="display">{TAB}</h1>
        <p className="muted" style={{ maxWidth: '44em', margin: '8px 0 0' }}>The full GATE CS papers of the last five years. Each paper opens as its sheet right here: every question with its answer, explanation and trick, category, subtopic, marks, negative marking and type.</p>
      </div>
      <PapersOffer tok={tok} wait={wait} onUnlock={() => setUnlock(true)} />
      <PaperGrid tok={tok} wait={wait} />
      <p className="muted" style={{ fontSize: 13.5, marginTop: 18 }}>Papers open only in your browser on this site. There is nothing to download.</p>
    </main>
    <Footer />
    {unlock && <UnlockSheet sub="papers" count={LOCKED.length} onClose={() => setUnlock(false)} onUnlocked={() => {}} />}
  </>);
}
