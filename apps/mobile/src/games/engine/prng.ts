// Seeded PRNG (mulberry32) — one generator instance owns all randomness for a
// generation call so results are reproducible from (gameId, level, registry
// snapshot). Pure module: safe for unit tests and worklet-free logic.

export interface Rng {
  next(): number; // [0, 1)
  int(maxExclusive: number): number; // [0, maxExclusive)
  pick<T>(items: readonly T[]): T;
  shuffled<T>(items: readonly T[]): T[];
  sample<T>(items: readonly T[], count: number): T[];
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (): number => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (maxExclusive: number): number => {
    if (maxExclusive <= 0) return 0;
    return Math.floor(next() * maxExclusive) % maxExclusive;
  };
  const pick = <T>(items: readonly T[]): T => items[int(items.length)];
  const shuffled = <T>(items: readonly T[]): T[] => {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  };
  const sample = <T>(items: readonly T[], count: number): T[] => shuffled(items).slice(0, Math.max(0, count));
  return { next, int, pick, shuffled, sample };
}

/** Stable numeric seed from strings — same inputs, same seed, forever. */
export function seedFrom(...parts: (string | number)[]): number {
  let h = 2166136261 >>> 0;
  const text = parts.join('|');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
