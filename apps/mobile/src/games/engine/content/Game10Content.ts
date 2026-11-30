// GAME 10 — SEE THE GOOD (The Positive Lens)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 20–21).

import type { DomainId, LensScene, SeeTheGoodLevel } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME10_GOLDEN: SeeTheGoodLevel = {
  gameId: 'see-the-good',
  levelNumber: 1,
  welcome: {
    title: 'Try looking through another lens.',
    copy: 'A situation can have more than one meaning. Looking at another perspective does not erase how you feel.',
  },
  scenes: [
    {
      situation: 'It is raining, and your outdoor plan has changed.',
      initial: 'I’m disappointed',
      alternatives: [
        'I can choose an indoor activity',
        'I can enjoy a quiet afternoon',
        'I can reschedule for next week',
      ],
    },
    {
      situation: 'A plan is taking longer than expected.',
      initial: 'This is frustrating',
      alternatives: [
        'I may need to adjust the plan',
        'I learned the task needs more time',
        'Half-way is still further than yesterday',
      ],
    },
    {
      situation: 'Look closely at one small moment from today.',
      initial: 'Nothing comes to mind yet',
      alternatives: [
        'Someone helped me or someone I helped',
        'A meal was enjoyable',
        'I completed a small task',
        'I had a moment of rest',
      ],
    },
  ],
  gratitude: {
    prompt: 'Is there one small thing you appreciate today? It is okay if nothing comes to mind.',
    options: [
      'A person',
      'Something I ate or drank',
      'A small comfort — warmth, quiet, shade',
      'Something I did or finished',
    ],
    nothingOption: 'Nothing comes to mind',
  },
  finish: {
    completion: 'You explored more than one way to view everyday situations.',
    reflectionPrompt:
      'Did exploring another perspective change anything for you, or did your first reaction still feel right?',
    tryIt: 'Notice one small moment today that you appreciate. You do not need to write it down unless you want to.',
    takeaway: 'Positive thinking is not ignoring what is difficult. It is allowing space for other possibilities too.',
  },
};

export interface Game10Template {
  domain: DomainId;
  scenes: { situation: string; initial: string; alternatives: string[] }[];
}

export const GAME10_TEMPLATES: Game10Template[] = [
  {
    domain: 'academic',
    scenes: [
      {
        situation: 'A class you were curious about is full this term.',
        initial: 'I’m annoyed I missed it',
        alternatives: [
          'I can ask to join next term early',
          'There may be a similar one with space',
          'A lighter term might serve me right now',
        ],
      },
      {
        situation: 'A presentation got moved to tomorrow, with less time to prepare.',
        initial: 'This is stressful',
        alternatives: [
          'A shorter runway forces the essentials',
          'I can ask whether notes will count',
          'I have done harder things on shorter notice',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'One explanation finally made sense',
          'A classmate shared their notes',
          'A seat by the window was exactly right',
        ],
      },
    ],
  },
  {
    domain: 'work',
    scenes: [
      {
        situation: 'Your carefully prepared meeting got shortened to ten minutes.',
        initial: 'That is frustrating',
        alternatives: [
          'Ten minutes forces the sharpest version',
          'The key people were in the room regardless',
          'I can send the rest as a one-pager',
        ],
      },
      {
        situation: 'A colleague was credited for something you started.',
        initial: 'I feel overlooked',
        alternatives: [
          'My next project is a chance to claim authorship early',
          'One moment of credit does not define my record',
          'I can mention it calmly to my manager',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'The coffee break chat was genuinely nice',
          'One email I dreaded turned out fine',
          'The desk by the window got some sun',
        ],
      },
    ],
  },
  {
    domain: 'creative',
    scenes: [
      {
        situation: 'The piece you liked least got the most attention.',
        initial: 'That feels unfair',
        alternatives: [
          'It shows people see something I under-value',
          'I can study what connected',
          'My favourite work can still find its people',
        ],
      },
      {
        situation: 'Your usual studio time was taken by repairs.',
        initial: 'This ruins the routine',
        alternatives: [
          'A change of room can shake ideas loose',
          'Sketching anywhere proves the practice travels',
          'The studio will be quieter tomorrow',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'One line came out exactly as imagined',
          'A colour matched on the first try',
          'Old work showed how far the hands have come',
        ],
      },
    ],
  },
  {
    domain: 'friends',
    scenes: [
      {
        situation: 'The group plan got smaller — only two people can come.',
        initial: 'It is disappointing',
        alternatives: [
          'Small plans are where real conversations live',
          'The others can join next time',
          'A quieter evening might suit everyone',
        ],
      },
      {
        situation: 'A friend took hours to reply to good news.',
        initial: 'They do not seem happy for me',
        alternatives: [
          'Some people answer joy slowly but deeply',
          'Their silence may be their busy hour, not their heart',
          'I can share the news with someone who is awake',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'A message made me laugh out loud',
          'Someone remembered a small detail about me',
          'The evening plan was exactly the right size',
        ],
      },
    ],
  },
  {
    domain: 'family',
    scenes: [
      {
        situation: 'The family visit got extended by two days.',
        initial: 'I need my space back',
        alternatives: [
          'Two extra dinners are two extra chances',
          'There will be time alone after — and it will be sweeter',
          'One planned hour to myself can hold the rest',
        ],
      },
      {
        situation: 'A relative commented on your path again.',
        initial: 'Here we go again',
        alternatives: [
          'The question is care wearing an old costume',
          'My calm answer is practice for harder rooms',
          'The topic ended sooner than it used to',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'Tea appeared without asking',
          'A story about the old days was actually funny',
          'Someone saved me the last piece',
        ],
      },
    ],
  },
  {
    domain: 'digital',
    scenes: [
      {
        situation: 'Your post got fewer likes than the last one.',
        initial: 'That stings',
        alternatives: [
          'Numbers wobble for reasons that are not about worth',
          'The people who needed it may have seen it',
          'Quiet posts often matter most later',
        ],
      },
      {
        situation: 'Someone posted photos from an event you missed.',
        initial: 'I feel left out',
        alternatives: [
          'There will be events that fit my calendar',
          'Their good evening took nothing from mine',
          'I can plan the thing I actually wanted',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'A comment genuinely helped me',
          'A saved post was exactly right today',
          'A conversation moved off-screen and got real',
        ],
      },
    ],
  },
  {
    domain: 'health',
    scenes: [
      {
        situation: 'The workout went worse than last week.',
        initial: 'I am going backwards',
        alternatives: [
          'Bodies move in waves, not lines',
          'A hard day teaches what the easy ones hide',
          'Showing up was the part that counts',
        ],
      },
      {
        situation: 'You slept badly before a full day.',
        initial: 'Today is wrecked',
        alternatives: [
          'One slow start does not write the day',
          'A walk at lunch can reset the middle',
          'Tonight can be the early night that pays tomorrow',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'The water actually helped',
          'Five stretches happened between things',
          'One honest “I’m tired today” was met with kindness',
        ],
      },
    ],
  },
  {
    domain: 'uncertainty',
    scenes: [
      {
        situation: 'The decision date moved again.',
        initial: 'The waiting is endless',
        alternatives: [
          'More time is more room to prepare',
          'A later answer usually means a fuller process',
          'There is a life to live inside the wait',
        ],
      },
      {
        situation: 'The plan depends on an answer that has not come.',
        initial: 'I cannot settle',
        alternatives: [
          'A provisional plan costs nothing',
          'Two versions can both be held lightly',
          'Not-knowing is a place, and it has good hours too',
        ],
      },
      {
        situation: 'Look closely at one small moment from today.',
        initial: 'Nothing comes to mind yet',
        alternatives: [
          'One thing stayed certain all day',
          'A stranger’s small kindness went in the memory bank',
          'The evening arrived and the sky looked fine',
        ],
      },
    ],
  },
];

export function renderGame10(template: Game10Template, v: Variants): LensScene[] {
  return template.scenes.map((s) => ({
    situation: fillTokens(s.situation, v),
    initial: s.initial,
    alternatives: s.alternatives,
  }));
}
