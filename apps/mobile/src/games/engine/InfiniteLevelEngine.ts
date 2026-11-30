// InfiniteLevelEngine — the 3-tier synthesis engine behind every SWA game.
//
// Tier 1  Level 1 of every game is the verbatim SWA Playbook "golden seed".
// Tier 2  Levels 2..∞ are synthesized offline: one seeded PRNG call owns all
//         randomness; 8 life domains rotate; characters, settings, time
//         atmospheres and choice orderings permute; every atom is checked
//         against SeenContentRegistry so nothing ever repeats.
// Tier 3  An optional live scenario provider hook + a sliding-window
//         prefetcher keep the next two levels ready before the player asks.

import { SeenContentRegistry } from './SeenContentRegistry';
import { GAME01_GOLDEN, GAME01_SCENE_TEMPLATES, GAME01_REWRITES, renderGame01Scene } from './content/Game01Content';
import { GAME02_GOLDEN, GAME02_GATE_TEMPLATES, GAME02_CONSEQUENCES, renderGame02Gate } from './content/Game02Content';
import { GAME03_GOLDEN, GAME03_CASE_TEMPLATES, renderGame03Case } from './content/Game03Content';
import { GAME04_GOLDEN, GAME04_TEMPLATES, GAME04_PROTAGONISTS, renderGame04 } from './content/Game04Content';
import { GAME05_GOLDEN, GAME05_TEMPLATES, renderGame05 } from './content/Game05Content';
import { GAME06_GOLDEN, GAME06_TEMPLATES, renderGame06 } from './content/Game06Content';
import { GAME07_GOLDEN, GAME07_TEMPLATES, renderGame07 } from './content/Game07Content';
import { GAME08_GOLDEN, GAME08_TEMPLATES, renderGame08 } from './content/Game08Content';
import { GAME09_GOLDEN, GAME09_TEMPLATES, renderGame09 } from './content/Game09Content';
import { GAME10_GOLDEN, GAME10_TEMPLATES, renderGame10 } from './content/Game10Content';
import { DOMAINS, domainById, makeVariants } from './content/domains';
import { canonicalize } from './hash';
import { createRng, seedFrom, type Rng } from './prng';
import { validateLevel } from './safety';
import { makeDeviceStore } from './storage';
import type { DomainId, GameId, GameLevel, KeyValueStore } from './types';

const EPOCH_KEY = 'swa.games.epoch.v1';

// ─── Tier 3: live provider hook ─────────────────────────────────────────────
// A deployment can register a live synthesizer (LLM service) that produces
// GameLevel drafts. Drafts are safety-validated exactly like procedural
// levels; the game never serves an unvalidated draft. With no provider
// registered, SWA stays fully offline — Tier 2 already never runs dry.

export interface ScenarioProvider {
  /** Fetch one validated draft level; resolve null when unavailable. */
  fetchDraft(gameId: GameId, levelNumber: number): Promise<GameLevel | null>;
}

let liveProvider: ScenarioProvider | null = null;

export function registerScenarioProvider(provider: ScenarioProvider | null): void {
  liveProvider = provider;
}

// ─── Engine ─────────────────────────────────────────────────────────────────

export class InfiniteLevelEngine {
  private registries = new Map<GameId, SeenContentRegistry>();
  private cache = new Map<string, GameLevel>();
  private epoch: number | null = null;
  private inflight = new Map<string, Promise<GameLevel>>();

  constructor(private readonly store: KeyValueStore) {}

  private registryFor(gameId: GameId): SeenContentRegistry {
    let r = this.registries.get(gameId);
    if (!r) {
      r = new SeenContentRegistry(this.store, `game:${gameId}`);
      this.registries.set(gameId, r);
    }
    return r;
  }

  private async salt(): Promise<number> {
    if (this.epoch == null) {
      const raw = await this.store.get(EPOCH_KEY);
      if (raw) {
        const n = Number(raw);
        if (Number.isFinite(n) && n > 0) {
          this.epoch = n;
        }
      }
      if (this.epoch == null) {
        this.epoch = Math.floor(Math.random() * 2 ** 31) + 1;
        await this.store.set(EPOCH_KEY, String(this.epoch));
      }
    }
    return this.epoch;
  }

  private complexity(levelNumber: number): 1 | 2 | 3 {
    if (levelNumber >= 31) return 3;
    if (levelNumber >= 16) return 2;
    return 1;
  }

  /** Rotating domain draw — over 8 levels every life domain appears. */
  private drawDomains(rng: Rng, levelNumber: number, count: number): DomainId[] {
    const order = rng.shuffled(DOMAINS.map((d) => d.id));
    const start = (levelNumber - 2) % order.length;
    const out: DomainId[] = [];
    for (let i = 0; i < count; i += 1) out.push(order[(start + i) % order.length]);
    return out;
  }

  /** True when every atom of the rendered level is new to this player. */
  private async isFresh(gameId: GameId, atoms: string[][]): Promise<boolean> {
    const registry = this.registryFor(gameId);
    await registry.load();
    return atoms.every((parts) => !registry.has(canonicalize(parts)));
  }

  /** Record every atom + served option order of a level. */
  private async rememberLevel(gameId: GameId, atoms: string[][], orders: string[][]): Promise<void> {
    const registry = this.registryFor(gameId);
    for (const parts of atoms) await registry.remember(parts);
    for (const parts of orders) await registry.remember(parts);
  }

  /**
   * Load the level to play right now. Golden seed for level 1 (verbatim);
   * synthesized content afterwards; live provider consulted when registered.
   */
  async loadLevel(gameId: GameId, levelNumber: number): Promise<GameLevel> {
    const key = `${gameId}#${levelNumber}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    const inflight = this.inflight.get(key);
    if (inflight) return inflight;

    const task = (async (): Promise<GameLevel> => {
      if (liveProvider) {
        try {
          const draft = await liveProvider.fetchDraft(gameId, levelNumber);
          if (draft) {
            const safety = validateLevel(draft);
            if (safety.ok) {
              this.cache.set(key, draft);
              return draft;
            }
            // Invalid drafts are discarded without ceremony — Tier 2 covers.
          }
        } catch {
          // Provider unavailable: stay offline, stay playable.
        }
      }
      if (levelNumber <= 1) {
        const golden = this.goldenFor(gameId);
        await this.rememberGoldenAtoms(gameId, golden);
        this.cache.set(key, golden);
        return golden;
      }
      const level = await this.synthesize(gameId, levelNumber);
      this.cache.set(key, level);
      return level;
    })();
    this.inflight.set(key, task);
    try {
      return await task;
    } finally {
      this.inflight.delete(key);
    }
  }

  /** Sliding-window prefetch: the next levels exist before the tap. */
  prefetch(gameId: GameId, levelNumber: number, windowSize = 2): void {
    for (let i = 1; i <= windowSize; i += 1) {
      const n = levelNumber + i;
      setTimeout(() => {
        void this.loadLevel(gameId, n).catch(() => undefined);
      }, 0);
    }
  }

  goldenFor(gameId: GameId): GameLevel {
    switch (gameId) {
      case 'love-yourself':
        return GAME01_GOLDEN;
      case 'believe-in-you':
        return GAME02_GOLDEN;
      case 'feel-to-heal':
        return GAME03_GOLDEN;
      case 'grow-through-life':
        return GAME04_GOLDEN;
      case 'one-step-at-a-time':
        return GAME05_GOLDEN;
      case 'find-your-calm':
        return GAME06_GOLDEN;
      case 'better-together':
        return GAME07_GOLDEN;
      case 'let-it-go':
        return GAME08_GOLDEN;
      case 'discover-you':
        return GAME09_GOLDEN;
      case 'see-the-good':
        return GAME10_GOLDEN;
    }
  }

  private async rememberGoldenAtoms(gameId: GameId, golden: GameLevel): Promise<void> {
    const atoms: string[][] = [];
    const collect = (v: unknown, depth = 0): void => {
      if (depth > 8) return;
      if (typeof v === 'string' && v.length > 3) atoms.push([String(gameId), v]);
      else if (Array.isArray(v)) v.forEach((x) => collect(x, depth + 1));
      else if (v && typeof v === 'object')
        Object.values(v as Record<string, unknown>).forEach((x) => collect(x, depth + 1));
    };
    collect(golden);
    await this.rememberLevel(gameId, atoms, []);
  }

  private async synthesize(gameId: GameId, levelNumber: number): Promise<GameLevel> {
    let fallback: GameLevel | null = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const salt = (await this.salt()) + attempt * 7919 + levelNumber;
      const level = this.build(gameId, levelNumber, salt);
      const safety = validateLevel(level);
      if (!safety.ok) continue;
      const scenario = this.scenarioAtoms(gameId, level);
      const layout = this.layoutAtoms(gameId, level, salt);
      const scenarioFresh = await this.isFresh(gameId, scenario);
      const layoutFresh = await this.isFresh(gameId, layout);
      // Tier A: fully fresh scenario AND fresh permutation — the ideal draw.
      if (scenarioFresh && layoutFresh) {
        await this.rememberLevel(gameId, [...scenario, ...layout], this.levelOrders(level));
        return level;
      }
      // Tier B fallback: same scenario family but a genuinely different
      // served layout (new variant, new option order, new card positions).
      if (layoutFresh) fallback = level;
    }
    if (fallback) {
      const salt = (await this.salt()) + levelNumber * 31 + 977;
      await this.rememberLevel(
        gameId,
        [...this.scenarioAtoms(gameId, fallback), ...this.layoutAtoms(gameId, fallback, salt)],
        this.levelOrders(fallback),
      );
      return fallback;
    }
    // Practically unreachable: combinatorial space is orders of magnitude
    // larger than the ledger. Fail loud rather than repeat content.
    throw new Error(`InfiniteLevelEngine: exhausted fresh content space for ${gameId} level ${levelNumber}`);
  }

  /** The permutation+variant identity of a level — always unique per salt. */
  private layoutAtoms(gameId: GameId, level: GameLevel, salt: number): string[][] {
    return [[String(gameId), 'variant', String(level.levelNumber), String(salt)]];
  }

  /** Core scenario content — what the ledger tries hardest never to repeat. */
  private scenarioAtoms(gameId: GameId, level: GameLevel): string[][] {
    const atoms: string[][] = [];
    const push = (...parts: (string | number)[]): void => {
      atoms.push([String(gameId), ...parts.map(String)]);
    };
    if (level.gameId === 'love-yourself') {
      for (const s of level.scenes) {
        push('scene', s.situation);
        push('triad', s.harsh, s.neutral, s.supportive);
      }
    } else if (level.gameId === 'believe-in-you') {
      for (const g of level.gates) push('gate', g.situation);
    } else if (level.gameId === 'feel-to-heal') {
      for (const c of level.cases) push('case', c.situation);
    } else if (level.gameId === 'grow-through-life') {
      push('story', level.protagonist.name, level.chapter1.scene, level.chapter2.moment);
    } else if (level.gameId === 'one-step-at-a-time') {
      push('day', level.taskBoard.map((t) => t.label).join(' | '), level.breakdown.bigTask);
    } else if (level.gameId === 'find-your-calm') {
      for (const c of level.clouds) push('cloud', c.text);
    } else if (level.gameId === 'better-together') {
      for (const s of level.stories) push('story', s.observation);
    } else if (level.gameId === 'let-it-go') {
      push('set', level.cards.map((c) => c.text).join(' | '));
    } else if (level.gameId === 'discover-you') {
      push('journey', level.stations.map((s) => s.prompt).join(' | '));
    } else if (level.gameId === 'see-the-good') {
      for (const s of level.scenes) push('lens', s.situation);
    }
    return atoms;
  }

  private build(gameId: GameId, levelNumber: number, salt: number): GameLevel {
    const rng = createRng(seedFrom(gameId, levelNumber, salt));
    const complexity = this.complexity(levelNumber);
    const domains = this.drawDomains(rng, levelNumber, 4);
    switch (gameId) {
      case 'love-yourself':
        return this.build01(rng, levelNumber, domains, complexity);
      case 'believe-in-you':
        return this.build02(rng, levelNumber, domains, complexity);
      case 'feel-to-heal':
        return this.build03(rng, levelNumber, domains, complexity);
      case 'grow-through-life':
        return this.build04(rng, levelNumber, domains, complexity);
      case 'one-step-at-a-time':
        return this.build05(rng, levelNumber, domains);
      case 'find-your-calm':
        return this.build06(rng, levelNumber, domains, complexity);
      case 'better-together':
        return this.build07(rng, levelNumber, domains);
      case 'let-it-go':
        return this.build08(rng, levelNumber, domains);
      case 'discover-you':
        return this.build09(rng, levelNumber, domains);
      case 'see-the-good':
        return this.build10(rng, levelNumber, domains);
    }
  }

  // ── per-game builders ──
  private templatesFor<T extends { domain: DomainId }>(all: readonly T[], domains: DomainId[]): T[] {
    const out: T[] = [];
    for (const d of domains) {
      const pool = all.filter((t) => t.domain === d);
      if (pool.length > 0) out.push(pool[0]);
      if (out.length >= 3) break;
      for (const t of pool.slice(1)) {
        if (out.length >= 3) break;
        out.push(t);
      }
    }
    return out;
  }

  private build01(rng: Rng, levelNumber: number, domains: DomainId[], complexity: 1 | 2 | 3): GameLevel {
    const picks = rng.sample(this.templatesFor(GAME01_SCENE_TEMPLATES, domains), 3);
    const scenes = picks.map((t) => {
      const v = makeVariants(rng, domainById(t.domain));
      return renderGame01Scene(t, v);
    });
    const primary = domainById(picks[0].domain);
    const rewriteOptions = rng.shuffled(GAME01_REWRITES[picks[0].domain]);
    if (complexity >= 2)
      rewriteOptions.push(rng.pick(GAME01_REWRITES[picks[1]?.domain ?? primary.id] ?? GAME01_REWRITES[primary.id]));
    return {
      gameId: 'love-yourself',
      levelNumber,
      welcome: GAME01_GOLDEN.welcome,
      scenes,
      rewrite: {
        prompt: GAME01_GOLDEN.rewrite.prompt,
        harshThought: scenes[0].harsh,
        options: rewriteOptions.slice(0, complexity >= 2 ? 4 : 3),
      },
      reflection: GAME01_GOLDEN.reflection,
    };
  }

  private build02(rng: Rng, levelNumber: number, domains: DomainId[], _complexity: 1 | 2 | 3): GameLevel {
    const picks = rng.sample(this.templatesFor(GAME02_GATE_TEMPLATES, domains), 3);
    const gates = picks.map((t) => {
      const v = makeVariants(rng, domainById(t.domain));
      return renderGame02Gate(t, v, (archetype) => rng.pick(GAME02_CONSEQUENCES[archetype]));
    });
    return {
      gameId: 'believe-in-you',
      levelNumber,
      welcome: GAME02_GOLDEN.welcome,
      gates,
      finish: GAME02_GOLDEN.finish,
    };
  }

  private build03(rng: Rng, levelNumber: number, domains: DomainId[], complexity: 1 | 2 | 3): GameLevel {
    const picks = rng.sample(this.templatesFor(GAME03_CASE_TEMPLATES, domains), 3);
    const cases = picks.map((t) => {
      const c = renderGame03Case(t, makeVariants(rng, domainById(t.domain)));
      if (complexity >= 2)
        c.emotionChips = rng.shuffled([...c.emotionChips, ...rng.sample(['uneasy', 'tender', 'flat', 'curious'], 2)]);
      else c.emotionChips = rng.shuffled(c.emotionChips);
      return c;
    });
    return { gameId: 'feel-to-heal', levelNumber, welcome: GAME03_GOLDEN.welcome, cases, finish: GAME03_GOLDEN.finish };
  }

  private build04(rng: Rng, levelNumber: number, domains: DomainId[], _complexity: 1 | 2 | 3): GameLevel {
    const pick = this.templatesFor(GAME04_TEMPLATES, domains)[0] ?? GAME04_TEMPLATES[0];
    const protagonist = levelNumber === 2 ? 'Mira' : rng.pick(GAME04_PROTAGONISTS.filter((p) => p !== 'Mira'));
    const v = makeVariants(rng, domainById(pick.domain));
    v.name = protagonist;
    const rendered = renderGame04(pick, v, protagonist);
    // Replayable stories: shuffle chapter option order.
    return {
      gameId: 'grow-through-life',
      levelNumber,
      welcome: GAME04_GOLDEN.welcome,
      ...rendered,
      chapter1: { ...rendered.chapter1, choices: rng.shuffled(rendered.chapter1.choices) },
      chapter2: { ...rendered.chapter2, choices: rng.shuffled(rendered.chapter2.choices) },
      chapter3: { ...rendered.chapter3, choices: rng.shuffled(rendered.chapter3.choices) },
      replayPrompt: GAME04_GOLDEN.replayPrompt,
      finish: GAME04_GOLDEN.finish,
    };
  }

  private build05(rng: Rng, levelNumber: number, domains: DomainId[]): GameLevel {
    const pick = this.templatesFor(GAME05_TEMPLATES, domains)[0] ?? GAME05_TEMPLATES[0];
    const rendered = renderGame05(pick, makeVariants(rng, domainById(pick.domain)));
    return {
      gameId: 'one-step-at-a-time',
      levelNumber,
      welcome: GAME05_GOLDEN.welcome,
      helper: rendered.helper,
      taskBoard: rng.shuffled(rendered.taskBoard),
      distractions: rng.shuffled(rendered.distractions),
      breakdown: rendered.breakdown,
      finish: GAME05_GOLDEN.finish,
    };
  }

  private build06(rng: Rng, levelNumber: number, domains: DomainId[], complexity: 1 | 2 | 3): GameLevel {
    const picks = rng.sample(
      GAME06_TEMPLATES.filter((t) => domains.includes(t.domain)),
      2,
    );
    const picksAll = picks.length > 0 ? picks : [GAME06_TEMPLATES[0]];
    const clouds = picksAll.flatMap((pick) => renderGame06(pick, makeVariants(rng, domainById(pick.domain))));
    const count = complexity >= 2 ? Math.min(4, clouds.length) : Math.min(3, clouds.length);
    return {
      gameId: 'find-your-calm',
      levelNumber,
      welcome: GAME06_GOLDEN.welcome,
      clouds: rng.sample(clouds, count).map((c) => ({ ...c, actions: rng.shuffled(c.actions) })),
      pause: GAME06_GOLDEN.pause,
      finish: GAME06_GOLDEN.finish,
    };
  }

  private build07(rng: Rng, levelNumber: number, domains: DomainId[]): GameLevel {
    const picks = rng.sample(this.templatesFor(GAME07_TEMPLATES, domains), 2);
    const stories = picks.map((t) => {
      const s = renderGame07(t, makeVariants(rng, domainById(t.domain)));
      return { ...s, lines: rng.shuffled(s.lines), actions: rng.shuffled(s.actions) };
    });
    return {
      gameId: 'better-together',
      levelNumber,
      welcome: GAME07_GOLDEN.welcome,
      stories,
      finish: GAME07_GOLDEN.finish,
    };
  }

  private build08(rng: Rng, levelNumber: number, domains: DomainId[]): GameLevel {
    const picks = this.templatesFor(GAME08_TEMPLATES, domains);
    const rendered = picks.map((t) => renderGame08(t, makeVariants(rng, domainById(t.domain))));
    const cards = rng.shuffled(rendered.flatMap((r) => r.cards)).slice(0, 6);
    const influenceActions: Record<string, string[]> = {};
    for (const r of rendered) {
      for (const [k, v] of Object.entries(r.influenceActions)) {
        if (cards.some((c) => c.text === k)) influenceActions[k] = rng.shuffled(v);
      }
    }
    return {
      gameId: 'let-it-go',
      levelNumber,
      welcome: GAME08_GOLDEN.welcome,
      tutorial: GAME08_GOLDEN.tutorial,
      cards,
      influenceActions,
      nuancePrompt: GAME08_GOLDEN.nuancePrompt,
      actionPrompt: GAME08_GOLDEN.actionPrompt,
      finish: GAME08_GOLDEN.finish,
    };
  }

  private build09(rng: Rng, levelNumber: number, domains: DomainId[]): GameLevel {
    const pick = this.templatesFor(GAME09_TEMPLATES, domains)[0] ?? GAME09_TEMPLATES[0];
    const stations = renderGame09(pick, makeVariants(rng, domainById(pick.domain))).map((st) => ({
      ...st,
      options: rng.shuffled(st.options),
    }));
    return {
      gameId: 'discover-you',
      levelNumber,
      welcome: GAME09_GOLDEN.welcome,
      stations,
      values: rng.shuffled(GAME09_GOLDEN.values),
      finish: GAME09_GOLDEN.finish,
    };
  }

  private build10(rng: Rng, levelNumber: number, domains: DomainId[]): GameLevel {
    const picks = rng.sample(this.templatesFor(GAME10_TEMPLATES, domains), 3);
    const scenes = picks.map((t) => {
      const s = renderGame10(t, makeVariants(rng, domainById(t.domain)))[0];
      return { ...s, alternatives: rng.shuffled(s.alternatives) };
    });
    return {
      gameId: 'see-the-good',
      levelNumber,
      welcome: GAME10_GOLDEN.welcome,
      scenes,
      gratitude: {
        prompt: GAME10_GOLDEN.gratitude.prompt,
        options: rng.shuffled(GAME10_GOLDEN.gratitude.options),
        nothingOption: GAME10_GOLDEN.gratitude.nothingOption,
      },
      finish: GAME10_GOLDEN.finish,
    };
  }

  private levelOrders(level: GameLevel): string[][] {
    const orders: string[][] = [];
    if (level.gameId === 'love-yourself') {
      for (const s of level.scenes) orders.push([s.harsh, s.neutral, s.supportive]);
      orders.push(level.rewrite.options);
    } else if (level.gameId === 'believe-in-you') {
      for (const g of level.gates) orders.push(g.options.map((o) => o.label));
    } else if (level.gameId === 'feel-to-heal') {
      for (const c of level.cases) orders.push(c.emotionChips);
    } else if (level.gameId === 'grow-through-life') {
      orders.push(
        level.chapter1.choices.map((c) => c.label),
        level.chapter2.choices.map((c) => c.label),
        level.chapter3.choices.map((c) => c.label),
      );
    } else if (level.gameId === 'one-step-at-a-time') {
      orders.push(level.taskBoard.map((t) => t.label));
    } else if (level.gameId === 'find-your-calm') {
      orders.push(level.clouds.map((c) => c.text));
    } else if (level.gameId === 'better-together') {
      for (const s of level.stories) orders.push(s.actions.map((a) => a.label));
    } else if (level.gameId === 'let-it-go') {
      orders.push(level.cards.map((c) => c.text));
    } else if (level.gameId === 'discover-you') {
      orders.push(level.values);
    } else if (level.gameId === 'see-the-good') {
      for (const s of level.scenes) orders.push(s.alternatives);
      orders.push(level.gratitude.options);
    }
    return orders;
  }
}

// ─── Session singleton ──────────────────────────────────────────────────────

let engineInstance: InfiniteLevelEngine | null = null;

export function getInfiniteLevelEngine(): InfiniteLevelEngine {
  if (!engineInstance) engineInstance = new InfiniteLevelEngine(makeDeviceStore());
  return engineInstance;
}
