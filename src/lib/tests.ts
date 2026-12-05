import { findIds, maskText } from './pii'
import { createLimiter } from './rateLimit'
import { AADHAAR_A, AADHAAR_B, PAN_A, QUERY_NO, VID_A, group4, toBengali, toDevanagari } from './synthetic'
import { withCheck } from './verhoeff'

export type Result = { pass: boolean; detail: string }
export type TestCase = { id: string; group: string; name: string; expect: string; run?: () => Result }

const kinds = (t: string) => findIds(t).map((f) => f.kind).join(', ') || 'none'
const expectKinds = (text: string, want: string) => (): Result => {
  const got = kinds(text)
  return { pass: got === want, detail: `found: ${got}` }
}

const ocrNoisy = group4(AADHAAR_A).replace(/1/g, 'l').replace(/0/g, 'O')
const leading1 = withCheck('16032019441')

export const TESTS: TestCase[] = [
  { id: 'id-01', group: 'Identifiers', name: 'Aadhaar, spaced', expect: 'aadhaar', run: expectKinds(`Aadhaar No. ${group4(AADHAAR_A)}`, 'aadhaar') },
  { id: 'id-02', group: 'Identifiers', name: 'Aadhaar, unspaced', expect: 'aadhaar', run: expectKinds(`UID ${AADHAAR_A}`, 'aadhaar') },
  { id: 'id-03', group: 'Identifiers', name: 'Aadhaar, hyphenated', expect: 'aadhaar', run: expectKinds(group4(AADHAAR_A, '-'), 'aadhaar') },
  { id: 'id-04', group: 'Identifiers', name: 'Aadhaar in Bengali numerals', expect: 'aadhaar', run: expectKinds(`আধার নং ${toBengali(group4(AADHAAR_B))}`, 'aadhaar') },
  { id: 'id-05', group: 'Identifiers', name: 'Aadhaar in Devanagari numerals', expect: 'aadhaar', run: expectKinds(`आधार ${toDevanagari(group4(AADHAAR_A))}`, 'aadhaar') },
  { id: 'id-06', group: 'Identifiers', name: 'Aadhaar split across two lines', expect: 'aadhaar', run: expectKinds(`${group4(AADHAAR_A).slice(0, 9)}\n${AADHAAR_A.slice(8)}`, 'aadhaar') },
  { id: 'id-07', group: 'Identifiers', name: `OCR confusions (${ocrNoisy})`, expect: 'aadhaar', run: expectKinds(ocrNoisy, 'aadhaar') },
  { id: 'id-08', group: 'Identifiers', name: '12-digit query number, bad checksum', expect: 'none', run: expectKinds(`Query No. ${group4(QUERY_NO)}`, 'none') },
  { id: 'id-09', group: 'Identifiers', name: 'Valid checksum but starts with 1', expect: 'none', run: expectKinds(group4(leading1), 'none') },
  { id: 'id-10', group: 'Identifiers', name: '16-digit VID is not read as Aadhaar', expect: 'vid', run: expectKinds(`VID ${group4(VID_A)}`, 'vid') },
  { id: 'id-11', group: 'Identifiers', name: 'Already masked number', expect: 'none', run: expectKinds('XXXX XXXX 5196', 'none') },
  { id: 'id-12', group: 'Identifiers', name: 'Mobile number', expect: 'none', run: expectKinds('Mob. +91 98300 12345', 'none') },
  { id: 'id-13', group: 'Identifiers', name: 'PAN in lower case', expect: 'pan', run: expectKinds(`pan: ${PAN_A.toLowerCase()}`, 'pan') },
  { id: 'id-14', group: 'Identifiers', name: 'PAN-shaped, invalid holder type', expect: 'none', run: expectKinds('ABCDE1234F', 'none') },
  {
    id: 'id-15',
    group: 'Identifiers',
    name: 'Masked output re-scans clean',
    expect: '0 identifiers, last 4 kept',
    run: () => {
      const src = `PAN ${PAN_A}, Aadhaar ${group4(AADHAAR_A)}, আধার ${toBengali(group4(AADHAAR_B))}, VID ${group4(VID_A)}`
      const out = maskText(src)
      const left = findIds(out).length
      const kept = out.includes(AADHAAR_A.slice(-4)) && out.includes(VID_A.slice(-4))
      return { pass: left === 0 && kept, detail: out }
    },
  },
  {
    id: 'ct-01',
    group: 'Citizen check',
    name: '6th lookup in 10 minutes is refused',
    expect: 'blocked',
    run: () => {
      const l = createLimiter(5, 600000)
      const r = [0, 1, 2, 3, 4, 5].map((i) => l.attempt(1000 + i * 1000).ok)
      return { pass: r.slice(0, 5).every(Boolean) && !r[5], detail: r.map((ok) => (ok ? 'ok' : 'blocked')).join(' · ') }
    },
  },
  {
    id: 'ct-02',
    group: 'Citizen check',
    name: 'Window resets after 10 minutes',
    expect: 'allowed again',
    run: () => {
      const l = createLimiter(5, 600000)
      for (let i = 0; i < 5; i++) l.attempt(i)
      const blocked = !l.attempt(1000).ok
      const after = l.attempt(600010).ok
      return { pass: blocked && after, detail: `blocked at t+1s: ${blocked} · allowed at t+10m: ${after}` }
    },
  },
  { id: 'im-01', group: 'Image detection', name: 'Thumb impression beside signature', expect: 'Detected, conf ≥ 0.90' },
  { id: 'im-02', group: 'Image detection', name: 'Full ten-print sheet', expect: '20 / 20 impressions masked' },
  { id: 'im-03', group: 'Image detection', name: 'Faint or partial impression', expect: 'Masked, or masked + review' },
  { id: 'im-04', group: 'Image detection', name: 'Impression under registry seal', expect: 'Masked, seal left legible' },
  { id: 'im-05', group: 'Image detection', name: 'Ink blob with no ridges', expect: 'Masked (policy: any ink impression)' },
  { id: 'im-06', group: 'Image detection', name: 'Pages rotated 90° / 180°', expect: 'Recall equal to upright pages' },
  { id: 'im-07', group: 'Image detection', name: '5° skew · 150 dpi · bilevel G4 TIFF', expect: 'Recall ≥ 99.5%' },
  { id: 'im-08', group: 'Image detection', name: 'JPEG q30 · photocopy of photocopy', expect: 'Recall ≥ 99.5%' },
  { id: 'im-09', group: 'Image detection', name: 'Guilloche, borders, QR codes', expect: 'Not counted as fingerprints' },
  { id: 'im-10', group: 'Image detection', name: 'Face photograph', expect: 'Kept (policy, configurable)' },
  { id: 'mk-01', group: 'Masking integrity', name: 'Blur baseline + deblur attack', expect: 'Must fail: SourceAFIS ≥ 40' },
  { id: 'mk-02', group: 'Masking integrity', name: 'Opaque fill + deblur attack', expect: 'SourceAFIS < 40' },
  { id: 'mk-03', group: 'Masking integrity', name: 'NFIQ2 on masked regions', expect: 'Score 0' },
  { id: 'mk-04', group: 'Masking integrity', name: 'Detector second pass on output', expect: '0 impressions' },
  { id: 'mk-05', group: 'Masking integrity', name: 'Original image hidden under PDF layer', expect: 'None after flattening' },
  { id: 'mk-06', group: 'Masking integrity', name: 'Incremental PDF revisions', expect: 'Removed' },
  { id: 'mk-07', group: 'Masking integrity', name: 'Thumbnails and EXIF', expect: 'Stripped' },
  { id: 'pf-01', group: 'Scale', name: 'Throughput on an 8-core CPU', expect: 'Report pages per minute' },
]
