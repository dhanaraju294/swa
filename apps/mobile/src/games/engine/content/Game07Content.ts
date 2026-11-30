// GAME 7 — BETTER TOGETHER (Walk in Their Shoes)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 14–15).

import type { BetterTogetherLevel, DomainId, PerspectiveStory } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME07_GOLDEN: BetterTogetherLevel = {
  gameId: 'better-together',
  levelNumber: 1,
  welcome: {
    title: 'Try another point of view.',
    copy: 'We only see part of another person’s story. Let’s look at a situation from more than one side.',
  },
  stories: [
    {
      observation: 'Your friend has been quiet today.',
      prompt: 'What might be happening?',
      perspectives: [
        'They might be tired after a short night',
        'They might be distracted by something at home',
        'They might be worried about something unrelated to you',
        'They might simply be quiet — some days are like that',
      ],
      communicationPrompt: 'What could you say that leaves room for their point of view?',
      lines: [
        'You seem a little quiet today. Would you like to talk, or would you prefer some space?',
        'No need to explain anything — just noting I’m around if it helps.',
        'Is now a good moment interchange, or should we catch up tomorrow?',
      ],
      actions: [
        {
          label: 'Ask gently',
          archetype: 'ask',
          consequence: 'They said “just tired,” and thanked you for asking without pushing. A small bridge was built.',
        },
        {
          label: 'Give space',
          archetype: 'space',
          consequence: 'You stayed nearby but easy. Later that day, they started the conversation themselves.',
        },
        {
          label: 'Assume they are angry with you',
          archetype: 'assume',
          consequence: 'The assumption filled the silence with a story. When asked later, it was simply a tired day.',
        },
        {
          label: 'Check in later',
          archetype: 'clarify',
          consequence: 'You waited and checked in the evening. The distance had already closed on its own.',
        },
        {
          label: 'Set a gentle boundary',
          archetype: 'boundary',
          consequence: 'You kept things kind and gave yourself room too. Both can be true at once.',
        },
      ],
    },
    {
      observation: 'A message from a teammate reads “fine.” — short, no emoji, hours after your long explanation.',
      prompt: 'What might that “fine.” mean?',
      perspectives: [
        'They might be busy and typing fast',
        'They might genuinely be fine and see no problem',
        'They might be mildly annoyed — or at something else entirely',
        'Their phone keyboard may be doing half the talking',
      ],
      communicationPrompt: 'What reply leaves room for what they actually meant?',
      lines: [
        'Quick one — did my explanation make sense, or should I shorten it next time?',
        'No rush on a reply. Want me to call instead if that’s easier?',
        'If anything in my message felt off, tell me straight — I’d rather know.',
      ],
      actions: [
        {
          label: 'Ask what they meant',
          archetype: 'ask',
          consequence: '“Oh, I meant the plan was fine!” The full stop was just fast typing.',
        },
        {
          label: 'Reply angrily',
          archetype: 'assume',
          consequence:
            'The sharp reply met a person who had simply been in a meeting. A small repair was needed afterwards.',
        },
        {
          label: 'Wait and clarify later',
          archetype: 'clarify',
          consequence: 'Waiting took the heat out. The next message was warm and normal.',
        },
        {
          label: 'Explain how it sounded to you',
          archetype: 'boundary',
          consequence: '“It read a bit short to me” opened an honest, calm exchange about text versus tone.',
        },
        {
          label: 'Give it space',
          archetype: 'space',
          consequence: 'By evening, the thread had moved on. Nothing had been wrong at all.',
        },
      ],
    },
    {
      observation: 'A member of your group project misses the deadline for their part, again.',
      prompt: 'What might be going on for them?',
      perspectives: [
        'They might be drowning in another subject',
        'They might be unsure how to ask for help',
        'They might have misjudged how long it would take',
        'Something outside the project may be weighing on them',
      ],
      communicationPrompt: 'What could you say that holds the work and the person?',
      lines: [
        'How is your part going? If it’s stuck, we can split it differently.',
        'What would make this easier — a smaller piece, or an extra day?',
        'No blame from me. What do you need to get this over the line?',
      ],
      actions: [
        {
          label: 'Ask what happened',
          archetype: 'ask',
          consequence: 'They admitted the task was bigger than they thought. The truth made a plan possible.',
        },
        {
          label: 'Discuss impact and next steps',
          archetype: 'clarify',
          consequence: 'You split the remaining work fairly. The project moved, and nobody was made the villain.',
        },
        {
          label: 'Blame them publicly',
          archetype: 'assume',
          consequence: 'The group got the apology but lost the trust. The next deadline got harder, not easier.',
        },
        {
          label: 'Offer support while setting a boundary',
          archetype: 'boundary',
          consequence: 'You helped with one piece and named clearly what you could not carry. Both things held.',
        },
        {
          label: 'Do their part silently',
          archetype: 'space',
          consequence:
            'The work got done, but the pattern did not change. Your weekend paid for a lesson nobody learned.',
        },
      ],
    },
  ],
  finish: {
    completion: 'You explored how the same situation can look different to different people.',
    reflectionPrompt: 'Was there a moment when seeing another perspective changed how you understood the situation?',
    tryIt: 'In one conversation, try asking a curious question before making an assumption.',
    takeaway:
      'Empathy does not mean agreeing with everyone. It means making room to understand while keeping healthy boundaries.',
  },
};

export interface Game07Template {
  domain: DomainId;
  observation: string;
  prompt: string;
  perspectives: string[];
  communicationPrompt: string;
  lines: string[];
  actions: { label: string; archetype: string }[];
  consequences: Record<string, string>;
}

export const GAME07_TEMPLATES: Game07Template[] = [
  {
    domain: 'academic',
    observation: 'Your lab partner answers a question wrongly in front of everyone and goes red.',
    prompt: 'What might be happening for them?',
    perspectives: [
      'They might have misread the question',
      'They might be exhausted from a double shift',
      'They might care a lot about looking capable',
      'They might be fine in a minute — embarrassment fades',
    ],
    communicationPrompt: 'What could you say that leaves their dignity intact?',
    lines: [
      '“That was the trickiest question on the sheet — I got it wrong first time last week.”',
      '“Want to compare answers for the next one?”',
      '“That question confused half the room, honestly.”',
    ],
    actions: [
      { label: 'Normalise it quietly', archetype: 'ask' },
      { label: 'Move to the next question together', archetype: 'clarify' },
      { label: 'Joke about their answer', archetype: 'assume' },
      { label: 'Offer to explain your working', archetype: 'space' },
      { label: 'Tell them afterwards it was no big deal', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'Shoulders came down an inch. The next question got a brave attempt.',
      clarify: 'Working the next one together made the slip dissolve into the method.',
      assume: 'The joke landed in silence. The partner stayed quiet for the rest of the lab.',
      space: 'Your explanation gave them a way back in without a word about the mistake.',
      boundary: 'After class, “honestly it was nothing” was exactly what they needed to hear.',
    },
  },
  {
    domain: 'work',
    observation: 'A new colleague keeps declining the informal team lunches.',
    prompt: 'What might be behind the declines?',
    perspectives: [
      'Lunch might be expensive on a new salary',
      'They might be using breaks for personal calls',
      'They might prefer quiet to recharge',
      'They might simply have other plans — lunch is optional',
    ],
    communicationPrompt: 'What invitation keeps the door open without pressure?',
    lines: [
      '“No pressure at all — want a coffee instead sometime this week?”',
      '“If lunches are not your thing, we could do a walk sometime.”',
      '“You’re welcome either way. Just didn’t want you to feel left out.”',
    ],
    actions: [
      { label: 'Offer a smaller alternative', archetype: 'ask' },
      { label: 'Let them decide, no follow-up', archetype: 'space' },
      { label: 'Assume they dislike the team', archetype: 'assume' },
      { label: 'Ask once more next week', archetype: 'clarify' },
      { label: 'Tell the team to leave them alone', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'A coffee got accepted. The smaller door was easier to walk through.',
      space: 'No pressure made them relax; two weeks later they joined on their own.',
      assume: 'The story spread a little. It was wrong, and it made the first month colder.',
      clarify: 'The second ask landed warmly: “I was waiting to be asked properly.”',
      boundary: 'The intention was kind, but speaking for them made the distance bigger.',
    },
  },
  {
    domain: 'creative',
    observation: 'A collaborator has gone quiet on the shared project for a week.',
    prompt: 'What might be going on?',
    perspectives: [
      'Their day job may have swallowed the week',
      'They might be stuck and embarrassed to say so',
      'They might have lost excitement for the idea',
      'They might be waiting for your reply on something',
    ],
    communicationPrompt: 'What message reopens the collaboration gently?',
    lines: [
      '“How’s it looking on your side? No rush — just planning around you.”',
      '“If the middle section is stuck, want to untangle it together?”',
      '“Missing working on this — want a short call to restart?”',
    ],
    actions: [
      { label: 'Check in without blame', archetype: 'ask' },
      { label: 'Carry the project for now', archetype: 'space' },
      { label: 'Assume they have lost interest', archetype: 'assume' },
      { label: 'Suggest a restart call', archetype: 'clarify' },
      { label: 'Set a deadline for a reply', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'They were stuck and relieved someone asked. The project breathed again.',
      space: 'You kept momentum; they thanked you later from a better week.',
      assume: 'The story hardened into distance. They had simply been moving house.',
      clarify: 'One call unstuck a section that a week of silence had grown around.',
      boundary: 'The deadline produced a reply — and a bit of resentment about the tone.',
    },
  },
  {
    domain: 'friends',
    observation: 'A friend cancels your standing Thursday plan for the third week running.',
    prompt: 'What might the cancellations mean?',
    perspectives: [
      'Their evenings may be genuinely full right now',
      'They might be low and avoiding company',
      'The plan may no longer suit them, and saying so feels hard',
      'They might be waiting to see if you still reach out',
    ],
    communicationPrompt: 'What message cares for them and for the plan?',
    lines: [
      '“No stress about Thursdays — want to switch to something lighter for a bit?”',
      '“Miss you. Is Thursday still the right plan, or has life shifted?”',
      '“No guilt either way. Should we pause it or keep it loose?”',
    ],
    actions: [
      { label: 'Ask openly', archetype: 'ask' },
      { label: 'Give space a while longer', archetype: 'space' },
      { label: 'Assume the friendship is fading', archetype: 'assume' },
      { label: 'Propose a different format', archetype: 'clarify' },
      { label: 'Say Thursdays matter to you', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'The honest answer came out: work had swallowed everything. The plan got rebuilt around it.',
      space: 'Two quiet weeks later, they reached out first. The room you left helped.',
      assume: 'The quiet story got loud inside your head while their reason stayed ordinary.',
      clarify: 'A walk instead of dinner fit the season of life they were in.',
      boundary: 'Naming what the plan meant to you brought them back — Thursdays mattered to them too.',
    },
  },
  {
    domain: 'family',
    observation: 'A parent keeps calling at exactly dinner time, when you are always mid-something.',
    prompt: 'What might be on their side of the clock?',
    perspectives: [
      'Their dinner may be earlier — same hour, different rhythm',
      'They might be lonely in the evenings',
      'They might not know your schedule has changed',
      'Calling might be the highlight of their day',
    ],
    communicationPrompt: 'What arrangement respects both schedules?',
    lines: [
      '“Can we try Sundays at 8? Evenings are chaotic here.”',
      '“I love the calls — would a text-first time work better?”',
      '“What time is calm for you? Let’s anchor to that.”',
    ],
    actions: [
      { label: 'Propose a fixed slot', archetype: 'ask' },
      { label: 'Let calls ring out for now', archetype: 'space' },
      { label: 'Assume they are checking up on you', archetype: 'assume' },
      { label: 'Suggest texting first', archetype: 'clarify' },
      { label: 'Say clearly when you cannot talk', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'The fixed slot stuck. Both sides knew when to put the kettle on.',
      space: 'The missed calls piled up quietly on both sides until the distance felt normal.',
      assume: 'The suspicion changed your tone on every call, and they noticed something without knowing what.',
      clarify: 'Text-first worked — the calls got longer because they stopped being interrupted.',
      boundary: 'The clear hours helped. The phone calmed down within a week.',
    },
  },
  {
    domain: 'digital',
    observation: 'A friend liked everything you posted this month but replies to your messages slowly.',
    prompt: 'What might explain the pattern?',
    perspectives: [
      'Likes are one-tap; replies take thought',
      'They may be drained in DMs specifically',
      'They may prefer reacting to writing',
      'Their messaging habits may be the same with everyone',
    ],
    communicationPrompt: 'What question clears this up without accusation?',
    lines: [
      '“Random question — are DMs just not your thing? No wrong answer.”',
      '“I notice you’re quick with likes and slow with replies — all good either way?”',
      '“If long messages are a lot, want to switch to short voice notes?”',
    ],
    actions: [
      { label: 'Ask the light question', archetype: 'ask' },
      { label: 'Adjust expectations quietly', archetype: 'space' },
      { label: 'Assume they are being distant', archetype: 'assume' },
      { label: 'Try voice notes instead', archetype: 'clarify' },
      { label: 'Say what reply speed works for you', archetype: 'boundary' },
    ],
    consequences: {
      ask: '“I read everything, I just never know what to write!” The mystery was that small.',
      space: 'Expectations settled; the friendship stayed warm at its natural speed.',
      assume: 'The coldness you decided on was met with confusion when you went quiet back.',
      clarify: 'Voice notes unlocked it — the conversation came back to life.',
      boundary: 'Naming your needs worked better than the silent test you had been running.',
    },
  },
  {
    domain: 'health',
    observation: 'Your walking partner has cancelled twice and seems out of breath lately.',
    prompt: 'What might their body be telling them?',
    perspectives: [
      'They might be getting over an illness',
      'They might be worried about a symptom and putting off a doctor',
      'Their sleep might have collapsed this month',
      'They might feel embarrassed about getting slower',
    ],
    communicationPrompt: 'What check-in shows care without diagnosing?',
    lines: [
      '“No agenda — how have you actually been feeling this month?”',
      '“Want to switch to a flat, slow loop for a while? I’m in no hurry.”',
      '“If something’s been off, I’m happy to sit in the waiting room with you.”',
    ],
    actions: [
      { label: 'Ask how they have been feeling', archetype: 'ask' },
      { label: 'Suggest an easier route', archetype: 'space' },
      { label: 'Assume they are just being lazy', archetype: 'assume' },
      { label: 'Offer company to a check-up', archetype: 'clarify' },
      { label: 'Say the walks can pause for now', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'They admitted the breathlessness had been worrying them for weeks. Saying it out loud got them to book the appointment.',
      space: 'The easier route kept the habit and the company while their body caught up.',
      assume:
        'The word “lazy” would have been exactly wrong — and exactly the thing that stops people saying the truth.',
      clarify: 'Sitting together in the waiting room turned a scary appointment into a shared errand.',
      boundary: 'Pausing was fine, but the reason stayed unknown a while longer.',
    },
  },
  {
    domain: 'uncertainty',
    observation: 'A teammate keeps saying “it’ll all work out” whenever the plan wobbles.',
    prompt: 'What might sit under the optimism?',
    perspectives: [
      'They might be coping by staying light',
      'They might genuinely see options you cannot',
      'They might be more worried than they show',
      '“It’ll work out” might be all they know to say',
    ],
    communicationPrompt: 'What question gets to the real read?',
    lines: [
      '“Honestly — how do you think it’s going?”',
      '“What’s the version you’re slightly worried about?”',
      '“If it doesn’t work out, what’s plan B in your head?”',
    ],
    actions: [
      { label: 'Ask for the honest read', archetype: 'ask' },
      { label: 'Let the optimism carry for now', archetype: 'space' },
      { label: 'Assume they are hiding bad news', archetype: 'assume' },
      { label: 'Ask what plan B looks like', archetype: 'clarify' },
      { label: 'Say you need realism right now', archetype: 'boundary' },
    ],
    consequences: {
      ask: 'The honest read came out: they were worried too. Worrying together is lighter than wondering alone.',
      space: 'Their lightness steadied the week after all. Different people hold uncertainty differently.',
      assume: 'You prepared for a bad surprise that never came, spending sleep you did not need to spend.',
      clarify: 'Plan B existed and was reasonable. The vagueness had just been the wording.',
      boundary: 'They gave you realism, and were grateful someone finally asked for it.',
    },
  },
];

export function renderGame07(template: Game07Template, v: Variants): PerspectiveStory {
  return {
    observation: fillTokens(template.observation, v),
    prompt: template.prompt,
    perspectives: template.perspectives,
    communicationPrompt: template.communicationPrompt,
    lines: template.lines,
    actions: template.actions.map((a) => ({ ...a, consequence: fillTokens(template.consequences[a.label] ?? '', v) })),
  };
}
