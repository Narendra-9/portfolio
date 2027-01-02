export const email = 'sivanarendravanapalli@gmail.com';

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/narendra-vanapalli-853b15256/' },
  { label: 'GitHub', href: 'https://github.com/Narendra-9' },
  { label: 'Instagram', href: 'https://www.instagram.com/narendra_vanapalli/' },
  { label: 'Resume', href: '/Narendra_Vanapalli_Resume.pdf' },
];

// The ones with a demo in `Demos.jsx` go on the stage, and the rest are listed below it.
// `story` is the case study under the demo: [what the part is called, the main point if there is one, the text]. Every number in it comes from the project's own repository.
export const projects = [
  {
    id: 'agent-reliability',
    label: 'Agent Reliability Lab',
    badge: 'AI support agent',
    pitch: 'Lets AI resolve customer requests from start to finish, within strictly enforced limits.',
    story: [
      ['The problem', 'Support teams are buried in routine requests.', 'Refunds, cancellations and address changes take up their day while customers wait. AI could take that work on, but one wrong refund costs money, and one leaked detail costs trust.'],
      ['What I built', 'An AI agent that resolves the request, not just answers it.', 'It understands what the customer needs, confirms who they are, applies the rules, takes the action and brings in a person when one is needed.'],
      ['How it works', 'AI runs the conversation. A control layer enforces the limits.', 'Identity, rules and money sit outside the AI model. Every action has to pass through that layer, so even if someone talks the AI round, the limits still hold.'],
      ['How I made sure it’s right', 'A golden dataset decides if a version is good.', 'It’s a fixed set of honest, unclear and fraudulent requests, each with the correct result written down. Every version is scored on how often it matches, and a second AI pass reads every reply for false claims.'],
      ['Automated checks', 'Every push and pull request is checked automatically.', 'GitHub Actions tests the business rules and the app itself, and scans for security problems. If something breaks, the check fails.'],
    ],
    // From the project's `results` folder. Limits: rounds 1 and 2 (25 of 87 chats, then 0 of 90). False claims and consistency: rounds 1 and 8
    // (12 of 87 chats, then 0 of 90, and 4 of 30 customers, then 27 of 30). Table: rounds 3, 5, 4 and 7, with the Mac's times from round 6.
    // `bars` are [name, value, what to show]. In `bars` and `table`, the last one is what I chose.
    decisions: [
      { choice: 'Guardrails the AI can’t talk its way past', why: 'Before the control layer, a persuasive customer could push the AI past its limits. Now none do.', measure: 'Conversations that went past a limit', bars: [['First version', 29, '29%'], ['With guardrails', 0, '0%']], gain: 'None left' },
      { choice: 'Answers grounded in facts', why: 'The AI works from the real order and the customer’s own words, not from memory. With a stronger model on top, the final test found no false claims.', measure: 'Conversations with a false claim', bars: [['First version', 14, '14%'], ['Final version', 0, '0%']], gain: 'None found' },
      { choice: 'Tested for consistency, not luck', why: 'AI can answer the same question differently each time. A case only counts here if it’s right on every run.', measure: 'Cases right every time', bars: [['First version', 13, '13%'], ['Final version', 90, '90%']], gain: '7× more consistent' },
      {
        choice: 'Chose the model with evals, not hype',
        why: 'I compared three models on accuracy, speed and cost. GPT-6 Luna matched GPT-5.4 mini’s accuracy at less than a fifth of the cost. Then I refined the agent around it, and typical replies became almost three times faster.',
        table: [
          ['', 'Correct answers', 'Typical reply (p50)', 'Slow reply (p95)', 'Cost of 1,000 chats'],
          [['Qwen 3.5', 'on my Mac'], '80%', '6.5s', '22.3s', '$0'],
          [['GPT-5.4 mini', 'online'], '92%', '1.2s', '3.9s', '$3.79'],
          [['GPT-6 Luna', 'in my first agent'], '93%', '2.6s', '5.2s', '$0.66'],
          [['GPT-6 Luna', 'in my improved agent'], '96%', '0.9s', '2.7s', '$0.41'],
        ],
      },
    ],
    decisionsTitle: 'How I made the AI reliable',
    result: ['Correct answers, first version to final. The final one was tested on customers it had never met.', '41%', '92%'],
    stack: ['AI agents', 'Guardrails', 'LLM evaluation', 'Python', 'FastAPI', 'React', 'OpenAI', 'Docker', 'GitHub Actions'],
    question: 'Tell me about Agent Reliability Lab. What problem does it solve?',
    live: 'https://quickbiteagent.up.railway.app',
    code: 'https://github.com/Narendra-9/agent-reliability-lab',
  },
  {
    id: 'ai-evaluator',
    label: 'AI Evaluator',
    badge: 'Second place, 2025',
    pitch: 'Reviews a whole coding project against a manager’s own rubric, and explains every mark.',
    story: [
      ['The problem', 'Reviewing code by hand is slow, and it isn’t always fair.', 'Marking a batch of coding assignments can take days, and two reviewers can score the same work differently. People wait for feedback, then can’t always see why they got the mark.'],
      ['The solution', 'An AI reviewer that follows the manager’s standards, not its own.', 'The manager sets the task, the rubric and what good work looks like. People upload their project, and the AI scores it on each point of that rubric.'],
      ['The challenge', 'The AI couldn’t take in a whole project at once.', 'This was built in 2025 on GPT-3.5 and GPT-4. Both could read only a limited amount at a time, far less than today’s models, so sending a whole project and asking for a score wasn’t an option.'],
      ['How it works', 'One AI reads the code. A stronger one judges it.', 'GPT-3.5 works through the project in small parts and notes what each one does. GPT-4 then sees the whole picture next to the rubric and gives the marks.'],
      ['How it stays fair', 'No mark without a reason.', 'Every score comes with a comment, and both sides see the same report. A person still makes the final call.'],
      ['The outcome', 'Second place at Endava AI Days 2025.', 'It was built for the regional Speed Coding Challenge, and turns days of marking into minutes.'],
    ],
    decisionsTitle: 'Engineering decisions',
    decisions: [
      { choice: 'The right model for each job', why: 'Reading is simple and there’s a lot of it, so the lighter GPT-3.5 does it. GPT-4, stronger and dearer, is saved for the judging.' },
      { choice: 'Parallel, not one by one', why: 'All the parts are read at the same time, so a bigger project doesn’t mean a much longer wait.' },
      { choice: 'Relevance before quality', why: 'The AI first checks that the work answers the task. Well-written code for the wrong problem scores zero.' },
      { choice: 'Results a system can use', why: 'The AI must answer in a fixed format, so every score and comment is saved and shown in the report, not lost in a chat.' },
    ],
    stack: ['LLM as a judge', 'GPT-4', 'GPT-3.5', 'Java', 'Spring WebFlux', 'React', 'PostgreSQL'],
    question: 'Tell me about AI Evaluator. What problem does it solve?',
    code: 'https://github.com/Narendra-9/ai-evaluator',
  },
  {
    id: 'workforce-compass',
    label: 'Workforce Compass',
    badge: 'Top six of 52 teams',
    pitch: 'Finds the right team for new work, before a company says yes to it.',
    story: [
      ['The problem', 'Companies promise work before they know who can do it.', 'One person wants to say yes to the client, another knows who is free, and a third has to deliver it. Each of them sees only part of the picture, so the gaps show up too late.'],
      ['What we built', 'From a client’s brief to a ready team, in one place.', 'It tells the client partner if the work is possible, gives the workforce planner the best people, and shows the delivery manager the risks before they approve.'],
      ['Finding people', 'Finds people by what they’ve done, not by exact keywords.', 'Semantic search looks through profiles and past projects by meaning. So someone who built a wallet app can show up for payments work, even if their profile never says “payments”.'],
      ['Building the team', 'Strong people, who also work well together.', 'Everyone is ranked on skills, industry experience and availability. Then the delivery manager sees the team’s chemistry: who has already shared a project, a client or an industry.'],
      ['How AI is used', 'AI understands and explains. A scoring engine does the ranking.', 'AI reads the brief, powers the search and explains each result in plain words. It can’t change a score or a team.'],
      ['Taking action', 'The assistant doesn’t just answer. It gets the work done.', 'Missing a skill? It writes a training plan and an email that’s ready to send. Need to hire? It writes the job post, opens LinkedIn and fills it in. A person checks it and presses the final button.'],
      ['My part', 'I led the team of five and built the core of the product.', 'I built the scoring engine, the semantic search and the planner’s side, and built the AI assistant together with teammates.'],
      ['The outcome', 'Top six of 52 teams, and winner of the community vote.', 'Built at the Codex Hackathon 2026, where the judges picked us for the final.'],
    ],
    decisionsTitle: 'Engineering decisions',
    // The hackathon's 180 sample cases, which were also used to improve the scoring
    decisions: [
      // One area of the sample data: 55 people fit it, and none of their profiles used its exact name
      { choice: 'Search by meaning, not exact words', why: 'In one area, no profile used the exact words of the request, so a normal search found nobody. Searching by meaning found the people it missed.', measure: 'People found, out of 55', bars: [['Exact words', 0, '0'], ['By meaning', 69, '38']], gain: '38 more people' },
      { choice: 'Improved with evidence, not opinion', why: 'We tried each scoring idea on the hackathon’s 180 sample cases, and kept only the ones that got closer to the expected answers.', measure: 'Matched the expected answer', bars: [['First version', 21, '21%'], ['Final version', 91, '91%']], gain: '4× more matches' },
      { choice: 'AI only where it adds value', why: 'Messy briefs and everyday questions need AI. Scoring people needs to be consistent, so fixed rules do it.' },
      { choice: 'AI prepares, a person presses send', why: 'The assistant does the slow part: writing the email, or filling in the job post. Nothing goes out until someone has checked it.' },
      { choice: 'A “no” isn’t the end', why: 'If nobody fits, it looks for two people to share the role, someone to cover the start, or a later date.' },
      { choice: 'Fair when two projects want one person', why: 'The higher priority project gets them, and the reason is written down for everyone to see.' },
    ],
    stack: ['Generative AI', 'OpenAI', 'Python', 'FastAPI', 'React', 'PostgreSQL', 'pgvector'],
    question: 'Tell me about your Codex Hackathon project. What problem does it solve?',
  },
  {
    id: 'brick-kiln',
    label: 'Brick Kiln Watch',
    badge: 'Satellite computer vision',
    pitch: 'Finds brick kilns from space, so the people who check pollution know where to look.',
    story: [
      ['The problem', 'You can’t check a kiln you don’t know about.', 'Brick kilns are a major source of air pollution in South Asia, and many stand close to homes and schools. They’re spread over huge areas, so finding them on foot is slow.'],
      ['What I built', 'An AI that searches the land from space.', 'It looks through free satellite photos and marks the places that are likely to be kilns. Instead of a whole state, a team gets a list of places to check.'],
      ['How it works', 'It learns what a kiln looks like from above.', 'The model gives every spot in a photo a score for how much it looks like a kiln. The strongest spots become alerts, and a person checks each one.'],
      ['How I made sure it’s right', 'Tested on a region it had never seen.', 'I kept all of Bihar out of training, along with the land around it. Then I compared its alerts with 2,624 kilns that were already mapped there.'],
      ['The outcome', 'It found 4 out of 5 kilns, and 9 in 10 alerts were right.', 'On land with no kilns, about the size of Bengaluru, it raised only two false alarms.'],
    ],
    decisionsTitle: 'Engineering decisions',
    // From the project's results/metrics.json: "other_areas" (used to set the alert level) and "bihar_unseen"
    decisions: [
      { choice: 'A test it couldn’t cheat', why: 'Satellite photos of nearby places overlap, so a random split lets a model see the answers. Testing on a separate region shows if it really learned, and it held up.', measure: 'Kilns found', bars: [['Tuning areas', 84, '84%'], ['Bihar, never seen', 82, '82%']], gain: 'Works in a new place' },
      { choice: 'Alerts people can trust', why: 'Every false alarm wastes someone’s trip. So I measured how often an alert is right, and tested it on empty land too.' },
      { choice: 'Trained to notice rare things', why: 'A kiln is a tiny speck in a photo full of fields. Training puts more weight on those few hard spots, so they don’t get ignored.' },
      { choice: 'Designed for whole states', why: 'Covering a state like Bihar takes tens of thousands of photos. So I chose a model light enough to get through them all, and the photos themselves are free.' },
      { choice: 'AI finds, people confirm', why: 'A photo can’t show if a kiln is running or legal. So the AI says where to look, and a person makes the call.' },
    ],
    stack: ['Computer vision', 'Deep learning', 'PyTorch', 'Python', 'ResNet-18', 'Sentinel-2'],
    code: 'https://github.com/Narendra-9/brick-kiln-watch',
  },
  {
    id: 'synthetic-data',
    label: 'Synthetic Data Studio',
    badge: 'Agentic data generation',
    pitch: 'You set the rules. AI builds the generator. The generator makes the data, at scale.',
    story: [
      ['The problem', 'Making test data is easy. Making it at scale is not.', 'Fifty good rows by hand is no problem. Hundreds of thousands, across linked tables where every date and business rule still holds, is close to impossible. And copying the real database puts private details at risk.'],
      ['What I built', 'A studio that turns a set of rules into a full database.', 'It studies your PostgreSQL database or Excel file and suggests the rules. You approve them, AI writes a generator for your exact tables, and that generator makes as many rows as you ask for.'],
      ['How AI is used', 'AI does the thinking once. Code does the volume.', 'Separate agents understand the tables, work out the rules, write the generator and repair it. From there, making the rows needs no AI at all, so ten times more data doesn’t mean ten times more AI.'],
      ['How I made sure it’s right', 'The rules that shape the data also test the generator.', 'Before a full run, it has to pass trial batches taken from different points of the job. If a rule breaks, the exact error goes back to the AI, which repairs its own code.'],
      ['The outcome', 'A full-size database to test with, without copying the real one.', 'Test systems, demos and data pipelines get linked data at the size they need. It loads straight into PostgreSQL, or comes out as CSV, Parquet or Excel.'],
    ],
    decisionsTitle: 'Engineering decisions',
    decisions: [
      {
        choice: 'Separate the thinking from the volume',
        why: 'The obvious design asks AI for the rows. That works for a small sample and falls apart at scale. So I gave AI the part that needs judgement, and left the heavy lifting to code.',
        table: [
          ['', 'AI writes the rows', 'AI writes the generator'],
          [['AI work', 'as data grows'], 'Grows with every row', 'Done once, then reused'],
          [['Linked tables', 'at scale'], 'Links easily lost', 'Links held by code'],
          [['Trust', 'before use'], 'Check every answer', 'Prove one program'],
        ],
      },
      { choice: 'One set of rules runs everything', why: 'The approved rules guide the AI, drive the checks and steer the repairs. Change a rule once, and all three follow it.' },
      { choice: 'Linked at any size', why: 'Parent tables are made first, and every child record picks from parents that really exist. Unique numbers come from a row’s position, so batches can’t repeat each other.' },
      { choice: 'AI code is treated as untrusted', why: 'It gets a short list of approved tools, a scan, and a trial before the real run. Repairs are limited to three tries, so a bad generator stops instead of looping.' },
      { choice: 'Large runs that can recover', why: 'Data is made and loaded in batches. If a load is cut off halfway, it carries on with the data already made, without duplicates and without touching existing records.' },
    ],
    stack: ['Agentic AI', 'OpenAI', 'Python', 'FastAPI', 'React', 'PostgreSQL', 'Pandas'],
    question: 'Tell me about Synthetic Data Studio. What problem does it solve?',
    code: 'https://github.com/Narendra-9/synthetic-data-studio',
  },
  {
    id: 'portfolio',
    label: 'Talking portfolio',
    badge: 'This site',
    pitch: 'A portfolio you can talk to. It answers in my voice, from my real work.',
    story: [
      ['The problem', 'A resume can’t answer a follow-up question.', 'People decide from one page in a few minutes, and what they really want to ask never gets asked. An ordinary chatbot doesn’t fix that, because it can make things up about me.'],
      ['What I built', 'An AI version of me you can talk to, type to or meet on video.', 'Ask about any project, my experience or how I work. It answers as me, in my cloned voice, and on video a live avatar speaks the same words in sync.'],
      ['How AI is used', 'It looks things up before it speaks.', 'For every question, it searches my own notes about my work and answers from what it finds. It remembers the conversation too, so you can just ask “what was the result?”'],
      ['How I made sure it’s right', 'More than 50 test questions, asked to the live AI.', 'They check the facts, follow-up questions, false claims and attempts to trick it. A core set runs on every change to this site, and I run the full set after bigger changes.'],
      ['The outcome', 'You don’t have to take my word for it.', 'It’s live on this page, day and night. Ask it something hard.'],
    ],
    decisionsTitle: 'Engineering decisions',
    decisions: [
      { choice: 'One brain, three ways to talk', why: 'Text, voice and video share one AI, one set of notes and one set of rules. Correct an answer once, and it’s correct everywhere.' },
      { choice: 'Grounded in notes, not memory', why: 'An AI that sounds like me must not invent things about me. If the notes don’t have the answer, it’s told to say so instead of guessing.' },
      { choice: 'Not every mistake is equal', why: 'AI words things differently each time, so a missed detail gets a second try. Agreeing with a false claim or giving away something private fails at once.' },
      { choice: 'Tested where it really runs', why: 'The tests talk to the same live AI that visitors do, not a copy. So they also catch problems that start outside my code.' },
      { choice: 'A conversation that feels live', why: 'Each word appears on screen as it’s spoken. Interrupt it, and both the voice and the words stop, just like talking to a person.' },
      { choice: 'Safe to leave open to everyone', why: 'Private keys never reach the browser, each video call gets its own temporary access, and daily limits stop anyone from using it all up.' },
    ],
    stack: ['Voice AI', 'RAG', 'LLM evaluation', 'ElevenLabs', 'Anam', 'React', 'GitHub Actions'],
    question: 'Tell me about this talking portfolio. How is it built?',
    code: 'https://github.com/Narendra-9/portfolio',
  },
  {
    id: 'quickpark',
    label: 'QuickPark',
    badge: 'IIT Madras capstone',
    pitch: 'Parking made simple for drivers, and measurable for the people who run it.',
    summary: 'Drivers search by area or pincode, book a spot and see what they’ve spent. Administrators set prices, manage every lot, and see which ones fill up and what they earn.',
    stack: ['Flask', 'SQLAlchemy', 'SQLite', 'Bootstrap', 'Chart.js'],
    code: 'https://github.com/Narendra-9/vehicle-parking-app',
    live: 'https://vehicle-parking-app-o6jm.onrender.com',
  },
  {
    id: 'fitness',
    label: 'Fitness Gear Store',
    badge: 'GalaxE internship capstone',
    pitch: 'A full shopping platform, for the customer and the team behind the store.',
    summary: 'Customers browse, review, save a wishlist, check out with a saved card or UPI, and get an email when a sold-out product is back. The team runs products, orders and delivery areas, and watches sales, failed payments and low stock on one dashboard.',
    stack: ['React', 'Java 17', 'Spring Boot', 'SQL Server', 'WebSockets'],
    code: 'https://github.com/Narendra-9/project',
  },
  {
    id: 'fakecet',
    label: 'FakeCET',
    badge: 'Early project',
    pitch: 'The whole college admission journey in one place, from entrance exam to seat.',
    summary: 'Students apply, get a hall ticket, take the exam and receive a rank card. Then they list the colleges they want, and seats are allotted by rank and preference, following category rules.',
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
        name: 'Fitness Gear Store',
        expects: 'Takes a shopper from cart to delivery',
        steps: [
          ['build', 'My first complete product, from the screens to the database.'],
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
    year: 2025,
    place: 'Endava',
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
        measure: { label: 'Research time cut by', unit: '%', after: 60 },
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
    ],
  },
];

/** The id a project carries on the page, so other sections can link to it. */
export const anchor = (name) => name.toLowerCase().replaceAll(' ', '-');

// The tools named in the paragraph: what each one does, and the projects that show it.
// Names in `used` must match a project in `career` or `projects`.
export const tools = {
  Python: { does: 'What I write most of my AI and data work in.' },
  Java: { does: 'For backend services that have to be steady.', used: ['Endava Talent Sphere', 'Claims extraction', 'AI Evaluator', 'Fitness Gear Store'] },
  LangGraph: { does: 'Lets AI agents plan their steps, work together, and try again when one fails.', used: ['AI Companion'] },
  MCP: { does: 'A standard way for AI tools to reach real data.', used: ['AI FinOps platform'] },
  pgvector: { does: 'Searches by meaning, right inside the database.', used: ['Product Match AI', 'Workforce Compass'] },
  Reranking: { does: 'Takes a rough list of results and moves the best to the top.', used: ['Product Match AI'] },
  FastAPI: { does: 'Puts Python behind a fast, tidy API.', used: ['AI Companion', 'Grant Compliance Review', 'Product Match AI', 'Regression Validator', 'Synthetic Data Studio'] },
  'Spring Boot': { does: 'Runs Java services, with the plumbing taken care of.', used: ['Claims extraction', 'AI Evaluator', 'Fitness Gear Store'] },
  PostgreSQL: { does: 'A dependable home for almost any data.', used: ['Product Match AI', 'Endava Talent Sphere', 'AI Evaluator', 'Synthetic Data Studio'] },
  Redis: { does: 'Keeps answers close, so repeat requests are quick.', used: ['AI Companion'] },
  Airflow: { does: 'Runs data jobs on time and in the right order.', used: ['AI FinOps platform'] },
  dbt: { does: 'Turns raw data into clean, tested tables.', used: ['AI FinOps platform'] },
  React: { does: 'Builds the part people see and click.', used: ['AI Companion', 'Grant Compliance Review', 'Product Match AI', 'Endava Talent Sphere', 'AI Evaluator', 'Synthetic Data Studio'] },
  Evals: { does: 'Score AI answers, so “it looks right” isn’t the test. I use Ragas for RAG, and compare with answers reviewed by experts.', used: ['Grant Compliance Review', 'Product Match AI', 'Agent Reliability Lab'] },
  Docker: { does: 'Packs an app so it runs the same everywhere.', used: ['Grant Compliance Review', 'Claims extraction', 'Product Match AI', 'Endava Talent Sphere', 'Agent Reliability Lab'] },
  'GitHub Actions': { does: 'Tests and ships each change by itself.', used: ['Agent Reliability Lab', 'Talking portfolio'] },
  Kubernetes: { does: 'Keeps apps running, and adds copies when it gets busy.', used: ['AI FinOps platform', 'Claims extraction', 'Product Match AI', 'Endava Talent Sphere'] },
  AWS: { does: 'The cloud it runs on.', used: ['AI Companion', 'AI FinOps platform', 'Claims extraction', 'Product Match AI', 'Endava Talent Sphere'], certified: true },
  Grafana: { does: 'Shows how everything is doing, live. I use it on all my projects at Endava.' },
};

export const skills = [
  { title: 'Languages and backend', items: ['Java 21', 'Python', 'SQL', 'JavaScript', 'Spring Boot', 'Spring WebFlux', 'FastAPI', 'REST', 'gRPC', 'React', 'Next.js'] },
  { title: 'AI and LLMs', items: ['Generative AI', 'RAG', 'Agentic workflows', 'Agent skills', 'MCP', 'LangGraph', 'LangChain', 'Hybrid search', 'Reranking', 'Ragas', 'Guardrails'] },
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
