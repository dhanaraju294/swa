// SWA Games — shared engine types.
// Pure data only: no React Native imports so the engine is unit-testable.

export type GameId =
  | 'love-yourself'
  | 'believe-in-you'
  | 'feel-to-heal'
  | 'grow-through-life'
  | 'one-step-at-a-time'
  | 'find-your-calm'
  | 'better-together'
  | 'let-it-go'
  | 'discover-you'
  | 'see-the-good';

export const GAME_IDS: GameId[] = [
  'love-yourself',
  'believe-in-you',
  'feel-to-heal',
  'grow-through-life',
  'one-step-at-a-time',
  'find-your-calm',
  'better-together',
  'let-it-go',
  'discover-you',
  'see-the-good',
];

export type DomainId = 'academic' | 'work' | 'creative' | 'friends' | 'family' | 'digital' | 'health' | 'uncertainty';

export type Complexity = 1 | 2 | 3;

// ─── Per-game level content schemas ─────────────────────────────────────────

// Game 1 — LOVE YOURSELF: Inner Critic vs Inner Friend
export interface LoveSelfScene {
  situation: string;
  ask: string;
  harsh: string;
  neutral: string;
  supportive: string;
}
export interface LoveYourselfLevel {
  gameId: 'love-yourself';
  levelNumber: number;
  welcome: { title: string; copy: string };
  scenes: LoveSelfScene[];
  rewrite: { prompt: string; harshThought: string; options: string[] };
  reflection: { prompt: string; tryIt: string; completion: string; takeaway: string };
}

// Game 2 — BELIEVE IN YOU: What If I Tried?
export type GateArchetype = 'act' | 'prepare' | 'pause';
export interface GateOption {
  label: string;
  archetype: GateArchetype;
  consequence: string;
}
export interface ConfidenceGate {
  gateName: string;
  situation: string;
  prompt: string;
  options: GateOption[];
  smallSteps: string[];
}
export interface BelieveInYouLevel {
  gameId: 'believe-in-you';
  levelNumber: number;
  welcome: { title: string; copy: string; cta: string };
  gates: ConfidenceGate[];
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 3 — FEEL TO HEAL: Emotion Detective
export interface DetectiveCase {
  caseName: string;
  situation: string;
  emotionChips: string[];
  clueFacts: string[];
  clueGuesses: string[];
  missingInfo: string;
  strategies: string[];
}
export interface FeelToHealLevel {
  gameId: 'feel-to-heal';
  levelNumber: number;
  welcome: { title: string; copy: string };
  cases: DetectiveCase[];
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 4 — GROW THROUGH LIFE: The Second Chance
export interface StoryChoice {
  label: string;
  outcome: string;
}
export interface GrowThroughLifeLevel {
  gameId: 'grow-through-life';
  levelNumber: number;
  welcome: { title: string; copy: string };
  protagonist: { name: string; pursuit: string };
  chapter1: { scene: string; choices: StoryChoice[] };
  chapter2: { moment: string; choices: StoryChoice[] };
  chapter3: { prompt: string; choices: StoryChoice[] };
  replayPrompt: string;
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 5 — ONE STEP AT A TIME: The Procrastination Trap
export interface PlannerTask {
  label: string;
  category: string;
  effort: 1 | 2 | 3;
  importance: 1 | 2 | 3;
}
export interface PlannerDistraction {
  label: string;
  responses: string[];
}
export interface OneStepLevel {
  gameId: 'one-step-at-a-time';
  levelNumber: number;
  welcome: { title: string; copy: string };
  helper: string;
  taskBoard: PlannerTask[];
  distractions: PlannerDistraction[];
  breakdown: { bigTask: string; microActions: string[] };
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 6 — FIND YOUR CALM: Thought Clouds
export interface ThoughtCloud {
  text: string;
  actions: string[];
}
export interface FindYourCalmLevel {
  gameId: 'find-your-calm';
  levelNumber: number;
  welcome: { title: string; copy: string };
  clouds: ThoughtCloud[];
  pause: { breathCopy: string; groundingCopy: string };
  finish: { closing: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 7 — BETTER TOGETHER: Walk in Their Shoes
export interface PerspectiveStory {
  observation: string;
  prompt: string;
  perspectives: string[];
  communicationPrompt: string;
  lines: string[];
  actions: { label: string; archetype: string; consequence: string }[];
}
export interface BetterTogetherLevel {
  gameId: 'better-together';
  levelNumber: number;
  welcome: { title: string; copy: string };
  stories: PerspectiveStory[];
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 8 — LET IT GO: The Control Circle
export type ControlZone = 'influence' | 'outside' | 'nuance';
export interface ControlCard {
  text: string;
  zone: ControlZone;
}
export interface LetItGoLevel {
  gameId: 'let-it-go';
  levelNumber: number;
  welcome: { title: string; copy: string };
  tutorial: { influence: string; outside: string };
  cards: ControlCard[];
  influenceActions: Record<string, string[]>;
  nuancePrompt: string;
  actionPrompt: string;
  finish: { closing: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 9 — DISCOVER YOU: Values Explorer
export interface ValueStation {
  name: string;
  prompt: string;
  options: { label: string; valueHint: string }[];
}
export interface DiscoverYouLevel {
  gameId: 'discover-you';
  levelNumber: number;
  welcome: { title: string; copy: string };
  stations: ValueStation[];
  values: string[];
  finish: { completion: string; closingPrompt: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

// Game 10 — SEE THE GOOD: The Positive Lens
export interface LensScene {
  situation: string;
  initial: string;
  alternatives: string[];
}
export interface SeeTheGoodLevel {
  gameId: 'see-the-good';
  levelNumber: number;
  welcome: { title: string; copy: string };
  scenes: LensScene[];
  gratitude: { prompt: string; options: string[]; nothingOption: string };
  finish: { completion: string; reflectionPrompt: string; tryIt: string; takeaway: string };
}

export type GameLevel =
  | LoveYourselfLevel
  | BelieveInYouLevel
  | FeelToHealLevel
  | GrowThroughLifeLevel
  | OneStepLevel
  | FindYourCalmLevel
  | BetterTogetherLevel
  | LetItGoLevel
  | DiscoverYouLevel
  | SeeTheGoodLevel;

// ─── Telemetry (consent-gated; stored on-device only) ───────────────────────

export type TelemetryKind =
  'choice' | 'rewrite' | 'skip' | 'replay' | 'pause-used' | 'pause-skipped' | 'familiarity' | 'level-complete';

export interface GameTelemetryEvent {
  gameId: GameId;
  level: number;
  kind: TelemetryKind;
  /** Coarse category (e.g. archetype / zone), never free text. */
  category?: string;
  at: number;
}

export type FamiliarityRating = 'not-at-all' | 'a-little' | 'a-lot';

// ─── Progress persistence ───────────────────────────────────────────────────

export interface SavedTryIt {
  id: string;
  gameId: GameId;
  text: string;
  savedAt: number;
}

export interface GameProgress {
  /** Next level number the player will start (1-based). */
  currentLevel: Record<GameId, number>;
  /** Total levels completed per game. */
  completed: Record<GameId, number>;
  tryIts: SavedTryIt[];
  /** Consent for on-device interaction notes. Default false — nothing recorded until enabled. */
  telemetryConsent: boolean;
}

export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

// ─── Safety ─────────────────────────────────────────────────────────────────

export interface SafetyReport {
  ok: boolean;
  reasons: string[];
}
