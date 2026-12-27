import crypto from 'crypto';
import { ITEM, PRICE } from '@/lib/subjects';
import { claim, writeJSON } from '@/lib/store';

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const code = n => Array.from(crypto.randomBytes(n), b => ALPHA[b % ALPHA.length]).join('');

// A student submits the UPI reference (UTR) after paying. The order waits for the owner's approval.
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const sub = String(b.sub || ''), utr = String(b.utr || '').replace(/\s/g, ''), name = String(b.name || '').trim().replace(/\s+/g, ' ');
  const phone = String(b.phone || '').replace(/\D/g, ''), ref = String(b.ref || '').toUpperCase();
  if (!ITEM[sub]) return Response.json({ error: 'Pick a subject or the papers first.' }, { status: 400 });
  if (!/^\d{12}$/.test(utr)) return Response.json({ error: 'The UPI reference (UTR) is the 12-digit number in your payment app. Please check it.' }, { status: 400 });
  if (name.length < 2 || name.length > 50) return Response.json({ error: 'Please enter your name as shown in your UPI app.' }, { status: 400 });
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return Response.json({ error: 'Phone number should be 10 digits (or leave it empty).' }, { status: 400 });
  if (ref && !/^[A-Z0-9]{6}$/.test(ref)) return Response.json({ error: 'Invalid payment note.' }, { status: 400 });
  const id = 'CG' + code(8);
  if (!(await claim(`utr/${utr}.txt`, id))) return Response.json({ error: 'This UPI reference has already been used for an order. If that order is yours, use "Restore access" with its Order ID.' }, { status: 409 });
  const order = { id, sub, utr, name, phone, ref, amount: PRICE, status: 'pending', createdAt: Date.now() };
  await writeJSON(`orders/${id}.json`, order);
  await claim(`pending/${id}`, '1');
  return Response.json({ id, sub, status: 'pending', createdAt: order.createdAt });
}
