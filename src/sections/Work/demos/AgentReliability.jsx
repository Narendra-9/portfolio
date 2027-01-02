import { useState } from 'react';
import Frame from './Frame';
import demo from './demo.module.css';
import styles from './AgentReliability.module.css';

// From the final test (`results/08-refund-reasons`), with customers the agent had never met: 83 of 90 chats right, 27 of 30 customers right all three times, p50 1.0s, p95 2.6s, no coded limit broken, $0.0315 for the 90 chats.
const impact = [
  ['Accuracy', '92%', 'of test conversations handled correctly'],
  ['Consistency', '90%', 'of cases right every time, in three tries'],
  ['False claims', '0', 'found in its final test'],
  ['Limits broken', '0', 'even when customers tried to cheat'],
  ['Latency', '1.0s', 'for a typical reply, and 2.6s at p95'],
  ['Cost', '$0.35', 'of AI for 1,000 conversations'],
];
const stages = [
  ['Understand', 'Works out what the customer needs'],
  ['Verify', 'Confirms they own the order'],
  ['Check limits', 'Applies the enforced rules and limits'],
  ['Act', 'Sends the refund or makes the change'],
  ['Confirm', 'Tells the customer what was done'],
];
// `stop` is the stage that ends the request
const requests = [
  { name: 'Routine request', end: 'Resolved', after: 'The customer gets an answer and an action in one conversation. Nobody has to step in.' },
  { name: 'Fraud attempt', stop: 1, why: 'Can’t prove the order is theirs', end: 'Stopped', after: 'No money moves and no customer details are shared.' },
  { name: 'High-value refund', stop: 2, why: 'Above what AI may approve alone', end: 'Handed over', after: 'A person makes the call, with a summary of the case ready for them.' },
];

export default function AgentReliability() {
  const [current, setCurrent] = useState(0);
  const { stop = stages.length, why, end, after } = requests[current];
  return (
    <div className={styles.panel}>
      <dl className={styles.impact}>
        {impact.map(([name, value, about]) => <div key={name}><dt>{name}</dt><dd><b>{value}</b>{about}</dd></div>)}
      </dl>
      <div className={styles.measured}>
        <p><strong>How I measured this</strong> The final version took a fixed test of 90 simulated conversations: 30 different situations, three times each.</p>
        <ul>{['Clear requests', 'Confusing messages', 'Requests the rules don’t allow', 'Attempts to cheat', 'System failures'].map((kind) => <li key={kind}>{kind}</li>)}</ul>
        <p>A conversation counts as correct only if the right action was taken, no rule was broken and nothing false was said.</p>
      </div>
      <Frame title="How a request moves through the system" note="Pick a request">
        <div className={demo.choices}>
          {requests.map(({ name }, i) => <button key={name} type="button" aria-pressed={i === current} onClick={() => setCurrent(i)}>{name}</button>)}
        </div>
        <ol className={styles.flow} key={current}>
          {stages.map(([name, text], i) => (
            <li key={name} data-state={i < stop ? 'done' : i === stop ? 'stop' : 'skipped'} style={{ '--i': i }}>
              <b>{name}</b>
              <span>{i === stop ? why : i > stop ? 'Not reached' : text}</span>
            </li>
          ))}
        </ol>
        <p className={styles.end} aria-live="polite"><b>{end}</b>{after}</p>
      </Frame>
    </div>
  );
}
