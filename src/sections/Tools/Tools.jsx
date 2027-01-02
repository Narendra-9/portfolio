import { useState } from 'react';
import { TbChevronDown } from 'react-icons/tb';
import { skills, tools } from '../../data/skills';
import { anchor } from '../../lib/anchor';
import shared from '../../styles/shared.module.css';
import styles from './Tools.module.css';

/** A project in Work is a tab. One in Experience is closed, under the tab of its role. Bring out the one being linked to. */
const reveal = (id) => {
  const target = document.getElementById(id);
  const role = target.closest('[role="tabpanel"]');
  if (role) document.getElementById(role.getAttribute('aria-labelledby')).click();
  if (target.tagName === 'DETAILS') target.open = true;
  else target.click();
};

export default function Tools() {
  const [picked, setPicked] = useState('LangGraph');
  const { does, used, certified } = tools[picked];
  const tool = (name, word = name) => (
    <button type="button" aria-pressed={name === picked} onClick={() => setPicked(name)}>{word}</button>
  );

  return (
    <section className={shared.section} id="tools" aria-labelledby="tools-title">
      <h2 id="tools-title">Tools</h2>
      <div className={styles.story}>
        <p>
          I write {tool('Python')} and {tool('Java')}. I build agents with {tool('LangGraph')} and connect them to real
          systems with {tool('MCP')}. They find facts with {tool('pgvector')} and put the best ones first
          with {tool('Reranking', 'reranking')}. {tool('FastAPI')} and {tool('Spring Boot')} serve
          them, {tool('PostgreSQL')} and {tool('Redis')} remember, and {tool('Airflow')} and {tool('dbt')} keep the data
          fresh. People see it all through {tool('React')}.
        </p>
        <p>
          Then it has to survive the real world. {tool('Evals')} check the answers, {tool('Docker')} packs it
          up, {tool('GitHub Actions')} ships it and {tool('Kubernetes')} keeps it running
          on {tool('AWS')}. {tool('Grafana')} tells me when something breaks, ideally before anyone else does.
        </p>
      </div>
      <p className={styles.note} aria-live="polite">
        <span key={picked}>
          <strong>{picked}</strong> {does}
          {used && ' Used in '}
          {used?.map((name, i) => (
            <span key={name}>
              {i > 0 && (i === used.length - 1 ? ' and ' : ', ')}
              <a className={shared.link} href={`#${anchor(name)}`} onClick={() => reveal(anchor(name))}>{name}</a>
            </span>
          ))}
          {used && '.'}
          {certified && <> I’m <a className={shared.link} href="#awards">certified</a> in it.</>}
        </span>
      </p>
      <details className={styles.all}>
        <summary>All skills<TbChevronDown aria-hidden="true" /></summary>
        <dl>
          {skills.map((group) => (
            <div key={group.title}>
              <dt>{group.title}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
