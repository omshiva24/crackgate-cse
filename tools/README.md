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

## Latest 5 Years Papers (Excel sheets)
Keep the paper Excel files in a private folder (never in this repository or in `public/`), named like `GATE_CS_2026_Set1.xlsx` or `GATE_CS_2023.xlsx`, then run:

`BANK_KEY=<base64 32 bytes> python3 -I tools/encrypt_sheets.py <private_folder> data`

It writes `data/sheets/<paper>.enc` (every sheet: cells, saved formula results, widths, heights, merged cells, styles, frozen panes) and `data/simg/<picture>.bin` (the pictures exactly as stored in the Excel file), all encrypted. To change a paper, edit its Excel file and run the command again. `/api/sheet` and `/api/simg` send a paper only if it is the free one (2026 CS1) or the student has a valid papers access token.
