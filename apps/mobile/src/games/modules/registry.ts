// The 10 official SWA Playbook games — metadata for the Arcade Hub.
// Component resolution lives in app/game.tsx (type-safe switch).

import type { GameId } from '../engine/types';
import type { GameMeta } from '../ui/shared';

export interface SwaGameMeta extends GameMeta {
  id: GameId;
  theme: string;
}

export const SWA_GAMES: SwaGameMeta[] = [
  {
    id: 'love-yourself',
    ordinal: 1,
    title: 'Love Yourself',
    subtitle: 'Inner Critic vs Inner Friend',
    invitation: 'Meet Pip. Notice the harsh voice, practise a fairer one.',
    theme: 'Self-love & self-acceptance',
    accent: '#D9A13C',
    accentSoft: '#F6EBD6',
    icon: 'rose-outline',
  },
  {
    id: 'believe-in-you',
    ordinal: 2,
    title: 'Believe in You',
    subtitle: 'What If I Tried?',
    invitation: 'Three gates, one traveller. Small steps count here.',
    theme: 'Self-confidence & self-belief',
    accent: '#5E7D53',
    accentSoft: '#E9EFE4',
    icon: 'map-outline',
  },
  {
    id: 'feel-to-heal',
    ordinal: 3,
    title: 'Feel to Heal',
    subtitle: 'Emotion Detective',
    invitation: 'Pick up the magnifying glass. Name what is really there.',
    theme: 'Emotional awareness & regulation',
    accent: '#7FA9BC',
    accentSoft: '#E7EFF3',
    icon: 'search-outline',
  },
  {
    id: 'grow-through-life',
    ordinal: 4,
    title: 'Grow Through Life',
    subtitle: 'The Second Chance',
    invitation: 'Follow a story, rewind a chapter, try another way.',
    theme: 'Personal growth & resilience',
    accent: '#7D6B99',
    accentSoft: '#EBE8F0',
    icon: 'refresh-circle-outline',
  },
  {
    id: 'one-step-at-a-time',
    ordinal: 5,
    title: 'One Step at a Time',
    subtitle: 'The Procrastination Trap',
    invitation: 'Plan a messy day with Alex. Make the first step smaller.',
    theme: 'Productivity & habit building',
    accent: '#B4644A',
    accentSoft: '#F5E8E2',
    icon: 'grid-outline',
  },
  {
    id: 'find-your-calm',
    ordinal: 6,
    title: 'Find Your Calm',
    subtitle: 'Thought Clouds',
    invitation: 'Drag drifting thoughts into place, then breathe — optionally.',
    theme: 'Stress management & inner peace',
    accent: '#7FA9BC',
    accentSoft: '#E7EFF3',
    icon: 'cloud-outline',
  },
  {
    id: 'better-together',
    ordinal: 7,
    title: 'Better Together',
    subtitle: 'Walk in Their Shoes',
    invitation: 'See both sides of a moment before you speak into it.',
    theme: 'Relationships & social awareness',
    accent: '#5E7D53',
    accentSoft: '#E9EFE4',
    icon: 'people-outline',
  },
  {
    id: 'let-it-go',
    ordinal: 8,
    title: 'Let It Go',
    subtitle: 'The Control Circle',
    invitation: 'Sort what is yours to influence, release what is not.',
    theme: 'Letting go & acceptance',
    accent: '#7D6B99',
    accentSoft: '#EBE8F0',
    icon: 'ellipse-outline',
  },
  {
    id: 'discover-you',
    ordinal: 9,
    title: 'Discover You',
    subtitle: 'Values Explorer',
    invitation: 'Four stations, one values constellation — yours to edit.',
    theme: 'Self-discovery & personal values',
    accent: '#D9A13C',
    accentSoft: '#F6EBD6',
    icon: 'compass-outline',
  },
  {
    id: 'see-the-good',
    ordinal: 10,
    title: 'See the Good',
    subtitle: 'The Positive Lens',
    invitation: 'Rotate the lens. Hold both feelings at once.',
    theme: 'Gratitude & perspective shifting',
    accent: '#D9A13C',
    accentSoft: '#F6EBD6',
    icon: 'camera-outline',
  },
];

export function gameMeta(gameId: GameId): SwaGameMeta {
  return SWA_GAMES.find((g) => g.id === gameId) ?? SWA_GAMES[0];
}
