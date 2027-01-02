import { useState } from 'react';
import Frame from './Frame';
import demo from './demo.module.css';
import styles from './WorkforceCompass.module.css';

// One made-up request, as each role in the product sees it. The scores follow the project's own formula.
const views = [
  { role: 'Client partner', sees: 'Sees the answer, not people’s names' },
  { role: 'Workforce planner', sees: 'Sees the people and the evidence' },
  { role: 'Delivery manager', sees: 'Sees how the team fits together, and decides' },
  { role: 'AI assistant', sees: 'Understands the question, explains the facts and does the next step' },
];
const cover = [['Skills covered', 78], ['People free on time', 86]];
const ranked = [
  { name: 'Person A', past: 'Built a payments app for a bank', skills: '4 of 4 skills', free: 'Free on time', score: 93, fit: 'Recommended' },
  { name: 'Person B', past: 'Built a wallet app for a retailer', skills: '3 of 4 skills', free: 'Free on time', score: 85, fit: 'Backup' },
  { name: 'Person C', past: 'Built billing for a telecom company', skills: '2 of 4 skills', free: 'Half free', score: 57, fit: 'Stretch' },
];
const decisions = [
  ['Approve', 'Approved. The team is ready to book.'],
  ['Ask for a backup', 'Back to the planner, with a note on what’s missing.'],
  ['Reject', 'Back to the planner, to build a different team.'],
];
const asks = [
  {
    ask: 'Why is Person B only a backup?',
    steps: [['AI understands', 'A question about one person’s score.'], ['Scoring engine', 'Person B: 85. Has 3 of 4 skills, free on time. Person A: 93.'], ['AI explains', 'Person B is a strong match, but is missing one required skill. Person A has all four.']],
    next: 'Compare them in detail', done: 'Done. Skills, past projects and availability, side by side.',
  },
  {
    ask: 'What should Person B learn?',
    steps: [['AI understands', 'A request for a training plan.'], ['Scoring engine', 'One gap: event streaming. The other three skills are covered.'], ['AI explains', 'Learning event streaming would close the only gap for this role.']],
    next: 'Write the training email', done: 'Written and opened in your email. Check it, then press send.',
  },
  {
    ask: 'Can we hire for the data role?',
    steps: [['AI understands', 'A request to look outside the company.'], ['Scoring engine', 'Nobody in the company has every required skill for this role.'], ['AI explains', 'Hiring makes sense here. A job post can start from the skills this role needs.']],
    next: 'Post the job on LinkedIn', done: 'Written and filled in on LinkedIn. Check it, then press Post.',
  },
];

export default function WorkforceCompass() {
  const [view, setView] = useState(0);
  const [decision, setDecision] = useState(0);
  const [asked, setAsked] = useState(1);
  const [acted, setActed] = useState(false);
  return (
    <Frame title="A client needs a payments team of four, from March">
      <div className={demo.choices}>
        {views.map(({ role }, i) => <button key={role} type="button" aria-pressed={i === view} onClick={() => setView(i)}>{role}</button>)}
      </div>
      <div className={demo.view} key={view}>
        <p className={demo.sees}>{views[view].sees}</p>
        {view === 0 && (
          <>
            <p className={demo.verdict}>Can deliver, with risk</p>
            <dl className={styles.cover}>
              {cover.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><i aria-hidden="true"><b style={{ width: `${value}%` }} /></i>{value}%</dd></div>)}
            </dl>
            <p>Next step: go ahead, with a plan for the one skill gap.</p>
          </>
        )}
        {view === 1 && (
          <table className={styles.ranked}>
            <caption>Best people for the backend role, found by their past projects</caption>
            <tbody>
              {ranked.map(({ name, past, skills, free, score, fit }) => (
                <tr key={name}><th scope="row">{name}<small>{past}</small></th><td>{skills}<small>{free}</small></td><td>{fit}</td><td>{score}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        {view === 2 && (
          <>
            <dl className={demo.steps}>
              <div><dt>Team chemistry</dt><dd>Two of the four have shared a project. Three know the payments industry.</dd></div>
              <div><dt>Risks</dt><dd>One skill is missing in the data role, and one person is only half free at the start.</dd></div>
              <div><dt>Backup</dt><dd>Person B is ready for the backend role.</dd></div>
            </dl>
            <div className={demo.choices}>
              {decisions.map(([name], i) => <button key={name} type="button" aria-pressed={i === decision} onClick={() => setDecision(i)}>{name}</button>)}
            </div>
            <p className={demo.answer} aria-live="polite">{decisions[decision][1]}</p>
          </>
        )}
        {view === 3 && (
          <>
            <div className={demo.choices}>
              {asks.map(({ ask }, i) => <button key={ask} type="button" aria-pressed={i === asked} onClick={() => { setAsked(i); setActed(false); }}>{ask}</button>)}
            </div>
            <dl className={demo.steps}>
              {asks[asked].steps.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}
            </dl>
            <div className={demo.choices}>
              <button type="button" aria-pressed={acted} onClick={() => setActed(true)}>{asks[asked].next}</button>
            </div>
            <p className={demo.answer} aria-live="polite">{acted ? asks[asked].done : 'One click, and the assistant does it.'}</p>
          </>
        )}
      </div>
    </Frame>
  );
}
