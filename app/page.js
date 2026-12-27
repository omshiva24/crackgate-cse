import Home from '@/components/Home';
import { catalog, totals, questionsOf } from '@/lib/bank';
import { SUBJECTS } from '@/lib/subjects';

export default function Page() {
  const ids = Object.fromEntries(SUBJECTS.map(s => [s.id, questionsOf(s.id).map(q => q.id)]));
  return <Home catalog={catalog()} totals={totals} ids={ids} />;
}
