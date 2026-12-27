# Rebuilding the question bank

1. `python tools/build_bank.py` reads the official question images and official answer keys from a local clone of
   https://github.com/SathiyarajS/gate-pyq (only the parts that are official GATE material: question images and
   official answer-key fields) plus the subject labels in `tools/subjects.json` (my own classification), and writes
   `bank.json` and `img/*.webp` into a private folder. Edit the paths at the top of the script.
2. `BANK_KEY=<base64 32 bytes> node tools/encrypt.mjs <private_folder> data` writes `data/meta.json` (no answers),
   `data/answers.enc` and `data/img/*.bin`.
3. Set the same `BANK_KEY` in Vercel (Project → Settings → Environment Variables) and redeploy.
   A new key can be generated for every rebuild: `openssl rand -base64 32`.

Never commit the private folder or the key.

## Explanations
Explanations live in `<private_folder>/expl/<subject>.json` (never committed), one entry per question id: `{ "s": [steps], "o": { "A": "why this option is right or wrong" }, "m": "common mistake" }`.
`BANK_KEY=<base64 32 bytes> node tools/encrypt_expl.mjs <private_folder> data` writes `data/expl.enc` (encrypted) and `data/expl_ids.json` (only the ids). The API sends an explanation only for free or unlocked questions.
