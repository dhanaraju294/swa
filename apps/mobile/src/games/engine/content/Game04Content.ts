// GAME 4 — GROW THROUGH LIFE (The Second Chance)
// Tier 1 golden seed is verbatim SWA Playbook content (pages 8–9).

import type { DomainId, GrowThroughLifeLevel, StoryChoice } from '../types';
import { fillTokens, type Variants } from './domains';

export const GAME04_GOLDEN: GrowThroughLifeLevel = {
  gameId: 'grow-through-life',
  levelNumber: 1,
  welcome: {
    title: 'Every attempt can teach you something.',
    copy: 'A setback can be a moment to pause, learn or ask for support. Let’s explore a story.',
  },
  protagonist: { name: 'Mira', pursuit: 'presentation' },
  chapter1: {
    scene:
      'Mira worked hard on her presentation, but it did not go the way she hoped. She forgot an important point, and the room went quiet for a moment.',
    choices: [
      {
        label: 'Review what happened',
        outcome: 'Mira wrote down where the story lost its thread. Seeing it on paper made it smaller.',
      },
      {
        label: 'Ask for feedback',
        outcome: 'A kind colleague told Mira exactly which part was unclear, and nothing more.',
      },
      {
        label: 'Take a break',
        outcome: 'Mira went for a walk. The presentation was still there afterwards, but lighter to carry.',
      },
      {
        label: 'Decide whether to try again',
        outcome: 'Mira took an evening to decide. Choosing again — or choosing differently — is allowed.',
      },
    ],
  },
  chapter2: {
    moment: 'Later, someone comments that Mira “seemed unprepared.”',
    choices: [
      {
        label: 'Ask for a specific example',
        outcome: 'The comment turned out to be about one slide. One slide is a place to start.',
      },
      {
        label: 'Consider what is useful',
        outcome: 'Mira kept the useful half of the comment and let the sharp half fall away.',
      },
      {
        label: 'Disagree respectfully',
        outcome: 'Mira said calmly which parts had gone well. Both things could be true at once.',
      },
      {
        label: 'Seek another perspective',
        outcome: 'A second listener said the middle section was strong. Two views beat one verdict.',
      },
      {
        label: 'Rest and take a break',
        outcome: 'Mira paused before responding to the comment. Rest first, respond later — that order is allowed.',
      },
    ],
  },
  chapter3: {
    prompt: 'What could Mira change for the next attempt?',
    choices: [
      {
        label: 'Practise one part',
        outcome: 'Mira rehearsed only the middle section, five times. It held on the day.',
      },
      {
        label: 'Change the plan',
        outcome: 'Mira replaced the long intro with a short story. The next room stayed with her.',
      },
      {
        label: 'Ask someone to support',
        outcome: 'A friend listened to one rehearsal and kept Mira company while she polished it.',
      },
      {
        label: 'Set a realistic target',
        outcome: 'Mira aimed to keep to time, not to be perfect. The target fit the day.',
      },
      {
        label: 'Change direction',
        outcome: 'Mira chose to turn the presentation into a written guide instead. Different road, same destination.',
      },
    ],
  },
  replayPrompt: 'Want to try a different approach and see where the story goes?',
  finish: {
    completion: 'You explored different ways to respond to a setback.',
    reflectionPrompt: 'When something does not go as planned, which response would you like to practise more often?',
    tryIt: 'Choose one lesson from a recent challenge and write down one change you could test next time.',
    takeaway: 'Growth is not about never struggling. It is about having options for what to do next.',
  },
};

export interface Game04ChoiceTemplate {
  label: string;
  outcome: string;
}

export interface Game04Template {
  domain: DomainId;
  pursuit: string;
  scene: string;
  chapter1Choices: Game04ChoiceTemplate[];
  criticMoment: string;
  chapter2Choices: Game04ChoiceTemplate[];
  chapter3Prompt: string;
  chapter3Choices: Game04ChoiceTemplate[];
}

export const GAME04_TEMPLATES: Game04Template[] = [
  {
    domain: 'academic',
    pursuit: 'exam',
    scene:
      '{Name} studied for weeks for the {pursuit}, but on the day the questions looked nothing like the practice ones.',
    chapter1Choices: [
      {
        label: 'Review which questions went wrong',
        outcome: '{Name} found the missed questions clustered in one topic. One topic, not a whole subject.',
      },
      {
        label: 'Ask the teacher how to prepare differently',
        outcome: 'The teacher pointed to past papers under time. A method, not a verdict.',
      },
      {
        label: 'Take the evening off',
        outcome: '{Name} closed the books for one evening. The next morning felt several shades clearer.',
      },
      {
        label: 'Decide whether to retake it',
        outcome:
          '{Name} took the week to decide. Either answer — retake or new road — would be a choice, not a failure.',
      },
    ],
    criticMoment: 'A classmate says, “I thought you were good at this subject.”',
    chapter2Choices: [
      {
        label: 'Ask what they meant exactly',
        outcome: 'They were surprised, not judging. The words were smaller than they first sounded.',
      },
      {
        label: 'Keep what is useful, drop the sting',
        outcome: '{Name} kept “practice papers help” and let the comparison go.',
      },
      {
        label: 'Say calmly that one test is not the whole picture',
        outcome: '{Name} said it plainly, and the classmate agreed. Both knew it was true.',
      },
      {
        label: 'Ask another classmate how they found it',
        outcome: 'Others found it hard too. The result was about the paper, not about {name}.',
      },
      { label: 'Rest before responding', outcome: '{Name} said nothing for an hour. The comment shrank on its own.' },
    ],
    chapter3Prompt: 'What could {name} change for the next attempt?',
    chapter3Choices: [
      {
        label: 'Practise with past papers under time',
        outcome: 'Timed practice made the real format familiar. Familiar is less frightening.',
      },
      {
        label: 'Study with a group instead of alone',
        outcome: 'One group session filled three gaps that solo study had missed.',
      },
      {
        label: 'Ask the teacher for one focused session',
        outcome: 'Twenty focused minutes covered what weeks of guesswork had not.',
      },
      {
        label: 'Set a smaller, realistic revision plan',
        outcome: 'Three topics a week, not ten. The plan survived contact with real life.',
      },
      {
        label: 'Choose a different module next term',
        outcome: '{Name} chose a road that fits better right now. Changing direction is a form of wisdom.',
      },
    ],
  },
  {
    domain: 'work',
    pursuit: 'first client project',
    scene:
      '{Name} stayed late finishing the {pursuit}, but the client asked for a different direction in the review call.',
    chapter1Choices: [
      {
        label: 'Review the notes from the call',
        outcome: 'The notes showed the brief had shifted twice. The direction changed; the effort had not failed.',
      },
      {
        label: 'Ask the client what worked',
        outcome: 'The client named two sections they liked. Not everything needed rebuilding.',
      },
      {
        label: 'Take a walk before replying',
        outcome: 'The reply after the walk was calmer and shorter. Both helped.',
      },
      {
        label: 'Decide whether to revise or hand over',
        outcome: '{Name} weighed both honestly. Deciding with care is part of doing the job well.',
      },
    ],
    criticMoment: 'A teammate mentions the deadline “slipped a little.”',
    chapter2Choices: [
      { label: 'Ask for a specific example', outcome: 'It was one hand-off, one day. Specific beats heavy.' },
      {
        label: 'Consider what is useful in that',
        outcome: '{Name} agreed a mid-week check-in would help. One true thing came out of it.',
      },
      {
        label: 'Explain the scope change calmly',
        outcome: 'The teammate had not known the brief doubled. Understanding replaced the blame.',
      },
      {
        label: 'Ask another teammate for their read',
        outcome: '“That client changes briefs for everyone,” they said. It was never just {name}.',
      },
      {
        label: 'Rest and respond tomorrow',
        outcome: 'The next day, the conversation took two minutes instead of two hours.',
      },
    ],
    chapter3Prompt: 'What could {name} change for the next client?',
    chapter3Choices: [
      {
        label: 'Practise the kickoff conversation',
        outcome: 'Rehearsing the kickoff made the next brief clearer from day one.',
      },
      {
        label: 'Add a mid-week check-in to the plan',
        outcome: 'The next drift was caught on Wednesday instead of at the deadline.',
      },
      {
        label: 'Ask a senior to review early drafts',
        outcome: 'An early review saved a week of wrong-direction work.',
      },
      {
        label: 'Set a realistic weekly scope',
        outcome: 'Less promised, more delivered. The client noticed the difference.',
      },
      {
        label: 'Choose smaller projects for a while',
        outcome: '{Name} chose smaller projects to build steadiness first. A stair, not a retreat.',
      },
    ],
  },
  {
    domain: 'creative',
    pursuit: 'showcase piece',
    scene: '{Name} submitted {thing} to the showcase, and it was not selected this time.',
    chapter1Choices: [
      {
        label: 'Look at the selected works calmly',
        outcome: 'The selected pieces were different, not obviously better. Taste played a part.',
      },
      {
        label: 'Ask one judge for feedback',
        outcome: 'One judge answered with a single honest paragraph. It named one thing to try.',
      },
      {
        label: 'Close the laptop for the weekend',
        outcome: 'Two days away made room for wanting to make things again.',
      },
      {
        label: 'Decide whether to enter again',
        outcome: '{Name} decided at their own pace. Entering again, or not, both keep the practice alive.',
      },
    ],
    criticMoment: 'Someone online comments the piece “felt unfinished.”',
    chapter2Choices: [
      {
        label: 'Ask which part felt unfinished',
        outcome: 'The answer named one transition. One part, not the whole piece.',
      },
      {
        label: 'Take what helps, leave the rest',
        outcome: 'There was a real note about pacing in there, buried under the tone. {Name} kept the note.',
      },
      {
        label: 'Reply with what the piece was meant to do',
        outcome: 'Naming the intent helped {name} see which parts had served it.',
      },
      {
        label: 'Show it to a friend for a second view',
        outcome: 'The friend pointed to a section that carried the piece. Evidence against one comment.',
      },
      {
        label: 'Log off and rest first',
        outcome: 'The comment looked different in the morning. Smaller. More ordinary.',
      },
    ],
    chapter3Prompt: 'What could {name} try with the next piece?',
    chapter3Choices: [
      {
        label: 'Practise the weakest technique',
        outcome: 'Twenty minutes a day on one technique. The next piece showed it.',
      },
      {
        label: 'Try a smaller format',
        outcome: 'A smaller piece let {name} finish — and finishing teaches its own lessons.',
      },
      {
        label: 'Ask a maker friend for a mid-way critique',
        outcome: 'A mid-way note redirected the piece before it hardened.',
      },
      {
        label: 'Set a gentle deadline with breaks',
        outcome: 'The deadline had rest built in, so the ending was calm instead of rushed.',
      },
      {
        label: 'Explore a different medium for a while',
        outcome: 'A different medium fed back into the main one. Detours can be routes.',
      },
    ],
  },
  {
    domain: 'friends',
    pursuit: 'reunion plan',
    scene: '{Name} organised the {pursuit}, but almost nobody could come on the day.',
    chapter1Choices: [
      {
        label: 'Review what dates worked badly',
        outcome: 'The chosen weekend collided with exams and travel. Timing, not friendship.',
      },
      {
        label: 'Ask people what would suit them',
        outcome: 'The answers pointed to weekday evenings. Nobody had said so until asked.',
      },
      {
        label: 'Take a quiet evening first',
        outcome: '{Name} let the disappointment exist for one evening, then moved on lighter.',
      },
      {
        label: 'Decide whether to plan another',
        outcome: '{Name} decided slowly, on their own terms. Planning again — or resting — are both fine.',
      },
    ],
    criticMoment: 'A friend jokes, “You call that a turnout?”',
    chapter2Choices: [
      {
        label: 'Ask what they actually meant',
        outcome: 'They meant it kindly and badly. Once said plainly, it stopped stinging.',
      },
      {
        label: 'Keep the funny part, skip the sting',
        outcome: '{Name} laughed with the joke and let the edge pass by.',
      },
      { label: 'Say calmly that timing was hard this month', outcome: 'The room nodded. Half of them had exams too.' },
      {
        label: 'Ask another friend how they saw it',
        outcome: '“The plan was good,” the friend said. “The calendar was not.”',
      },
      { label: 'Let it rest before replying', outcome: 'No reply was needed in the end. Silence settled it.' },
    ],
    chapter3Prompt: 'What could {name} change for the next gathering?',
    chapter3Choices: [
      {
        label: 'Practise with a tiny meetup first',
        outcome: 'Three people, one evening, no pressure. It worked, and it grew from there.',
      },
      { label: 'Try a weekday evening instead', outcome: 'Weekday suits people better. Twice as many came.' },
      { label: 'Ask two friends to co-plan', outcome: 'Shared planning halved the weight and doubled the ideas.' },
      {
        label: 'Set a realistic group size',
        outcome: 'Smaller gatherings meant real conversations. {Name} liked those better anyway.',
      },
      {
        label: 'Try a different kind of plan entirely',
        outcome: 'A walk instead of a dinner. Simpler, and it kept happening.',
      },
    ],
  },
  {
    domain: 'family',
    pursuit: 'family video call',
    scene: '{Name} prepared good news to share in {setting}, but the call was dominated by an old argument.',
    chapter1Choices: [
      {
        label: 'Review what hijacked the call',
        outcome: 'The old argument had been waiting in the room before anyone joined.',
      },
      {
        label: 'Ask a calm family member about it later',
        outcome: 'They agreed the news deserved its own moment. An ally, found.',
      },
      {
        label: 'Take a breather after the call',
        outcome: 'The news still existed after the call ended. It would keep.',
      },
      {
        label: 'Decide whether to share the news another way',
        outcome: '{Name} weighed a message, a call, or a visit. Choosing the container was allowed.',
      },
    ],
    criticMoment: 'A relative says, “You never tell us anything anymore.”',
    chapter2Choices: [
      {
        label: 'Ask what they would like to hear more about',
        outcome: 'The answer — small daily things — surprised {name} and was easy to give.',
      },
      {
        label: 'Consider what is fair in that',
        outcome: 'There was a little truth in it. {Name} kept that part and forgave the rest.',
      },
      {
        label: 'Say gently that the timing was hard',
        outcome: 'Said gently, it landed softly. The relative agreed the call had been loud.',
      },
      {
        label: 'Hear how another relative saw the call',
        outcome: 'Another relative had the same takeaway. {Name} was not imagining it.',
      },
      {
        label: 'Rest before the next conversation',
        outcome: 'Resting first meant the next call began warm instead of wary.',
      },
    ],
    chapter3Prompt: 'What could {name} try next time?',
    chapter3Choices: [
      { label: 'Practise the news in one sentence', outcome: 'One sentence held its shape even in a noisy room.' },
      { label: 'Share it in a message before the call', outcome: 'The news arrived safely, ahead of the noise.' },
      {
        label: 'Ask one ally to help change the topic',
        outcome: 'The ally steered the call back, once, at the right moment.',
      },
      {
        label: 'Aim for one good exchange, not a perfect call',
        outcome: 'One good exchange happened. It counted, and it was enough.',
      },
      {
        label: 'Choose a different moment altogether',
        outcome: '{Name} shared the news on a walk instead. Right words, better room.',
      },
    ],
  },
  {
    domain: 'digital',
    pursuit: 'channel launch',
    scene: '{Name} planned the {pursuit} for weeks, and the first videos reached far fewer people than hoped.',
    chapter1Choices: [
      {
        label: 'Review which videos held attention',
        outcome: 'Two videos kept people watching to the end. The audience liked something specific.',
      },
      {
        label: 'Ask viewers what they want more of',
        outcome: 'Three honest replies arrived. They shaped everything after.',
      },
      { label: 'Take a posting break', outcome: 'A two-week pause made room for wanting to post again.' },
      {
        label: 'Decide whether to keep the schedule',
        outcome: '{Name} chose a slower rhythm, on purpose. Choosing beats drifting.',
      },
    ],
    criticMoment: 'A comment says the videos “feel slow.”',
    chapter2Choices: [
      { label: 'Ask which part felt slow', outcome: 'They meant the intros. One fixable part.' },
      { label: 'Consider what is useful there', outcome: 'Pacing was a real note. The tone was not worth keeping.' },
      {
        label: 'Explain the pace was intentional',
        outcome: 'Said once, calmly, for anyone reading. Then back to making.',
      },
      {
        label: 'Compare notes with another creator',
        outcome: 'Their first ten videos also reached almost no one. The curve is normal.',
      },
      { label: 'Step away before replying', outcome: 'No reply was needed. The next video was the reply.' },
    ],
    chapter3Prompt: 'What could {name} change for the next videos?',
    chapter3Choices: [
      {
        label: 'Practise a tighter opening',
        outcome: 'The first fifteen seconds stopped losing people. Small fix, big effect.',
      },
      { label: 'Try shorter episodes', outcome: 'Shorter episodes were easier to make and easier to finish watching.' },
      {
        label: 'Ask a friend to review a draft cut',
        outcome: 'One friend, one draft, one honest note before publishing.',
      },
      {
        label: 'Set a sustainable posting rhythm',
        outcome: 'Every second week, kept for months. Steadiness beat bursts.',
      },
      {
        label: 'Try a different format for a month',
        outcome: 'A month of experiments taught more than a year of guessing.',
      },
    ],
  },
  {
    domain: 'health',
    pursuit: 'running plan',
    scene: '{Name} followed the {pursuit} for a month, then a busy stretch broke the streak entirely.',
    chapter1Choices: [
      {
        label: 'Review when the plan stopped fitting',
        outcome: 'It broke exactly when work got heavy. The plan never had a busy-week mode.',
      },
      {
        label: 'Ask a friend how they keep going',
        outcome: '“I miss days and keep counting,” they said. A different rule entirely.',
      },
      { label: 'Rest without guilt for a few days', outcome: 'Rest happened on purpose. The guilt was not invited.' },
      {
        label: 'Decide whether to rebuild the habit',
        outcome: '{Name} decided in their own time. Rebuilding — or choosing a new habit — are both fine.',
      },
    ],
    criticMoment: 'An inner voice says, “You always quit.”',
    chapter2Choices: [
      {
        label: 'Ask when exactly it got hard',
        outcome: 'It got hard in week five, with deadlines. That is a schedule fact, not a character flaw.',
      },
      {
        label: 'Keep the useful part — the plan was ambitious',
        outcome: 'The voice was half right: the plan had been ambitious. {Name} kept that note.',
      },
      { label: 'Disagree gently: last time lasted a month', outcome: 'A month is a fact. “Always” was not.' },
      {
        label: 'Remember a previous streak that worked',
        outcome: 'There had been a good month last spring. Evidence against “always.”',
      },
      {
        label: 'Rest the inner argument for today',
        outcome: 'The argument could wait. Today had one job: a short walk.',
      },
    ],
    chapter3Prompt: 'What could {name} change this time?',
    chapter3Choices: [
      {
        label: 'Practise a five-minute version',
        outcome: 'Five minutes happened even on the worst day. The chain never fully broke.',
      },
      {
        label: 'Move the runs to a calmer time of day',
        outcome: 'Mornings were calmer than evenings. The plan finally fit the life.',
      },
      {
        label: 'Ask a friend to join on weekends',
        outcome: 'Weekend runs became plans with a person in them. Plans survive better.',
      },
      { label: 'Set a two-day streak target first', outcome: 'Two days, then two more. Small chains grow.' },
      {
        label: 'Try walking instead for a while',
        outcome: 'Walking kept the habit alive while running waited. Same road, gentler pace.',
      },
    ],
  },
  {
    domain: 'uncertainty',
    pursuit: 'application',
    scene: '{Name} sent {thing} months ago, and the answer finally came: not this time.',
    chapter1Choices: [
      {
        label: 'Review what could be stronger',
        outcome: 'One section was thin. The rest was strong. Thin is fixable.',
      },
      {
        label: 'Ask for brief feedback',
        outcome: 'A two-line reply named the missing experience. Concrete, not crushing.',
      },
      {
        label: 'Take a real break from thinking about it',
        outcome: 'A week without replaying the email. The mind healed like anything else does.',
      },
      {
        label: 'Decide whether to apply again',
        outcome: '{Name} chose to decide later, without pressure. The door stayed open either way.',
      },
    ],
    criticMoment: 'Someone says, “Maybe it just is not for you.”',
    chapter2Choices: [
      { label: 'Ask what makes them say that', outcome: 'They had no particular reason. Opinion, not prophecy.' },
      {
        label: 'Consider what is useful, discard the rest',
        outcome: 'Nothing in it survived the daylight. {Name} let all of it go.',
      },
      {
        label: 'Say calmly that one no is not the final word',
        outcome: 'Said evenly, it ended the conversation without a wound.',
      },
      {
        label: 'Ask someone in the field for their view',
        outcome: '“First attempts mostly fail,” they said. “That is what first attempts are for.”',
      },
      { label: 'Rest before deciding anything', outcome: 'No decision was needed that week. Rest was.' },
    ],
    chapter3Prompt: 'What could {name} try next?',
    chapter3Choices: [
      {
        label: 'Practise the interview part',
        outcome: 'A mock interview showed exactly which answers rambled. Practice found the fix.',
      },
      {
        label: 'Adjust the target list',
        outcome: 'A better-fitting list replaced the long shot. Aim where the ground is soft.',
      },
      {
        label: 'Ask a mentor to review the next attempt',
        outcome: 'The mentor spotted the missing experience in minutes. Months saved.',
      },
      {
        label: 'Set a realistic number of attempts',
        outcome: 'Five attempts, reviewed after each. Persistence with a floor under it.',
      },
      {
        label: 'Explore a parallel path for now',
        outcome: 'The parallel path paid off sooner than expected. Roads branch; that is not failure.',
      },
    ],
  },
];

export const GAME04_PROTAGONISTS = [
  'Mira',
  'Aditi',
  'Sam',
  'Rio',
  'Nia',
  'Kavi',
  'Leah',
  'Jonah',
  'Priya',
  'Marco',
] as const;

export function renderGame04(
  template: Game04Template,
  v: Variants,
  protagonist: string,
): Pick<GrowThroughLifeLevel, 'protagonist' | 'chapter1' | 'chapter2' | 'chapter3'> {
  const render = (c: Game04ChoiceTemplate): StoryChoice => ({
    label: fillTokens(c.label, v),
    outcome: fillTokens(c.outcome, v),
  });
  return {
    protagonist: { name: protagonist, pursuit: template.pursuit },
    chapter1: {
      scene: fillTokens(template.scene, v),
      choices: template.chapter1Choices.map(render),
    },
    chapter2: {
      moment: fillTokens(template.criticMoment, v),
      choices: template.chapter2Choices.map(render),
    },
    chapter3: {
      prompt: fillTokens(template.chapter3Prompt, v),
      choices: template.chapter3Choices.map(render),
    },
  };
}
