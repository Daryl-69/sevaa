// Sliding-window limiter so the citizen check cannot be used to enumerate deeds.
export function createLimiter(max: number, windowMs: number) {
  let hits: number[] = []
  return {
    attempt(now = Date.now()) {
      hits = hits.filter((t) => now - t < windowMs)
      if (hits.length >= max) return { ok: false, remaining: 0, retryAt: hits[0] + windowMs }
      hits.push(now)
      return { ok: true, remaining: max - hits.length, retryAt: 0 }
    },
  }
}
