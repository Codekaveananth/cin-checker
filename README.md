# CIN & LLPIN Checker — FileSure

A fast, 100% client-side web tool for validating and decoding Indian **Corporate Identity Numbers (CINs)** and **LLPINs** (Limited Liability Partnership Identification Numbers), designed for CAs, lawyers, and business owners.

## Features

- **Bulk validation:** Paste one or thousands of CINs/LLPINs (one per line) and get instant results.
- **Exact error diagnostics:** Pinpoints length mismatches, invalid listing flags, unrecognized state/UT codes, out-of-range incorporation years, unknown company types, and common `O`/`0` or `I`/`1` OCR typos.
- **Segment breakdown:** Expand any CIN row to inspect all 6 MCA segments (`Listing`, `NIC Industry`, `State`, `Year`, `Type`, `ROC Serial`).
- **LLPIN awareness:** Correctly identifies `AAA-1234` LLPINs and notes that LLPINs are sequential identifiers that do not encode state, year, or listing status.
- **CA-friendly workflow:** Summary counters, `All` / `Valid` / `Invalid` filters, duplicate badges, and one-click CSV export.
- **Responsive UI:** Table view on desktop, stacked card layout on mobile.

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS v4**
- **Vitest** for unit testing the domain parser

## Local Development

```bash
npm install
npm test
npm run dev
```

## Production Build

```bash
npm run build
```

Deploy the `dist/` folder to **Vercel**, **Netlify**, or **GitHub Pages**.
