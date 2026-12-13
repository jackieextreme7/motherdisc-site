// Live classroom activities run through the portal with a join code.
// TEACHER-ONLY: teacherScript and discuss are never sent to a student (see
// studentView in portal.js). Students receive title, studentPrompt and choices.
//
// These activities ask for observations and feelings only. They state no
// art-history facts, because the game's own fact texts are still under review.
// Painting titles and artists are taken from the MASTERWORKS lesson plans.

const SHOW = (title, artist) =>
  `Put “${title}” by ${artist} on the class screen, large. Use the game, or the page of the museum that holds the work.`;

const FEELINGS = ['Calm', 'Excited', 'Lonely', 'Cosy', 'Uneasy', 'Something else'];
const NOTICED = ['A colour', 'A person or animal', 'A shape or a line', 'The light', 'Something tiny', 'Something else'];

export const ACTIVITIES = [
  {
    id: 'colour-and-emotion',
    title: 'Colour and Emotion',
    duration: '15 minutes',
    ages: 'Suggested ages 6–11',
    summary: 'Three paintings, one question each: how does this picture feel to you? There are no right answers.',
    steps: [
      {
        id: 'warmup',
        title: 'Before we start',
        teacherScript: [
          'Tell the class: there are no right answers today. Two people can feel different things about the same picture, and both are right.',
          'Check that everyone can see a nickname on their screen. Nobody needs to say which nickname is theirs.',
        ],
        studentPrompt: 'Today there are no right answers. Look at the big screen and wait for the first painting.',
      },
      {
        id: 'starry-night',
        title: 'The Starry Night',
        teacherScript: [SHOW('The Starry Night', 'Vincent van Gogh'), 'Give the class thirty seconds of silent looking before anyone taps.'],
        studentPrompt: 'Look at the painting on the big screen. How does it feel to you?',
        choices: FEELINGS,
        discuss: 'Ask: which colours gave you that feeling? Invite one volunteer from the largest group and one from the smallest.',
      },
      {
        id: 'water-lilies',
        title: 'Water Lilies',
        teacherScript: [SHOW('Water Lilies', 'Claude Monet'), 'Thirty seconds of looking first.'],
        studentPrompt: 'A new painting. How does this one feel to you?',
        choices: FEELINGS,
        discuss: 'Ask: is this a different feeling from the last painting? What changed?',
      },
      {
        id: 'red-fuji',
        title: 'Fine Wind, Clear Morning (Red Fuji)',
        teacherScript: [SHOW('Fine Wind, Clear Morning (Red Fuji)', 'Katsushika Hokusai'), 'Thirty seconds of looking first.'],
        studentPrompt: 'One more painting. How does it feel to you?',
        choices: FEELINGS,
        discuss: 'Ask: what would this picture feel like in other colours?',
      },
      {
        id: 'close',
        title: 'Same colour, same feeling?',
        teacherScript: ['Close by asking the question on screen, then show the totals and talk about why the class is split.'],
        studentPrompt: 'Does the same colour always give you the same feeling?',
        choices: ['Yes', 'No', 'Not sure'],
        discuss: 'Extension, offline: mix three colours on paper for a feeling of your choice.',
      },
    ],
  },
  {
    id: 'first-look',
    title: 'Art Detectives: First Look',
    duration: '15 minutes',
    ages: 'Suggested ages 7–11',
    summary: 'What did you notice first? A fast observation warm-up that shows how differently a class looks at one picture.',
    steps: [
      {
        id: 'warmup',
        title: 'Detectives look before they talk',
        teacherScript: [
          'Explain the rule: detectives look for a full half minute before saying anything.',
          'Nobody is wrong about what they noticed first.',
        ],
        studentPrompt: 'Detectives look first and talk second. Wait for the first painting on the big screen.',
      },
      {
        id: 'irises',
        title: 'Irises',
        teacherScript: [SHOW('Irises', 'Vincent van Gogh'), 'Half a minute of silent looking, then let the class tap.'],
        studentPrompt: 'What did you notice first?',
        choices: NOTICED,
        discuss: 'Ask two pupils to describe their detail so that someone else can find it.',
      },
      {
        id: 'magpie',
        title: 'The Magpie',
        teacherScript: [SHOW('The Magpie', 'Claude Monet'), 'Half a minute of silent looking.'],
        studentPrompt: 'A new painting. What did you notice first this time?',
        choices: NOTICED,
        discuss: 'Ask: did you notice the same kind of thing as last time, or something different?',
      },
      {
        id: 'close',
        title: 'Look again',
        teacherScript: ['Return to either painting for one more minute of looking, then ask the question on screen.'],
        studentPrompt: 'After looking for longer, did you find something you had missed?',
        choices: ['Yes, something big', 'Yes, something small', 'No, nothing new'],
        discuss: 'Pairs, offline: describe one detail aloud for a partner to find.',
      },
    ],
  },
  {
    id: 'my-favourite',
    title: 'My Favourite Masterpiece',
    duration: '10 minutes',
    ages: 'Suggested ages 6–12',
    summary: 'Each pupil chooses a favourite painting and tells the class, in one tap, what drew them to it.',
    steps: [
      {
        id: 'choose',
        title: 'Choose your painting',
        teacherScript: [
          'Give pupils a few minutes to choose one painting they like, from the game or from a set you have put on the wall.',
          'They do not need to tell anyone which one yet.',
        ],
        studentPrompt: 'Choose one painting you like. Keep it in your head.',
      },
      {
        id: 'why',
        title: 'What drew you to it?',
        teacherScript: ['Ask the question on screen and show the totals once most of the room has answered.'],
        studentPrompt: 'What do you like most about the painting you chose?',
        choices: ['Its colours', 'What it shows', 'How it makes me feel', 'One small detail', 'I cannot explain it'],
        discuss: 'Invite volunteers to name their painting and listen to a classmate’s different choice.',
      },
      {
        id: 'listen',
        title: 'Listening to someone else',
        teacherScript: ['After a few pupils have shared, ask the closing question.'],
        studentPrompt: 'Did somebody else’s choice make you want to look at their painting?',
        choices: ['Yes', 'Maybe', 'No'],
        discuss: 'Extension, offline: draw your favourite painting from memory.',
      },
    ],
  },
];

export function getActivity(id) {
  return ACTIVITIES.find((a) => a.id === id) || null;
}
