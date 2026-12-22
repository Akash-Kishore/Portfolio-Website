import { extras } from '@/lib/content';
import { Globe, type Chapter } from './Globe';

const [mic, trust] = extras;
const extracurriculars: Chapter = { id: 'extracurriculars', heading: <>Extra<br />curriculars</>, frames: [
  {
    tab: 'PsychMic', title: 'PsychMic, DSCE', kind: `${mic.what}, ${mic.when}`,
    text: <>I was an emcee with PsychMic at my college. I hosted major college fests and the large-scale Sagar Hospitals’ Walkathon.</>,
    cards: [
      { big: 'College fests', text: 'major ones, hosted live' },
      { big: 'Walkathon', text: 'hosted for Sagar Hospitals' },
      { big: '2 years', text: 'as an emcee' },
    ],
  },
  {
    tab: 'U&I Trust', title: trust.place, kind: `${trust.what}, ${trust.when}`,
    text: <>I volunteered as a teacher with U&amp;I Trust, teaching English to children from underserved backgrounds.</>,
    cards: [
      { big: 'English', text: 'the subject I taught' },
      { big: '9 months', text: 'of volunteer teaching' },
    ],
  },
] };

const hobbies: Chapter = { id: 'hobbies', heading: 'Hobbies', frames: [
  {
    tab: 'Hobbies',
    text: <>I enjoy taking a hard problem apart, and I enjoy explaining it just as much. It’s what draws me to hackathons, to teaching, and to my blog, <a href="https://beyond-the-bit.hashnode.dev/" target="_blank" rel="noopener noreferrer">Beyond the Bit</a>.</>,
    cards: [
      { big: 'Writing', text: 'a blog on quantum computing' },
      { big: 'Tinkering', text: 'with Arduino, sensors and a webcam' },
      { big: 'Public speaking', text: 'at ease hosting a live event' },
      { big: '3 languages', text: 'English, Hindi and Kannada' },
    ],
  },
] };

export const Beyond = () => <Globe label="Extracurriculars and hobbies" chapters={[extracurriculars, hobbies]} />;
