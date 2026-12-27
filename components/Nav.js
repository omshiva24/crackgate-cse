'use client';
import Link from 'next/link';
import { useState } from 'react';
import Restore from './Restore';

export default function Nav() {
  const [restore, setRestore] = useState(false);
  return (
    <nav className="nav">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="CrackGATE CSE home"><span className="logo">CG</span><b>Crack<span>GATE</span> CSE</b></Link>
        <span className="sp" />
        <Link className="l hide-s" href="/#subjects">Subjects</Link>
        <Link className="l hide-s" href="/#how">How unlocking works</Link>
        <button className="l" onClick={() => setRestore(true)}>Restore access</button>
      </div>
      {restore && <Restore onClose={() => setRestore(false)} />}
    </nav>
  );
}
