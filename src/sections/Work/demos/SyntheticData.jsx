import { useState } from 'react';
import Frame from './Frame';
import demo from './demo.module.css';
import styles from './SyntheticData.module.css';

const flow = [
  ['1. Rules', 'AI suggests the rules from your database. You correct them in plain words.'],
  ['2. Generator', 'AI writes one program for these exact tables. It never writes the rows itself.'],
  ['3. Trial run', 'Small batches are checked against the rules before anything runs in full.'],
  ['4. Full run', 'The approved generator makes the whole database, with no more AI.'],
];
const storeRules = [
  ['Customers', 'Every customer has their own number.', 'Suggested by AI'],
  ['Orders', 'Every order belongs to a customer who exists.', 'Suggested by AI'],
  ['Orders', 'Nobody can order before they join.', 'Added by you'],
];
// The same line of the generator, before and after the repair
const wrongLine = '  dates   = random_dates(n)';
const rightLine = '  dates   = joined[buyer] + random_days(n)';
const generator = (line) => [
  'def generate_orders(start, n, customers):',
  '  buyer   = pick_from(customers, n)',
  '  joined  = customers["joined"]',
  line,
  '  return table(',
  '    order    = start + arange(n),',
  '    customer = customers["id"][buyer],',
  '    ordered  = dates)',
];
const trial = [['O-1', 'C-14', '12 Jan', '27 Feb'], ['O-2', 'C-31', '16 Mar', '3 Feb', '21 Apr'], ['O-3', 'C-08', '9 Feb', '10 May']];

export default function SyntheticData() {
  const [step, setStep] = useState(0);
  const [repaired, setRepaired] = useState(false);
  const table = (name, head, rows) => (
    <table key={name}>
      <caption>{name}</caption>
      <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={head[i]}>{cell}</td>)}</tr>)}</tbody>
    </table>
  );
  return (
    <Frame title="A test database for an online store">
      <div className={demo.choices}>
        {flow.map(([name], i) => <button key={name} type="button" aria-pressed={i === step} onClick={() => setStep(i)}>{name}</button>)}
      </div>
      <div className={`${demo.view} ${styles.studio}`} key={step}>
        <p className={demo.sees}>{flow[step][1]}</p>
        {step === 0 && (
          <>
            <ul className={styles.rules}>
              {storeRules.map(([where, rule, from]) => <li key={rule} data-yours={from === 'Added by you'}><small>{where}</small><span>{rule}</span><em>{from}</em></li>)}
            </ul>
            <p className={demo.answer}>These rules now guide the AI, the checks and every repair.</p>
          </>
        )}
        {step === 1 && (
          <div className={`${demo.grading} ${styles.code}`}>
            <div className={demo.file}>
              <p>{repaired ? 'Written by AI, repaired and approved' : 'Written by AI, not trusted yet'}</p>
              <pre>{generator(repaired ? rightLine : wrongLine).map((line) => <code key={line} data-lit={repaired && line === rightLine}>{line}</code>)}</pre>
            </div>
          </div>
        )}
        {step === 2 && (
          <>
            <table className={styles.trial}>
              <thead><tr>{['Order', 'Customer', 'Joined', 'Ordered', 'Check'].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
              <tbody>
                {trial.map(([order, customer, joined, ordered, after]) => {
                  const wrong = after && !repaired;
                  return <tr key={order} data-wrong={Boolean(wrong)}><td>{order}</td><td>{customer}</td><td>{joined}</td><td>{after && repaired ? after : ordered}</td><td>{wrong ? 'Ordered before joining' : 'Passed'}</td></tr>;
                })}
              </tbody>
            </table>
            <div className={`${demo.grading} ${styles.code}`}>
              <div className={demo.file}>
                <p>{repaired ? 'The AI’s repair' : 'The line that broke the rule'}</p>
                <pre>{repaired && <del>{`- ${wrongLine.trim().replace(/ +/g, ' ')}`}</del>}<code data-lit={repaired}>{repaired ? `+ ${rightLine.trim().replace(/ +/g, ' ')}` : wrongLine.trim().replace(/ +/g, ' ')}</code></pre>
              </div>
            </div>
            <div className={demo.fix}>
              <p className={demo.answer} aria-live="polite">{repaired ? 'Passed. This generator can run in full.' : 'Stopped. The full run can’t start.'}</p>
              <div className={demo.choices}><button type="button" onClick={() => setRepaired(!repaired)}>{repaired ? 'See the first try again' : 'Send the error back to the AI'}</button></div>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className={styles.tables}>
              {table('Customers, 50,000 rows', ['ID', 'City', 'Joined'], [['C-49998', 'Pune', '4 Aug'], ['C-49999', 'Kochi', '22 Jan'], ['C-50000', 'Jaipur', '9 May']])}
              {table('Orders, 500,000 rows', ['ID', 'Customer', 'Ordered'], [['O-499998', 'C-50000', '30 May'], ['O-499999', 'C-49998', '17 Sep'], ['O-500000', 'C-49999', '2 Mar']])}
            </div>
            <p className={demo.answer}>Every order points to a real customer, and comes after the day they joined. Ready for PostgreSQL, CSV, Parquet or Excel.</p>
          </>
        )}
      </div>
    </Frame>
  );
}
