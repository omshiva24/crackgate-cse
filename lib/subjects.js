// Shared by the browser and the server.
export const SUBJECTS = [
  { id: 'ga', name: 'General Aptitude', short: 'Aptitude', color: '#B9A2FF', blurb: 'Verbal, quantitative, analytical and spatial aptitude' },
  { id: 'dm', name: 'Discrete Mathematics', short: 'Discrete Maths', color: '#7C8CFF', blurb: 'Logic, sets, relations, groups, combinatorics, graph theory' },
  { id: 'em', name: 'Engineering Mathematics', short: 'Eng. Maths', color: '#9DB4FF', blurb: 'Linear algebra, calculus, probability and statistics' },
  { id: 'dl', name: 'Digital Logic', short: 'Digital Logic', color: '#3FC1C9', blurb: 'Boolean algebra, minimization, circuits, number representation' },
  { id: 'coa', name: 'Computer Organization & Architecture', short: 'COA', color: '#2EC4B6', blurb: 'Instructions, datapath, cache, pipelining, I/O' },
  { id: 'pds', name: 'Programming & Data Structures', short: 'Prog & DS', color: '#8BD450', blurb: 'C, recursion, stacks, queues, trees, heaps, hashing' },
  { id: 'algo', name: 'Algorithms', short: 'Algorithms', color: '#C6E04A', blurb: 'Complexity, sorting, greedy, dynamic programming, graphs' },
  { id: 'toc', name: 'Theory of Computation', short: 'TOC', color: '#FFD23F', blurb: 'Automata, regular languages, CFG, PDA, Turing machines' },
  { id: 'cd', name: 'Compiler Design', short: 'Compiler', color: '#FFB140', blurb: 'Lexing, parsing, SDT, intermediate code, optimization' },
  { id: 'os', name: 'Operating Systems', short: 'OS', color: '#FF8A4C', blurb: 'Processes, scheduling, synchronization, memory, files' },
  { id: 'db', name: 'Databases', short: 'DBMS', color: '#FF6B6B', blurb: 'ER model, SQL, normal forms, indexing, transactions' },
  { id: 'cn', name: 'Computer Networks', short: 'CN', color: '#F06292', blurb: 'Layering, switching, IPv4, routing, TCP, DNS, HTTP' },
];
export const SUB = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
// Everything that can be unlocked with one ₹10 payment: each subject, and the 7 locked full papers as one item.
export const PAPERS_ITEM = { id: 'papers', name: 'Latest 5 Years Papers (2022–2026)', short: '5-year papers', note: 'Papers', color: '#FFFFFF' };
export const ITEM = { ...SUB, papers: PAPERS_ITEM };
export const hrefOf = id => id === 'papers' ? '/papers' : `/practice/${id}`;
export const PRICE = 10;            // rupees per subject (or for the 7 locked papers)
export const DAYS = 4;              // access length after approval
export const PREVIEW = 3;           // free questions per subject
export const UPI = { pa: 'omshiva2002@oksbi', pn: 'P OM SHIVA' };
export const GATE_DATE = '2027-02-06T09:30:00+05:30';
export const YOUTUBE = 'https://youtube.com/@techvibe24';
export const AUTHOR = 'P Om Shiva, M.Tech CSE (2nd year), Pondicherry University';
