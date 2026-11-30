// GAME 1 — LOVE YOURSELF (Inner Critic vs Inner Friend)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 2–3).

import type { DomainId, LoveYourselfLevel } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME01_GOLDEN: LoveYourselfLevel = {
  gameId: 'love-yourself',
  levelNumber: 1,
  welcome: {
    title: 'Your inner voice matters.',
    copy: 'Everyone has an inner voice. Sometimes it is harsh; sometimes it helps us keep going. Let’s notice the difference.',
  },
  scenes: [
    {
      situation: 'Pip submits an assignment with an error, and the exam result comes back lower than expected.',
      ask: 'What might Pip say to themself?',
      harsh: 'I’m not smart enough',
      neutral: 'That result disappointed me',
      supportive: 'I can review what was difficult and prepare differently',
    },
    {
      situation: 'Pip sees a friend receive an exciting opportunity.',
      ask: 'What might Pip hear inside after seeing this?',
      harsh: 'Everyone is better than me',
      neutral: 'Their success does not decide my worth',
      supportive: 'I can learn from their experience if I want to',
    },
    {
      situation: 'Pip did not finish everything planned for today.',
      ask: 'Choose or create a more helpful response for Pip.',
      harsh: 'I always fail',
      neutral: 'I did not complete it today',
      supportive: 'I can choose one manageable next step',
    },
  ],
  rewrite: {
    prompt: 'Can you make this thought kinder without pretending everything is perfect?',
    harshThought: 'I’m not smart enough',
    options: [
      'I made a mistake. I can learn from it and decide what to do next.',
      'One result does not decide what I am worth.',
      'I can review what was difficult and prepare differently.',
    ],
  },
  reflection: {
    prompt: 'What did you notice about the way you spoke to yourself in these situations?',
    tryIt: 'Choose one moment today to replace an unhelpful self-judgement with a fair, supportive sentence.',
    completion: 'You made space for a different way of speaking to yourself.',
    takeaway:
      'Being kind to yourself does not mean ignoring mistakes. It means treating yourself with fairness while you learn.',
  },
};

export interface Game01SceneTemplate {
  domain: DomainId;
  situation: string;
  ask: string;
  harsh: string;
  neutral: string;
  supportive: string;
}

export const GAME01_SCENE_TEMPLATES: Game01SceneTemplate[] = [
  {
    domain: 'academic',
    situation: '{Name} finds a mistake in {thing} just after handing it in.',
    ask: 'What might {name} say to themself?',
    harsh: 'I ruin everything I touch',
    neutral: 'There is a mistake in what I submitted',
    supportive: 'One error does not define the work. I can flag it and do better next time',
  },
  {
    domain: 'academic',
    situation: '{Name} studies hard for {thing} and still finds parts confusing {time}.',
    ask: 'What might {name} say to themself?',
    harsh: 'If I do not get it immediately, I never will',
    neutral: 'Some parts make sense and some do not yet',
    supportive: 'Understanding often arrives in stages. I can start with one unclear part',
  },
  {
    domain: 'work',
    situation: '{Name} spots a typo in {thing} minutes after sending it {time}.',
    ask: 'What might {name} say to themself?',
    harsh: 'I am careless and everyone noticed',
    neutral: 'I sent it with a small mistake in it',
    supportive: 'A small slip is human. I can send a quick correction and move on',
  },
  {
    domain: 'work',
    situation: 'A colleague asks a question about {thing} and {name} does not know the answer {time}.',
    ask: 'What might {name} say to themself?',
    harsh: 'I should not be in this role',
    neutral: 'There is a gap in what I know so far',
    supportive: 'Not knowing yet is part of learning a job. I can find out and follow up',
  },
  {
    domain: 'creative',
    situation: '{Name} shares {thing} and someone points out an unclear part.',
    ask: 'What might {name} say to themself?',
    harsh: 'My work is not good enough to show anyone',
    neutral: 'One part did not land the way I wanted',
    supportive: 'Feedback points at a draft, not at me. I can revise that part',
  },
  {
    domain: 'friends',
    situation: '{Name} had to cancel plans with a friend at the last minute {time}.',
    ask: 'What might {name} say to themself?',
    harsh: 'I am a terrible friend',
    neutral: 'I cancelled a plan today',
    supportive: 'One cancelled plan does not erase my care. I can suggest a new time',
  },
  {
    domain: 'family',
    situation: '{Name} snaps at a family member during {setting}, then regrets the tone.',
    ask: 'What might {name} say to themself?',
    harsh: 'I always hurt the people closest to me',
    neutral: 'I used a sharper tone than I wanted',
    supportive: 'I can apologise and practise pausing next time the day feels heavy',
  },
  {
    domain: 'digital',
    situation: '{Name} posts {thing} and it gets almost no response for hours.',
    ask: 'What might {name} say to themself?',
    harsh: 'Nobody actually cares what I make',
    neutral: 'The post has few replies so far',
    supportive: 'Quiet does not mean worthless. I shared something real, and one honest reply counts',
  },
  {
    domain: 'health',
    situation: '{Name} skips the morning routine after a restless night.',
    ask: 'What might {name} say to themself?',
    harsh: 'I have no discipline at all',
    neutral: 'I rested instead of following the routine',
    supportive: 'A tired body needed rest. I can pick one gentle piece of the routine tonight',
  },
  {
    domain: 'uncertainty',
    situation: '{Name} hears that {thing} might change, right when it mattered most.',
    ask: 'What might {name} say to themself?',
    harsh: 'Nothing ever goes to plan for me',
    neutral: 'The plan may change, and I do not know yet',
    supportive: 'I can wait for facts and prepare one flexible option meanwhile',
  },
];

// Balanced rewrite options per domain — realistic, never forced-cheerful.
export const GAME01_REWRITES: Record<DomainId, string[]> = {
  academic: [
    'One test measures one day, not my whole ability to learn.',
    'I can name what was hard and choose one thing to practise.',
    'Struggling with a subject is information, not a verdict.',
  ],
  work: [
    'Everyone misses small details sometimes. What matters is how I follow up.',
    'I am new at parts of this, and new is allowed to be imperfect.',
    'I can ask one question that turns this mistake into knowledge.',
  ],
  creative: [
    'A draft is allowed to be rough. That is what drafts are for.',
    'This feedback is about one part, not about my worth as a maker.',
    'I can keep the parts I like and rework the part that wobbled.',
  ],
  friends: [
    'Friendship is not graded on a single evening.',
    'I can be honest about the limits of my day and still care.',
    'Repairing a plan is a small, kind action I can take.',
  ],
  family: [
    'Losing my tone once does not define how I love my family.',
    'I can take a breath and return to the conversation more gently.',
    'Being tired and being unkind are not the same thing.',
  ],
  digital: [
    'Numbers online measure attention, not value.',
    'I can choose what I share for myself, not for the crowd.',
    'Quiet posts can still be honest ones.',
  ],
  health: [
    'Rest is part of health, not the opposite of it.',
    'I can restart gently instead of restarting from guilt.',
    'Listening to my body today helps me show up tomorrow.',
  ],
  uncertainty: [
    'Not knowing is uncomfortable, and it is still survivable.',
    'I can hold a plan loosely and keep one option ready.',
    'Waiting for facts is a strength, not a weakness.',
  ],
};

export function renderGame01Scene(
  template: Game01SceneTemplate,
  v: Variants,
): { situation: string; ask: string; harsh: string; neutral: string; supportive: string } {
  return {
    situation: fillTokens(template.situation, v),
    ask: fillTokens(template.ask, v),
    harsh: fillTokens(template.harsh, v),
    neutral: fillTokens(template.neutral, v),
    supportive: fillTokens(template.supportive, v),
  };
}
