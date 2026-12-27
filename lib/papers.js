// "Latest 5 Years Papers (2022–2026)": the full GATE CS papers, in the order they are shown.
// Shared by the browser and the server. Holds no questions and no answers.
export const PAPERS = [
  { id: 'CS-2026-S1', slug: '2026-cs1', year: 2026, set: 'CS1', by: 'IIT Guwahati', date: '8 February 2026', free: true },
  { id: 'CS-2026-S2', slug: '2026-cs2', year: 2026, set: 'CS2', by: 'IIT Guwahati', date: '8 February 2026' },
  { id: 'CS-2025-S1', slug: '2025-cs1', year: 2025, set: 'CS1', by: 'IIT Roorkee', date: '1 February 2025' },
  { id: 'CS-2025-S2', slug: '2025-cs2', year: 2025, set: 'CS2', by: 'IIT Roorkee', date: '1 February 2025' },
  { id: 'CS-2024-S1', slug: '2024-cs1', year: 2024, set: 'CS1', by: 'IISc Bengaluru', date: '10 February 2024' },
  { id: 'CS-2024-S2', slug: '2024-cs2', year: 2024, set: 'CS2', by: 'IISc Bengaluru', date: '10 February 2024' },
  { id: 'CS-2023', slug: '2023', year: 2023, set: '', by: 'IIT Kanpur', date: '4 February 2023' },
  { id: 'CS-2022', slug: '2022', year: 2022, set: '', by: 'IIT Kharagpur', date: '5 February 2022' },
].map(p => ({ ...p, name: `GATE CS ${p.year}${p.set ? ` ${p.set}` : ''}` }));
export const PAPER = Object.fromEntries(PAPERS.map(p => [p.slug, p]));
export const PAPER_BY_ID = Object.fromEntries(PAPERS.map(p => [p.id, p]));
export const LOCKED = PAPERS.filter(p => !p.free);
export const TAB = 'Latest 5 Years Papers (2022–2026)';
