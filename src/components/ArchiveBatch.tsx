import { useEffect, useRef, useState } from 'react'
import Fingerprint from './Fingerprint'

const OFFICES = [
  { name: 'ADSR Alipore', years: '2009–2016', format: 'TIFF G4 · 200 dpi', docs: 18420 },
  { name: 'ADSR Sealdah', years: '2011–2017', format: 'TIFF G4 · 300 dpi', docs: 12960 },
  { name: 'DSR-IV South 24 Parganas', years: '2008–2015', format: 'JPEG in PDF', docs: 22315 },
  { name: 'ADSR Bidhannagar', years: '2012–2018', format: 'TIFF LZW · 300 dpi', docs: 9874 },
  { name: 'ADSR Howrah', years: '2010–2016', format: 'TIFF G4 · 200 dpi', docs: 15102 },
]
const TOTAL = OFFICES.reduce((a, o) => a + o.docs, 0)
const RATES = { pages: 11.6, prints: 23.4, ids: 4.1, review: 0.0082 }
const DURATION = 7000

type Decision = 'confirmed' | 'restore-requested' | undefined
const QUEUE = [
  { id: 'Q-0192', doc: 'I-1603-01877/2011', page: 13, conf: 0.47, reason: 'Smudged little finger', seed: 301, smudge: true },
  { id: 'Q-0193', doc: 'I-1603-02210/2012', page: 4, conf: 0.38, reason: 'Partial thumb under seal', seed: 302, smudge: false },
  { id: 'Q-0194', doc: 'I-1902-00413/2009', page: 2, conf: 0.33, reason: 'Possible ink blot, no clear ridges', seed: 303, smudge: true },
  { id: 'Q-0195', doc: 'I-1508-03391/2014', page: 7, conf: 0.52, reason: 'Faded impression, 200 dpi', seed: 304, smudge: false },
  { id: 'Q-0196', doc: 'I-1603-04020/2015', page: 11, conf: 0.41, reason: 'Rotated page, print in margin', seed: 305, smudge: false },
]

const fmt = (n: number) => Math.round(n).toLocaleString('en-IN')

export default function ArchiveBatch() {
  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)
  const [decisions, setDecisions] = useState<Record<string, Decision>>({})
  const raf = useRef(0)
  const startRef = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function start() {
    cancelAnimationFrame(raf.current)
    const from = progress >= 1 ? 0 : progress
    startRef.current = performance.now() - from * DURATION
    setRunning(true)
    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / DURATION)
      setProgress(p)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setRunning(false)
    }
    raf.current = requestAnimationFrame(tick)
  }
  function pause() {
    cancelAnimationFrame(raf.current)
    setRunning(false)
  }

  const done = TOTAL * progress
  const stats = [
    { label: 'Documents processed', value: fmt(done), sub: `of ${fmt(TOTAL)}` },
    { label: 'Pages re-rasterised', value: fmt(done * RATES.pages), sub: 'hidden layers stripped' },
    { label: 'Fingerprints masked', value: fmt(done * RATES.prints), sub: 'opaque fill' },
    { label: 'Aadhaar / VID / PAN masked', value: fmt(done * RATES.ids), sub: 'last 4 kept' },
    { label: 'Queued for review', value: fmt(done * RATES.review), sub: 'masked meanwhile' },
    { label: 'Still matchable after audit', value: '0', sub: 'SourceAFIS < 40', safe: true },
  ]

  let cursor = 0
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl leading-tight">Legacy archive batch</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Maharashtra reported more than 3 crore older documents still waiting to be masked because existing tools handle PDFs but not old TIFF scans. This simulates one district archive running through the same pipeline, offline, inside the state data centre.
          </p>
        </div>
        <div className="flex gap-2">
          {running ? (
            <button onClick={pause} className="rounded-md border border-ink px-4 py-2 text-sm font-medium">
              Pause
            </button>
          ) : (
            <button onClick={start} className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink/90">
              {progress === 0 ? 'Start batch' : progress >= 1 ? 'Run again' : 'Resume'}
            </button>
          )}
        </div>
      </div>

      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full bg-safe" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-2 font-mono text-[11px] text-muted">Simulated run on a synthetic archive · checkpointed every 500 documents · SHA-256 log per output file</p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-rule bg-rule md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-paper p-4">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className={`mt-1 font-mono text-2xl tabular-nums ${s.safe ? 'text-safe' : ''}`}>{s.value}</dd>
            <dd className="text-[11px] text-muted">{s.sub}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section>
          <h3 className="mb-3 text-sm font-medium tracking-wide text-muted uppercase">Registration offices</h3>
          <div className="overflow-x-auto rounded-md border border-rule">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-ink/[0.03] text-left text-xs text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Office</th>
                  <th className="px-4 py-2.5 font-medium">Source</th>
                  <th className="px-4 py-2.5 text-right font-medium">Documents</th>
                  <th className="w-36 px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {OFFICES.map((o) => {
                  const begin = cursor
                  cursor += o.docs
                  const p = Math.max(0, Math.min(1, (done - begin) / o.docs))
                  return (
                    <tr key={o.name}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.name}</p>
                        <p className="text-xs text-muted">{o.years}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">{o.format}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{fmt(o.docs)}</td>
                      <td className="px-4 py-3">
                        {p >= 1 ? (
                          <span className="font-mono text-xs text-safe">Done</span>
                        ) : p > 0 ? (
                          <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
                            <div className="h-full bg-ink" style={{ width: `${p * 100}%` }} />
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-muted">Queued</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="mb-1 text-sm font-medium tracking-wide text-muted uppercase">Human review queue</h3>
          <p className="mb-3 text-xs leading-relaxed text-muted">
            Fail-safe: anything scoring 0.30 or more is masked before review. Restoring a region needs a second reviewer.
          </p>
          <ul className="divide-y divide-rule rounded-md border border-rule bg-white/50">
            {QUEUE.map((q) => {
              const d = decisions[q.id]
              return (
                <li key={q.id} className="flex items-center gap-4 p-3">
                  <svg viewBox="0 0 60 70" className="h-14 w-12 shrink-0 rounded-sm bg-[#FBF8F1]" aria-hidden="true">
                    <Fingerprint x={6} y={5} w={48} h={60} seed={q.seed} smudge={q.smudge} />
                  </svg>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{q.reason}</p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      {q.doc} · p.{q.page} · {q.conf.toFixed(2)}
                    </p>
                  </div>
                  {d ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${d === 'confirmed' ? 'bg-safe/10 text-safe' : 'bg-amber/10 text-amber'}`}>
                        {d === 'confirmed' ? 'Mask kept' : 'Awaiting 2nd reviewer'}
                      </span>
                      <button onClick={() => setDecisions((s) => ({ ...s, [q.id]: undefined }))} className="text-xs text-muted underline underline-offset-2">
                        Undo
                      </button>
                    </div>
                  ) : (
                    <div className="flex shrink-0 gap-1.5">
                      <button onClick={() => setDecisions((s) => ({ ...s, [q.id]: 'confirmed' }))} className="rounded bg-ink px-2.5 py-1 text-xs font-medium text-paper">
                        Keep mask
                      </button>
                      <button onClick={() => setDecisions((s) => ({ ...s, [q.id]: 'restore-requested' }))} className="rounded border border-rule px-2.5 py-1 text-xs">
                        Not a print
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
