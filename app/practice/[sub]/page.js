import { notFound } from 'next/navigation';
import Practice from '@/components/Practice';
import { SUB, SUBJECTS } from '@/lib/subjects';

export function generateStaticParams() { return SUBJECTS.map(s => ({ sub: s.id })); }
export async function generateMetadata({ params }) {
  const { sub } = await params; const s = SUB[sub];
  return s ? { title: `${s.name} GATE CSE PYQs · CrackGATE CSE`, description: `Practise every ${s.name} question from GATE CSE 2016–2026 with official answers.` } : {};
}
export default async function Page({ params }) {
  const { sub } = await params;
  if (!SUB[sub]) notFound();
  return <Practice sub={sub} />;
}
