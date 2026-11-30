// GAME 8 — LET IT GO (The Control Circle)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 16–17).

import type { ControlCard, ControlZone, DomainId, LetItGoLevel } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME08_GOLDEN: LetItGoLevel = {
  gameId: 'let-it-go',
  levelNumber: 1,
  welcome: {
    title: 'Focus on what you can influence.',
    copy: 'Some things are within your influence. Other things are not fully in your hands. Let’s sort a few examples.',
  },
  tutorial: { influence: 'How I prepare', outside: 'The weather' },
  cards: [
    { text: 'How I prepare for an exam', zone: 'influence' },
    { text: 'Whether another person agrees with me', zone: 'outside' },
    { text: 'How respectfully I communicate', zone: 'influence' },
    { text: 'The exact questions in an interview', zone: 'outside' },
    { text: 'When I ask for help', zone: 'influence' },
    { text: 'The weather on an event day', zone: 'outside' },
  ],
  influenceActions: {
    'How I prepare for an exam': [
      'Make a one-page revision plan',
      'Practise with past papers',
      'Sleep properly the night before',
    ],
    'How respectfully I communicate': [
      'Pause before replying when annoyed',
      'Ask one clarifying question first',
      'Say thank you more often',
    ],
    'When I ask for help': [
      'Ask earlier, while the problem is small',
      'Write the question down first',
      'Ask one trusted person',
    ],
    'Whether another person agrees with me': ['State my view clearly, once', 'Listen to their reasoning fully'],
    'The exact questions in an interview': ['Prepare answers to common themes', 'Bring my own questions to ask'],
    'The weather on an event day': ['Keep a backup venue in mind', 'Decide the rain plan in advance'],
  },
  nuancePrompt:
    'Would you like to move any card? Some situations sit partly within reach — that is what “It depends” is for.',
  actionPrompt: 'What is one useful thing you can do, even if you cannot control the final result?',
  finish: {
    closing: 'Letting go is not giving up. It can mean choosing where to use your energy.',
    reflectionPrompt: 'Which situation was hardest to place, and what made it complicated?',
    tryIt: 'Choose one thing you can influence today and take one small action toward it.',
    takeaway: 'You cannot control every result. You can often influence your preparation, choices and response.',
  },
};

export interface Game08Template {
  domain: DomainId;
  cards: { text: string; zone: ControlZone }[];
  actions: Record<string, string[]>;
}

export const GAME08_TEMPLATES: Game08Template[] = [
  {
    domain: 'academic',
    cards: [
      { text: 'How many hours of sleep I get before a test', zone: 'influence' },
      { text: 'Which questions the examiner chooses', zone: 'outside' },
      { text: 'Whether I ask the teacher when I am lost', zone: 'influence' },
      { text: 'The marking mood on the day', zone: 'outside' },
      { text: 'How I split revision across the week', zone: 'influence' },
      { text: 'Whether the exam hall is noisy', zone: 'outside' },
    ],
    actions: {
      'How many hours of sleep I get before a test': [
        'Set a lights-out time and keep it',
        'Skip late caffeine the day before',
      ],
      'Whether I ask the teacher when I am lost': [
        'Bring one specific question after class',
        'Ask in writing if speaking is hard',
      ],
      'How I split revision across the week': [
        'Do three topics a week, not ten',
        'Start with the hardest topic while fresh',
      ],
      'Which questions the examiner chooses': ['Practise the most common themes', 'Cover the whole syllabus lightly'],
      'The marking mood on the day': ['Write answers that are easy to follow', 'Show the working clearly'],
      'Whether the exam hall is noisy': ['Practise focussing with some background sound', 'Pack earplugs just in case'],
    },
  },
  {
    domain: 'work',
    cards: [
      { text: 'How clearly I write my status update', zone: 'influence' },
      { text: 'Whether the client changes the brief again', zone: 'outside' },
      { text: 'When I flag a risk to my manager', zone: 'influence' },
      { text: 'How the reorganisation lands', zone: 'outside' },
      { text: 'Which skills I practise this quarter', zone: 'influence' },
      { text: 'The traffic on my commute', zone: 'outside' },
    ],
    actions: {
      'How clearly I write my status update': [
        'Lead with the one sentence that matters',
        'Use plain words over jargon',
      ],
      'When I flag a risk to my manager': ['Flag it while it is still small', 'Bring one proposed fix with it'],
      'Which skills I practise this quarter': [
        'Pick one skill with a project attached',
        'Book two learning hours a week',
      ],
      'Whether the client changes the brief again': [
        'Get changes in writing early',
        'Keep scope notes for the next negotiation',
      ],
      'How the reorganisation lands': ['Keep my work visible and documented', 'Talk to my manager about what I want'],
      'The traffic on my commute': ['Shift my hours earlier twice a week', 'Use the bus time for reading'],
    },
  },
  {
    domain: 'creative',
    cards: [
      { text: 'How often I make things', zone: 'influence' },
      { text: 'Whether the judges like my style', zone: 'outside' },
      { text: 'That I finish what I start', zone: 'nuance' },
      { text: 'Which trends take off next', zone: 'outside' },
      { text: 'Whether I share my work publicly', zone: 'influence' },
      { text: 'How inspiration arrives', zone: 'outside' },
    ],
    actions: {
      'How often I make things': ['Keep a fifteen-minute daily sketch slot', 'Make one small thing every weekend'],
      'Whether I share my work publicly': ['Post it in one small community first', 'Ask a friend before wider sharing'],
      'That I finish what I start': [
        'Finish one piece before starting another',
        'Set a definition of “done” before beginning',
      ],
      'Whether the judges like my style': ['Enter anyway — juries rotate', 'Enter places whose taste fits the work'],
      'Which trends take off next': ['Make the thing I wish existed', 'Study what lasts, not what spikes'],
      'How inspiration arrives': ['Show up at the desk anyway', 'Keep an idea file for the dry days'],
    },
  },
  {
    domain: 'friends',
    cards: [
      { text: 'Whether I reach out first', zone: 'influence' },
      { text: 'Whether they say yes', zone: 'outside' },
      { text: 'How I react when plans change', zone: 'influence' },
      { text: 'What is happening in their week', zone: 'outside' },
      { text: 'Whether I keep small promises', zone: 'nuance' },
      { text: 'How groups of people click', zone: 'outside' },
    ],
    actions: {
      'Whether I reach out first': ['Send one message today, small and warm', 'Suggest a specific, tiny plan'],
      'How I react when plans change': [
        'Name the disappointment, then propose an alternative',
        'Take five minutes before replying',
      ],
      'Whether they say yes': [
        'Ask anyway — a no is information, not rejection',
        'Make it easy to say yes to something small',
      ],
      'What is happening in their week': ['Ask one open question and really listen', 'Give them room to answer slowly'],
      'Whether I keep small promises': [
        'Promise less, deliver what I promise',
        'Send the message I said I would, today',
      ],
      'How groups of people click': ['Arrive early and greet people one by one', 'Start one small side conversation'],
    },
  },
  {
    domain: 'family',
    cards: [
      { text: 'My tone when a discussion heats up', zone: 'influence' },
      { text: 'Long-held family expectations', zone: 'outside' },
      { text: 'Whether I visit this month', zone: 'nuance' },
      { text: 'How relatives react to my choices', zone: 'outside' },
      { text: 'What I bring to the next call', zone: 'influence' },
      { text: 'Which topics dominate the dinner table', zone: 'outside' },
    ],
    actions: {
      'My tone when a discussion heats up': [
        'Take one slow breath before answering',
        'Say “let me think about that” instead of snapping',
      ],
      'What I bring to the next call': ['Prepare one piece of news to share', 'Prepare one question to ask them'],
      'Whether relatives react to my choices': [
        'Share decisions once they are settled',
        'Decide whose opinions I take to heart',
      ],
      'Long-held family expectations': [
        'Understand where they come from',
        'State my path kindly, without asking permission',
      ],
      'Whether I visit this month': [
        'Look at the calendar and offer two dates',
        'Book the ticket before the month fills up',
      ],
      'Which topics dominate the dinner table': [
        'Prepare one new topic in advance',
        'Redirect gently when the old argument starts',
      ],
    },
  },
  {
    domain: 'digital',
    cards: [
      { text: 'What I post', zone: 'influence' },
      { text: 'How the algorithm ranks it', zone: 'outside' },
      { text: 'Whether I scroll before sleeping', zone: 'influence' },
      { text: 'What other people choose to share', zone: 'outside' },
      { text: 'Who I follow', zone: 'nuance' },
      { text: 'Which posts go viral', zone: 'outside' },
    ],
    actions: {
      'What I post': ['Post for the people who know me', 'Share the thing I wish I had seen'],
      'Whether I scroll before sleeping': [
        'Charge the phone outside the bedroom',
        'Read ten pages of a paper book instead',
      ],
      'Who I follow': ['Mute accounts that spark comparison', 'Add three accounts that teach me something'],
      'How the algorithm ranks it': ['Make it easy to watch or read', 'Post when my people are around'],
      'What other people choose to share': [
        'Curate my feed instead of judging theirs',
        'Remember highlights are curated',
      ],
      'Which posts go viral': ['Ignore the odds; keep the craft', 'Measure by the replies that matter'],
    },
  },
  {
    domain: 'health',
    cards: [
      { text: 'Whether I take the walk today', zone: 'influence' },
      { text: 'How my body responds over months', zone: 'nuance' },
      { text: 'What time I dim the lights', zone: 'influence' },
      { text: 'Getting sick during a busy week', zone: 'outside' },
      { text: 'Whether I book the check-up', zone: 'influence' },
      { text: 'My energy level on a given morning', zone: 'outside' },
    ],
    actions: {
      'Whether I take the walk today': ['Ten minutes counts — start there', 'Pair the walk with a podcast I like'],
      'What time I dim the lights': ['Set a repeating evening alarm', 'Move the phone charger out of reach'],
      'Whether I book the check-up': ['Book it today, first available slot', 'Ask a friend to book theirs too'],
      'How my body responds over months': ['Keep the streak gentle and steady', 'Review progress monthly, not daily'],
      'Getting sick during a busy week': [
        'Build one buffer day into the plan',
        'Wash hands and sleep — the boring magic',
      ],
      'My energy level on a given morning': [
        'Match the task to the energy I have',
        'Save the hard thing for my good hour',
      ],
    },
  },
  {
    domain: 'uncertainty',
    cards: [
      { text: 'Whether I prepare a plan B', zone: 'influence' },
      { text: 'Which option the committee picks', zone: 'outside' },
      { text: 'How I spend the waiting time', zone: 'influence' },
      { text: 'The final decision date', zone: 'outside' },
      { text: 'Whom I ask for advice', zone: 'nuance' },
      { text: 'Whether the bus is late', zone: 'outside' },
    ],
    actions: {
      'Whether I prepare a plan B': ['Write the fallback on one page', 'Decide what would make me switch plans'],
      'How I spend the waiting time': [
        'Pick one absorbing project for the wait',
        'Set specific times to check for news',
      ],
      'Whom I ask for advice': ['Ask someone who has made this exact choice', 'Ask two people and compare'],
      'Which option the committee picks': [
        'Submit the strongest version I can',
        'Ask what would make the application clearer',
      ],
      'The final decision date': ['Plan weekly, not daily', 'Decide what I will do if it comes late'],
      'Whether the bus is late': ['Leave ten minutes earlier', 'Keep a podcast reserved for delays'],
    },
  },
];

export function renderGame08(
  template: Game08Template,
  v: Variants,
): {
  cards: ControlCard[];
  influenceActions: Record<string, string[]>;
} {
  const cards: ControlCard[] = template.cards.map((c) => ({ text: fillTokens(c.text, v), zone: c.zone }));
  const influenceActions: Record<string, string[]> = {};
  for (const c of cards) {
    const acts = template.actions[c.text];
    if (acts) influenceActions[c.text] = acts;
  }
  return { cards, influenceActions };
}
