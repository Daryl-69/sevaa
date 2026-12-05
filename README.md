# Anguli — biometric leakage control for public deed archives

Prototype for the Seva First Innovation Challenge (theme: Surakshit Bharat, Track A).

Fraudsters download registered land deeds from state portals, lift the thumb impressions and cast rubber or polymer clones to drain bank accounts through the Aadhaar Enabled Payment System (AePS). Anguli masks fingerprints, Aadhaar, VID, PAN and secure QR codes on old scanned deed archives, then audits every page to prove the prints can no longer be matched. It also gives already-exposed citizens a safe way to check their exposure and lock their biometrics.

**Everything in this repository is synthetic. No real deed, Aadhaar number or fingerprint is used.**

## What is in the prototype

| Screen | What it does | Status |
|---|---|---|
| Workbench | Three synthetic deed pages, before/after slider, detection overlays, opaque fill vs blur comparison, leakage audit, JSON audit export | Identifier detection and masking are real; fingerprint positions and image metrics are illustrative |
| Archive batch | Legacy TIFF archive run across five registration offices, human review queue with fail-safe policy | Simulated |
| Citizen check | Deed lookup, OTP step, result in English, Bengali and Hindi, rate-limited to prevent enumeration | Demo data |
| Test suite | 17 runnable tests (Aadhaar in Bengali/Devanagari numerals, OCR confusions, Verhoeff, VID vs Aadhaar, PAN, rate limiting) plus 18 backend tests listed | 17 / 17 pass |

See [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for the full plan: progress, architecture, remaining phases, test matrix, metrics, risks and sources.

## Run locally

Requires Node 22 and pnpm (or npm).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:5173.

## Stack

React 19, Vite, Tailwind CSS v4, TypeScript. Planned backend: Python, FastAPI, YOLO, PaddleOCR/Tesseract, NIST NFIQ2, SourceAFIS.
