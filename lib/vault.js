// Decrypts the question bank. The key exists only in the server environment (BANK_KEY).
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

let key;
function getKey() {
  if (!key) { key = Buffer.from(process.env.BANK_KEY || '', 'base64'); if (key.length !== 32) throw new Error('BANK_KEY is missing or invalid'); }
  return key;
}
export function decrypt(buf) {
  const d = crypto.createDecipheriv('aes-256-gcm', getKey(), buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
let answers;
export function answerOf(id) {
  if (!answers) answers = JSON.parse(decrypt(fs.readFileSync(path.join(process.cwd(), 'data', 'answers.enc'))).toString('utf8'));
  return answers[id];
}
let expl;
export function explOf(id) {
  if (!expl) { const f = path.join(process.cwd(), 'data', 'expl.enc'); expl = fs.existsSync(f) ? JSON.parse(decrypt(fs.readFileSync(f)).toString('utf8')) : {}; }
  return expl[id];
}
export function image(id, n) {
  return decrypt(fs.readFileSync(path.join(process.cwd(), 'data', 'img', `${id}-${n}.bin`)));
}

// "Latest 5 Years Papers": each paper's Excel sheets (cells, layout, styles) and their pictures.
const sheets = {};
export function sheetOf(paperId) {
  return (sheets[paperId] ||= JSON.parse(decrypt(fs.readFileSync(path.join(process.cwd(), 'data', 'sheets', `${paperId}.enc`))).toString('utf8')));
}
export function simage(id) {
  return decrypt(fs.readFileSync(path.join(process.cwd(), 'data', 'simg', `${id}.bin`)));
}
