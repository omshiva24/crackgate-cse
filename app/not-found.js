import Link from 'next/link';
export default function NotFound() {
  return <div className="wrap" style={{ padding: '80px 22px', textAlign: 'center' }}><h1 className="display" style={{ fontSize: 64 }}>Page not found</h1><Link className="btn pri" href="/">Go to subjects</Link></div>;
}
