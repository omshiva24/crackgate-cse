'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Restore from './Restore';

export default function Nav() {
  const [restore, setRestore] = useState(false);
  const onPapers = (usePathname() || '').startsWith('/papers');
  return (
    <nav className="nav">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="CrackGATE CSE home"><span className="logo">CG</span><b>Crack<span>GATE</span> CSE</b></Link>
        <span className="sp" />
        <Link className="l hide-s" href="/#subjects">Subjects</Link>
        <Link className={'l' + (onPapers ? ' on' : '')} href="/papers" aria-current={onPapers ? 'page' : undefined}><span className="lab-l">Latest 5 Years Papers (2022–2026)</span><span className="lab-t">Latest 5 Years Papers</span><span className="lab-s">Papers</span></Link>
        <Link className="l hide-s hide-t" href="/#how">How unlocking works</Link>
        <button className="l" onClick={() => setRestore(true)}>Restore access</button>
      </div>
      {restore && <Restore onClose={() => setRestore(false)} />}
    </nav>
  );
}
