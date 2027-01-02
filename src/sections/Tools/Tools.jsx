import { useState } from 'react';
import { skills, tools } from '../../data/skills';
import { anchor } from '../../lib/anchor';
import shared from '../../styles/shared.module.css';
import styles from './Tools.module.css';

/** A project in Projects opens from its address. One in Experience is closed, under the tab of its role, so bring it out. */
const reveal = (id) => {
  const target = document.getElementById(id);
  const role = target.closest('[role="tabpanel"]');
  if (role) document.getElementById(role.getAttribute('aria-labelledby')).click();
  if (target.tagName === 'DETAILS') target.open = true;
};

function Project({ name }) {
  return <a className={shared.link} href={`#${anchor(name)}`} onClick={() => reveal(anchor(name))}>{name}</a>;
}

function Note({ name }) {
  const { did, also, certified } = tools[name];
  return (
    <p className={styles.note} aria-live="polite">
      <span key={name}>
        <strong>{name}</strong>
        {did.split(/\[(.+?)\]/).map((part, i) => (i % 2 ? <Project name={part} key={part} /> : part))}
        {also && ' Also in '}
        {also?.map((project, i) => (
          <span key={project}>
            {i > 0 && (i === also.length - 1 ? ' and ' : ', ')}
            <Project name={project} />
          </span>
        ))}
        {also && '.'}
        {certified && <> I’m <a className={shared.link} href="#awards">certified</a> in it.</>}
      </span>
    </p>
  );
}

export default function Tools() {
  const [picked, setPicked] = useState(null); // nothing until the reader picks, and then the answer follows them on a phone
  const shown = picked ?? 'LangGraph';
  const tool = (name, word = name) => (
    <button type="button" aria-pressed={name === shown} onClick={() => setPicked(name)}>{word}</button>
  );

  return (
    <section className={shared.section} id="tools" aria-labelledby="tools-title">
      <h2 id="tools-title">Tools</h2>
      <div className={styles.story} data-picked={picked !== null}>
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
        <Note name={shown} />
      </div>
      <h3 className={styles.title}>All skills</h3>
      <dl className={styles.all}>
        {skills.map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            <dd>{group.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
