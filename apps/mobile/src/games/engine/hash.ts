// Content fingerprinting for the anti-repetition ledger.
// FNV-1a 32-bit plus length salt — collision odds are negligible for the
// content volumes SWA serves (thousands), and the ledger also stores the
// canonical string length to harden against accidental collisions.

export function contentHash(canonical: string): string {
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < canonical.length; i += 1) {
    h ^= canonical.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${h.toString(16)}-${canonical.length.toString(16)}`;
}

/** Canonicalize before hashing so trivial whitespace/order differences that
 * players cannot perceive still count as the same content. */
export function canonicalize(parts: (string | number)[]): string {
  return parts
    .map((p) => String(p).toLowerCase().replace(/\s+/g, ' ').trim())
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .join('§');
}

/** Choice ORDER is part of the served experience — permuted orders are fresh
 * layouts, so they hash separately from the content set. */
export function orderHash(parts: (string | number)[]): string {
  return contentHash(parts.map((p) => String(p).toLowerCase().replace(/\s+/g, ' ').trim()).join('|'));
}
