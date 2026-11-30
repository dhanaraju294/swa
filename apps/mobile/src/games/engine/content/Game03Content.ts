// GAME 3 — FEEL TO HEAL (Emotion Detective)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 6–7).

import type { DetectiveCase, DomainId, FeelToHealLevel } from '../types';
import { fillTokens, type Variants } from './domains';

export const EMOTION_CHIPS = [
  'disappointed',
  'worried',
  'frustrated',
  'confused',
  'relieved',
  'excited',
  'calm',
  'embarrassed',
  'irritated',
  'motivated',
  'flexible',
  'neutral',
] as const;

export const RESPONSE_STRATEGIES = [
  'Pause',
  'Communicate',
  'Gather information',
  'Take a break',
  'Seek support',
] as const;

export const GAME03_GOLDEN: FeelToHealLevel = {
  gameId: 'feel-to-heal',
  levelNumber: 1,
  welcome: {
    title: 'Become an Emotion Detective.',
    copy: 'Feelings give us information. Let’s practise noticing them without judging them.',
  },
  cases: [
    {
      caseName: 'The unanswered message',
      situation: 'A friend has seen your message but has not replied.',
      emotionChips: ['worried', 'disappointed', 'irritated', 'neutral', 'calm', 'confused'],
      clueFacts: ['Your friend saw the message.', 'No reply has come yet.'],
      clueGuesses: ['They are upset with me', 'They are busy right now', 'My message was strange'],
      missingInfo: 'What their day actually looks like right now — it is not visible from here.',
      strategies: [...RESPONSE_STRATEGIES],
    },
    {
      caseName: 'The unexpected feedback',
      situation: 'A teacher points out a mistake in your work, in front of others.',
      emotionChips: ['embarrassed', 'frustrated', 'motivated', 'confused', 'calm', 'worried'],
      clueFacts: ['The teacher named one mistake.', 'Other people heard it.'],
      clueGuesses: ['Everyone now thinks I am behind', 'The teacher dislikes my work', 'I should have known better'],
      missingInfo: 'How the teacher treats everyone’s mistakes — one moment is not a pattern.',
      strategies: [...RESPONSE_STRATEGIES],
    },
    {
      caseName: 'The cancelled plan',
      situation: 'An event you were looking forward to is cancelled.',
      emotionChips: ['disappointed', 'relieved', 'frustrated', 'flexible', 'excited', 'neutral'],
      clueFacts: ['The event is cancelled.', 'You had been looking forward to it.'],
      clueGuesses: ['The whole week is ruined', 'Organisers did not care', 'I will never get to go'],
      missingInfo: 'Whether it will be rescheduled — that has not been decided yet.',
      strategies: [...RESPONSE_STRATEGIES],
    },
  ],
  finish: {
    completion: 'You practised noticing feelings and possible responses.',
    reflectionPrompt:
      'What helped you understand what you might be feeling: naming the emotion, looking at the facts, or choosing a response?',
    tryIt: 'Next time a strong feeling appears, pause and name it privately before deciding what to do.',
    takeaway:
      'You do not need to identify a feeling perfectly. Noticing that something is happening is a useful first step.',
  },
};

export interface Game03CaseTemplate {
  domain: DomainId;
  caseName: string;
  situation: string;
  emotionChips: string[];
  clueFacts: string[];
  clueGuesses: string[];
  missingInfo: string;
}

export const GAME03_CASE_TEMPLATES: Game03CaseTemplate[] = [
  {
    domain: 'academic',
    caseName: 'The returned mark',
    situation: '{Name} gets {thing} back with a lower mark than hoped, {time}.',
    emotionChips: ['disappointed', 'frustrated', 'motivated', 'embarrassed', 'neutral', 'calm'],
    clueFacts: ['The mark is lower than hoped.', 'One attempt is one data point.'],
    clueGuesses: ['I am bad at this subject', 'The marker was unfair', 'Everyone did better'],
    missingInfo: 'How the rest of the class actually did, and which parts lost marks.',
  },
  {
    domain: 'work',
    caseName: 'The delayed reply',
    situation: '{Name} sends {thing} and hears nothing for two days.',
    emotionChips: ['worried', 'irritated', 'confused', 'neutral', 'frustrated', 'calm'],
    clueFacts: ['Two days have passed.', 'The message was delivered.'],
    clueGuesses: ['They hated it', 'I am being ignored on purpose', 'I did something wrong'],
    missingInfo: 'The recipient’s workload this week — silence is rarely a verdict.',
  },
  {
    domain: 'creative',
    caseName: 'The quiet audience',
    situation: '{Name} shares {thing} with a group and the response is silence.',
    emotionChips: ['embarrassed', 'disappointed', 'confused', 'neutral', 'irritated', 'worried'],
    clueFacts: ['The work was shared.', 'No comments arrived yet.'],
    clueGuesses: ['They did not like it', 'My work is boring', 'They are tired of my posts'],
    missingInfo: 'Whether the group even saw the post before it scrolled away.',
  },
  {
    domain: 'friends',
    caseName: 'The changed plan',
    situation: 'A friend moves {setting} to another day, and {name} had been counting on it.',
    emotionChips: ['disappointed', 'relieved', 'frustrated', 'flexible', 'worried', 'neutral'],
    clueFacts: ['The plan moved to another day.', 'The friend gave a reason.'],
    clueGuesses: ['They are avoiding me', 'Our friendship is fading', 'I care more than they do'],
    missingInfo: 'What else is happening in the friend’s week.',
  },
  {
    domain: 'family',
    caseName: 'The sharp comment',
    situation: 'During {setting}, a family member makes a comment about {name}’s choices.',
    emotionChips: ['irritated', 'hurt', 'embarrassed', 'confused', 'calm', 'neutral'],
    clueFacts: ['One comment was made.', 'It was said quickly.'],
    clueGuesses: ['They think I am failing', 'They want to control me', 'They never approve'],
    missingInfo: 'Whether the comment was about worry, habit, or something unrelated entirely.',
  },
  {
    domain: 'digital',
    caseName: 'The comparison spiral',
    situation: '{time}, {name} scrolls {setting} and everyone seems to be achieving more.',
    emotionChips: ['disappointed', 'worried', 'frustrated', 'motivated', 'neutral', 'calm'],
    clueFacts: ['Feeds show highlights, not whole weeks.', 'The scroll happened late.'],
    clueGuesses: ['Everyone is ahead of me', 'I am the only one struggling', 'I am falling behind for good'],
    missingInfo: 'What those same people’s ordinary, unposted days look like.',
  },
  {
    domain: 'health',
    caseName: 'The restless night',
    situation: '{Name} sleeps badly before {setting} and wakes up heavy.',
    emotionChips: ['frustrated', 'worried', 'calm', 'neutral', 'confused', 'motivated'],
    clueFacts: ['One night went badly.', 'Bodies have ups and downs.'],
    clueGuesses: ['Tonight will fail too', 'I cannot cope tomorrow', 'Something is wrong with me'],
    missingInfo: 'What changed this week — caffeine, screens, stress — one night is not a pattern.',
  },
  {
    domain: 'uncertainty',
    caseName: 'The waiting room',
    situation: '{Name} is waiting for news about {thing}, and nothing has arrived yet.',
    emotionChips: ['worried', 'excited', 'impatient', 'neutral', 'confused', 'frustrated'],
    clueFacts: ['The result is not decided yet.', 'Waiting is the current task.'],
    clueGuesses: ['No news is bad news', 'I will be disappointed', 'They forgot about me'],
    missingInfo: 'The timeline the other side is working to.',
  },
];

export function renderGame03Case(template: Game03CaseTemplate, v: Variants): DetectiveCase {
  return {
    caseName: template.caseName,
    situation: fillTokens(template.situation, v),
    emotionChips: template.emotionChips,
    clueFacts: template.clueFacts,
    clueGuesses: template.clueGuesses,
    missingInfo: fillTokens(template.missingInfo, v),
    strategies: [...RESPONSE_STRATEGIES],
  };
}
