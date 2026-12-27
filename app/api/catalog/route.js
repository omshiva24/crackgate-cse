import { catalog, totals } from '@/lib/bank';
export const dynamic = 'force-static';
export function GET() { return Response.json({ totals, subjects: catalog() }); }
