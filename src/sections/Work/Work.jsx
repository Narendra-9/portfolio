import { useRef, useState } from 'react';
import AskButton from '../../components/AskButton/AskButton';
import { projects } from '../../data/projects';
import { anchor } from '../../lib/anchor';
import { tabAfter } from '../../lib/tabKeys';
import shared from '../../styles/shared.module.css';
import Decisions from './Decisions';
import EarlierProjects from './EarlierProjects';
import ProjectLinks from './ProjectLinks';
import Skills from './Skills';
import { demos } from './demos/demos';
import styles from './Work.module.css';

const featured = projects.filter(({ id }) => demos[id]);
const earlier = projects.filter(({ id }) => !demos[id]);

// The project in the address, if there is one
const linked = () => Math.max(0, featured.findIndex(({ label }) => `#${anchor(label)}` === location.hash));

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
    const next = tabAfter(event, current, featured.length);
    if (next === null) return;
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
                {project.question && <AskButton orb={i === current} onClick={() => onAsk('chat', project.question)}>Ask my AI about this</AskButton>}
                <ProjectLinks {...project} />
              </div>
            </div>
          );
        })}
      </div>

      <EarlierProjects projects={earlier} />
    </section>
  );
}
