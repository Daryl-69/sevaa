export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function ridgePath(x: number, y: number, w: number, h: number, seed: number): string {
  const r = mulberry32(seed * 7919 + 17)
  const s = Math.max(w, h) / 24
  const cx = x + w * (0.42 + r() * 0.16)
  const cy = y + h * (0.44 + r() * 0.14)
  const n = Math.ceil((Math.max(w, h) * 0.85) / s)
  const loop = seed % 3 !== 0
  const [p1, p2, p3] = [r() * 6.28, r() * 6.28, r() * 6.28]
  const tilt = (r() - 0.5) * 0.6
  let d = ''
  for (let i = 1; i <= n; i++) {
    let pen = false
    for (let t = 0; t <= Math.PI * 2 + 0.001; t += 0.075) {
      if (loop && i < n * 0.4) {
        const a = (((t - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        if (a < 0.85 || a > 2 * Math.PI - 0.85) {
          pen = false
          continue
        }
      }
      if (r() < 0.02) {
        pen = false
        continue
      }
      const k = 1 + 0.05 * Math.sin(3 * t + p1) + 0.035 * Math.sin(5 * t + p2) + 0.02 * Math.sin(2 * t + p3 + i * 0.3)
      const px = cx + Math.cos(t + tilt) * i * s * k
      const py = cy + Math.sin(t + tilt) * i * s * k * 1.22
      d += `${pen ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`
      pen = true
    }
  }
  return d
}

export function qrCells(seed: number, n = 25): boolean[][] {
  const r = mulberry32(seed)
  const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => r() > 0.52))
  const finder = (ox: number, oy: number) => {
    for (let y = -1; y <= 7; y++)
      for (let x = -1; x <= 7; x++) {
        const gx = ox + x
        const gy = oy + y
        if (gx < 0 || gy < 0 || gx >= n || gy >= n) continue
        const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3))
        grid[gy][gx] = ring !== 2 && ring !== 4
      }
  }
  finder(0, 0)
  finder(n - 7, 0)
  finder(0, n - 7)
  return grid
}
