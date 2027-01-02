import { useRef, useState } from 'react';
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

const Skills = ({ stack }) => <ul className={styles.skills} aria-label="Skills">{stack.map((skill) => <li key={skill}>{skill}</li>)}</ul>;

/** What was decided, why, and what it changed. */
function Decisions({ decisions, decisionsTitle, result }) {
  return (
    <div className={styles.decisions}>
      <h4>{decisionsTitle}</h4>
      <ul data-plain={!result}>
        {decisions.map(({ choice, why, measure, bars, table, gain }) => (
          <li key={choice} data-wide={!bars}>
            <div><strong>{choice}</strong><p>{why}</p></div>
            {bars && (
              <div>
                <p className={styles.measure}>{measure}<b>{gain}</b></p>
                <dl>
                  {bars.map(([name, value, shown]) => (
                    <div key={name}><dt>{name}</dt><dd><i aria-hidden="true"><b style={{ width: `${(value / Math.max(...bars.map((bar) => bar[1]))) * 100}%` }} /></i>{shown}</dd></div>
                  ))}
                </dl>
              </div>
            )}
            {table && (
              <table>
                <thead><tr>{table[0].map((name) => (name ? <th key={name} scope="col">{name}</th> : <td key="blank" />))}</tr></thead>
                <tbody>
                  {table.slice(1).map(([[name, note], ...cells]) => (
                    <tr key={name + note}><th scope="row">{name}<small>{note}</small></th>{cells.map((cell) => <td key={cell}>{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            )}
          </li>
        ))}
      </ul>
      {result && <p className={styles.result}>{result[0]}<b>{result[1]}<span aria-label="to"> → </span><em>{result[2]}</em></b></p>}
    </div>
  );
}

/** The projects with a demo share one stage. */
export default function Work({ onAsk }) {
  const [current, setCurrent] = useState(linked);
  const stage = useRef(null);

  // Picked from far down a long story, the next one should start at its top
  const choose = (next) => {
    const panel = document.getElementById(`${featured[current].id}-panel`);
    if (panel.getBoundingClientRect().top < 0) stage.current.scrollIntoView({ behavior: 'instant' });
    setCurrent(next);
  };

  const move = (event) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + featured.length) % featured.length;
    choose(next);
    event.currentTarget.children[next].focus({ preventScroll: true });
  };

  return (
    <section className={shared.section} id="work" aria-labelledby="work-title">
      <h2 id="work-title">Work</h2>
      <div className={styles.stage} ref={stage}>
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
              onClick={() => choose(i)}
            >
              {label}
              <small>{badge}</small>
            </button>
          ))}
        </div>
        {featured.map((project, i) => {
          const Demo = demos[project.id];
          return (
            <div key={project.id} id={`${project.id}-panel`} className={styles.panel} role="tabpanel" aria-labelledby={anchor(project.label)} hidden={i !== current}>
              <h3>{project.pitch}</h3>
              <Demo onAsk={onAsk} />
              <dl className={styles.story}>
                {project.story.map(([part, ...text]) => <div key={part}><dt>{part}</dt><dd>{text.length > 1 && <strong>{text[0]}</strong>}{text.at(-1)}</dd></div>)}
              </dl>
              {project.decisions && <Decisions {...project} />}
              {project.stack && <Skills stack={project.stack} />}
              <div className={styles.actions}>
                {project.question && <button type="button" className={shared.orb} aria-haspopup="dialog" onClick={() => onAsk('chat', project.question, true)}>{i === current && <Orb />}<span>Ask my AI about this</span></button>}
                {project.code && <a className={shared.link} href={project.code} {...outside}>View code</a>}
                {project.live && <a className={shared.link} href={project.live} {...outside}>Try it live</a>}
              </div>
            </div>
          );
        })}
      </div>

      <h3 className={shared.subhead}>Earlier projects</h3>
      <p className={`${shared.soft} ${styles.intro}`}>Where I learned to build products from start to finish, without AI assistance.</p>
      <ul className={`${shared.rows} ${styles.earlier}`}>
        {earlier.map((project) => (
          <li key={project.id}>
            <h4>{project.label}<small>{project.badge}</small></h4>
            <div>
              <strong>{project.pitch}</strong>
              <p>{project.summary}</p>
              <Skills stack={project.stack} />
            </div>
            <p className={shared.rowLinks}>
              <a className={shared.link} href={project.code} {...outside}>View code</a>
              {project.live && <a className={shared.link} href={project.live} {...outside}>Try it live</a>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
