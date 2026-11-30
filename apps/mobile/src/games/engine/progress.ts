// Per-game endless progress + saved Try-It cards + telemetry consent.
// Pure store over a pluggable KeyValueStore.

import { GAME_IDS } from './types';
import type { GameId, GameProgress, KeyValueStore, SavedTryIt, GameTelemetryEvent } from './types';

const PROGRESS_KEY = 'swa.games.progress.v1';
const TELEMETRY_KEY = 'swa.games.telemetry.v1';
const MAX_TELEMETRY_EVENTS = 500;

function emptyProgress(): GameProgress {
  const currentLevel = {} as Record<GameId, number>;
  const completed = {} as Record<GameId, number>;
  for (const id of GAME_IDS) {
    currentLevel[id] = 1;
    completed[id] = 0;
  }
  return { currentLevel, completed, tryIts: [], telemetryConsent: false };
}

export class GameProgressStore {
  private cache: GameProgress | null = null;

  constructor(private readonly store: KeyValueStore) {}

  async load(): Promise<GameProgress> {
    if (this.cache) return this.cache;
    const raw = await this.store.get(PROGRESS_KEY);
    const base = emptyProgress();
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const p = parsed as Partial<GameProgress>;
          if (p.currentLevel) {
            for (const id of GAME_IDS) {
              const v = p.currentLevel[id];
              if (typeof v === 'number' && v >= 1) base.currentLevel[id] = Math.floor(v);
            }
          }
          if (p.completed) {
            for (const id of GAME_IDS) {
              const v = p.completed[id];
              if (typeof v === 'number' && v >= 0) base.completed[id] = Math.floor(v);
            }
          }
          if (Array.isArray(p.tryIts)) {
            base.tryIts = p.tryIts
              .filter((t): t is SavedTryIt => !!t && typeof t.id === 'string' && typeof t.text === 'string')
              .slice(-60);
          }
          base.telemetryConsent = p.telemetryConsent === true;
        }
      } catch {
        // Fresh start on corrupt data.
      }
    }
    this.cache = base;
    return base;
  }

  private async save(next: GameProgress): Promise<void> {
    this.cache = next;
    await this.store.set(PROGRESS_KEY, JSON.stringify(next));
  }

  /** Mark a level finished; advance the endless counter. Returns next level. */
  async completeLevel(gameId: GameId, level: number): Promise<number> {
    const p = await this.load();
    const next = { ...p, currentLevel: { ...p.currentLevel }, completed: { ...p.completed } };
    if (next.currentLevel[gameId] < level + 1) next.currentLevel[gameId] = level + 1;
    next.completed[gameId] = Math.max(next.completed[gameId], level);
    await this.save(next);
    return next.currentLevel[gameId];
  }

  async saveTryIt(gameId: GameId, text: string): Promise<SavedTryIt> {
    const p = await this.load();
    const card: SavedTryIt = {
      id: `tryit-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      gameId,
      text: text.trim().slice(0, 220),
      savedAt: Date.now(),
    };
    const next = { ...p, tryIts: [...p.tryIts, card].slice(-60) };
    await this.save(next);
    return card;
  }

  async removeTryIt(id: string): Promise<void> {
    const p = await this.load();
    await this.save({ ...p, tryIts: p.tryIts.filter((t) => t.id !== id) });
  }

  async setTelemetryConsent(enabled: boolean): Promise<void> {
    const p = await this.load();
    await this.save({ ...p, telemetryConsent: enabled });
    if (!enabled) await this.store.delete(TELEMETRY_KEY);
  }
}

// ─── Consent-gated on-device telemetry ──────────────────────────────────────
// Events contain only coarse interaction metadata (choice categories, whether
// rewrite/replay/pause was used, optional familiarity). Never free text.
// Nothing is recorded at all unless consent is explicitly enabled, and
// revoking consent deletes the log.

export class SwaGameTelemetry {
  constructor(
    private readonly store: KeyValueStore,
    private readonly progress: GameProgressStore,
  ) {}

  private async consented(): Promise<boolean> {
    const p = await this.progress.load();
    return p.telemetryConsent;
  }

  async dispatch(event: Omit<GameTelemetryEvent, 'at'>): Promise<void> {
    if (!(await this.consented())) return;
    const record: GameTelemetryEvent = { ...event, at: Date.now() };
    const raw = await this.store.get(TELEMETRY_KEY);
    let list: unknown[] = [];
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [];
      }
    }
    list.push(record);
    await this.store.set(TELEMETRY_KEY, JSON.stringify(list.slice(-MAX_TELEMETRY_EVENTS)));
  }

  async readAll(): Promise<(GameTelemetryEvent & { at: number })[]> {
    const raw = await this.store.get(TELEMETRY_KEY);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as (GameTelemetryEvent & { at: number })[]) : [];
    } catch {
      return [];
    }
  }

  async clear(): Promise<void> {
    await this.store.delete(TELEMETRY_KEY);
  }
}
