// GAME 5 — ONE STEP AT A TIME (The Procrastination Trap)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 10–11).

import type { DomainId, OneStepLevel, PlannerDistraction, PlannerTask } from '../types';
import { fillTokens, type Variants } from './domains';

export const TASK_ACTIONS = ['Start now', 'Schedule later', 'Ask for help', 'Remove if not needed'] as const;
export const DISTRACTION_RESPONSES = [
  'Check now',
  'Mute temporarily',
  'Schedule a break',
  'Decide it is important',
] as const;

export const GAME05_GOLDEN: OneStepLevel = {
  gameId: 'one-step-at-a-time',
  levelNumber: 1,
  welcome: {
    title: 'Make the next step smaller.',
    copy: 'A task can feel easier when the first step is clear. Help Alex plan a manageable day.',
  },
  helper: 'Alex',
  taskBoard: [
    { label: 'Assignment due this week', category: 'study', effort: 3, importance: 3 },
    { label: 'Message from a friend to answer', category: 'social', effort: 1, importance: 2 },
    { label: 'Room to tidy', category: 'home', effort: 2, importance: 1 },
    { label: 'Test to prepare for', category: 'study', effort: 3, importance: 3 },
  ],
  distractions: [
    { label: 'A phone notification from a group chat', responses: [...DISTRACTION_RESPONSES] },
    { label: 'A request to help someone move something', responses: [...DISTRACTION_RESPONSES] },
    { label: 'A new episode of a show you like', responses: [...DISTRACTION_RESPONSES] },
  ],
  breakdown: {
    bigTask: 'Assignment due this week',
    microActions: [
      'Open the brief and read it once',
      'List the requirements in your own words',
      'Write the first paragraph, badly',
    ],
  },
  finish: {
    completion: 'You turned a busy list into a more manageable plan.',
    reflectionPrompt:
      'What usually makes starting a task difficult for you: not knowing where to begin, distractions, low energy, or something else?',
    tryIt: 'Choose one task and define a first step that takes five minutes or less.',
    takeaway: 'Starting small can reduce the pressure of getting started. You can adjust the plan as needed.',
  },
};

export interface Game05Template {
  domain: DomainId;
  helper: string;
  intro: string;
  tasks: PlannerTask[];
  distractions: string[];
  bigTaskIndex: number;
  microActions: string[];
}

export const GAME05_TEMPLATES: Game05Template[] = [
  {
    domain: 'academic',
    helper: 'Aditi',
    intro: 'Exams are two weeks away and everything feels urgent at once.',
    tasks: [
      { label: 'Practice test to attempt', category: 'study', effort: 2, importance: 3 },
      { label: 'Notes to reorganise', category: 'study', effort: 2, importance: 2 },
      { label: 'Form to submit before Friday', category: 'admin', effort: 1, importance: 3 },
      { label: 'Library book to return', category: 'errand', effort: 1, importance: 1 },
      { label: 'Study group to message', category: 'social', effort: 1, importance: 2 },
    ],
    distractions: [
      'A phone buzz: “are you studying or scrolling?”',
      'A roommate asking to watch one episode',
      'A sudden urge to reorganise the whole desk',
    ],
    bigTaskIndex: 0,
    microActions: ['Choose one topic to test', 'Answer three practice questions', 'Check the answers and mark one gap'],
  },
  {
    domain: 'work',
    helper: 'Jonah',
    intro: 'Three small requests and one big one arrived before the first coffee.',
    tasks: [
      { label: 'Report draft for Thursday', category: 'work', effort: 3, importance: 3 },
      { label: 'Inbox at 47 unread', category: 'admin', effort: 2, importance: 2 },
      { label: 'Expense form to file', category: 'admin', effort: 1, importance: 1 },
      { label: 'Slides for tomorrow’s stand-up', category: 'work', effort: 2, importance: 3 },
    ],
    distractions: [
      'A notification: “5 people liked your comment”',
      'A colleague asking a quick favour',
      'A fascinating thread about a totally unrelated topic',
    ],
    bigTaskIndex: 0,
    microActions: [
      'Open last week’s report as a template',
      'Write the three section headings',
      'Fill in one number from this week',
    ],
  },
  {
    domain: 'creative',
    helper: 'Rio',
    intro: 'The showcase deadline is close and the middle of the piece still wobbles.',
    tasks: [
      { label: 'Fix the middle section of {thing}', category: 'creative', effort: 3, importance: 3 },
      { label: 'Photos to take of the finished part', category: 'creative', effort: 1, importance: 2 },
      { label: 'Submission form to fill in', category: 'admin', effort: 1, importance: 3 },
      { label: 'Desk to clear so there is room to work', category: 'home', effort: 2, importance: 1 },
    ],
    distractions: [
      'A video: “10 techniques you are doing wrong”',
      'A friend’s new piece that looks amazing',
      'An idea for a completely different project',
    ],
    bigTaskIndex: 0,
    microActions: [
      'Mark the exact wobbly part with a bracket',
      'Try two alternative versions, badly',
      'Ask one person which version reads better',
    ],
  },
  {
    domain: 'friends',
    helper: 'Nia',
    intro: 'A birthday, a group plan, and a reply that is eight days late.',
    tasks: [
      { label: 'Choose a gift for Saturday', category: 'errand', effort: 2, importance: 3 },
      { label: 'Reply to the overdue message', category: 'social', effort: 1, importance: 2 },
      { label: 'Plan the route to the venue', category: 'admin', effort: 1, importance: 2 },
      { label: 'Clothes to prepare', category: 'home', effort: 1, importance: 1 },
    ],
    distractions: [
      'A group debate about where to eat',
      'A reel sent twice with “you have to see this”',
      'An online shop opens by itself in the mind',
    ],
    bigTaskIndex: 0,
    microActions: [
      'Write down two gift ideas',
      'Check which one can arrive by Saturday',
      'Pick one and place the order',
    ],
  },
  {
    domain: 'family',
    helper: 'Kavi',
    intro: 'The shared chore list has four names on it and one of them has been skipped twice.',
    tasks: [
      { label: 'Kitchen to clean before the visit', category: 'home', effort: 2, importance: 3 },
      { label: 'Call grandmother back', category: 'family', effort: 1, importance: 3 },
      { label: 'Groceries to order', category: 'errand', effort: 1, importance: 2 },
      { label: 'Old boxes in the hallway', category: 'home', effort: 2, importance: 1 },
    ],
    distractions: [
      'A family group chat erupts about plans',
      'A phone call from a delivery driver',
      'A very urgent-looking sofa advertisement',
    ],
    bigTaskIndex: 0,
    microActions: [
      'Clear the counter only',
      'Fill one basin and wash the mugs',
      'Set a ten-minute timer and stop when it rings',
    ],
  },
  {
    domain: 'digital',
    helper: 'Leah',
    intro: 'The phone says the screen time was up 40% this week, and there is a comment to moderate.',
    tasks: [
      { label: 'Photos to back up from the trip', category: 'admin', effort: 2, importance: 2 },
      { label: 'Unfollow accounts that drain the morning', category: 'digital', effort: 1, importance: 3 },
      { label: 'Comment replies to write', category: 'social', effort: 1, importance: 1 },
      { label: 'One album finally to name and sort', category: 'admin', effort: 2, importance: 1 },
    ],
    distractions: [
      'A new notification style to explore',
      'A “friend remembered your account” alert',
      'One more scroll before starting — the classic one',
    ],
    bigTaskIndex: 1,
    microActions: [
      'Open the following list',
      'Mute three accounts that spark comparison',
      'Keep the three that feel like friends',
    ],
  },
  {
    domain: 'health',
    helper: 'Sam',
    intro: 'The doctor said “gentle routine,” and the internet said “transform everything.”',
    tasks: [
      { label: 'Evening walk to try', category: 'health', effort: 1, importance: 3 },
      { label: 'Water bottle to actually carry', category: 'health', effort: 1, importance: 2 },
      { label: 'Sleep time to move earlier', category: 'health', effort: 2, importance: 3 },
      { label: 'Stretching video saved three weeks ago', category: 'health', effort: 1, importance: 1 },
    ],
    distractions: [
      'A 6 a.m. routine video from someone with no job',
      'A snack request from the kitchen',
      'A fascinating article about why habits fail',
    ],
    bigTaskIndex: 2,
    microActions: [
      'Set one alarm ten minutes earlier',
      'Put the phone charger across the room',
      'Try it once, tonight, no streaks',
    ],
  },
  {
    domain: 'uncertainty',
    helper: 'Tara',
    intro: 'The bus was late, the plan changed, and the day’s list needs rebuilding.',
    tasks: [
      { label: 'Rework the day’s plan', category: 'admin', effort: 1, importance: 3 },
      { label: 'Message to explain the new timing', category: 'social', effort: 1, importance: 2 },
      { label: 'Backup route to check', category: 'errand', effort: 1, importance: 2 },
      { label: 'Laundry that was for “after the trip”', category: 'home', effort: 2, importance: 1 },
    ],
    distractions: [
      'A weather alert with three exclamation marks',
      'A “while you are delayed” sale email',
      'A friend’s detailed account of the same traffic',
    ],
    bigTaskIndex: 0,
    microActions: [
      'Write the three fixed points of the day',
      'Mark one flexible slot',
      'Message the one person who needs to know',
    ],
  },
];

export const GAME05_HELPERS = ['Alex', 'Aditi', 'Jonah', 'Rio', 'Nia', 'Kavi', 'Leah', 'Sam', 'Tara', 'Priya'] as const;

export function renderGame05(
  template: Game05Template,
  v: Variants,
): {
  helper: string;
  taskBoard: PlannerTask[];
  distractions: PlannerDistraction[];
  breakdown: { bigTask: string; microActions: string[] };
} {
  const tasks = template.tasks.map((t) => ({ ...t, label: fillTokens(t.label, v) }));
  const big = tasks[template.bigTaskIndex] ?? tasks[0];
  return {
    helper: template.helper,
    taskBoard: tasks,
    distractions: template.distractions.map((d) => ({
      label: fillTokens(d, v),
      responses: [...DISTRACTION_RESPONSES],
    })),
    breakdown: { bigTask: big.label, microActions: template.microActions },
  };
}
