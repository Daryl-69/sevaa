import { useId, useMemo } from 'react'
import { ridgePath } from '../lib/random'

type Props = { x: number; y: number; w: number; h: number; seed: number; smudge?: boolean; opacity?: number }

export default function Fingerprint({ x, y, w, h, seed, smudge = false, opacity = 0.84 }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const d = useMemo(() => ridgePath(x, y, w, h, seed), [x, y, w, h, seed])
  const s = Math.max(w, h) / 24
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={`c${uid}`}>
          <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} />
        </clipPath>
        {smudge && (
          <filter id={`s${uid}`}>
            <feGaussianBlur stdDeviation="0.9" />
          </filter>
        )}
      </defs>
      <g clipPath={`url(#c${uid})`}>
        {smudge && <ellipse cx={x + w * 0.55} cy={y + h * 0.6} rx={w * 0.38} ry={h * 0.3} fill="#2a2622" opacity={0.3} />}
        <path
          d={d}
          fill="none"
          stroke="#2a2622"
          strokeWidth={s * 0.5}
          strokeLinecap="round"
          filter={smudge ? `url(#s${uid})` : undefined}
        />
      </g>
    </g>
  )
}
