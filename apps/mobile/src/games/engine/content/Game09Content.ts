// GAME 9 — DISCOVER YOU (Values Explorer)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 18–19).

import type { DiscoverYouLevel, DomainId, ValueStation } from '../types';
import { fillTokens, type Variants } from './domains';

export const VALUES_LIST = [
  'Connection',
  'Creativity',
  'Learning',
  'Freedom',
  'Honesty',
  'Security',
  'Achievement',
  'Kindness',
  'Curiosity',
  'Balance',
  'Contribution',
  'Adventure',
] as const;

export const GAME09_GOLDEN: DiscoverYouLevel = {
  gameId: 'discover-you',
  levelNumber: 1,
  welcome: {
    title: 'Discover what matters to you.',
    copy: 'Your values are the things that matter to you. There is no perfect list. Explore what feels important right now.',
  },
  stations: [
    {
      name: 'Time',
      prompt: 'You have a free afternoon. Which option feels most meaningful today?',
      options: [
        { label: 'Spend time with family or friends', valueHint: 'Connection' },
        { label: 'Make something creative', valueHint: 'Creativity' },
        { label: 'Learn a skill', valueHint: 'Learning' },
        { label: 'Rest and recharge', valueHint: 'Balance' },
      ],
    },
    {
      name: 'Challenge',
      prompt: 'Two good opportunities compete: a demanding project, or a steady one. What pulls you?',
      options: [
        { label: 'Take the challenging learning opportunity', valueHint: 'Achievement' },
        { label: 'Choose the stable and familiar option', valueHint: 'Security' },
        { label: 'Ask for more information before deciding', valueHint: 'Curiosity' },
      ],
    },
    {
      name: 'Relationships',
      prompt: 'A difficult conversation is coming. What matters most in how you handle it?',
      options: [
        { label: 'Prioritise honesty', valueHint: 'Honesty' },
        { label: 'Protect the relationship', valueHint: 'Kindness' },
        { label: 'Set a boundary', valueHint: 'Freedom' },
        { label: 'Seek a fair solution', valueHint: 'Balance' },
      ],
    },
    {
      name: 'Growth',
      prompt: 'A year from now, what kind of progress would feel meaningful?',
      options: [
        { label: 'Contributing to others', valueHint: 'Contribution' },
        { label: 'Achieving a long-held goal', valueHint: 'Achievement' },
        { label: 'Exploring something completely new', valueHint: 'Adventure' },
        { label: 'Creating more balance in life', valueHint: 'Balance' },
      ],
    },
  ],
  values: [...VALUES_LIST],
  finish: {
    completion: 'You created a snapshot of what matters to you today.',
    closingPrompt: 'Which value would you like to make a little more space for this week?',
    reflectionPrompt: 'Which value appeared most often in your choices, and does that feel true to you right now?',
    tryIt: 'Choose one value and plan one small action that expresses it this week.',
    takeaway: 'Your values are yours to define. They can guide choices, but they do not have to stay the same forever.',
  },
};

export interface Game09Template {
  domain: DomainId;
  stations: { name: string; prompt: string; options: { label: string; valueHint: string }[] }[];
}

export const GAME09_TEMPLATES: Game09Template[] = [
  {
    domain: 'academic',
    stations: [
      {
        name: 'Time',
        prompt: 'One free evening during term. What feels most meaningful?',
        options: [
          { label: 'A long dinner with classmates', valueHint: 'Connection' },
          { label: 'Sketching ideas for a side project', valueHint: 'Creativity' },
          { label: 'Reading one chapter beyond the syllabus', valueHint: 'Curiosity' },
          { label: 'An early night, guilt-free', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'A hard elective or a safe one?',
        options: [
          { label: 'The hard elective — stretch me', valueHint: 'Achievement' },
          { label: 'The safe one — protect my peace', valueHint: 'Security' },
          { label: 'Ask seniors about both first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A group member is not carrying their weight. What leads?',
        options: [
          { label: 'Say it plainly', valueHint: 'Honesty' },
          { label: 'Understand their situation first', valueHint: 'Kindness' },
          { label: 'Define what I will and won’t do', valueHint: 'Freedom' },
          { label: 'Propose a fair split', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make this year feel well spent?',
        options: [
          { label: 'Tutoring someone who struggles', valueHint: 'Contribution' },
          { label: 'Top marks in my best subject', valueHint: 'Achievement' },
          { label: 'A subject I know nothing about', valueHint: 'Adventure' },
          { label: 'Study and rest in honest measure', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'work',
    stations: [
      {
        name: 'Time',
        prompt: 'A quiet Friday afternoon appears. What earns it?',
        options: [
          { label: 'Coffee with the new teammate', valueHint: 'Connection' },
          { label: 'A prototype nobody asked for', valueHint: 'Creativity' },
          { label: 'A course module for next quarter', valueHint: 'Learning' },
          { label: 'Logging off early, fully', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'A visible risky project or a steady reliable one?',
        options: [
          { label: 'The visible, risky one', valueHint: 'Achievement' },
          { label: 'The steady one — steady is underrated', valueHint: 'Security' },
          { label: 'A week to gather facts first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A teammate’s work affects yours and they keep slipping. What guides you?',
        options: [
          { label: 'A direct, kind word today', valueHint: 'Honesty' },
          { label: 'Covering them once, quietly', valueHint: 'Kindness' },
          { label: 'A clear boundary on my hours', valueHint: 'Freedom' },
          { label: 'A joint fix agreed with the lead', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'A year from now, what would make you proud of this job?',
        options: [
          { label: 'Someone I mentored thriving', valueHint: 'Contribution' },
          { label: 'A project shipped that I owned', valueHint: 'Achievement' },
          { label: 'A skill nobody here has yet', valueHint: 'Adventure' },
          { label: 'Work that never ate my evenings', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'creative',
    stations: [
      {
        name: 'Time',
        prompt: 'A whole free Sunday. Where does it go?',
        options: [
          { label: 'Making with a friend in the same room', valueHint: 'Connection' },
          { label: 'Deep in a messy new piece', valueHint: 'Creativity' },
          { label: 'Studying a master’s technique', valueHint: 'Learning' },
          { label: 'Walking, looking, filling nothing', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'A commission in a style you dislike, or a personal piece nobody asked for?',
        options: [
          { label: 'The commission — grow by constraint', valueHint: 'Achievement' },
          { label: 'The personal piece — protect the voice', valueHint: 'Freedom' },
          { label: 'Both, slowly — ask the client about timing', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A collaborator wants a direction you think is wrong. What leads?',
        options: [
          { label: 'My honest concern, said once, clearly', valueHint: 'Honesty' },
          { label: 'Their vision — it is their baby too', valueHint: 'Kindness' },
          { label: 'A trial of both versions', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make the next year of making feel right?',
        options: [
          { label: 'Teaching a beginner class', valueHint: 'Contribution' },
          { label: 'One finished piece I am truly proud of', valueHint: 'Achievement' },
          { label: 'A medium I have never touched', valueHint: 'Adventure' },
          { label: 'Making that fits inside a full life', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'friends',
    stations: [
      {
        name: 'Time',
        prompt: 'An unexpected free evening. What matters most?',
        options: [
          { label: 'Calling the friend I have been missing', valueHint: 'Connection' },
          { label: 'Journaling and a long playlist', valueHint: 'Balance' },
          { label: 'Trying the new place alone', valueHint: 'Adventure' },
          { label: 'That online course I saved', valueHint: 'Learning' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'A trip that scares you a little, or a weekend that restores you?',
        options: [
          { label: 'The trip — say yes to the shake-up', valueHint: 'Adventure' },
          { label: 'The restful weekend', valueHint: 'Security' },
          { label: 'Check the budget and dates first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A friend shares a secret and asks you not to tell. It affects another friend. What leads?',
        options: [
          { label: 'Keep the secret, hold the weight', valueHint: 'Honesty' },
          { label: 'Tell them to share it themselves, soon', valueHint: 'Kindness' },
          { label: 'Name my discomfort with being in the middle', valueHint: 'Freedom' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make your friendships richer in a year?',
        options: [
          { label: 'Being the one who organises', valueHint: 'Contribution' },
          { label: 'Deeper, fewer, truer', valueHint: 'Connection' },
          { label: 'A whole new circle', valueHint: 'Adventure' },
          { label: 'Friend time that stopped eating my sleep', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'family',
    stations: [
      {
        name: 'Time',
        prompt: 'A free evening and the family is around. What feels right?',
        options: [
          { label: 'Cooking with whoever wanders into the kitchen', valueHint: 'Connection' },
          { label: 'Sorting the old photo albums', valueHint: 'Contribution' },
          { label: 'Teaching a relative the thing they keep asking about', valueHint: 'Kindness' },
          { label: 'A quiet room and a closed door', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'The family business expects you, or your own path calls?',
        options: [
          { label: 'Say my path out loud, gently', valueHint: 'Freedom' },
          { label: 'Try the family way for a year', valueHint: 'Security' },
          { label: 'Ask for a summer in each first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A relative keeps commenting on your choices. What leads?',
        options: [
          { label: 'One honest sentence, said warm', valueHint: 'Honesty' },
          { label: 'Hearing the care under the comment', valueHint: 'Kindness' },
          { label: 'A boundary, kindly repeated', valueHint: 'Freedom' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make you proud of how you family, in a year?',
        options: [
          { label: 'Being the calm one more often', valueHint: 'Contribution' },
          { label: 'One tradition started that is mine', valueHint: 'Creativity' },
          { label: 'A hard talk finally had', valueHint: 'Honesty' },
          { label: 'Visits that end before the fraying', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'digital',
    stations: [
      {
        name: 'Time',
        prompt: 'Twenty spare minutes and a phone in hand. What earns them?',
        options: [
          { label: 'A voice note to a faraway friend', valueHint: 'Connection' },
          { label: 'Two posts drafted for later', valueHint: 'Creativity' },
          { label: 'One good long article', valueHint: 'Learning' },
          { label: 'Phone face-down, window instead', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'Post the honest thing or the safe thing?',
        options: [
          { label: 'The honest thing', valueHint: 'Honesty' },
          { label: 'The safe thing — protect the peace', valueHint: 'Security' },
          { label: 'Sleep on it', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A group chat turns sour about someone absent. What leads?',
        options: [
          { label: 'Say something fair, once', valueHint: 'Honesty' },
          { label: 'Change the subject kindly', valueHint: 'Kindness' },
          { label: 'Leave the chat quietly', valueHint: 'Freedom' },
          { label: 'Raise it with the person directly later', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'A year from now, what would make your online life feel like yours?',
        options: [
          { label: 'A small corner that helps people', valueHint: 'Contribution' },
          { label: 'A body of work with my name on it', valueHint: 'Achievement' },
          { label: 'A platform or medium I have never tried', valueHint: 'Adventure' },
          { label: 'Hours that follow my choices, not the scroll', valueHint: 'Freedom' },
        ],
      },
    ],
  },
  {
    domain: 'health',
    stations: [
      {
        name: 'Time',
        prompt: 'A free morning. What feels most meaningful today?',
        options: [
          { label: 'A slow breakfast with someone', valueHint: 'Connection' },
          { label: 'A walk with the good playlist', valueHint: 'Balance' },
          { label: 'Trying the swim class', valueHint: 'Adventure' },
          { label: 'Reading about how bodies actually work', valueHint: 'Learning' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'The ambitious training plan or the gentle one?',
        options: [
          { label: 'Ambitious — I want to see what happens', valueHint: 'Achievement' },
          { label: 'Gentle — consistency over intensity', valueHint: 'Security' },
          { label: 'Ask the physio first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'A friend keeps cancelling the shared workouts. What leads?',
        options: [
          { label: 'Say what the plan means to me', valueHint: 'Honesty' },
          { label: 'Ask what is draining them', valueHint: 'Kindness' },
          { label: 'Keep going solo, happily', valueHint: 'Freedom' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make next year feel healthier — truly?',
        options: [
          { label: 'Cooking for people more often', valueHint: 'Contribution' },
          { label: 'A strength number I have never hit', valueHint: 'Achievement' },
          { label: 'A sport I have never tried', valueHint: 'Adventure' },
          { label: 'Sleep that stopped being negotiable', valueHint: 'Balance' },
        ],
      },
    ],
  },
  {
    domain: 'uncertainty',
    stations: [
      {
        name: 'Time',
        prompt: 'A waiting-room kind of day. What makes the hours meaningful?',
        options: [
          { label: 'Sitting with someone else who waits', valueHint: 'Connection' },
          { label: 'Writing about the not-knowing', valueHint: 'Creativity' },
          { label: 'Learning how these decisions usually go', valueHint: 'Learning' },
          { label: 'One episode, one tea, no refreshing', valueHint: 'Balance' },
        ],
      },
      {
        name: 'Challenge',
        prompt: 'The bold option that might fail, or the small sure one?',
        options: [
          { label: 'Bold — regret weighs more than failure', valueHint: 'Adventure' },
          { label: 'Small and sure — steadiness first', valueHint: 'Security' },
          { label: 'One week of questions first', valueHint: 'Curiosity' },
        ],
      },
      {
        name: 'Relationships',
        prompt: 'People keep asking about the uncertain thing. What leads?',
        options: [
          { label: 'One honest line, repeated kindly', valueHint: 'Honesty' },
          { label: 'Thank them and change the topic', valueHint: 'Kindness' },
          { label: '“I will share when there is news” — a boundary', valueHint: 'Freedom' },
        ],
      },
      {
        name: 'Growth',
        prompt: 'What would make this uncertain season feel well lived?',
        options: [
          { label: 'Helping someone through their own wait', valueHint: 'Contribution' },
          { label: 'A decision made and owned', valueHint: 'Achievement' },
          { label: 'A new place or path tried on', valueHint: 'Adventure' },
          { label: 'Days that stayed whole either way', valueHint: 'Balance' },
        ],
      },
    ],
  },
];

export function renderGame09(template: Game09Template, v: Variants): ValueStation[] {
  return template.stations.map((s) => ({
    name: s.name,
    prompt: fillTokens(s.prompt, v),
    options: s.options,
  }));
}
