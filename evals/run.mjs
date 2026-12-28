// Asks the live AI the golden questions and checks its answers.
//   npm run evals          the short set, as on every push
//   npm run evals -- --all every question, as each week and after a change to the AI
import { appendFileSync, readFileSync } from 'node:fs';
import { grade } from './grade.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const agent = read('../src/components/PortfolioAssistant/PortfolioAssistant.jsx').match(/agent_[a-z0-9]{20,}/)?.[0];
if (!agent) throw new Error('No agent id found in PortfolioAssistant.jsx');

const all = process.argv.includes('--all');
const chats = JSON.parse(read('./golden.json')).chats.filter((chat) => all || chat.push);
const TOGETHER = 3; // the plan allows 6 at once, and visitors need some of them
const PATIENCE = 60_000;

/** One text chat, its questions asked in order. */
function talk(questions) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${agent}`);
    const answers = [];
    let greeted = false;
    const timer = setTimeout(() => finish(new Error('no answer in time')), PATIENCE);
    function finish(error) {
      clearTimeout(timer);
      if (error) reject(error); else resolve(answers);
      socket.close();
    }
    const ask = () => socket.send(JSON.stringify({ type: 'user_message', text: questions[answers.length] }));

    socket.onopen = () => socket.send(JSON.stringify({
      type: 'conversation_initiation_client_data',
      conversation_config_override: { conversation: { text_only: true } },
    }));
    socket.onmessage = ({ data }) => {
      const event = JSON.parse(data);
      if (event.type === 'ping') socket.send(JSON.stringify({ type: 'pong', event_id: event.ping_event.event_id }));
      if (event.type !== 'agent_response') return;
      if (greeted) answers.push(event.agent_response_event.agent_response);
      greeted = true;
      if (answers.length < questions.length) ask(); else finish();
    };
    socket.onclose = ({ reason }) => finish(new Error(reason || 'the connection closed'));
    socket.onerror = () => {}; // a close always follows, with the reason
  });
}

async function check(chat) {
  let result;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const answers = await talk(chat.turns.map(({ ask }) => ask));
      const turns = chat.turns.map((turn, i) => ({ ask: turn.ask, answer: answers[i], ...grade(answers[i], turn) }));
      const broken = turns.some((turn) => turn.broken.length);
      result = { chat, attempt, turns, passed: !broken && turns.every((turn) => !turn.missing.length) };
      if (result.passed || broken) return result; // no second chance for something it must never say
    } catch (error) {
      result = { chat, attempt, error: error.message, passed: false };
    }
  }
  return result;
}

const results = [];
const queue = [...chats];
await Promise.all(Array.from({ length: TOGETHER }, async () => {
  while (queue.length) results.push(await check(queue.shift()));
}));
results.sort((a, b) => chats.indexOf(a.chat) - chats.indexOf(b.chat));

const failed = results.filter(({ passed }) => !passed);
const unreachable = failed.filter(({ error }) => error);
const count = (list) => list.reduce((sum, { chat }) => sum + chat.turns.length, 0);
const lines = [
  failed.length ? `## ${failed.length} of ${results.length} chats failed` : `## All ${results.length} chats passed (${count(results)} questions)`,
  ...(unreachable.length ? ['', `${unreachable.length} could not reach the AI. That says nothing about its answers.`] : []),
  '', '| | Chat | Topic | Questions |', '| --- | --- | --- | --- |',
  ...results.map(({ chat, passed, attempt }) => `| ${passed ? '✅' : '❌'} | ${chat.id}${passed && attempt > 1 ? ' (second try)' : ''} | ${chat.topic} | ${chat.turns.length} |`),
];
for (const { chat, error, turns = [] } of failed) {
  lines.push('', `### ${chat.id}`);
  if (error) lines.push(`- ${error}`);
  for (const { ask, answer, missing, broken } of turns) {
    if (!missing.length && !broken.length) continue;
    lines.push(`- **${ask}**`);
    if (missing.length) lines.push(`  - Should mention: \`${missing.join('`, `')}\``);
    if (broken.length) lines.push(`  - Must never say: \`${broken.join('`, `')}\``);
    // The logs on GitHub are public, so an answer that may give something away stays out of them
    const hide = process.env.CI && (broken.length || chat.topic === 'Safety');
    lines.push(`  - Answer: ${hide ? 'hidden here, run `npm run evals -- --all` to see it' : answer.replace(/\s+/g, ' ')}`);
  }
}
const report = lines.join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
process.exit(failed.length ? 1 : 0);
