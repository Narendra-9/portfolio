import { useId, useState } from 'react';
import { career, employers } from '../../data/career';
import { tabAfter } from '../../lib/tabKeys';
import { hill, points, trail } from './ridge';
import styles from './Climb.module.css';

const percent = (thousandths) => `${thousandths / 10}%`;
const box = { viewBox: '0 0 1000 1000', preserveAspectRatio: 'none', 'aria-hidden': true };

// Each employer's line runs under the roles held there
const spans = employers.map((employer, i) => {
  const first = employers.slice(0, i).reduce((sum, { roles }) => sum + roles, 0);
  const from = points[first][0] - 100;
  return { ...employer, from, size: points[first + employer.roles - 1][0] + (i === employers.length - 1 ? 115 : 100) - from };
});

/** My roles as steps up a hill. The light stands on the chosen one. Until `arrived`, it waits at the foot. */
export default function Climb({ chosen, arrived, onChoose }) {
  const fade = useId();
  const [moved, setMoved] = useState(false); // the steps light up one by one on the way up, but at once after a click
  const at = points[arrived ? chosen : 0];

  const choose = (next) => {
    setMoved(true);
    onChoose(next);
  };
  const move = (event) => {
    const next = tabAfter(event, chosen, career.length);
    if (next === null) return;
    choose(next);
    event.currentTarget.children[next].focus({ preventScroll: true });
  };

  return (
    <div className={styles.climb} data-arriving={!moved} style={{ '--x': percent(at[0]), '--y': percent(at[1]) }}>
      <i className={styles.light} />
      <svg {...box}>
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="235" y2="960">
          <stop />
          <stop offset=".55" />
          <stop offset="1" />
        </linearGradient>
        <path fill={`url(#${fade})`} d={hill} />
        <path className={styles.trail} d={trail} />
      </svg>
      <svg {...box} className={styles.walked}><path d={trail} /></svg>

      <div role="tablist" aria-label="My roles" onKeyDown={move}>
        {career.map(({ role, short, when, year }, i) => (
          <button
            key={role}
            type="button"
            role="tab"
            id={`role-${i}`}
            className={styles.step}
            style={{ left: percent(points[i][0]), top: percent(points[i][1]), '--i': i }}
            aria-label={`${role}, ${when}`}
            aria-selected={i === chosen}
            aria-controls={`role-${i}-panel`}
            tabIndex={i === chosen ? 0 : -1}
            data-walked={arrived && i <= chosen}
            onClick={() => choose(i)}
          >
            <b><span>{role}</span><span>{short}</span></b>
            <small><span>{when}</span><span>{year}</span></small>
          </button>
        ))}
      </div>

      {spans.map(({ name, short, note, over, from, size }) => (
        <p key={name} className={styles.employer} style={{ left: percent(from), width: percent(size) }}>
          <span><span>{name}</span><span>{short}</span>{note && <>, <b>{note}<span> {over}</span></b></>}</span>
        </p>
      ))}
    </div>
  );
}
