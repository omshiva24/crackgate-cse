import { SUBJECTS } from '@/lib/subjects';
import { PAPERS } from '@/lib/papers';
export default function sitemap() { const b = 'https://crackgate-cse.vercel.app'; return [{ url: b, priority: 1 }, ...SUBJECTS.map(s => ({ url: `${b}/practice/${s.id}`, priority: 0.8 })), { url: `${b}/papers`, priority: 0.9 }, ...PAPERS.map(p => ({ url: `${b}/papers/${p.slug}`, priority: 0.7 }))]; }
