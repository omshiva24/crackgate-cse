import { SUBJECTS } from '@/lib/subjects';
export default function sitemap() { const b = 'https://crackgate-cse.vercel.app'; return [{ url: b, priority: 1 }, ...SUBJECTS.map(s => ({ url: `${b}/practice/${s.id}`, priority: 0.8 }))]; }
