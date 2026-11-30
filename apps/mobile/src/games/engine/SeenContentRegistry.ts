// Ironclad anti-repetition ledger. Tracks hashes of every scenario, thought
// cloud, emotion case, card, and perspective story ever served. The level
// generator is forbidden from serving any permutation whose fingerprint is
// already present here.
//
// Pure module (pluggable KeyValueStore) so unit tests run without React
// Native. The AsyncStorage adapter lives in storage.ts.

import { canonicalize, contentHash, orderHash } from './hash';
import type { KeyValueStore } from './types';

const LEDGER_KEY = 'swa.games.seen.v1';
const MAX_ENTRIES = 20000; // FIFO trim — decades of daily play

const memoryBackends = new Map<string, Map<string, true>>();

export class SeenContentRegistry {
  private hashes: string[] = [];
  private index = new Set<string>();
  private loaded = false;
  private readonly orderKey: string;

  constructor(
    private readonly store: KeyValueStore,
    private readonly scope: string,
  ) {
    // Scoped ledgers (per game or global) share one storage key but disjoint
    // in-memory caches; the persisted blob is keyed by scope.
    this.orderKey = `${LEDGER_KEY}:${scope}`;
    if (!memoryBackends.has(scope)) memoryBackends.set(scope, new Map());
  }

  private backend(): Map<string, true> {
    return memoryBackends.get(this.scope)!;
  }

  async load(): Promise<void> {
    if (this.loaded) return;
    const raw = await this.store.get(this.orderKey);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const h of parsed) {
            if (typeof h === 'string') {
              this.index.add(h);
              this.hashes.push(h);
            }
          }
        }
      } catch {
        // Corrupt ledger → start fresh; failing open is safe (only cost is a
        // rare repeat), failing closed would break the game.
      }
    }
    this.loaded = true;
  }

  has(canonical: string): boolean {
    return this.index.has(contentHash(canonical));
  }

  hasOrder(parts: (string | number)[]): boolean {
    return this.index.has(orderHash(parts));
  }

  /** Record canonical content AND its served option order. Returns the added
   * fingerprints so callers can log what became new. */
  async remember(parts: (string | number)[], orderParts?: (string | number)[]): Promise<string[]> {
    await this.load();
    const added: string[] = [];
    const push = (h: string) => {
      if (!this.index.has(h)) {
        this.index.add(h);
        this.hashes.push(h);
        this.backend().set(h, true);
        added.push(h);
      }
    };
    push(contentHash(canonicalize(parts)));
    if (orderParts && orderParts.length > 0) push(orderHash(orderParts));
    if (added.length > 0) await this.persist();
    return added;
  }

  private async persist(): Promise<void> {
    if (this.hashes.length > MAX_ENTRIES) {
      const dropped = this.hashes.splice(0, this.hashes.length - MAX_ENTRIES);
      for (const h of dropped) this.index.delete(h);
    }
    await this.store.set(this.orderKey, JSON.stringify(this.hashes));
  }

  get size(): number {
    return this.index.size;
  }

  async reset(): Promise<void> {
    this.hashes = [];
    this.index.clear();
    this.backend().clear();
    await this.store.delete(this.orderKey);
  }
}

/** Shared fingerprint helper for generators: fingerprint a level atom as its
 * structural role + rendered text. */
export function atomFingerprint(role: string, parts: (string | number)[]): string[] {
  return [role, ...parts.map((p) => String(p))];
}
