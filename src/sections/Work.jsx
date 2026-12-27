import { useState } from 'react';
import { demos } from './Demos';
import Orb from '../components/Orb';
import { anchor, projects } from '../data/portfolio';
import shared from '../App.module.css';
import styles from './Work.module.css';

const outside = { target: '_blank', rel: 'noreferrer' };
const featured = projects.filter(({ id }) => demos[id]);
const earlier = projects.filter(({ id }) => !demos[id]);
const steps = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

const linked = () => Math.max(0, featured.findIndex(({ label }) => `#${anchor(label)}` === location.hash));

/** The projects with a demo share one stage. */
export default function Work({ onAsk }) {
  const [current, setCurrent] = useState(linked);

  const move = (event) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + featured.length) % featured.length;
    setCurrent(next);
    event.currentTarget.children[next].focus();
  };

  return (
    <section className={shared.section} id="work" aria-labelledby="work-title">
      <h2 id="work-title">Work</h2>
      <div className={styles.stage}>
        <div className={styles.names} role="tablist" aria-label="Projects" onKeyDown={move}>
          {featured.map(({ id, label, badge }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={anchor(label)}
              aria-selected={i === current}
              aria-controls={`${id}-panel`}
              tabIndex={i === current ? 0 : -1}
              onClick={() => setCurrent(i)}
            >
              {label}
              <small>{badge}</small>
            </button>
          ))}
        </div>
        {/* On wide screens they are all laid on top of each other, so the page keeps its height when they change */}
        <div className={styles.panels}>
          {featured.map((project, i) => {
            const Demo = demos[project.id];
            return (
              <div key={project.id} id={`${project.id}-panel`} role="tabpanel" aria-labelledby={anchor(project.label)} data-current={i === current}>
                <Demo onAsk={onAsk} />
                <div className={styles.about}>
                  <div>
                    <p>{project.summary} <strong>{project.result}</strong></p>
                    <p className={shared.soft}>{project.context}.{project.stack && ` ${project.stack.join(', ')}.`}</p>
                  </div>
                  <div className={styles.actions}>
                    {project.question && <button type="button" className={shared.orb} aria-haspopup="dialog" onClick={() => onAsk('chat', project.question, true)}>{i === current && <Orb />}<span>Ask my AI about this</span></button>}
                    {project.live && <a className={shared.link} href={project.live} {...outside}>Try it live</a>}
                    {project.code && <a className={shared.link} href={project.code} {...outside}>View code</a>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <h3 className={shared.subhead}>Earlier projects</h3>
      <ul className={shared.rows}>
        {earlier.map((project) => (
          <li key={project.id}>
            <h4>{project.label}</h4>
            <div>
              <p>{project.summary}</p>
              <p className={shared.soft}>{project.context}. {project.stack.join(', ')}.</p>
            </div>
            <p className={shared.rowLinks}>
              {project.live && <a className={shared.link} href={project.live} {...outside}>Live site</a>}
              <a className={shared.link} href={project.code} {...outside}>Code</a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
