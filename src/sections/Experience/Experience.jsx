import { useState } from 'react';
import { TbArrowRight, TbChevronDown } from 'react-icons/tb';
import { career } from '../../data/career';
import { anchor } from '../../lib/anchor';
import { useSeen } from '../../lib/useSeen';
import shared from '../../styles/shared.module.css';
import Climb from './Climb';
import styles from './Experience.module.css';

// The role whose project is in the address, or the current one
const linked = () => {
  const found = career.findIndex(({ projects }) => projects.some(({ name }) => `#${anchor(name)}` === location.hash));
  return found < 0 ? career.length - 1 : found;
};

const say = (value, unit) => {
  if (!unit) return value;
  if (unit === '%') return `${value}%`;
  return value >= 1000 ? `${value / 1000} s` : `${value} ms`;
};

function Project({ name, expects, steps, measure: { label, unit, before, after } }) {
  return (
    <details className={styles.project} id={anchor(name)}>
      <summary>
        <h4>{name}</h4>
        <p>{expects}.</p>
        <p className={styles.result}>
          <b>{before && <>{say(before, unit)}<TbArrowRight role="img" aria-label="to" /></>}{say(after, unit)}</b> <small>{label}</small>
        </p>
        <TbChevronDown className={styles.chevron} aria-hidden="true" />
      </summary>
      <ol>
        {steps.map(([step, text]) => <li key={step}><b>{step}</b><span>{text}</span></li>)}
      </ol>
    </details>
  );
}

export default function Experience() {
  const [chosen, setChosen] = useState(linked);
  // The light walks up the first time a visitor reaches it
  const [root, seen] = useSeen({ margin: '0px 0px -35%' });

  return (
    <section className={`${shared.section} ${styles.section}`} id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <p className={styles.intro}>From intern to machine learning engineer. Choose a step to see what I built there.</p>
      <div ref={root}><Climb chosen={chosen} arrived={seen} onChoose={setChosen} /></div>
      {career.map(({ role, place, projects }, i) => (
        <div key={role} id={`role-${i}-panel`} className={styles.panel} role="tabpanel" aria-labelledby={`role-${i}`} hidden={i !== chosen}>
          <header>
            <h3>{role}</h3>
            <p>{place}</p>
          </header>
          {projects.map((project) => <Project key={project.name} {...project} />)}
        </div>
      ))}
    </section>
  );
}
