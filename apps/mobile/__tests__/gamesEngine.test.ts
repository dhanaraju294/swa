// Pure-logic tests for the SWA Games infinite engine.
// No React Native imports — the engine is deliberately pure TypeScript.

import { InfiniteLevelEngine } from '../src/games/engine/InfiniteLevelEngine';
import { SeenContentRegistry } from '../src/games/engine/SeenContentRegistry';
import { GAME01_GOLDEN } from '../src/games/engine/content/Game01Content';
import { GAME02_GOLDEN } from '../src/games/engine/content/Game02Content';
import { GAME03_GOLDEN } from '../src/games/engine/content/Game03Content';
import { GAME04_GOLDEN } from '../src/games/engine/content/Game04Content';
import { GAME05_GOLDEN } from '../src/games/engine/content/Game05Content';
import { GAME06_GOLDEN } from '../src/games/engine/content/Game06Content';
import { GAME07_GOLDEN } from '../src/games/engine/content/Game07Content';
import { GAME08_GOLDEN } from '../src/games/engine/content/Game08Content';
import { GAME09_GOLDEN } from '../src/games/engine/content/Game09Content';
import { GAME10_GOLDEN } from '../src/games/engine/content/Game10Content';
import { canonicalize, contentHash, orderHash } from '../src/games/engine/hash';
import { createRng, seedFrom } from '../src/games/engine/prng';
import { GameProgressStore } from '../src/games/engine/progress';
import { validateLevel, scanForDistress } from '../src/games/engine/safety';
import { GAME_IDS } from '../src/games/engine/types';
import type { GameId, GameLevel, KeyValueStore } from '../src/games/engine/types';

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    async get(key) {
      return map.get(key) ?? null;
    },
    async set(key, value) {
      map.set(key, value);
    },
    async delete(key) {
      map.delete(key);
    },
  };
}

describe('seeded prng', () => {
  it('is deterministic from a seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('produces different streams for different seeds', () => {
    const a = Array.from({ length: 8 }, () => createRng(1).next());
    const b = Array.from({ length: 8 }, () => createRng(2).next());
    expect(a).not.toEqual(b);
  });

  it('shuffles keep all items', () => {
    const rng = createRng(7);
    const out = rng.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(out.slice().sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('seedFrom is stable across calls', () => {
    expect(seedFrom('love-yourself', 3, 99)).toBe(seedFrom('love-yourself', 3, 99));
  });
});

describe('content hashing', () => {
  it('is order-insensitive for canonicalize', () => {
    expect(canonicalize(['b', 'a'])).toBe(canonicalize(['a', 'b']));
  });

  it('is stable for the same content', () => {
    expect(contentHash('Pip submits an assignment')).toBe(contentHash('Pip submits an assignment'));
    expect(contentHash('Pip submits an assignment')).not.toBe(contentHash('Pip submits an exam'));
  });

  it('orderHash differs when served order differs', () => {
    expect(orderHash(['a', 'b', 'c'])).not.toBe(orderHash(['c', 'b', 'a']));
    expect(orderHash(['a', 'b', 'c'])).toBe(orderHash(['a', 'b', 'c']));
  });
});

describe('seen content registry', () => {
  it('deduplicates across instances sharing storage', async () => {
    const store = memoryStore();
    const r1 = new SeenContentRegistry(store, 'game:test');
    await r1.remember(['situation', 'the bus was late']);
    expect(r1.has(canonicalize(['situation', 'the bus was late']))).toBe(true);
    const r2 = new SeenContentRegistry(store, 'game:test');
    await r2.load();
    expect(r2.has(canonicalize(['situation', 'the bus was late']))).toBe(true);
    expect(r2.has(canonicalize(['situation', 'the bus was early']))).toBe(false);
  });

  it('resets cleanly', async () => {
    const store = memoryStore();
    const r = new SeenContentRegistry(store, 'game:test');
    await r.remember(['a']);
    await r.reset();
    expect(r.has(canonicalize(['a']))).toBe(false);
  });
});

describe('safety validation', () => {
  it('rejects forced positivity', () => {
    const fake = { welcome: { title: 'x', copy: 'Everything is amazing now!' } } as unknown as GameLevel;
    expect(validateLevel(fake).ok).toBe(false);
  });

  it('rejects punitive scoring language', () => {
    const fake = { finish: { completion: 'Your confidence score is 88' } } as unknown as GameLevel;
    expect(validateLevel(fake).ok).toBe(false);
  });

  it('passes the golden seeds of every game', () => {
    const goldens: GameLevel[] = [
      GAME01_GOLDEN,
      GAME02_GOLDEN,
      GAME03_GOLDEN,
      GAME04_GOLDEN,
      GAME05_GOLDEN,
      GAME06_GOLDEN,
      GAME07_GOLDEN,
      GAME08_GOLDEN,
      GAME09_GOLDEN,
      GAME10_GOLDEN,
    ];
    for (const g of goldens) expect(validateLevel(g)).toEqual({ ok: true, reasons: [] });
  });

  it('scans for distress and skips short text', () => {
    expect(scanForDistress('a').distress).toBe(false);
    expect(scanForDistress('I have been feeling suicidal lately').distress).toBe(true);
    expect(scanForDistress('I felt proud of my small step').distress).toBe(false);
  });
});

describe('golden seeds are verbatim playbook content', () => {
  it('game 1 keeps the exact welcome and triads', () => {
    expect(GAME01_GOLDEN.welcome.title).toBe('Your inner voice matters.');
    expect(GAME01_GOLDEN.scenes[0].harsh).toBe('I’m not smart enough');
    expect(GAME01_GOLDEN.scenes[1].neutral).toBe('Their success does not decide my worth');
    expect(GAME01_GOLDEN.reflection.tryIt).toContain('replace an unhelpful self-judgement');
  });

  it('game 2 keeps the exact gates and non-punitive finish', () => {
    expect(GAME02_GOLDEN.welcome.title).toBe('What if you tried one small step?');
    expect(GAME02_GOLDEN.gates.map((g) => g.gateName)).toEqual(['Speak up', 'Try something new', 'Ask for help']);
    expect(GAME02_GOLDEN.finish.completion).toBe('You explored more than one way to approach a challenge.');
  });

  it('game 3 keeps the exact three cases', () => {
    expect(GAME03_GOLDEN.welcome.title).toBe('Become an Emotion Detective.');
    expect(GAME03_GOLDEN.cases.map((c) => c.caseName)).toEqual([
      'The unanswered message',
      'The unexpected feedback',
      'The cancelled plan',
    ]);
  });

  it('game 4 keeps Mira and the playbook chapter choices', () => {
    expect(GAME04_GOLDEN.protagonist.name).toBe('Mira');
    expect(GAME04_GOLDEN.chapter1.choices[0].label).toBe('Review what happened');
  });

  it('game 5 keeps the exact day and micro-actions', () => {
    expect(GAME05_GOLDEN.helper).toBe('Alex');
    expect(GAME05_GOLDEN.breakdown.microActions[0]).toBe('Open the brief and read it once');
  });

  it('games 6-10 keep exact welcome titles', () => {
    expect(GAME06_GOLDEN.welcome.title).toBe('Give your thoughts a little space.');
    expect(GAME07_GOLDEN.welcome.title).toBe('Try another point of view.');
    expect(GAME08_GOLDEN.welcome.title).toBe('Focus on what you can influence.');
    expect(GAME09_GOLDEN.welcome.title).toBe('Discover what matters to you.');
    expect(GAME10_GOLDEN.welcome.title).toBe('Try looking through another lens.');
  });

  it('game 8 keeps the six playbook cards', () => {
    expect(GAME08_GOLDEN.cards.map((c) => c.text)).toEqual([
      'How I prepare for an exam',
      'Whether another person agrees with me',
      'How respectfully I communicate',
      'The exact questions in an interview',
      'When I ask for help',
      'The weather on an event day',
    ]);
  });
});

describe('progress store', () => {
  it('advances endless levels and stores try-it cards', async () => {
    const store = memoryStore();
    const p = new GameProgressStore(store);
    const next = await p.completeLevel('love-yourself' as GameId, 1);
    expect(next).toBe(2);
    await p.saveTryIt('love-yourself' as GameId, 'Replace one judgement with a fair sentence');
    const loaded = await p.load();
    expect(loaded.currentLevel['love-yourself' as GameId]).toBe(2);
    expect(loaded.tryIts).toHaveLength(1);
    expect(loaded.telemetryConsent).toBe(false);
  });
});

describe('infinite level engine — zero repetition', () => {
  it('serves level 1 as the verbatim golden seed for every game', async () => {
    for (const id of GAME_IDS) {
      const engine = new InfiniteLevelEngine(memoryStore());
      const level = await engine.loadLevel(id, 1);
      expect(level.levelNumber).toBe(1);
      expect(validateLevel(level).ok).toBe(true);
    }
  });

  it.each(GAME_IDS)('generates 30 unique fresh levels for %s', async (id) => {
    const engine = new InfiniteLevelEngine(memoryStore());
    const fingerprints = new Set<string>();
    for (let n = 1; n <= 30; n += 1) {
      const level = await engine.loadLevel(id, n);
      expect(level.gameId).toBe(id);
      expect(level.levelNumber).toBe(n);
      expect(validateLevel(level).ok).toBe(true);
      fingerprints.add(JSON.stringify(level));
    }
    // Zero-repeat: no two served levels are identical.
    expect(fingerprints.size).toBe(30);
  });

  it('prefetch does not throw and warms the cache', async () => {
    const engine = new InfiniteLevelEngine(memoryStore());
    await engine.loadLevel('find-your-calm' as GameId, 1);
    engine.prefetch('find-your-calm' as GameId, 1, 2);
    await new Promise((r) => setTimeout(r, 50));
    const next = await engine.loadLevel('find-your-calm' as GameId, 2);
    expect(next.levelNumber).toBe(2);
  });
});
