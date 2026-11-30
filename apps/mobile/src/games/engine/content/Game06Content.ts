// GAME 6 — FIND YOUR CALM (Thought Clouds)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 12–13).

import type { DomainId, FindYourCalmLevel, ThoughtCloud } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME06_GOLDEN: FindYourCalmLevel = {
  gameId: 'find-your-calm',
  levelNumber: 1,
  welcome: {
    title: 'Give your thoughts a little space.',
    copy: 'Thoughts can feel busy. You do not have to solve every thought right now.',
  },
  clouds: [
    {
      text: 'I have a presentation tomorrow.',
      actions: [
        'I can prepare for tomorrow’s presentation',
        'I can practise the opening once',
        'I can choose when to take a short break',
      ],
    },
    {
      text: 'What will everyone think of me?',
      actions: [
        'I cannot fully control how every person will react',
        'I can focus on what I want to say',
        'I can ask one trusted person for their view',
      ],
    },
    {
      text: 'I have not started preparing.',
      actions: [
        'I can start with one small piece now',
        'I can write the first rough line',
        'I can set ten minutes on a timer',
      ],
    },
  ],
  pause: {
    breathCopy: 'If you want, take one slow breath. You can skip this at any time.',
    groundingCopy: 'Or, if breathing is not your thing: notice 5 things around you. Name them slowly, in your head.',
  },
  finish: {
    closing: 'You can notice a thought without having to follow it.',
    reflectionPrompt: 'Which thought felt easiest to sort, and which one felt difficult?',
    tryIt: 'Write down one thing you can influence today and one thing you are willing to leave uncertain for now.',
    takeaway: 'You may not control every outcome, but you can often choose one helpful next step.',
  },
};

export interface Game06Template {
  domain: DomainId;
  clouds: { text: string; actions: string[] }[];
}

export const GAME06_TEMPLATES: Game06Template[] = [
  {
    domain: 'academic',
    clouds: [
      {
        text: 'The exam date might move again.',
        actions: [
          'I can check the official page once, not every hour',
          'I can prepare for either date',
          'I can ask the teacher to confirm',
        ],
      },
      {
        text: 'What if I fail the whole year?',
        actions: [
          'That thought is heavy, and it is a guess',
          'I can look at what actually happens in a resit',
          'I can talk to someone who has been through it',
        ],
      },
      {
        text: 'I still have not made a revision plan.',
        actions: [
          'I can plan one week, not the whole term',
          'I can pick the first topic now',
          'I can copy a simple plan from a friend',
        ],
      },
      {
        text: 'A group member has not sent their part.',
        actions: [
          'I can send one clear reminder',
          'I can plan the work without their part',
          'I can tell the teacher early if needed',
        ],
      },
    ],
  },
  {
    domain: 'work',
    clouds: [
      {
        text: 'The client has not confirmed the meeting.',
        actions: [
          'I can send a one-line confirmation',
          'I can prepare for either time',
          'I can use the wait to draft the agenda',
        ],
      },
      {
        text: 'What if they think I am too slow?',
        actions: [
          'I cannot fully control their read on speed',
          'I can share an honest update on progress',
          'I can ask what deadline actually matters',
        ],
      },
      {
        text: 'My inbox is a wall.',
        actions: [
          'I can triage ten today',
          'I can archive anything older than a month',
          'I can answer the two that block others',
        ],
      },
      {
        text: 'The deadline may move again.',
        actions: [
          'I can ask for a confirmed date',
          'I can plan this week regardless',
          'I can flag the risk early to the team',
        ],
      },
    ],
  },
  {
    domain: 'creative',
    clouds: [
      {
        text: 'The showcase rules might change.',
        actions: [
          'I can check the rules page once',
          'I can keep the piece flexible in size',
          'I can email the organiser to confirm',
        ],
      },
      {
        text: 'What if my work is not good enough to enter?',
        actions: [
          '“Good enough” is decided by entering, not by worrying',
          'I can show one person first',
          'I can enter and let the jury do that job',
        ],
      },
      {
        text: 'I have three half-finished pieces.',
        actions: [
          'I can pick one to finish first',
          'I can park the other two without guilt',
          'I can set one finishing session this week',
        ],
      },
      {
        text: 'Nobody responded to my last post.',
        actions: [
          'Quiet posts happen to everyone',
          'I can make the next thing for the making, not the response',
          'I can share it somewhere smaller first',
        ],
      },
    ],
  },
  {
    domain: 'friends',
    clouds: [
      {
        text: 'The plan for Saturday is still unclear.',
        actions: [
          'I can ask one direct question in the chat',
          'I can make a personal plan either way',
          'I can wait until Friday, once',
        ],
      },
      {
        text: 'Did I say something wrong in the group?',
        actions: [
          'I cannot rewind the conversation',
          'I can reread it once, gently, and stop',
          'I can ask the one friend whose read I trust',
        ],
      },
      {
        text: 'A friend has seemed distant for days.',
        actions: [
          'I can send a low-pressure check-in',
          'I can give it a little more time',
          'I cannot know their week from the outside',
        ],
      },
      {
        text: 'I said I would call and I have not.',
        actions: [
          'I can call for five minutes tonight',
          'I can send a message with two times that work',
          'I can be honest that this week is thin',
        ],
      },
    ],
  },
  {
    domain: 'family',
    clouds: [
      {
        text: 'The visit date may clash with my exam week.',
        actions: [
          'I can ask early about moving a day',
          'I can say which evenings work',
          'I can prepare one clear sentence to explain',
        ],
      },
      {
        text: 'What if the conversation about plans goes badly?',
        actions: [
          'I cannot fully control how relatives react',
          'I can decide my one point before the talk',
          'I can ask one calm family member to be there',
        ],
      },
      {
        text: 'The chore list keeps sliding to me.',
        actions: [
          'I can raise it once, calmly, with a proposal',
          'I can trade a task I mind less',
          'I can let the small ones go and hold the line on one',
        ],
      },
      {
        text: 'A relative keeps asking about my future.',
        actions: [
          'I can prepare a kind, short answer',
          'I can change the subject on purpose',
          'I can remember their question is usually care in disguise',
        ],
      },
    ],
  },
  {
    domain: 'digital',
    clouds: [
      {
        text: 'My follower count seems stuck.',
        actions: [
          'Numbers move slowly and unevenly',
          'I can post because I like the thing',
          'I can mute the count for a month',
        ],
      },
      {
        text: 'Everyone from school seems ahead of me.',
        actions: [
          'Feeds show highlights, not weeks',
          'I can write one real fact about my own path',
          'I can take a scrolling break tonight',
        ],
      },
      {
        text: 'That argument in the comments is still there.',
        actions: ['I do not have to read it again', 'I can mute the thread', 'I can block if it turns sour'],
      },
      {
        text: 'I keep checking for a message that has not come.',
        actions: [
          'I can put the phone in another room for one hour',
          'I can send the message myself and close the loop',
          'I can notice the urge without obeying it',
        ],
      },
    ],
  },
  {
    domain: 'health',
    clouds: [
      {
        text: 'My sleep has been off for a week.',
        actions: [
          'I can move lights-out ten minutes earlier tonight',
          'I can skip the late caffeine today',
          'I can check what changed this week',
        ],
      },
      {
        text: 'What if I never get back into shape?',
        actions: [
          '“Never” is a heavy word for one off-week',
          'I can do the five-minute version today',
          'I can plan one walk with a friend',
        ],
      },
      {
        text: 'The evening routine keeps collapsing.',
        actions: [
          'I can pick one piece to keep — just one',
          'I can set out what I need before dinner',
          'I can treat this week as data, not failure',
        ],
      },
      {
        text: 'I have a check-up and I am nervous.',
        actions: [
          'I can write my two questions down',
          'I can bring someone along',
          'I can tell the clinic I am nervous — they handle that daily',
        ],
      },
    ],
  },
  {
    domain: 'uncertainty',
    clouds: [
      {
        text: 'The result arrives “sometime this week.”',
        actions: [
          'I can plan my days as if it is not here yet',
          'I can decide what I will do on each answer',
          'I can stop refreshing the inbox after lunch',
        ],
      },
      {
        text: 'The event may be cancelled.',
        actions: [
          'I can hold the plan loosely',
          'I can prepare one indoor alternative',
          'I can wait for the official word',
        ],
      },
      {
        text: 'I do not know where I will be next month.',
        actions: [
          'I can name what is true today',
          'I can keep one option open',
          'I can talk to one person who made a similar choice',
        ],
      },
      {
        text: 'The message could be good news or bad news.',
        actions: [
          'Both stories exist until it opens',
          'I can open it with someone nearby',
          'I can take one breath first',
        ],
      },
    ],
  },
];

export function renderGame06(template: Game06Template, v: Variants): ThoughtCloud[] {
  return template.clouds.map((c) => ({ text: fillTokens(c.text, v), actions: c.actions.map((a) => fillTokens(a, v)) }));
}
