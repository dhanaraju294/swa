// The 8 SWA life domains + shared variant pools used by every game's
// procedural grammar. Tokens {name} {setting} {time} {thing} are substituted
// by the engine when synthesizing fresh scenarios.

import type { Rng } from '../prng';
import type { DomainId } from '../types';

export interface DomainDef {
  id: DomainId;
  label: string;
  settings: string[];
  things: string[];
}

export const DOMAINS: DomainDef[] = [
  {
    id: 'academic',
    label: 'Study & learning',
    settings: ['a study group session', 'an online lecture', 'the week before exams', 'a late library evening'],
    things: ['an assignment', 'a practice test', 'a group project', 'a presentation draft'],
  },
  {
    id: 'work',
    label: 'Work & early career',
    settings: ['a team meeting', 'a first week at a new job', 'a busy shift', 'a video call'],
    things: ['a report', 'a client email', 'a task handover', 'a job application'],
  },
  {
    id: 'creative',
    label: 'Creative projects',
    settings: ['a rehearsal room', 'a shared sketchbook', 'a draft in a shared doc', 'a quiet studio corner'],
    things: ['a portfolio piece', 'a short story', 'a demo track', 'a showcase entry'],
  },
  {
    id: 'friends',
    label: 'Friendships',
    settings: ['a group chat', 'a weekend plan', 'a long walk home', 'a birthday gathering'],
    things: ['a reply that never came', 'a plan that changed', 'an inside joke', 'a photo someone shared'],
  },
  {
    id: 'family',
    label: 'Family dynamics',
    settings: ['a family dinner', 'a Sunday video call', 'a shared chore list', 'a relative’s visit'],
    things: ['a household task', 'an old expectation', 'a family decision', 'a borrowed thing'],
  },
  {
    id: 'digital',
    label: 'Online & social media',
    settings: ['a late-night scroll', 'a comment thread', 'a status update', 'a busy group chat'],
    things: ['a muted notification', 'a tagged photo', 'a comparison spiral', 'a group invite'],
  },
  {
    id: 'health',
    label: 'Rest & personal health',
    settings: ['a slow morning', 'a restless night', 'a walk after dinner', 'a sick day at home'],
    things: ['a sleep schedule', 'a workout plan', 'a screen curfew', 'a meal routine'],
  },
  {
    id: 'uncertainty',
    label: 'Everyday uncertainties',
    settings: ['a delayed bus', 'a changed plan', 'a weather warning', 'an unanswered question'],
    things: ['a cancelled event', 'a rescheduled exam', 'a late message', 'a surprise visitor'],
  },
];

export const NAMES = ['Aditi', 'Sam', 'Rio', 'Nia', 'Kavi', 'Leah', 'Jonah', 'Priya', 'Marco', 'Tara'];

export const TIME_ATMOSPHERES = [
  'early in the morning',
  'late at night',
  'in the mid-afternoon',
  'just before dusk',
  'on a rainy evening',
  'in the middle of a busy week',
];

export function domainById(id: DomainId): DomainDef {
  return DOMAINS.find((d) => d.id === id) ?? DOMAINS[0];
}

export interface Variants {
  name: string;
  setting: string;
  time: string;
  thing: string;
}

export function makeVariants(rng: Rng, domain: DomainDef): Variants {
  return {
    name: rng.pick(NAMES),
    setting: rng.pick(domain.settings),
    time: rng.pick(TIME_ATMOSPHERES),
    thing: rng.pick(domain.things),
  };
}

export function fillTokens(template: string, v: Variants): string {
  return template
    .replace(/\{name\}/g, v.name)
    .replace(/\{setting\}/g, v.setting)
    .replace(/\{time\}/g, v.time)
    .replace(/\{thing\}/g, v.thing);
}
