// GAME 2 — BELIEVE IN YOU (What If I Tried?)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 4–5).

import type { BelieveInYouLevel, DomainId, GateArchetype } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME02_GOLDEN: BelieveInYouLevel = {
  gameId: 'believe-in-you',
  levelNumber: 1,
  welcome: {
    title: 'What if you tried one small step?',
    copy: 'Confidence does not always arrive before action. Sometimes it grows after a small attempt.',
    cta: 'Explore the path',
  },
  gates: [
    {
      gateName: 'Speak up',
      situation: 'You have an idea in a group discussion, but you are worried people may disagree.',
      prompt: 'What would you do?',
      options: [
        {
          label: 'Speak briefly',
          archetype: 'act',
          consequence: 'You said the idea out loud. Some people nodded, and one question helped you sharpen it.',
        },
        {
          label: 'Write the idea first',
          archetype: 'prepare',
          consequence: 'Writing it down made the idea clearer. You shared it when you felt ready.',
        },
        {
          label: 'Ask a question to enter the discussion',
          archetype: 'prepare',
          consequence: 'Your question opened the door, and the discussion made space for your idea.',
        },
        {
          label: 'Pass for now',
          archetype: 'pause',
          consequence: 'You let this one go by. Watching the discussion taught you how ideas land here.',
        },
      ],
      smallSteps: [
        'Practise the idea once out loud, alone',
        'Write the idea in a note to share later',
        'Share it with one trusted person first',
      ],
    },
    {
      gateName: 'Try something new',
      situation: 'You are invited to join an unfamiliar activity.',
      prompt: 'What would you do?',
      options: [
        {
          label: 'Attend and observe',
          archetype: 'act',
          consequence: 'You went and simply watched. Observing counted as a first step, and it was yours.',
        },
        {
          label: 'Go with a friend',
          archetype: 'prepare',
          consequence: 'A familiar face made the new place feel a little closer.',
        },
        {
          label: 'Try one session',
          archetype: 'act',
          consequence: 'One session was enough to know a bit more than before. That is how beginnings work.',
        },
        {
          label: 'Decline for now',
          archetype: 'pause',
          consequence: 'You chose not to join this time. The invitation said nothing about your ability.',
        },
      ],
      smallSteps: [
        'Watch one session without joining in',
        'Ask someone what the first session is like',
        'Look up what beginners usually need',
      ],
    },
    {
      gateName: 'Ask for help',
      situation: 'You are stuck and could ask someone a question.',
      prompt: 'What would you do?',
      options: [
        {
          label: 'Ask a peer',
          archetype: 'act',
          consequence: 'A peer explained it in two minutes. Asking turned out to be the fast route.',
        },
        {
          label: 'Ask a teacher or mentor',
          archetype: 'act',
          consequence: 'The mentor appreciated the question. Asking did not cost you anything.',
        },
        {
          label: 'Search for an example first',
          archetype: 'prepare',
          consequence: 'You found a worked example. Now you know a sharper question for next time.',
        },
        {
          label: 'Return later',
          archetype: 'pause',
          consequence: 'You stepped away for a while. Coming back later with fresh eyes also helps.',
        },
      ],
      smallSteps: [
        'Draft the question in one sentence',
        'Ask in writing instead of out loud',
        'Find one example and compare it with yours',
      ],
    },
  ],
  finish: {
    completion: 'You explored more than one way to approach a challenge.',
    reflectionPrompt: 'Which situation felt most challenging, and what made it feel that way?',
    tryIt:
      'Pick one small action that would make a challenge feel more manageable. You can save it as a personal goal.',
    takeaway: 'Belief in yourself can grow through practice, preparation and support. You do not have to rush.',
  },
};

export interface Game02GateTemplate {
  domain: DomainId;
  gateName: string;
  situation: string;
  options: { label: string; archetype: GateArchetype }[];
  smallSteps: string[];
}

const GATE_PROMPT = 'What would you do?';

export const GAME02_GATE_TEMPLATES: Game02GateTemplate[] = [
  {
    domain: 'academic',
    gateName: 'Ask a question',
    situation: '{Name} is confused by a topic in {setting}, and the class is moving on.',
    options: [
      { label: 'Raise the question now', archetype: 'act' },
      { label: 'Note it and ask after class', archetype: 'prepare' },
      { label: 'Ask a classmate in a message', archetype: 'prepare' },
      { label: 'Let it go for today', archetype: 'pause' },
    ],
    smallSteps: [
      'Write the question in one sentence',
      'Ask one classmate after the session',
      'Find one example online and compare notes',
    ],
  },
  {
    domain: 'work',
    gateName: 'Offer an idea',
    situation: 'In {setting}, {name} can see a simpler way to do {thing}.',
    options: [
      { label: 'Mention it briefly', archetype: 'act' },
      { label: 'Sketch it first, then show', archetype: 'prepare' },
      { label: 'Ask a colleague for feedback first', archetype: 'prepare' },
      { label: 'Keep it for now', archetype: 'pause' },
    ],
    smallSteps: [
      'Draft the idea in three lines',
      'Show it to one trusted colleague',
      'Collect one example that supports it',
    ],
  },
  {
    domain: 'creative',
    gateName: 'Share the work',
    situation: 'There is an open-mic style showcase, and {name} has {thing} that could be shared.',
    options: [
      { label: 'Sign up', archetype: 'act' },
      { label: 'Rehearse once, then decide', archetype: 'prepare' },
      { label: 'Bring someone along for support', archetype: 'prepare' },
      { label: 'Skip this one', archetype: 'pause' },
    ],
    smallSteps: ['Play it once for a friend', 'Record it privately first', 'Attend once as a listener'],
  },
  {
    domain: 'friends',
    gateName: 'Start a conversation',
    situation: '{Name} would like to get to know someone from {setting} better.',
    options: [
      { label: 'Say hello and ask a question', archetype: 'act' },
      { label: 'Plan one topic to talk about', archetype: 'prepare' },
      { label: 'Join a group activity first', archetype: 'prepare' },
      { label: 'Wait for another day', archetype: 'pause' },
    ],
    smallSteps: ['Send one short, warm message', 'React to something they shared', 'Suggest a small, low-key plan'],
  },
  {
    domain: 'family',
    gateName: 'Speak honestly',
    situation: '{Name} disagrees with a family decision discussed in {setting}.',
    options: [
      { label: 'Share the view calmly', archetype: 'act' },
      { label: 'Write it down before talking', archetype: 'prepare' },
      { label: 'Talk to one family member first', archetype: 'prepare' },
      { label: 'Let it rest for now', archetype: 'pause' },
    ],
    smallSteps: [
      'Name the one point that matters most',
      'Practise the sentence once, alone',
      'Choose a calm moment to raise it',
    ],
  },
  {
    domain: 'digital',
    gateName: 'Post publicly',
    situation: '{Name} made {thing} and wonders whether to share it with the group.',
    options: [
      { label: 'Post it now', archetype: 'act' },
      { label: 'Share with two friends first', archetype: 'prepare' },
      { label: 'Post anonymously at first', archetype: 'prepare' },
      { label: 'Keep it private', archetype: 'pause' },
    ],
    smallSteps: ['Share it in a small group chat', 'Ask one person for feedback', 'Post at a quieter time of day'],
  },
  {
    domain: 'health',
    gateName: 'Try a new routine',
    situation: '{Name} keeps seeing a beginner-friendly activity that might fit into {setting}.',
    options: [
      { label: 'Try it once this week', archetype: 'act' },
      { label: 'Prepare gear and a time slot', archetype: 'prepare' },
      { label: 'Ask a friend to try together', archetype: 'prepare' },
      { label: 'Not this week', archetype: 'pause' },
    ],
    smallSteps: ['Do a five-minute version at home', 'Put the time in the calendar', 'Watch one beginner video first'],
  },
  {
    domain: 'uncertainty',
    gateName: 'Handle the change',
    situation: '{thing} got moved, and {name} must decide how to respond {time}.',
    options: [
      { label: 'Ask what the new plan is', archetype: 'act' },
      { label: 'List options before deciding', archetype: 'prepare' },
      { label: 'Ask someone how they handled it', archetype: 'prepare' },
      { label: 'Sit with it for a day', archetype: 'pause' },
    ],
    smallSteps: ['Write down what is known vs unknown', 'Ask one clarifying question', 'Prepare one backup option'],
  },
];

export function renderGame02Gate(
  template: Game02GateTemplate,
  v: Variants,
  consequenceFor: (archetype: GateArchetype, gateName: string) => string,
): {
  gateName: string;
  situation: string;
  prompt: string;
  options: { label: string; archetype: GateArchetype; consequence: string }[];
  smallSteps: string[];
} {
  return {
    gateName: template.gateName,
    situation: fillTokens(template.situation, v),
    prompt: GATE_PROMPT,
    options: template.options.map((o) => ({ ...o, consequence: consequenceFor(o.archetype, template.gateName) })),
    smallSteps: template.smallSteps,
  };
}

// Non-punitive consequence templates — the same choice in a different gate
// still gets a scene that fits it.
export const GAME02_CONSEQUENCES: Record<GateArchetype, string[]> = {
  act: [
    'It took a breath of courage, and it counted. Something moved because of it.',
    'It went differently than imagined, and that is ordinary. A step was still taken.',
    'The moment passed quickly. Afterwards, it felt lighter than expected.',
  ],
  prepare: [
    'Preparing first made the idea clearer and the step smaller.',
    'Getting ready counted as progress too. Some steps start on paper.',
    'Practice first lowered the pressure. When the moment came, it felt nearer.',
  ],
  pause: [
    'Choosing to wait is also a decision. Nothing was lost by it.',
    'Pausing made space to notice what actually felt hard here.',
    'Not this time. The chance said nothing about ability — timing is allowed to be personal.',
  ],
};
