// Who I worked for, in order. `roles` is how many of the roles below were there, and `note` is what to say about that time.
export const employers = [
  { name: 'GalaxE Solutions', short: 'GalaxE', roles: 1 },
  { name: 'Endava', short: 'Endava', roles: 3, note: 'promoted twice', over: 'within two years' },
];

// Roles go oldest first, because the climb draws them in this order. Projects go strongest first.
// `short` and `year` are for phones. Each project's steps are [step, what it does], in the order the work runs.
// `measure` is one result, before and after. Leave `before` out if there was nothing to compare with.
export const career = [
  {
    role: 'Software Engineering Intern',
    short: 'Intern',
    when: 'February to May 2024',
    year: '2024',
    place: 'GalaxE Solutions, February to May 2024',
    projects: [
      {
        name: 'Fitness Gear Store',
        expects: 'Takes a shopper from cart to delivery',
        steps: [
          ['build', 'My first complete product, from the screens to the database.'],
          ['sell', 'Cart, checkout and payments.'],
          ['deliver', 'Live order tracking, from purchase to doorstep.'],
        ],
        measure: { label: 'among 80+ trainees', after: 'Top performer' },
      },
    ],
  },
  {
    role: 'Associate Developer',
    short: 'Associate',
    when: 'from August 2024',
    year: '2024',
    place: 'Endava, from August 2024',
    projects: [
      {
        name: 'Endava Talent Sphere',
        expects: 'One place for people, skills and project staffing',
        steps: [
          ['find', 'Finds people by skill, and shows who is working on what.'],
          ['protect', 'One company sign-in, and everyone sees only what their role allows.'],
          ['update', 'Changes show up on the screen as they happen, and by email.'],
          ['speed up', 'Found where slow requests lost time, then fixed the queries, indexes and caching.'],
        ],
        measure: { label: 'Response time', unit: 'ms', before: 3000, after: 400 },
      },
      {
        name: 'Regression Validator',
        expects: 'A validation engine for any dataset and any rule, wherever the data lives or moves',
        steps: [
          ['define', 'Domain experts describe rules in plain language, and AI turns them into executable checks.'],
          ['validate', 'Runs them in batches on any dataset, or before and after each step of an ETL pipeline.'],
          ['compare', 'Sets every run against earlier ones, to isolate what the latest change broke.'],
          ['classify', 'Separates new, resolved and recurring issues, and flags data that isn’t ready to migrate.'],
        ],
        measure: { label: 'Records validated', after: '20M+' },
      },
    ],
  },
  {
    role: 'Junior ML Engineer',
    short: 'Junior ML',
    when: '2025',
    year: '2025',
    place: 'Endava, 2025',
    projects: [
      {
        name: 'Claims extraction',
        expects: 'Turns claim documents into structured data',
        steps: [
          ['read', 'OCR turns scanned claim documents into text.'],
          ['extract', 'An AI model fills in the exact details, and leaves a gap instead of guessing.'],
          ['verify', 'Every detail points back to its source, and is checked against the policy.'],
          ['recover', 'If a step fails, it’s tried again, so no claim gets lost.'],
        ],
        measure: { label: 'Extraction F1 score', unit: '%', after: 95 },
      },
      {
        name: 'Product Match AI',
        expects: 'Finds comparable products and says why they match',
        steps: [
          ['search', 'Searches by exact words and by meaning, so a product described differently still turns up.'],
          ['rerank', 'A more careful second look puts the closest matches first.'],
          ['explain', 'Says why each one matches, so an analyst can agree or disagree.'],
          ['test', 'In 95 of 100 expert-checked searches, a right match is in the top 10.'],
        ],
        measure: { label: 'Less research time', unit: '%', after: 60 },
      },
    ],
  },
  {
    role: 'Machine Learning Engineer',
    short: 'ML Engineer',
    when: '2026, now',
    year: 'Now',
    place: 'Endava, since 2026',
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
        name: 'AI FinOps platform',
        expects: 'Shows where cloud money goes, and where it’s heading',
        steps: [
          ['ingest', 'Airflow and dbt turn every cloud provider’s bill into one common format, the FOCUS standard.'],
          ['model', 'Tables built around the questions finance asks, so everyone gets the same number.'],
          ['serve', 'Dashboards now open in about 1 second, down from 8. The saved answer shows first and refreshes behind it.'],
          ['forecast', 'Predicts future cloud spend from past usage.'],
          ['connect', 'MCP servers I built open up the whole data layer, so the finance team can question it from their AI tools.'],
          ['deploy', 'Deployed and running on Kubernetes.'],
        ],
        measure: { label: 'Spend with a clear owner', unit: '%', before: 60, after: 95 },
      },
      {
        name: 'Grant Compliance Review',
        expects: 'Checks grant documents against each customer’s requirements, and shows the evidence',
        steps: [
          ['read', 'Takes in PDF, Word and Excel files, whatever each customer sends.'],
          ['find', 'For every requirement, finds the parts of the documents that matter.'],
          ['judge', 'Gemini checks one requirement at a time and points to its source.'],
          ['prove', 'Tested on expert-reviewed cases. When it points to a source, it’s the right one 95% of the time.'],
          ['report', 'Gives the reviewer a PDF with each finding and the evidence behind it.'],
        ],
        measure: { label: 'Wrongly marked compliant', unit: '%', after: 'under 5' },
      },
    ],
  },
];
