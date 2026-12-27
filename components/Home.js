'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SUBJECTS, SUB, ITEM, hrefOf, PRICE, DAYS, PREVIEW, GATE_DATE, YOUTUBE, AUTHOR } from '@/lib/subjects';
import { today } from '@/lib/plan';
import { tokens, orders, progress, syncOrders, left } from './local';
import { PaperGrid, PapersOffer } from './Papers';
import UnlockSheet from './UnlockSheet';
import { LOCKED, TAB } from '@/lib/papers';

export default function Home({ catalog, totals, ids }) {
  const [tok, setTok] = useState({}), [ord, setOrd] = useState([]), [prog, setProg] = useState({}), [days, setDays] = useState(null), [td, setTd] = useState(null), [unlockP, setUnlockP] = useState(false);
  useEffect(() => {
    const load = () => { setTok(tokens()); setOrd(orders()); setProg(progress()); };
    load(); syncOrders().then(load);
    setDays(Math.max(0, Math.ceil((new Date(GATE_DATE) - Date.now()) / 86400e3))); setTd(today());
    window.addEventListener('cg:update', load); return () => window.removeEventListener('cg:update', load);
  }, []);
  const cat = Object.fromEntries(catalog.map(c => [c.id, c]));
  const pending = ord.filter(o => o.status === 'pending');
  const open = Object.entries(tok);

  return (<>
    <header className="wrap hero">
      <div>
        <h1 className="display">Every GATE CSE PYQ.<br /><span className="y">Subject by subject.</span></h1>
        <p className="lead">All {totals.questions.toLocaleString('en-IN')} questions from {totals.papers} official GATE CS papers ({totals.from}–{totals.to}), shown exactly as they appeared in the exam and checked against the official answer keys.</p>
        <div className="ctas">
          <Link className="btn pri" href="#subjects">Pick a subject</Link>
          <a className="btn ghost" href={YOUTUBE} target="_blank" rel="noreferrer">Free 40-day series on YouTube</a>
        </div>
        <div className="facts">
          <div><b>₹{PRICE}</b><span>per subject</span></div>
          <div><b>{DAYS} days</b><span>full access</span></div>
          <div><b>{PREVIEW} free</b><span>questions in every subject</span></div>
        </div>
      </div>
      <aside className="ticket" aria-label="GATE 2027 countdown">
        <div className="lbl">GATE 2027 begins</div>
        <div className="sub">6 February 2027 · organised by IIT Madras</div>
        <div className="big" style={{ marginTop: 10 }}>{days ?? '–'}</div>
        <div className="lbl">days to go</div>
        <hr />
        <div className="today">
          {td ? <>
            <div className="sub">Today in the 40-day series · Day {td[0]}</div>
            <b>{td[2]}</b>
            {td[3] ? <Link className="btn ghost sm" href={`/practice/${td[3]}`}>Practise {SUB[td[3]].short} PYQs</Link> : <a className="btn ghost sm" href={YOUTUBE} target="_blank" rel="noreferrer">Watch on TechVibe24</a>}
          </> : <>
            <div className="sub">GATE CSE in 40 Days · TechVibe24</div>
            <b>One video every day, Mon 28 Dec → Fri 5 Feb. Practise the same subject here.</b>
            <a className="btn ghost sm" href={YOUTUBE} target="_blank" rel="noreferrer">Watch on YouTube</a>
          </>}
        </div>
      </aside>
    </header>

    <main className="wrap">
      {(open.length > 0 || pending.length > 0) && <div className="access" aria-label="Your access">
        {open.filter(([s]) => ITEM[s]).map(([s, t]) => <Link key={s} href={hrefOf(s)} className="chip ok" style={{ textDecoration: 'none' }}><span className="dot" style={{ background: ITEM[s].color }} />{ITEM[s].short} · {left(t.exp)}</Link>)}
        {pending.filter(o => ITEM[o.sub]).map(o => <span key={o.id} className="chip wait"><span className="spin" style={{ width: 12, height: 12, borderWidth: 2 }} />{ITEM[o.sub].short} · waiting for approval</span>)}
      </div>}

      <section className="sec" id="subjects">
        <h2>Pick a subject</h2>
        <p className="intro">Each square is one real GATE question. Green means you got it right, red means you got it wrong. Try {PREVIEW} questions free in every subject; unlock all of them for ₹{PRICE}.</p>
        <div className="grid">
          {SUBJECTS.map(s => {
            const c = cat[s.id], unlocked = !!tok[s.id], wait = pending.some(o => o.sub === s.id);
            const list = ids[s.id] || [];
            const done = list.filter(id => prog[id]).length, right = list.filter(id => prog[id]?.r === 'c').length;
            return (
              <Link key={s.id} href={`/practice/${s.id}`} className="card">
                <div className="top"><span className="dot" style={{ background: s.color, width: 12, height: 12 }} /><h3>{s.name}</h3></div>
                <p className="bl">{s.blurb}</p>
                <div className="pal" aria-hidden="true">{list.map((id, i) => <i key={id} className={prog[id]?.r || (i < 0 ? '' : '')} />)}</div>
                <div className="meta">
                  <span>{c.count} questions · {c.from}–{c.to}{done ? ` · ${right}/${done} right` : ''}</span>
                  {unlocked ? <span className="chip ok">Open · {left(tok[s.id].exp)}</span> : wait ? <span className="chip wait">Waiting</span> : <span className="chip lock">₹{PRICE}</span>}
                </div>
              </Link>);
          })}
        </div>
      </section>

      <section className="sec" id="papers">
        <h2>{TAB}</h2>
        <p className="intro">The full GATE CS papers of the last five years. Each paper opens as its sheet right here: every question with its answer, explanation and trick, category, subtopic, marks, negative marking and type.</p>
        <PapersOffer tok={tok.papers} wait={pending.some(o => o.sub === 'papers')} onUnlock={() => setUnlockP(true)} />
        <PaperGrid tok={tok.papers} wait={pending.some(o => o.sub === 'papers')} />
      </section>

      <section className="sec" id="how">
        <h2>How unlocking works</h2>
        <p className="intro">No login, no app download. Pay once with UPI and the whole subject, or all {LOCKED.length} locked papers, opens for {DAYS} days.</p>
        <div className="steps">
          <div className="step"><b>Pay ₹{PRICE} with UPI</b><p>Scan the QR on any subject, or on the papers, with Google Pay, PhonePe, Paytm or any UPI app. The amount is already filled in.</p></div>
          <div className="step"><b>Enter your UPI reference</b><p>Type the 12-digit UPI reference (UTR) from your payment app so your payment can be matched.</p></div>
          <div className="step"><b>Practise for {DAYS} days</b><p>Once the payment is confirmed, every question in that subject (or all {LOCKED.length} papers) opens on your device for {DAYS} days. Keep your Order ID to open it on another device.</p></div>
        </div>
      </section>

      <section className="sec">
        <div className="why">
          <div><h2 className="display">Why I made this</h2></div>
          <div>
            <p>GATE previous year questions are everywhere and nowhere. They sit in scattered PDFs, blurry screenshots and apps that cost more than many students can spend, and half the time you cannot tell whether the answer you are reading is even correct.</p>
            <p>So I built CrackGATE CSE: every GATE CSE question from {totals.from} to {totals.to}, exactly as it was printed in the exam, checked against the official answer keys released by the IITs, and sorted subject by subject so you can practise one topic until it stops scaring you.</p>
            <p>It costs ₹{PRICE} a subject, less than a cup of tea, because serious practice should not depend on how much money your family has. Pair it with my free GATE CSE in 40 Days series on YouTube: watch the day’s video, then come here and solve the real questions.</p>
            <p>If it helps you, share it with one friend who is preparing. That is all I ask.</p>
            <div className="sig">P Om Shiva<span>M.Tech CSE (2nd year), Pondicherry University · TechVibe24</span></div>
          </div>
        </div>
      </section>
    </main>
    <Footer />
    {unlockP && <UnlockSheet sub="papers" count={LOCKED.length} onClose={() => setUnlockP(false)} onUnlocked={() => {}} />}
  </>);
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div>© 2026 P Om Shiva. All rights reserved. Made by {AUTHOR}.<br />Copying this app, its design or its question bank without written permission is not allowed.</div>
        <div style={{ maxWidth: 520 }}>Questions are reproduced from the official GATE CS question papers set by IISc and the IITs; answers follow the official final answer keys. CrackGATE CSE is an independent practice tool and is not affiliated with GATE, IISc or any IIT.</div>
      </div>
    </footer>
  );
}
