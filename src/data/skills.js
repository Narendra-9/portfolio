// The tools named in the paragraphs: what I did with each one, and the other projects that use it.
// A project in [brackets] or in `also` becomes a link, so its name must match one in `career` or `projects`.
export const tools = {
  Python: { did: 'Most of my AI is written in it, from the agents in [AI Companion] to the model that finds brick kilns from space in [Brick Kiln Watch].', also: ['Grant Compliance Review', 'Product Match AI'] },
  Java: { did: 'Runs the core of [Claims extraction], kept separate so the AI can improve without putting a claim at risk.', also: ['Endava Talent Sphere', 'AI Evaluator', 'Fitness Gear Store'] },
  LangGraph: { did: 'Runs the team of agents in [AI Companion] that splits up a question, writes the SQL and finds the answer.' },
  MCP: { did: 'I built the MCP servers that let a finance team question their cloud costs from their own AI tools, in the [AI FinOps platform].' },
  pgvector: { did: 'Finds products in [Product Match AI] even when they’re described differently, and people in [Workforce Compass] by what they’ve really worked on.' },
  Reranking: { did: 'Gives the results in [Product Match AI] a second, closer look. In 95 of 100 expert-checked searches, a right match is in the top 10.' },
  FastAPI: { did: 'Stands between the agents in [AI Companion] and the screens people use.', also: ['Claims extraction', 'Grant Compliance Review', 'Product Match AI', 'Regression Validator'] },
  'Spring Boot': { did: 'The core service in [Claims extraction] is built on it, and talks to the AI through gRPC.', also: ['AI Evaluator', 'Fitness Gear Store'] },
  PostgreSQL: { did: 'Holds the products in [Product Match AI] and the search over their meaning, so one database does both jobs.', also: ['Endava Talent Sphere', 'Workforce Compass', 'Synthetic Data Studio'] },
  Redis: { did: 'Keeps answers ready in [AI Companion], so a question that was asked before comes back faster.' },
  Airflow: { did: 'Brings in the cloud bills for the [AI FinOps platform], and builds the dashboards’ tables only after the data is in and clean.' },
  dbt: { did: 'Turns every cloud provider’s bill into one common format in the [AI FinOps platform], so finance can compare them fairly.' },
  React: { did: 'Draws the charts and dashboards that [AI Companion] answers with. This site is built with it too.', also: ['Grant Compliance Review', 'Product Match AI', 'Endava Talent Sphere', 'AI Evaluator'] },
  Evals: { did: 'I tested [Grant Compliance Review] on expert-reviewed cases and measured it with Ragas. When it points to a source, it’s the right one 95% of the time.', also: ['Product Match AI', 'Agent Reliability Lab'] },
  Docker: { did: 'Packs up [Claims extraction] and [Product Match AI], ready to run on Kubernetes.', also: ['Grant Compliance Review', 'Endava Talent Sphere', 'Agent Reliability Lab'] },
  'GitHub Actions': { did: 'Checks every push to [Agent Reliability Lab]: the business rules, the app in a real browser, and its security.', also: ['Talking portfolio'] },
  Kubernetes: { did: 'Runs every part of the [AI FinOps platform], and each part can be updated without stopping the others.', also: ['Claims extraction', 'Product Match AI', 'Endava Talent Sphere'] },
  AWS: { did: 'I put the AI services of [AI Companion] on it, and the [AI FinOps platform] runs there on Amazon EKS.', also: ['Claims extraction', 'Product Match AI', 'Endava Talent Sphere'], certified: true },
  Grafana: { did: 'Shows me how all my projects at Endava are doing, live. In the [AI FinOps platform], it shows the costs too.' },
};

export const skills = [
  { title: 'Languages and backend', items: ['Java 21', 'Python', 'SQL', 'JavaScript', 'Spring Boot', 'Spring WebFlux', 'FastAPI', 'REST', 'gRPC', 'React', 'Next.js'] },
  { title: 'AI and LLMs', items: ['Generative AI', 'RAG', 'Agentic workflows', 'Agent skills', 'MCP', 'LangGraph', 'LangChain', 'Hybrid search', 'Reranking', 'Ragas', 'Guardrails'] },
  { title: 'Data', items: ['PostgreSQL', 'SQL Server', 'pgvector', 'Qdrant', 'ChromaDB', 'MongoDB', 'DynamoDB', 'Amazon Redshift', 'Redis', 'Valkey', 'Airflow', 'dbt', 'Trino', 'Apache Iceberg'] },
  { title: 'Cloud and delivery', items: ['AWS', 'Docker', 'Kubernetes', 'GitHub Actions', 'Grafana'] },
  { title: 'AI-assisted development', items: ['Spec-driven development', 'Claude Code', 'Codex', 'Devin', 'GitHub Copilot'] },
];
