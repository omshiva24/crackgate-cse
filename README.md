# CrackGATE CSE

Every GATE CSE previous year question from 2016 to 2026 (1,105 questions, 17 official papers), practised subject by subject, exactly as printed in the exam and checked against the official final answer keys.

**Live:** https://crackgate-cse.vercel.app

Made by **P Om Shiva**, M.Tech CSE (2nd year), Pondicherry University. Companion to the *GATE CSE in 40 Days* series on [TechVibe24](https://youtube.com/@techvibe24).

## Why I made this
GATE PYQs are scattered across PDFs, screenshots and expensive apps, and it is often unclear whether an answer is even right. CrackGATE CSE puts every question in one place, sorted by subject, with the official answers, for ₹10 a subject, so serious practice does not depend on money.

## What it does
- 12 subjects (General Aptitude, Discrete Maths, Engineering Maths, Digital Logic, COA, Programming & DS, Algorithms, TOC, Compiler Design, OS, DBMS, CN)
- Official question images with exam-style answering for MCQ, MSQ and NAT, instant checking against the official key (including "marks to all" and keys with more than one accepted answer)
- Filters by year, type, marks and status; bookmarks; progress saved on the device
- Simple step-by-step explanations written for this app: why the answer is right, why each wrong option is wrong, and the common mistake, for all 1,105 questions in all 12 subjects
- Timed tests with GATE timing and negative marking
- 3 free questions per subject; ₹10 unlocks a subject for 4 days
- **Latest 5 Years Papers (2022–2026)**: GATE CS 2026 CS1, 2026 CS2, 2025 CS1, 2025 CS2, 2024 CS1, 2024 CS2, 2023 and 2022. Each paper opens as its Excel sheet inside the website (same columns, rows, colours, pictures and sheet tabs), viewable only in the browser with no download. 2026 CS1 is free; one ₹10 payment opens the other 7 papers for 4 days

## Payments
Students pay ₹10 to the owner's UPI ID through a QR code (amount and a reference note pre-filled), then submit the 12-digit UPI reference (UTR). The owner approves the payment at `/admin`; the subject (or the 7 locked papers) opens on the student's device for 4 days from approval. Each UTR can be used once. Access is a signed token, so no login is needed; the Order ID restores access on another device.

## Tech
Next.js 16 (App Router) on Vercel · private Vercel Blob store for orders.

The question images and answers in `data/` are **encrypted** (AES-256-GCM). The key exists only in the Vercel environment, so this public repository cannot be used to read the questions; the server decrypts a question only for a student whose access token allows it. The paper sheets work the same way: `tools/encrypt_sheets.py` turns the Excel files into encrypted sheet data (`data/sheets`, `data/simg`); the Excel files themselves are never added to this repository or to any public folder, and the server sends a locked paper's sheet and pictures only with a valid papers access token. See `tools/README.md` for rebuilding the bank.

Environment variables: `BANK_KEY`, `TOKEN_SECRET`, `ADMIN_PASSWORD`, `BLOB_READ_WRITE_TOKEN` (added by the Blob store).

## Sources
Questions are reproduced from the official GATE CS question papers set by IISc and the IITs; answers follow their official final answer keys. Question images were cropped from those papers by the open archive [SathiyarajS/gate-pyq](https://github.com/SathiyarajS/gate-pyq), which claims no rights in them. No solutions, explanations or topic groupings from that project are used. Subject classification is my own.

CrackGATE CSE is an independent practice tool and is not affiliated with GATE, IISc or any IIT.

## Licence
© 2026 P Om Shiva. All rights reserved. See [LICENSE](LICENSE).
