import { useEffect, useRef, useState } from 'react';
import { TbArrowRight, TbChevronDown, TbPlayerPlay } from 'react-icons/tb';
import { anchor, career } from '../data/portfolio';
import shared from '../App.module.css';
import styles from './Experience.module.css';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = career.flatMap(({ projects }) => projects);
const summary = [
  [career.length, 'roles'],
  [all.length, 'projects'],
  [all.filter(({ measure }) => measure?.before).length, 'measured improvements'],
];

const say = (value, unit) => {
  if (!unit) return value;
  if (unit === '%') return `${value}%`;
  return value >= 1000 ? `${value / 1000} s` : `${value} ms`;
};

// Every project takes one equal step, so the bars show order and never claim a length of time.
const place = (from, count) => ({ '--from': from / all.length, '--size': count / all.length, '--i': from });

function Result({ project: { measure, result } }) {
  if (!measure) return result;
  const { label, unit, before, after } = measure;
  return (
    <>
      {label} <b>{before && <>{say(before, unit)}<TbArrowRight role="img" aria-label="to" /></>}{say(after, unit)}</b>
    </>
  );
}

function Project({ project, at, run }) {
  return (
    <details className={styles.project} id={anchor(project.name)}>
      <summary>
        <h4>{project.name}</h4>
        <div className={styles.track} data-side={at < all.length / 2 ? 'after' : 'before'} style={place(at, 1)} key={run}>
          <i />
          <p><Result project={project} /></p>
        </div>
        <TbChevronDown className={styles.chevron} aria-hidden="true" />
      </summary>
      <div className={styles.log}>
        <p>{project.expects}.</p>
        <ol>
          {project.steps.map(([step, text]) => <li key={step}><b>{step}</b><span>{text}</span></li>)}
        </ol>
      </div>
    </details>
  );
}

export default function Experience() {
  const root = useRef(null);
  // How many times the trace has been drawn. 0 is not started.
  const [run, setRun] = useState(() => (still.matches ? 1 : 0));

  // Draws itself the first time a visitor reaches it
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setRun((now) => Math.max(now, 1));
      observer.disconnect();
    }, { rootMargin: '0px 0px -40%' });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`${shared.section} ${styles.section}`} id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <p className={styles.intro}>My career, traced like an AI system. Select any project to look inside.</p>

      <div ref={root} className={styles.trace} data-drawn={run > 0}>
        <div className={styles.head}>
          <p>{summary.map(([count, label]) => <span key={label}><b>{count}</b> {label}</span>)}</p>
          <button type="button" onClick={() => setRun(run + 1)}><TbPlayerPlay aria-hidden="true" />Replay</button>
        </div>
        <div className={styles.axis} aria-hidden="true">
          {career.filter(({ year }) => year).map(({ year, projects }) => <span key={year} style={{ '--from': all.indexOf(projects[0]) / all.length }}>{year}</span>)}
        </div>
        <ol>
          {career.map((role) => {
            const first = all.indexOf(role.projects[0]);
            return (
              <li key={role.role}>
                <div className={styles.role}>
                  <h3>{role.role}</h3>
                  <div className={styles.track} data-side={first < all.length / 2 ? 'after' : 'before'} style={place(first, role.projects.length)} key={run}>
                    <i />
                    <p>{role.place}</p>
                  </div>
                </div>
                {role.projects.map((project, i) => <Project key={project.name} project={project} at={first + i} run={run} />)}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
