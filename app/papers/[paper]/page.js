import { notFound } from 'next/navigation';
import SheetView from '@/components/SheetView';
import { PAPERS, PAPER } from '@/lib/papers';

export function generateStaticParams() { return PAPERS.map(p => ({ paper: p.slug })); }
export async function generateMetadata({ params }) {
  const { paper } = await params; const p = PAPER[paper];
  return p ? { title: `${p.name} paper · CrackGATE CSE`, description: `${p.name} (conducted by ${p.by} on ${p.date}): all questions with answer, explanation and trick.${p.free ? ' Free.' : ''}` } : {};
}
export default async function Page({ params }) {
  const { paper } = await params; const p = PAPER[paper];
  if (!p) notFound();
  return <SheetView paper={p} />;
}
