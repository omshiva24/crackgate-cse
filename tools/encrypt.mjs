// Builds the public + encrypted question bank.   BANK_KEY=<base64 32 bytes> node tools/encrypt.mjs <plain_dir> <data_dir>
// <plain_dir> holds bank.json and img/*.webp (never committed). Output: data/meta.json (no answers),
// data/answers.enc and data/img/*.bin (AES-256-GCM: 12-byte IV | 16-byte tag | ciphertext).
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const [plain, out] = process.argv.slice(2);
const key = Buffer.from(process.env.BANK_KEY || '', 'base64');
if (key.length !== 32 || !plain || !out) { console.error('usage: BANK_KEY=<base64 32 bytes> node tools/encrypt.mjs <plain_dir> <data_dir>'); process.exit(1); }
const enc = buf => { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(buf), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]); };
const bank = JSON.parse(fs.readFileSync(path.join(plain, 'bank.json'), 'utf8'));
const answers = {}, questions = [];
for (const q of bank.questions) { const { a, ...pub } = q; answers[q.id] = a; questions.push(pub); }
fs.mkdirSync(path.join(out, 'img'), { recursive: true });
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ source: bank.source, questions }));
fs.writeFileSync(path.join(out, 'answers.enc'), enc(Buffer.from(JSON.stringify(answers))));
let n = 0;
for (const f of fs.readdirSync(path.join(plain, 'img'))) {
  if (!f.endsWith('.webp')) continue;
  fs.writeFileSync(path.join(out, 'img', f.replace(/\.webp$/, '.bin')), enc(fs.readFileSync(path.join(plain, 'img', f)))); n++;
}
console.log(`meta: ${questions.length} questions, answers.enc, ${n} encrypted images`);
