// `sees` are the labels drawn on each picture: the words, then the box as left, top, width and height
// in percent of the picture, then where the words sit if not above the box from its left corner.
// They are jokes written by hand. Only Narendra and objects get one, never other people in the picture.
export const awards = [
  {
    id: 'innovation',
    title: 'Second place, Endava AI Days 2025',
    short: 'Second place, AI Days',
    text: 'Regional Speed Coding Challenge, for AI Evaluator.',
    image: '/achievements/ai-innovation-award.jpg',
    size: [1280, 940],
    alt: 'Narendra receiving the Endava AI Days award',
    sees: [
      ['me, trying to look calm', [51, 14, 25, 84]],
      ['second place', [43.5, 53, 11, 12], 'below right'],
      ['ceiling, not relevant', [2, 2, 38, 10], 'below'],
    ],
  },
  {
    id: 'codex',
    title: 'Top six of 52, Codex Hackathon',
    short: 'Top six of 52, Codex Hackathon',
    text: 'Judges picked my team for the final, and we won the community vote there. For Workforce Compass, an AI workforce planning platform.',
    image: '/achievements/codex-top-six.jpg',
    size: [1624, 1082],
    alt: 'Illustration of six code windows in a row. One is larger, glows blue and has a gold star above it',
    drawn: true, // no photo of it is fit to share, so there is no original to link to
    sees: [
      ['top six of 52 teams', [5.7, 35.8, 91.1, 25.1]],
      ['my team', [37.2, 37.0, 18.8, 22.5], 'below'],
      ['the most votes', [44.1, 28.0, 4.9, 7.2]],
    ],
  },
  {
    id: 'databricks',
    title: 'Databricks Generative AI Engineer Associate',
    short: 'Databricks GenAI Engineer',
    text: 'LLM applications, retrieval, evaluation and governance.',
    image: '/achievements/databricks-genai.jpg',
    size: [892, 687],
    alt: 'Databricks Generative AI Engineer Associate certificate',
    sees: [
      ['generative AI, now official', [9, 47.5, 83.5, 9]],
      ['four stars, no reviews', [41, 65, 17, 30], 'right'],
      ['good until 2028, unlike most models', [10, 80, 19.5, 8], 'below'],
    ],
  },
  {
    id: 'aws-ai',
    title: 'AWS Certified AI Practitioner',
    short: 'AWS AI Practitioner',
    text: 'AWS AI services, generative AI and responsible AI.',
    image: '/achievements/aws-ai-practitioner.png',
    size: [484, 374],
    alt: 'AWS Certified AI Practitioner certificate',
    sees: [
      ['yes, that’s the full name', [5, 17, 78, 15.5], 'right'],
      ['go on, check it', [4, 63, 91.5, 20]],
    ],
  },
  {
    id: 'aws-cloud',
    title: 'AWS Certified Cloud Practitioner',
    short: 'AWS Cloud Practitioner',
    text: 'Issued November 2026, valid to November 2029.',
    image: '/achievements/aws-cloud-practitioner-certificate.png',
    size: [1116, 822],
    alt: 'AWS Certified Cloud Practitioner certificate',
    sees: [
      ['knows where the bill comes from', [5, 33.5, 48, 7], 'below'],
      ['32 characters, none memorable', [37, 69, 52, 6], 'right'],
    ],
  },
  {
    id: 'iit',
    title: 'IIT Madras Foundation Level',
    short: 'IIT Madras Foundation',
    text: 'Programming and Data Science, December 2022.',
    image: '/achievements/iit-madras-programming-data-science.jpg',
    size: [1080, 773],
    alt: 'IIT Madras Foundation Level certificate',
    sees: [
      ['same person, earlier version', [82, 41.5, 10, 16], 'right'],
      ['where it all started', [25.5, 55, 49, 15.5], 'below'],
      ['only robots can read this', [88.5, 6, 7.5, 10], 'below right'],
    ],
  },
];
