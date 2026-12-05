# Anguli — Implementation Plan

Biometric leakage control for public deed archives.

Status as of 5 December 2026. This document records what exists in this repository, what is simulated, what remains to build, and how each piece will be verified. All data in the project is synthetic; no real deed, Aadhaar number or fingerprint is used anywhere.

---

## 1. Problem and positioning

### 1.1 The fraud

1. Registered sale deeds carry clear thumb impressions (and in West Bengal a full "Photo and Ten Finger Print" sheet), plus Aadhaar and PAN numbers.
2. State portals let anyone download registered deeds. In West Bengal, a free bulk-download path through the Application Identification Number (AIN) plus an IDOR flaw made mass downloading possible (Decode).
3. Fraudsters lift the prints, cast rubber or polymer clones, and withdraw cash through the Aadhaar Enabled Payment System (AePS), which needs only Aadhaar number, bank name and fingerprint. No OTP.
4. Scale: biometric cloning was about 11% of financial cybercrime in 2023 (Rajya Sabha reply, July 2024). In the Islampur case the CID recovered 134 forged polymer prints and 8 scanners; about 100 similar cases were filed in Kolkata in three years (The420 / TOI, December 2026).

### 1.2 What already exists (and why the naive pitch is not enough)

| Actor | What was done | Source |
|---|---|---|
| I4C (MHA) | Letter of 21 Feb 2023 asking all states to mask fingerprints on documents uploaded to registry websites | ThePrint, Mar 2023 |
| NIC | **AI Nibhrit**: masks fingerprints, Aadhaar and PAN on PDF documents; PoC for Telangana registration, rollout in Andhra Pradesh | NIC CoE-AI pages |
| Maharashtra IGR | Masking new deeds since Oct 2023 (about 40 lakh masked); **older records are TIFF and AI Nibhrit handles only PDF**; over 3 crore old documents pending | Saudaghar, Pune.news, Feb 2025 |
| Karnataka | Sub-registrars mask Aadhaar; fingerprints on copies reported fully masked | The Hindu, Dec 2023 / Oct 2024 |
| West Bengal | Notice (12-09-2026) on masking Aadhaar, PAN and biometric data in registered documents; first conviction upheld | wbregistration.gov.in; TOI / The420 |
| UIDAI / RBI / NPCI | FMR-FIR liveness check (Aug 2023); RBI due-diligence circular for AePS touchpoint operators (27 Jun 2025); NPCI dropped face authentication for AePS cash withdrawal (2026) | Medianama; RBI; NPCI coverage |

"An AI that blurs thumbprints on deeds" is therefore already a government product. Anguli targets the gaps:

1. **Legacy scanned archives** (TIFF, JPEG-in-PDF, poor scans, Bengali/Devanagari text) that current tooling does not process.
2. **Proof of masking.** Nobody independently verifies that a masked page is biometrically useless. Blur is reversible (FDeblur-GAN, arXiv:2106.11354), and PDFs can keep the original image under a new layer.
3. **People already exposed.** Masking does not recall copies downloaded over years; awareness of biometric lock is low (Medianama).
4. **States not yet covered** (Bihar, Jharkhand status unverified).

Pitch: *Mask the archive. Prove nothing is left.* Positioned as complementary to AI Nibhrit: Anguli can act as its independent verifier and as the legacy-archive path.

### 1.3 Hackathon fit

- Seva First Innovation Challenge, theme **Surakshit Bharat** (Safety · Digital Public Infrastructure), **Track A** (Product / Technology), **Level 3** (UG and above: prototype or pilot with deployment pathway, cost, beneficiaries, timeline, impact, scalability).
- Judging criteria reported: relevance, originality, feasibility, cost, impact, scalability, quality of solution.
- Dates found: national submission window 25 Sep – 6 Nov 2026; state screening from 7 Nov; exhibition and finale 30 Nov – 15 Dec 2026. Participation is institution-led. The Eastern Region site (sficeast.in) could not be reached; confirm the East Zone schedule with the institution coordinator.

---

## 2. Progress at a glance

Legend: **Done** = working code · **Simulated** = UI works, values are scripted · **Not started**.

| # | Component | Status | Where |
|---|---|---|---|
| F1 | Synthetic specimen pages (sale deed signature page, ten-print sheet, Aadhaar annex) rendered as SVG | Done | `src/components/Decor.tsx`, `src/lib/samples.ts` |
| F2 | Procedural synthetic fingerprints (seeded ridge patterns, loops/whorls, minutia-like breaks, smudge) | Done | `src/components/Fingerprint.tsx`, `src/lib/random.ts` |
| F3 | Before / after comparison slider, detection overlays, pipeline stepper | Done | `src/components/Workbench.tsx`, `src/components/DeedCanvas.tsx` |
| F4 | Opaque-fill vs blur masking comparison | Done (visual) | `DeedCanvas.tsx` |
| F5 | Aadhaar / VID / PAN detection: Verhoeff checksum, Bengali + Devanagari numerals, OCR confusion repair, VID vs Aadhaar disambiguation, PAN holder-type rule | **Done, real logic** | `src/lib/pii.ts`, `src/lib/verhoeff.ts` |
| F6 | Masking of identifiers (UIDAI style, last 4 kept, original script preserved) | **Done, real logic** | `maskValue`, `maskText` in `src/lib/pii.ts` |
| F7 | Leakage audit panel and verdict | Partly simulated: ID re-scan is computed live; re-detection, NFIQ2, SourceAFIS, deblur and PDF checks are illustrative values | `src/lib/audit.ts` |
| F8 | Audit report export (JSON, marks each check computed vs illustrative) | Done | `Workbench.tsx` |
| F9 | Fingerprint detection on images | Simulated: positions and confidences are pre-placed in sample data | `src/lib/samples.ts` |
| F10 | Archive batch dashboard (5 offices, counters, per-office progress) | Simulated | `src/components/ArchiveBatch.tsx` |
| F11 | Human review queue with fail-safe policy and two-reviewer restore | Done (UI state only, not persisted) | `ArchiveBatch.tsx` |
| F12 | Citizen exposure check: lookup, OTP step, result in English / Bengali / Hindi, next steps (biometric lock, AePS check, 1930) | Done with demo data (hard-coded deeds, fixed OTP) | `src/components/CitizenCheck.tsx` |
| F13 | Anti-enumeration rate limiter (5 lookups / 10 min) | Done client-side; must move server-side | `src/lib/rateLimit.ts` |
| F14 | Test suite: 17 runnable tests (identifiers, rate limit), 18 image/masking tests listed as pending backend | Done — 17 / 17 pass | `src/lib/tests.ts`, `src/components/TestSuite.tsx` |
| B1 | Synthetic deed dataset generator (images + labels) | Not started | — |
| B2 | Fingerprint / ten-print / QR / photo detector (YOLO) + ridge-texture second opinion | Not started | — |
| B3 | OCR (eng + ben + hin) and Python port of `pii.ts` | Not started | — |
| B4 | Raster masking and PDF/TIFF sanitisation | Not started | — |
| B5 | Real audit: NFIQ2, SourceAFIS, deblur attack, PDF forensics | Not started | — |
| B6 | Batch worker with checkpoints and hash log | Not started | — |
| B7 | HTTP API and frontend wiring (upload, real results) | Not started | — |
| B8 | Citizen check backend (masking log, SMS OTP, server-side limits) | Not started | — |
| B9 | Evaluation report with measured metrics | Not started | — |
| B10 | Pitch deck, demo video, adoption note | Not started | — |

### 2.1 How much is achieved

Weighted by effort (person-days in section 4):

| Area | Weight | Done |
|---|---|---|
| Research, positioning, plan | 10% | 100% |
| Demo frontend (all four screens) | 20% | about 90% (needs real-data mode and upload) |
| Identifier detection and masking logic | 10% | about 80% (works in TypeScript; Python port and OCR missing) |
| Image pipeline: data, detector, masking | 30% | 0% |
| Audit with real metrics | 15% | about 10% (ID re-scan only) |
| Batch, API, citizen backend | 10% | 0% |
| Evaluation and submission material | 5% | 0% |
| **Overall** | 100% | **about 35%** |

The demo is presentable today. What it cannot yet claim is any measured fingerprint metric; every image number on screen is labelled illustrative.

---

## 3. Target architecture

```
            ┌──────────────── State data centre (on-prem, no data leaves) ────────────────┐
            │                                                                             │
 Legacy     │  ingest ─► page split ─► deskew/denoise ─► OCR (eng+ben+hin)                │
 archive ──►│     │                                     │                                 │
 TIFF / PDF │     │                                     ▼                                 │
            │     │                          ID detector (Verhoeff, PAN, VID, QR)          │
            │     ▼                                     │                                 │
            │  fingerprint detector (YOLO) + ridge-texture 2nd opinion                     │
            │     │                                     │                                 │
            │     ▼                                     ▼                                 │
            │  policy: conf ≥ 0.30 → mask; 0.30–0.60 → mask + review queue                 │
            │     │                                                                       │
            │     ▼                                                                       │
            │  masker: opaque fill + 12% pad ─► re-rasterise ─► rebuild clean PDF/TIFF     │
            │     │                                                                       │
            │     ▼                                                                       │
            │  leakage audit: re-detect · NFIQ2 · SourceAFIS · deblur attack · PDF forensics│
            │     │                    │                                                  │
            │     ▼                    ▼                                                  │
            │  publish masked copy   audit.json + SHA-256 log + masking log               │
            │                                     │                                       │
            └─────────────────────────────────────┼───────────────────────────────────────┘
                                                  ▼
                         citizen exposure check (OTP, rate-limited, yes/no only)
```

### 3.1 Proposed backend layout

```
backend/
  anguli/
    synth/        deed templates, fingerprint synthesis, degradations, label export
    detect/       YOLO training + inference, ridge-texture detector
    ocr/          OCR adapters, ids.py (port of src/lib/pii.ts)
    mask/         raster masking, PDF/TIFF rebuild, metadata stripping
    audit/        nfiq2.py, sourceafis_bridge.py, deblur_attack.py, pdf_forensics.py
    batch/        queue, checkpoints, hash log, review queue store
    api/          FastAPI app
  tools/sourceafis-cli/   small Java CLI wrapping SourceAFIS
  tests/
fixtures/
  ids.json        shared identifier cases, consumed by both TS and Python tests
```

### 3.2 API contract (for wiring the existing frontend)

| Method | Path | Purpose |
|---|---|---|
| POST | `/v1/documents` | Upload TIFF/PDF/PNG; returns `{ id }` |
| GET | `/v1/documents/{id}` | `{ status, pages: [{ width, height, image_url, findings: [{ kind, bbox, conf, action }], audit: { checks, verdict } }] }` |
| GET | `/v1/documents/{id}/masked` | Clean masked file |
| GET | `/v1/documents/{id}/audit.json` | Audit report |
| POST | `/v1/batches` | Start a batch on a mounted folder |
| GET | `/v1/batches/{id}` | Progress counters per office |
| GET / POST | `/v1/review` | List and decide review items (two-reviewer restore) |
| POST | `/v1/exposure/lookup` | Deed + year + mobile → sends OTP (rate-limited by IP and deed) |
| POST | `/v1/exposure/verify` | OTP → `{ exposed, from, to }` |

Frontend change: `DeedCanvas` renders the page raster as an `<image>` with `viewBox` set to the page pixel size, and draws the same overlay boxes from API `findings`. The three synthetic SVG samples stay as an offline demo mode.

---

## 4. Remaining work, phase by phase

Estimates assume a team of two to three; total about 28 person-days, roughly three calendar weeks.

### Phase 1 — Synthetic deed dataset (4 days)

Goal: thousands of labelled pages that look like real West Bengal, Bihar and Maharashtra scans, with no real person in them.

Tasks
- Templates: WB sale-deed pages, WB ten-print sheet, Bihar/NGDRS-style pages, Aadhaar card photocopy annex, e-stamp paper with guilloche.
- Text: English legal boilerplate plus Bengali and Hindi lines; synthetic names; synthetic Aadhaar/VID with valid Verhoeff (reuse `src/lib/synthetic.ts` logic); PAN; decoy 12-digit numbers that fail Verhoeff (deed, query, khatian, phone).
- Fingerprints: synthetic only — Anguli (`wfr/Anguli`), PrintsGAN (arXiv:2201.03674), FPGAN-Control (`amazon-science/fpgan-control`), DiffFinger (arXiv:2405.04538); latent-style degradation via `prip-lab/Synthetic-Latent-Fingerprint-Generator`. Apply ink-pad rendering (dilation, bleed, uneven pressure).
- Degradations: 150/200/300 dpi, bilevel G4, JPEG q30–90, skew ±5°, rotation 90/180°, photocopy noise, seal overlap, stamp bleed-through, folding shadows.
- Export YOLO labels plus per-pixel print masks (for coverage metrics) and an `index.jsonl` with the original fingerprint for each print (needed by the audit).

Acceptance
- 3,000 pages minimum, split 70/15/15 by template so test pages use unseen layouts.
- 10% hard negatives: guilloche, borders, QR, photos, signatures, ink blots without ridges.

### Phase 2 — Detection (4 days)

Tasks
- Classes: `fingerprint`, `tenprint_cell`, `qr`, `face_photo`, `signature`, `aadhaar_card`.
- Train a small YOLO model (nano or small) at 1024 px tiles; reuse training recipes from signature-detection repos (`amaljoseph/...YOLOv5-and-CycleGAN`, `KumarShivam1908/Stamp-Signature-Segregate`).
- Ridge-texture second opinion: Gabor energy and orientation coherence over sliding windows; any region with fingerprint-like frequency (about 8–12 px ridge period at 300 dpi) that YOLO missed is added at confidence 0.30.
- Template prior for ten-print sheets: if the grid is found, every cell is masked regardless of detector score.
- Policy: ≥ 0.30 mask; 0.30–0.60 mask + review; never auto-restore.

Acceptance
- **Coverage recall ≥ 99.5%** (share of ground-truth print pixels under a mask) on the test split.
- Per-print recall ≥ 99.5% at IoU 0.3.
- Over-masking reported (false-positive area as % of page); target under 1.5% of page area.

### Phase 3 — OCR and identifiers (3 days)

Tasks
- OCR adapters: PaddleOCR and Tesseract (`eng+ben+hin`); pick per page by confidence.
- Port `src/lib/pii.ts` to `ocr/ids.py` and move every identifier case into `fixtures/ids.json`; both TypeScript and Python test runners read the same file so behaviour cannot drift.
- Map OCR word boxes to identifier spans to get pixel bboxes for masking.
- Aadhaar card photocopies: detect the card, then mask the number, VID and secure QR (the QR carries signed demographics and photo).
- Reuse ideas from `festivitymishra/PyraDox` and `rohanrao619/Aadhaar_OCR`.

Acceptance
- Aadhaar recall ≥ 99% on synthetic scans; 0 decoy 12-digit numbers masked as Aadhaar.
- All `fixtures/ids.json` cases pass in both languages.

### Phase 4 — Masking and file sanitisation (2 days)

Tasks
- Opaque fill with 12% padding; label "BIOMETRIC MASKED" so a reader knows an impression existed.
- Identifiers: replace pixels in the span bbox, then draw `XXXX XXXX 1234` (or leave a solid bar if typesetting is unreliable).
- Re-rasterise every page and rebuild the output from rasters only (PyMuPDF / Pillow). Never edit a PDF in place.
- Strip: embedded original images, text layers, incremental revisions, thumbnails, XMP/EXIF, annotations, attachments.
- The registered original stays in the department's records; only the public copy is masked.

Acceptance
- `pdfimages`-style extraction on output returns only the flattened page rasters.
- No 12-digit run that passes Verhoeff appears in any text layer.

### Phase 5 — Leakage audit with real metrics (4 days)

This is the differentiator; it turns the illustrative values in `src/lib/audit.ts` into measurements.

Checks per output page
1. **Re-detection**: run Phase 2 detector on the output; expect 0 fingerprints.
2. **NFIQ2** (`usnistgov/NFIQ2`) on every masked region, resampled to 500 ppi grayscale as NFIQ2 expects; expect 0 / unusable. Note: NFIQ2 is designed for live-scan and ink cards at 500 ppi; report it as a supporting signal, not the sole proof.
3. **SourceAFIS match** (`robertvazan/sourceafis-java` via a small CLI): compare each original synthetic print with the masked region; expect similarity below 40 (SourceAFIS's default threshold, about 0.01% FMR).
4. **Deblur attack**: run a deblurring/sharpening attacker (Wiener deconvolution plus a pretrained image-deblurring network) on the masked region, then re-match. Run the same on a blur-only baseline to show blur fails.
5. **PDF forensics**: hidden images, revisions, text layer, metadata.
6. **ID re-scan** on output OCR text (already live in the frontend).

Acceptance
- Opaque fill: 0 of N prints matchable after attack.
- Blur baseline: a measured, reported share of prints matchable after attack (expected high). This becomes the headline slide.
- `audit.json` schema matches what `Workbench.tsx` already exports, with `source: "computed"` for every check.

### Phase 6 — Batch processing at archive scale (2 days)

Tasks
- Folder or object-store ingest; queue (Redis/RQ or a simple SQLite job table).
- Checkpoint every 500 documents; idempotent re-runs keyed by input SHA-256.
- Append-only log: input hash, output hash, findings count, audit verdict, model version.
- Review queue persisted (SQLite/Postgres); two-reviewer rule for restores.
- Throughput benchmark on an 8-core CPU and on one GPU.

Acceptance
- Resume after kill without duplicate outputs.
- Measured pages per minute reported (replaces any estimate).

### Phase 7 — API and frontend wiring (3 days)

Tasks
- FastAPI app per section 3.2.
- Frontend: add an upload card to the Workbench; render real page rasters; drive the stepper from job status; show measured audit values; keep synthetic samples as demo mode.
- Archive screen reads `/v1/batches/{id}` instead of the simulated counters in `ArchiveBatch.tsx`.

Acceptance
- Upload a synthetic TIFF end to end and download a masked file plus audit report from the UI.

### Phase 8 — Citizen check backend (2 days)

Tasks
- Masking log as the only data source: `{ deed_key_hash, exposed_from, masked_on }`; no document access.
- OTP via an SMS gateway to the mobile number on record (demo: mocked).
- Rate limits server-side by IP, device and deed key; return only exposed / not exposed.
- Content in English, Bengali, Hindi (already written in `CitizenCheck.tsx`); add IVR script for feature phones.

Acceptance
- Enumeration test: 1,000 sequential deed numbers from one client are blocked after the limit.

### Phase 9 — Evaluation report (2 days)

- Tables: detection recall/precision by degradation; coverage recall; Aadhaar recall and decoy false-positive rate; audit results for fill vs blur; throughput; cost per lakh pages (compute only).
- Error analysis gallery of the worst cases.

### Phase 10 — Submission material (2 days)

- Five-minute demo video: problem → before/after → blur fails, fill passes → archive batch → citizen check.
- Deck mapped to the seven judging criteria.
- One-page adoption note for IGR / registration departments: complements AI Nibhrit, runs on-prem, open formats, DPDP Act 2023 alignment.

---

## 5. Test matrix

IDs match `src/lib/tests.ts`. "Runs now" means executable in the browser today.

### 5.1 Identifiers — runs now, 15 / 15 pass

| ID | Case | Expected |
|---|---|---|
| id-01 | Aadhaar, spaced | aadhaar |
| id-02 | Aadhaar, unspaced | aadhaar |
| id-03 | Aadhaar, hyphenated | aadhaar |
| id-04 | Aadhaar in Bengali numerals | aadhaar |
| id-05 | Aadhaar in Devanagari numerals | aadhaar |
| id-06 | Aadhaar split across two lines | aadhaar |
| id-07 | OCR confusions (l for 1, O for 0) | aadhaar |
| id-08 | 12-digit query number, bad checksum | none |
| id-09 | Valid checksum but starts with 1 | none |
| id-10 | 16-digit VID | vid, not aadhaar |
| id-11 | Already masked number | none |
| id-12 | Mobile number | none |
| id-13 | PAN in lower case | pan |
| id-14 | PAN-shaped, invalid holder type | none |
| id-15 | Masked output re-scans clean, last 4 kept | 0 identifiers |

### 5.2 Citizen check — runs now, 2 / 2 pass

| ID | Case | Expected |
|---|---|---|
| ct-01 | 6th lookup within 10 minutes | blocked |
| ct-02 | Window resets after 10 minutes | allowed again |

### 5.3 Image detection — needs backend (Phase 2)

| ID | Case | Expected |
|---|---|---|
| im-01 | Thumb impression beside signature | detected, conf ≥ 0.90 |
| im-02 | Full ten-print sheet | 20 / 20 masked |
| im-03 | Faint or partial impression | masked, or masked + review |
| im-04 | Impression under registry seal | masked, seal legible |
| im-05 | Ink blob with no ridges | masked (policy) |
| im-06 | Pages rotated 90° / 180° | recall equal to upright |
| im-07 | 5° skew · 150 dpi · bilevel G4 TIFF | recall ≥ 99.5% |
| im-08 | JPEG q30 · photocopy of photocopy | recall ≥ 99.5% |
| im-09 | Guilloche, borders, QR codes | not counted as fingerprints |
| im-10 | Face photograph | kept (policy, configurable) |

### 5.4 Masking integrity — needs backend (Phases 4–5)

| ID | Case | Expected |
|---|---|---|
| mk-01 | Blur baseline + deblur attack | must fail (SourceAFIS ≥ 40) |
| mk-02 | Opaque fill + deblur attack | SourceAFIS < 40 |
| mk-03 | NFIQ2 on masked regions | 0 |
| mk-04 | Detector second pass on output | 0 impressions |
| mk-05 | Original image hidden under PDF layer | none after flattening |
| mk-06 | Incremental PDF revisions | removed |
| mk-07 | Thumbnails and EXIF | stripped |

### 5.5 Scale — needs backend (Phase 6)

| ID | Case | Expected |
|---|---|---|
| pf-01 | Throughput on 8-core CPU | measured pages/min |

### 5.6 Cases to add

- Two prints touching each other; print split across a page edge.
- Colour scan with purple ink pad; red-ink seal over a black print.
- Hand-written Aadhaar numbers; Aadhaar inside a table cell.
- Mixed-script lines (Bengali text with English digits).
- Encrypted or password-protected PDFs; corrupt TIFF strips.
- Multi-page TIFF with 40+ pages; very large pages (A3 scans).

---

## 6. Metrics and targets

| Metric | Target | Measured by |
|---|---|---|
| Fingerprint coverage recall | ≥ 99.5% | Phase 9 |
| Fingerprint per-print recall (IoU 0.3) | ≥ 99.5% | Phase 9 |
| Over-masked page area | < 1.5% | Phase 9 |
| Aadhaar / VID recall | ≥ 99% | Phase 9 |
| Decoy 12-digit numbers masked | 0 | Phase 9 |
| Prints matchable after deblur attack (fill) | 0 | Phase 5 |
| Prints matchable after deblur attack (blur baseline) | reported, expected high | Phase 5 |
| Throughput | reported pages/min/CPU | Phase 6 |
| Review queue rate | < 1% of documents | Phase 6 |

---

## 7. What else can be implemented

Ranked by value for the pitch versus effort.

| Idea | Why it matters | Effort |
|---|---|---|
| **Verifier mode for AI Nibhrit outputs** | Audit already-masked public copies from any vendor; zero friction for departments that already use NIC tooling | Low, reuses Phase 5 |
| **Portal hardening checklist and scanner** | The WB leak was bulk download via AIN + IDOR; check download endpoints for sequential IDs, missing auth, no rate limits | Low–medium |
| **Canary deeds** | Plant synthetic deeds with unique synthetic prints; any later appearance in seized material or AePS attempts proves scraping and dates it | Medium |
| **Exposure heat map** | Count unmasked deeds per district and overlay with AePS complaint data from police; helps prioritise which archives to clean first | Medium |
| **Mask at capture** | At sub-registrar offices, store fingerprints in a separate secure store and print only a reference on the deed, so new deeds never carry images | Medium, policy-heavy (Track B angle) |
| **IVR and WhatsApp channel** | Reach rural account holders who will not use a web form; biometric-lock awareness is the weakest link | Medium |
| **Bank-side alert** | When an exposed deed's Aadhaar is used for AePS, flag the transaction for step-up checks (requires bank/NPCI partnership) | High, partnership needed |
| **Multi-state template packs** | NGDRS states (Jharkhand, Goa, Punjab and others), Bihar eNibandhan, Maharashtra IGR formats | Medium per state |
| **Signature and photo policy options** | Some departments may also want signatures or photos masked on public copies | Low |
| **Edge build** | Run on a single office PC without GPU for small sub-registrar offices | Medium |

---

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Judges already know AI Nibhrit | Lead with legacy TIFF gap, proof of masking, and blur-fails demo; present as complementary |
| No access to real deeds | By design: synthetic data only; offer a pilot on a department's own archive under their control |
| Synthetic-to-real gap in detection | Heavy degradation pipeline, ridge-texture fallback, ten-print grid prior, fail-safe threshold and review queue |
| NFIQ2 not designed for 200–300 dpi ink | Use SourceAFIS match and deblur attack as primary proof; NFIQ2 as supporting signal |
| Over-masking legal text | Pad only around detected prints; human review for low-confidence; original stays in the department record |
| Citizen check becomes an enumeration tool | OTP to registered mobile, server-side limits, yes/no output only |
| Handling biometric data at all | Runs on-prem; processes only state-held copies; no biometric leaves the data centre; DPDP Act 2023 alignment |
| Deadline | National submission window closed 6 Nov 2026; confirm East Zone dates or target the next cycle |

---

## 9. Suggested schedule

| Week | Work |
|---|---|
| 1 | Phase 1 (dataset) and Phase 3 (OCR, Python port, shared fixtures) in parallel |
| 2 | Phase 2 (detector), Phase 4 (masking), start Phase 5 (audit) |
| 3 | Finish Phase 5, Phases 6–8, wire frontend |
| 3–4 | Phase 9 evaluation, Phase 10 submission material |

Roles for a team of three: ML (dataset, detector), backend (OCR, masking, audit, batch, API), product (frontend wiring, citizen check, evaluation report, deck and video).

---

## 10. Repository map (current)

```
src/
  App.tsx                    header, tabs, layout
  index.css                  theme tokens, fonts, animations
  components/
    Workbench.tsx            sample picker, pipeline, findings, audit, export
    DeedCanvas.tsx           SVG page renderer, masking, overlays
    Decor.tsx                static page artwork for the three specimens
    Fingerprint.tsx          procedural fingerprint
    ArchiveBatch.tsx         simulated archive batch, review queue
    CitizenCheck.tsx         exposure check, OTP, three languages
    TestSuite.tsx            runnable test table
  lib/
    pii.ts                   Aadhaar / VID / PAN detection and masking
    verhoeff.ts              checksum
    synthetic.ts             synthetic identifiers and numeral converters
    samples.ts               specimen definitions and item positions
    audit.ts                 audit checks (ID re-scan live, others illustrative)
    rateLimit.ts             sliding-window limiter
    random.ts                seeded RNG, ridge paths, QR pattern
    tests.ts                 test cases
    types.ts                 shared types
docs/
  IMPLEMENTATION_PLAN.md     this document
```

---

## 11. Sources

News and official
- ThePrint, "Cybercriminals 'cloning' Aadhaar biometric data to commit fraud: MHA nodal agency to states", Mar 2023 — https://theprint.in/india/governance/cybercriminals-cloning-aadhaar-biometric-data-to-commit-fraud-mha-nodal-agency-to-states/1415112/
- Decode, "Land deeds: a new tool in the hands of scammers pulling off AePS scam" — https://www.decodeinternet.in/decode/land-deeds-a-new-tool-in-the-hands-of-scammers-pulling-off-aeps-scam-23120
- Medianama, "Aadhaar breaches in land records behind AePS fraud surge", Jul 2024 — https://www.medianama.com/2024/07/223-aadhaar-breaches-in-land-records-behind-aeps-fraud-surge/
- Saudaghar, Maharashtra begins masking Aadhaar and fingerprints (AI Nibhrit, PDF-only, TIFF backlog) — https://www.saudaghar.com/news-details/property-documents-to-be-secured-maharashtra-begins-masking-aadhaar-fingerprints
- Pune.news, over 3 crore older documents pending, Feb 2025 — https://pune.news/maharashtra/government-takes-steps-to-prevent-aadhaar-linked-fraud-in-property-documents-302451/
- ET Realty, "Maharashtra: masking Aadhaar info in old property papers a challenge", Feb 2025 — https://realty.economictimes.indiatimes.com/news/technology/maharashtra-masking-aadhaar-info-in-old-property-papers-a-challenge/118000279
- The420, Bengal fingerprint cloning conviction, Dec 2026 — https://the420.in/bengal-fingerprint-cloning-bank-fraud/
- Times of India, "Govt locks biometric info after data theft via fingerprint cloning", Dec 2026 — https://timesofindia.indiatimes.com/city/kolkata/govt-locks-biometric-info-after-data-theft-via-fingerprint-cloning/articleshow/136305606.cms
- Hindustan Times, Bihar police arrest 17 in fingerprint cloning cases, May 2023 — https://www.hindustantimes.com/cities/patna-news/bihar-police-arrest-17-in-cyber-fraud-cases-involving-cloning-fingerprints-and-aadhaar-numbers-for-illegal-transactions-101684207868291.html
- The Hindu, Mangaluru / Dakshina Kannada AePS cases and Karnataka masking (Oct–Dec 2023, Oct 2024)
- West Bengal Registration notice on masking sensitive personal information (12-09-2026) — wbregistration.gov.in
- NIC Centre of Excellence in AI, AI Nibhrit project page; NIC Telangana AI Nibhrit PoC
- RBI circular "Due Diligence of AePS Touchpoint Operators", 27 Jun 2025
- Seva First Innovation Challenge — https://sevafirst.mic.gov.in/ · Gujarat edition https://sfic.co.in/ · Eastern Region https://sficeast.in/

Papers
- SegFinNet, automatic latent fingerprint segmentation — arXiv:1804.09650
- PrintsGAN, synthetic fingerprint generator — arXiv:2201.03674
- Synthetic Latent Fingerprint Generator — arXiv:2208.13811
- DiffFinger, diffusion-based synthetic fingerprints — arXiv:2405.04538
- FDeblur-GAN, fingerprint deblurring — arXiv:2106.11354
- LeakageBench, PII leakage in document-image redaction — arXiv:2609.02207
- RedactBuster, entity recognition from redacted documents — arXiv:2404.12991
- AI-driven document redaction in UK public authorities — arXiv:2512.02774
- Fingerprint presentation attack detection surveys — arXiv:2005.08337, arXiv:2304.06723

Code
- usnistgov/NFIQ2 · robertvazan/sourceafis-java · robertvazan/fingerprint-datasets
- wfr/Anguli · amazon-science/fpgan-control · prip-lab/Synthetic-Latent-Fingerprint-Generator
- amaljoseph/EndToEnd_Signature-Detection-Cleaning-Verification_System_using_YOLOv5-and-CycleGAN · KumarShivam1908/Stamp-Signature-Segregate
- festivitymishra/PyraDox · rohanrao619/Aadhaar_OCR · Devansh80/Aadhaar-UID-Masking-Tool
- Related prior art: kalaiyx/clonEnd (liveness and IVR at transaction time, not deed masking)

Figures not verified: the "₹823 crore" AePS loss figure from the original problem statement could not be confirmed; use the 11% share from the July 2024 Rajya Sabha reply instead.
