import { useState } from 'react';
import styles from './Demos.module.css';

// Small examples of what each project does, made up unless noted. Nothing here calls the real products.

function Frame({ title, note = 'Sample data', children }) {
  return (
    <div className={styles.demo}>
      <p className={styles.title}><span>{title}</span><span>{note}</span></p>
      {children}
    </div>
  );
}

// Every number comes from the project's `results` folder. The final version is round 8, on 30 customers it had never met.
const finals = [
  ['92%', 'of chats handled right'],
  ['1.0s', 'typical reply (p50)'],
  ['2.6s', 'slow reply (p95)'],
  ['0', 'coded limits broken'],
];
// Rounds 3, 5, 4 and 7: the same 30 customers, 3 chats each. The local model's times are from round 6. Cost is the whole test's bill, scaled to 1,000 chats.
const setups = [
  { name: 'Qwen 3.5 4B', about: 'on my laptop', right: 80, p50: '6.5s', p95: '22.3s', cost: '$0' },
  { name: 'GPT-5.4 mini', right: 92, p50: '1.2s', p95: '3.9s', cost: '$3.79' },
  { name: 'GPT-6 Luna', right: 93, p50: '2.6s', p95: '5.2s', cost: '$0.66' },
  { name: 'GPT-6 Luna', about: 'with my faster agent', right: 96, p50: '0.9s', p95: '2.7s', cost: '$0.41', chosen: true },
];

function Reliability() {
  return (
    <div className={`${styles.demo} ${styles.report}`}>
      <div>
        <p className={styles.title}>Final version, with 30 customers it had never met</p>
        <dl className={styles.finals}>
          {finals.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <table className={styles.setups}>
        <caption>How I chose the model: same agent task, same 30 test customers</caption>
        <thead>
          <tr><th scope="col">Setup</th><th scope="col">Accuracy</th><th scope="col">Reply p50</th><th scope="col">Reply p95</th><th scope="col">API cost, 1,000 chats</th></tr>
        </thead>
        <tbody>
          {setups.map(({ name, about, right, p50, p95, cost, chosen }) => (
            <tr key={name + about} data-chosen={chosen}>
              <th scope="row">{name}{about && <> <small>{about}</small></>}</th>
              <td><i aria-hidden="true"><b style={{ width: `${right}%` }} /></i>{right}%</td>
              <td>{p50}</td><td>{p95}</td><td>{cost}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.method}>90 chats per setup. Code checks every action, and an AI checks that replies are true. Local times are from a separate 30-chat run.</p>
    </div>
  );
}

const code = ['def average(marks):', '    total = sum(marks)', '    return total / len(marks)'];
// `line` is the line of code behind the mark
const marks = [
  { name: 'Readable', score: 5, line: 0, why: 'Clear names, and nothing extra.' },
  { name: 'Correct', score: 3, line: 2, why: 'Breaks when the list is empty.' },
  { name: 'Tested', score: 1, why: 'There are no tests yet.' },
];

function Evaluator() {
  const [open, setOpen] = useState(1);
  return (
    <Frame title="Pick a mark to see the reason">
      <div className={styles.grading}>
        <pre>{code.map((line, i) => <code key={line} data-lit={i === marks[open].line}>{line}</code>)}</pre>
        <div className={styles.marks}>
          {marks.map(({ name, score, why }, i) => (
            <button key={name} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
              {name}
              <span role="img" aria-label={`${score} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= score} />)}</span>
              <small>{why}</small>
            </button>
          ))}
        </div>
      </div>
    </Frame>
  );
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
// Booked from the start of one month to the start of another, counting from 0
const people = [
  { skills: 'React', from: 0, to: 2 },
  { skills: 'React, Python', from: 0, to: 1 },
  { skills: 'Java', from: 0, to: 5 },
  { skills: 'Data', from: 1, to: 4 },
];
const requests = [
  { ask: 'Two React developers, March to May', skill: 'React', count: 2, from: 2, to: 5, answer: 'Yes. Two people have the skills and the time.' },
  { ask: 'One Java developer, April', skill: 'Java', count: 1, from: 3, to: 4, answer: 'Not yet. The Java developer is free from June.' },
  { ask: 'One data engineer, May and June', skill: 'Data', count: 1, from: 4, to: 6, answer: 'Yes. Current work ends just in time.' },
];
const span = (from, to) => ({ left: `${from / months.length * 100}%`, width: `${(to - from) / months.length * 100}%` });

function Compass() {
  const [picked, setPicked] = useState(0);
  const { skill, count, from, to, answer } = requests[picked];
  const suited = people.filter(({ skills }) => skills.split(', ').includes(skill));
  const free = suited.filter((person) => person.to <= from || person.from >= to);
  const possible = free.length >= count;
  return (
    <Frame title="Can we take this on?">
      <div className={styles.choices}>
        {requests.map(({ ask }, i) => <button key={ask} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>{ask}</button>)}
      </div>
      <div className={styles.plan} aria-hidden="true">
        <span /><span className={styles.months}>{months.map((month) => <span key={month}>{month}</span>)}</span>
        {people.map((person) => (
          <div key={person.skills}>
            <span>{person.skills}</span>
            <span className={styles.weeks}>
              <i style={span(person.from, person.to)} />
              {suited.includes(person) && <b key={picked} data-fits={free.includes(person)} style={span(from, to)} />}
            </span>
          </div>
        ))}
      </div>
      <p className={styles.answer} data-good={possible} aria-live="polite">{answer}</p>
    </Frame>
  );
}

const cities = ['Pune', 'Kochi', 'Delhi', 'Mysuru', 'Jaipur', 'Chennai'];
const pick = (from, to) => from + Math.floor(Math.random() * (to - from + 1));
const RULE_AGE = 30;
const makeRows = (strict) => Array.from({ length: 4 }, () => {
  const age = pick(18, 65);
  const gold = strict ? age >= RULE_AGE && Math.random() < .7 : Math.random() < .5;
  return { age, city: cities[pick(0, cities.length - 1)], plan: gold ? 'Gold' : 'Basic' };
});
const firstRows = [{ age: 34, city: 'Pune', plan: 'Gold' }, { age: 22, city: 'Kochi', plan: 'Gold' }, { age: 52, city: 'Delhi', plan: 'Basic' }, { age: 27, city: 'Jaipur', plan: 'Basic' }];
const hidden = [['••', '•••••', '••••'], ['••', '••••••', '•••••'], ['••', '••••', '••••'], ['••', '••••••', '••••']];

function SyntheticData() {
  const [strict, setStrict] = useState(false);
  const [batch, setBatch] = useState({ rows: firstRows, made: 0 });
  const make = (rule) => setBatch(({ made }) => ({ rows: makeRows(rule), made: made + 1 }));
  const head = <thead><tr><th scope="col">Age</th><th scope="col">City</th><th scope="col">Plan</th></tr></thead>;
  return (
    <Frame title="Same shape, no real people">
      <div className={styles.tables}>
        <table aria-hidden="true">
          <caption>Yours, kept private</caption>
          {head}
          <tbody>{hidden.map((row, i) => <tr key={i}>{row.map((cell, n) => <td key={n}>{cell}</td>)}</tr>)}</tbody>
        </table>
        <table className={styles.made}>
          <caption>Made up</caption>
          {head}
          <tbody key={batch.made}>{batch.rows.map(({ age, city, plan }, i) => <tr key={i} style={{ '--i': i }}><td>{age}</td><td>{city}</td><td>{plan}</td></tr>)}</tbody>
        </table>
      </div>
      <div className={styles.choices}>
        <button type="button" onClick={() => make(strict)}>Make new rows</button>
        <button type="button" aria-pressed={strict} onClick={() => { setStrict(!strict); make(!strict); }}>Rule: Gold is for {RULE_AGE} and over</button>
      </div>
    </Frame>
  );
}

const questions = ['Which project should I look at first?', 'What are you best at?', 'What do you do outside work?'];
const wave = Array.from({ length: 48 }, (_, i) => 8 + Math.abs(Math.sin(i * .9) * Math.sin(i * .27)) * 56);

function Portfolio({ onAsk }) {
  return (
    <Frame title="You’re already using this one" note="The real thing">
      <div className={styles.wave} aria-hidden="true">{wave.map((height, i) => <i key={i} style={{ '--i': i, height }} />)}</div>
      <div className={styles.choices}>
        {questions.map((question) => <button key={question} type="button" aria-haspopup="dialog" onClick={() => onAsk('chat', question, true)}>{question}</button>)}
        <button type="button" aria-haspopup="dialog" onClick={() => onAsk('voice')}>Ask out loud</button>
      </div>
    </Frame>
  );
}

export const demos = { 'agent-reliability': Reliability, 'ai-evaluator': Evaluator, 'workforce-compass': Compass, 'synthetic-data': SyntheticData, portfolio: Portfolio };
