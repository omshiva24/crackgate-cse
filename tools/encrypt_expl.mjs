// Encrypts the explanations.   BANK_KEY=<base64 32 bytes> node tools/encrypt_expl.mjs <plain_dir> <data_dir>
// Reads <plain_dir>/expl/*.json (one file per subject: { "<question id>": { s: [steps], o: { A: "..." }, m: "..." } })
// and writes <data_dir>/expl.enc (AES-256-GCM: 12-byte IV | 16-byte tag | ciphertext). The plain files are never committed.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const [plain, out] = process.argv.slice(2);
const key = Buffer.from(process.env.BANK_KEY || '', 'base64');
if (key.length !== 32 || !plain || !out) { console.error('usage: BANK_KEY=<base64 32 bytes> node tools/encrypt_expl.mjs <plain_dir> <data_dir>'); process.exit(1); }
const all = {}; const per = {};
for (const f of fs.readdirSync(path.join(plain, 'expl')).filter(f => f.endsWith('.json')).sort()) {
  const x = JSON.parse(fs.readFileSync(path.join(plain, 'expl', f), 'utf8'));
  for (const [id, e] of Object.entries(x)) {
    if (!Array.isArray(e.s) || !e.s.length) throw new Error(`${f} ${id}: steps (s) missing`);
    all[id] = e;
  }
  per[f.replace('.json', '')] = Object.keys(x).length;
}
const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(Buffer.from(JSON.stringify(all))), c.final()]);
fs.writeFileSync(path.join(out, 'expl.enc'), Buffer.concat([iv, c.getAuthTag(), ct]));
// Public counts only (which questions have an explanation is not secret; the text is).
fs.writeFileSync(path.join(out, 'expl_ids.json'), JSON.stringify(Object.keys(all).sort()));
console.log('expl.enc:', Object.keys(all).length, 'explanations', per);
