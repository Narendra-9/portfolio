export const email = 'sivanarendravanapalli@gmail.com';

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/narendra-vanapalli-853b15256/' },
  { label: 'GitHub', href: 'https://github.com/Narendra-9' },
  { label: 'Instagram', href: 'https://www.instagram.com/narendra_vanapalli/' },
  { label: 'Resume', href: '/Narendra_Vanapalli_Resume.pdf' },
];

// The ones with a demo in `Demos.jsx` go on the stage, and the rest are listed below it
export const projects = [
  {
    id: 'agent-reliability',
    label: 'Agent Reliability Lab',
    badge: 'AI support agent',
    context: 'Personal project',
    summary: 'An AI support agent for a made-up food app. It looks up orders, cancels them, changes addresses and gives refunds.',
    result: 'Checking its rules in code, not only in the prompt, helped take accuracy from 41% to 82%.',
    stack: ['Python', 'FastAPI', 'React', 'SQLite', 'OpenAI', 'Ollama'],
    question: 'Tell me about Agent Reliability Lab. What problem does it solve?',
    live: 'https://quickbiteagent.up.railway.app',
    code: 'https://github.com/Narendra-9/agent-reliability-lab',
  },
  {
    id: 'ai-evaluator',
    label: 'AI Evaluator',
    badge: 'Second place',
    context: 'Endava AI Days, second place',
    summary: 'Grades coding assignments against a trainer’s own rubric, and says why.',
    result: 'Days of marking, done in minutes.',
    stack: ['React', 'Spring WebFlux', 'PostgreSQL', 'R2DBC', 'Generative AI'],
    question: 'Tell me about AI Evaluator. What problem does it solve?',
    code: 'https://github.com/Narendra-9/ai-evaluator',
  },
  {
    id: 'workforce-compass',
    label: 'Workforce Compass',
    badge: 'Top six of 52 teams',
    context: 'Codex Hackathon 2026, top six of 52 teams',
    summary: 'Tells you if you have the right people for new work, before you say yes.',
    result: 'Built with a team of five.',
    question: 'Tell me about your Codex Hackathon project. What problem does it solve?',
  },
  {
    id: 'synthetic-data',
    label: 'Synthetic Data Studio',
    badge: 'AI test data generator',
    context: 'AI test data generator',
    summary: 'Learns the rules of your data, then makes realistic data that follows them.',
    result: 'If its own code fails a test, it repairs it.',
    stack: ['React', 'FastAPI', 'PostgreSQL', 'Pandas', 'Agentic AI'],
    question: 'Tell me about Synthetic Data Studio. What problem does it solve?',
    code: 'https://github.com/Narendra-9/synthetic-data-studio',
  },
  {
    id: 'portfolio',
    label: 'Talking portfolio',
    badge: 'This site',
    context: 'Personal project',
    summary: 'Ask about my work by text, by voice, or face to face with a video avatar.',
    result: 'You can try it right now.',
    stack: ['React', 'ElevenLabs', 'Anam', 'WebRTC', 'Vercel'],
    question: 'Tell me about this talking portfolio. How is it built?',
    code: 'https://github.com/Narendra-9/portfolio',
  },
  {
    id: 'quickpark',
    label: 'QuickPark',
    context: 'IIT Madras capstone, built without AI assistance',
    summary: 'Parking management for drivers and administrators, from finding a spot to tracking revenue.',
    stack: ['Flask', 'SQLAlchemy', 'SQLite', 'Bootstrap', 'Chart.js'],
    code: 'https://github.com/Narendra-9/vehicle-parking-app',
    live: 'https://vehicle-parking-app-o6jm.onrender.com',
  },
  {
    id: 'fitness',
    label: 'Fitness Gear Store',
    context: 'GalaxE internship capstone, built without AI assistance',
    summary: 'A complete online store for fitness gear, from product discovery to delivery.',
    stack: ['React', 'Java 17', 'Spring Boot', 'SQL Server', 'WebSockets'],
    code: 'https://github.com/Narendra-9/project',
  },
  {
    id: 'fakecet',
    label: 'FakeCET',
    context: 'Early project, built without AI assistance',
    summary: 'An exam and college counseling portal that follows a student from registration to seat allotment.',
    stack: ['JavaScript', 'Java', 'SQL Server', 'Figma'],
    code: 'https://github.com/Narendra-9/fakecet-portal',
    live: 'https://narendra-9.github.io/fakecet-portal/',
  },
];

// Oldest first, for roles and for the projects in them: the trace draws them in this order.
// `year` puts that year on the timeline where the role starts. Each project's steps are [step, what it does], in the order the work runs.
// `measure` is one result, before and after. Leave `before` out if there was nothing to compare with.
export const career = [
  {
    role: 'Software Engineering Intern',
    year: 2024,
    place: 'GalaxE Solutions, February to May 2024',
    projects: [
      {
        name: 'Online store',
        expects: 'Takes a shopper from cart to delivery',
        steps: [
          ['build', 'My first complete product, a store for fitness gear.'],
          ['sell', 'Cart, checkout and payments.'],
          ['deliver', 'Live order tracking, from purchase to doorstep.'],
        ],
        result: 'Top performer among 80+ trainees',
      },
    ],
  },
  {
    role: 'Associate Developer',
    place: 'Endava, from August 2024',
    projects: [
      {
        name: 'Endava Talent Sphere',
        expects: 'Answers without the wait',
        steps: [
          ['build', 'An internal platform for managing people and seeing workforce insights.'],
          ['measure', 'Found where slow requests were losing time.'],
          ['tune', 'Better queries, indexing and caching.'],
        ],
        measure: { label: 'Response time', unit: 'ms', before: 3000, after: 400 },
      },
      {
        name: 'Regression Validator',
        expects: 'Catches data issues, including ones that come back',
        steps: [
          ['check', 'Automated data quality checks, with rules that can be changed.'],
          ['compare', 'Sets each run against earlier ones.'],
          ['report', 'Shows which issues are new, fixed or back again.'],
        ],
        result: 'New, fixed and returning issues told apart',
      },
    ],
  },
  {
    role: 'Junior ML Engineer',
    year: 2025,
    place: 'Endava',
    projects: [
      {
        name: 'Claims extraction',
        expects: 'Turns claim documents into structured data',
        steps: [
          ['read', 'Takes in claim documents.'],
          ['extract', 'An LLM picks out the details that matter.'],
          ['return', 'Hands back clean, structured data.'],
        ],
        measure: { label: 'Extraction F1 score', unit: '%', after: 95 },
      },
      {
        name: 'Product Match AI',
        expects: 'Finds comparable products and says why they match',
        steps: [
          ['search', 'Finds comparable products.'],
          ['rerank', 'Puts the closest matches first.'],
          ['explain', 'Says why each one matches.'],
        ],
        measure: { label: 'Research time', unit: '%', before: 100, after: 40 },
      },
    ],
  },
  {
    role: 'Machine Learning Engineer',
    year: 2026,
    place: 'Endava, now',
    projects: [
      {
        name: 'AI Companion',
        expects: 'Lets a business talk to its data, and answers with charts and dashboards',
        steps: [
          ['ask', 'Takes a business question in plain words.'],
          ['analyse', 'A team of AI agents splits up the work, writes the SQL and finds the answer.'],
          ['show', 'Turns the answer into charts and interactive dashboards.'],
          ['test', 'Automated tests run on every change.'],
        ],
        measure: { label: 'Query accuracy', unit: '%', before: 62, after: 88 },
      },
      {
        name: 'AML decisioning',
        expects: 'Supports anti-money-laundering decisions quickly',
        steps: [
          ['identify', 'Identity checks.'],
          ['screen', 'Sanctions screening.'],
          ['decide', 'Brings the checks together to support anti-money-laundering decisions.'],
        ],
        measure: { label: 'Response time', unit: 'ms', before: 4000, after: 300 },
      },
      {
        name: 'AI FinOps platform',
        expects: 'Shows where cloud money goes, and where it’s heading',
        steps: [
          ['ingest', 'Airflow pipelines bring cloud billing data into one FOCUS standard model.'],
          ['forecast', 'Predicts future cloud spend from past usage.'],
          ['connect', 'MCP servers I built open up the whole data layer, so the finance team can question it from their AI tools.'],
          ['deploy', 'Deployed and running, with dashboards on the same data.'],
        ],
        measure: { label: 'Cost attribution', unit: '%', before: 60, after: 95 },
      },
    ],
  },
];

/** The id a project carries on the page, so other sections can link to it. */
export const anchor = (name) => name.toLowerCase().replaceAll(' ', '-');

// The tools named in the paragraph: what each one does, and the projects that show it.
// Names in `used` must match a project in `career` or `projects`.
export const tools = {
  Python: { does: 'What I write most of my AI and data work in.' },
  Java: { does: 'For backend services that have to be steady.' },
  LangGraph: { does: 'Lets AI agents plan their steps, work together, and try again when one fails.', used: ['AI Companion'] },
  MCP: { does: 'A standard way for AI tools to reach real data.', used: ['AI FinOps platform'] },
  pgvector: { does: 'Searches by meaning, right inside the database.', used: ['Product Match AI'] },
  Reranking: { does: 'Takes a rough list of results and moves the best to the top.', used: ['Product Match AI'] },
  FastAPI: { does: 'Puts Python behind a fast, tidy API.', used: ['AI Companion', 'Product Match AI', 'Regression Validator', 'Synthetic Data Studio'] },
  'Spring Boot': { does: 'Runs Java services, with the plumbing taken care of.', used: ['AML decisioning', 'Online store'] },
  PostgreSQL: { does: 'A dependable home for almost any data.', used: ['AML decisioning', 'Product Match AI', 'Endava Talent Sphere', 'AI Evaluator', 'Synthetic Data Studio'] },
  Redis: { does: 'Keeps answers close, so repeat requests are quick.', used: ['AI Companion', 'AML decisioning'] },
  Airflow: { does: 'Runs data jobs on time and in the right order.', used: ['AI FinOps platform'] },
  dbt: { does: 'Turns raw data into clean, tested tables.', used: ['AI FinOps platform'] },
  React: { does: 'Builds the part people see and click.', used: ['AI Companion', 'Product Match AI', 'Endava Talent Sphere', 'AI Evaluator', 'Synthetic Data Studio'] },
  Evals: { does: 'Score AI answers, so “it looks right” isn’t the test. I use Ragas for RAG and DeepEval for the rest.' },
  Docker: { does: 'Packs an app so it runs the same everywhere.' },
  'GitHub Actions': { does: 'Tests and ships each change by itself.' },
  Kubernetes: { does: 'Keeps apps running, and adds copies when it gets busy.' },
  AWS: { does: 'The cloud it runs on.', certified: true },
  Grafana: { does: 'Shows how everything is doing, live.' },
};

export const skills = [
  { title: 'Languages and backend', items: ['Java 21', 'Python', 'SQL', 'JavaScript', 'Spring Boot', 'Spring WebFlux', 'FastAPI', 'REST', 'gRPC', 'React', 'Next.js'] },
  { title: 'AI and LLMs', items: ['Generative AI', 'RAG', 'Agentic workflows', 'Agent skills', 'MCP', 'LangGraph', 'LangChain', 'Hybrid search', 'Reranking', 'Ragas', 'DeepEval', 'Guardrails'] },
  { title: 'Data', items: ['PostgreSQL', 'SQL Server', 'pgvector', 'Qdrant', 'ChromaDB', 'MongoDB', 'DynamoDB', 'Amazon Redshift', 'Redis', 'Valkey', 'Airflow', 'dbt', 'Trino', 'Apache Iceberg'] },
  { title: 'Cloud and delivery', items: ['AWS', 'Docker', 'Kubernetes', 'GitHub Actions', 'Grafana'] },
  { title: 'AI-assisted development', items: ['Spec-driven development', 'Claude Code', 'Codex', 'Devin', 'GitHub Copilot'] },
];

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
