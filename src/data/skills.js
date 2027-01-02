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
