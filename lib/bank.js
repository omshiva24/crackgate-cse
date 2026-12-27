// Public question list (no answers, no images). Answers and images are decrypted in lib/vault.js.
import bank from '../data/meta.json';
import { PREVIEW, SUBJECTS } from './subjects';

const Q = bank.questions;
export const byId = new Map(Q.map(q => [q.id, q]));
const BY_SUB = {};
for (const q of Q) (BY_SUB[q.sub] ||= []).push(q);

// Free preview: the newest questions of the subject, trying to show each question type once.
const FREE = {};
for (const s of SUBJECTS) {
  const list = BY_SUB[s.id] || [], pick = [];
  for (const t of ['MCQ', 'NAT', 'MSQ']) { const q = list.find(x => x.t === t && !pick.includes(x)); if (q && pick.length < PREVIEW) pick.push(q); }
  for (const q of list) { if (pick.length >= PREVIEW) break; if (!pick.includes(q)) pick.push(q); }
  FREE[s.id] = new Set(pick.map(q => q.id));
}
export const isFree = q => FREE[q.sub]?.has(q.id);
export const questionsOf = sub => BY_SUB[sub] || [];

export function catalog() {
  return SUBJECTS.map(s => {
    const list = BY_SUB[s.id] || [];
    const years = list.map(q => q.y);
    const t = { MCQ: 0, MSQ: 0, NAT: 0 };
    for (const q of list) t[q.t]++;
    return { id: s.id, count: list.length, from: Math.min(...years), to: Math.max(...years), types: t, marks: list.reduce((a, q) => a + q.m, 0) };
  });
}
export const totals = { questions: Q.length, papers: new Set(Q.map(q => q.id.replace(/-Q\d+$/, ''))).size, from: Math.min(...Q.map(q => q.y)), to: Math.max(...Q.map(q => q.y)) };
