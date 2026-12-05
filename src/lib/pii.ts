import { verhoeffValidate } from './verhoeff'

export type IdKind = 'aadhaar' | 'vid' | 'pan'
export type IdMatch = { kind: IdKind; start: number; end: number; raw: string }

// Bengali (০-৯) and Devanagari (०-९) numerals map one-to-one onto 0-9, so indices are preserved.
export function normalizeDigits(s: string): string {
  return s
    .replace(/[\u09E6-\u09EF]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966))
}

// Repair common OCR confusions (O→0, l/I/|→1) only inside runs that are mostly digits.
export function repairOcr(s: string): string {
  return s.replace(/[0-9OoIl|]+(?:[ \t\n-][0-9OoIl|]+)*/g, (run) => {
    const compact = run.replace(/[\s-]/g, '')
    const digits = (compact.match(/\d/g) || []).length
    if (digits === 0 || digits < compact.length * 0.6) return run
    return run.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1')
  })
}

const VID_RE = /(?<!\d[\s-]?)(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})(?![\s-]?\d)/g
const AADHAAR_RE = /(?<!\d[\s-]?)([2-9]\d{3})[\s-]?(\d{4})[\s-]?(\d{4})(?![\s-]?\d)/g
// 4th character of a PAN encodes the holder type.
const PAN_RE = /\b[A-Za-z]{3}[ABCFGHLJPTKabcfghljptk][A-Za-z]\d{4}[A-Za-z]\b/g

export function findIds(text: string): IdMatch[] {
  const norm = repairOcr(normalizeDigits(text))
  const out: IdMatch[] = []
  const taken = (s: number, e: number) => out.some((m) => s < m.end && e > m.start)
  for (const m of norm.matchAll(VID_RE)) {
    const digits = m.slice(1).join('')
    if (verhoeffValidate(digits)) out.push(span('vid', m, text))
  }
  for (const m of norm.matchAll(AADHAAR_RE)) {
    const digits = m.slice(1).join('')
    const s = m.index!
    if (verhoeffValidate(digits) && !taken(s, s + m[0].length)) out.push(span('aadhaar', m, text))
  }
  for (const m of norm.matchAll(PAN_RE)) out.push(span('pan', m, text))
  return out.sort((a, b) => a.start - b.start)
}

function span(kind: IdKind, m: RegExpMatchArray, original: string): IdMatch {
  const start = m.index!
  const end = start + m[0].length
  return { kind, start, end, raw: original.slice(start, end) }
}

const isDigitLike = (c: string) => /[0-9\u09E6-\u09EF\u0966-\u096FOoIl|]/.test(c)

// Keep the last four significant characters, as in UIDAI's masked Aadhaar (XXXX XXXX 1234).
export function maskValue(raw: string): string {
  const chars = raw.split('')
  const sig = chars.map((c, i) => (/[\s-]/.test(c) ? -1 : i)).filter((i) => i >= 0)
  const keep = new Set(sig.slice(-4))
  return chars.map((c, i) => (keep.has(i) || /[\s-]/.test(c) ? c : isDigitLike(c) || /[A-Za-z]/.test(c) ? 'X' : c)).join('')
}

export function maskText(text: string): string {
  let out = ''
  let cursor = 0
  for (const m of findIds(text)) {
    out += text.slice(cursor, m.start) + maskValue(m.raw)
    cursor = m.end
  }
  return out + text.slice(cursor)
}
