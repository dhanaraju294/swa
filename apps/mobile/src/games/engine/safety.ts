// SWA psychological-safety guardrails, enforced in code.
// Every generated level passes validateLevel before it can be served, and
// every optional free-text reflection passes scanForDistress before storage.

import type { GameLevel, SafetyReport } from './types';

// Forced-positivity absolutes are never allowed in served copy.
// Negated absolutes ("without pretending everything is perfect") are the
// recommended SWA phrasing — only un-negated cheerleading is a violation.
const ABSOLUTE_POSITIVITY = [
  /(?<!pretending\s)(?<!without\s)everything is (amazing|perfect|great|wonderful)/i,
  /(?<!not\s)always be positive/i,
  /just (think positive|stay positive|be happy)/i,
  /good vibes only/i,
  /no reason to (be sad|feel bad)/i,
];

// Punitive scoring language is banned from any generated string.
const PUNITIVE = [
  /confidence score/i,
  /resilience score/i,
  /empathy score/i,
  /productivity grade/i,
  /you failed/i,
  /you (should|must) have/i,
  /that was (weak|stupid|wrong of you)/i,
];

const SAFE_SKIP_PHRASES = [
  'skip',
  'not ready yet',
  'none of these',
  'not sure',
  'nothing comes to mind',
  'pass for now',
  'decline',
  'return later',
];

function walkStrings(value: unknown, out: string[], depth = 0): void {
  if (depth > 12) return;
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const v of value) walkStrings(v, out, depth + 1);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value as Record<string, unknown>)) walkStrings(v, out, depth + 1);
  }
}

export function validateLevel(level: GameLevel): SafetyReport {
  const strings: string[] = [];
  walkStrings(level, strings);
  const reasons: string[] = [];
  for (const s of strings) {
    for (const re of ABSOLUTE_POSITIVITY) {
      if (re.test(s)) reasons.push(`forced-positivity: "${s.slice(0, 60)}"`);
    }
    for (const re of PUNITIVE) {
      if (re.test(s)) reasons.push(`punitive language: "${s.slice(0, 60)}"`);
    }
    if (s.length > 400) reasons.push('string exceeds 400 chars');
  }
  // Length caps keep every level comfortably readable.
  if (strings.length > 220) reasons.push('level has too many strings');
  return { ok: reasons.length === 0, reasons };
}

// ─── Distress pathway (optional free text only) ─────────────────────────────
// If a user indicates distress in private text, SWA opens a gentle support
// pathway instead of treating it as game content. Nothing is stored or shown
// to anyone else.

const DISTRESS_PATTERNS = [
  /\bsuicid\w*/i,
  /\bkill (myself|me)\b/i,
  /\bend (my|it all|my life)\b/i,
  /\bself[- ]harm\w*\b/i,
  /\bhurt(ing)? myself\b/i,
  /\bdon'?t want to (live|be here|exist)\b/i,
  /\bhopeless\b/i,
  /\bno (reason|point) (to|in) (living|going on)\b/i,
];

export interface DistressScanResult {
  distress: boolean;
}

export function scanForDistress(text: string): DistressScanResult {
  const t = text.trim();
  if (t.length < 3) return { distress: false };
  return { distress: DISTRESS_PATTERNS.some((re) => re.test(t)) };
}

export function isSkipPhrase(text: string): boolean {
  const t = text.toLowerCase();
  return SAFE_SKIP_PHRASES.some((p) => t.includes(p));
}
