# Owner of My Heart — GATE Exam Simulator

Mobile-first browser-based GATE practice simulator. This package is a deployable V1 web app; it does not require a laptop or local installation.

## Included features
- GATE CSE, ECE, EE, ME and custom exam selection.
- PDF and image upload (local browser only; 20 MB per file).
- In-browser PDF text extraction and OCR for images/scanned PDF pages (English, using PDF.js and Tesseract.js CDN libraries).
- GATE-focused question/option detection for GATE-style Q.1 labels and (A)–(E) options, followed by manual review and correction. OCR can misread formulas, symbols, diagrams, tables and option boundaries. The parser is not yet generalized for other government examinations.
- MCQ, MSQ and NAT question editor; 1-/2-mark settings and configurable MCQ negative marks.
- Timed exam, navigation palette, review flags, answer tracking, manual and time-expiry submission.
- Answer sheet and paper/year-specific ChatGPT evaluation prompt.
- Local question-set persistence and installable PWA shell.

## Deploy on a phone (Vercel)
1. Extract this ZIP on your phone if needed, then create a new public or private repository on GitHub. Upload the contents of this project so `public/` and `vercel.json` are at the repository root.
2. Open Vercel, choose **Add New → Project**, connect GitHub, and import this repository.
3. Set Framework Preset to **Other**, Build Command to **None/blank**, and Output Directory to `public`; deploy.

No environment variables are required. The resulting Vercel URL is your website.

## Honest limitations — not a full production backend
- This version has no user accounts, shared cloud database, cloud file storage, admin panel or server-side exam timer. Questions are stored in this browser's local storage only.
- Uploaded PDFs/images are processed locally in the browser and are not uploaded or permanently stored by this app.
- Extraction is heuristic, not AI understanding. Always compare the extracted questions/options against the original paper, especially diagrams, equations, MSQ/NAT labels and question marks.
- The timer runs in the browser; refreshing/closing the tab or changing the device clock can affect reliability. Do not use it for official/high-stakes examinations.
- The OCR/PDF libraries load from public CDNs, so first-time extraction needs an internet connection.
- No official GATE answer key or marking scheme is bundled. The generated evaluation prompt tells ChatGPT to verify the exact year/paper rules rather than assume a universal scheme.

## Security
No passwords, API keys or secrets are included. Do not add private API keys to browser JavaScript. A future full production release needs a secured backend, authentication, database, server-side timing, abuse protection and tested paper-specific evaluation.
