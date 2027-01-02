import { useEffect, useRef, useState } from 'react';
import { TbArrowRight } from 'react-icons/tb';
import { projects } from '../../data/projects';
import { anchor } from '../../lib/anchor';
import shared from '../../styles/shared.module.css';
import EarlierProjects from './EarlierProjects';
import ProjectPage from './ProjectPage';
import { demos } from './demos/demos';
import { pictures } from './pictures/pictures';
import styles from './Work.module.css';

const featured = projects.filter(({ id }) => demos[id]);
const earlier = projects.filter(({ id }) => !demos[id]);

const address = (i) => `#${anchor(featured[i].label)}`;
// The project in the address, or -1
const linked = () => featured.findIndex((_, i) => address(i) === location.hash);
const pictureOf = (i) => document.querySelector(`[data-picture="${featured[i].id}"]`);

/** The projects with a demo each open into a page of their own. The address says which one is open, so Back closes it and it can be shared. */
export default function Work({ onAsk }) {
  const [current, setCurrent] = useState(() => Math.max(0, linked()));
  // { at, from, closing }. `from` is where its picture was, when that was on screen to grow from.
  const [open, setOpen] = useState(() => (linked() === -1 ? null : { at: linked(), from: null }));
  const isLeaving = useRef(false); // from asking to close until the next opening, so that it only ever goes back once

  useEffect(() => {
    const follow = () => {
      const at = linked();
      if (at !== -1) {
        isLeaving.current = false;
        setCurrent(at);
      }
      setOpen((now) => (at === -1 ? now && { ...now, closing: true } : now ?? { at, from: null }));
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const show = (at) => {
    isLeaving.current = false;
    history.pushState({ project: true }, '', address(at));
    setCurrent(at);
    setOpen({ at, from: pictureOf(at).getBoundingClientRect() });
  };

  const next = () => {
    const at = (open.at + 1) % featured.length;
    history.replaceState(history.state, '', address(at));
    setCurrent(at);
    setOpen({ at, from: null });
  };

  const close = () => {
    if (open.closing || isLeaving.current) return;
    isLeaving.current = true;
    setOpen({ ...open, closing: true });
    if (history.state?.project) history.back();
    else {
      // It was opened by a link, so there is nothing of this section to go back to
      history.replaceState(null, '', '#work');
      pictureOf(open.at).scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  };

  return (
    <section className={shared.section} id="work" aria-labelledby="work-title">
      <h2 id="work-title">Projects</h2>
      <ul className={styles.names}>
        {featured.map(({ id, label, proof }, i) => (
          <li key={id} data-current={i === current} onPointerEnter={(event) => event.pointerType === 'mouse' && setCurrent(i)}>
            <button type="button" id={anchor(label)} aria-haspopup="dialog" onFocus={(event) => event.target.matches(':focus-visible') && setCurrent(i)} onClick={() => show(i)}>
              <b>{label}<TbArrowRight aria-hidden="true" /></b>
              <span>{proof}</span>
            </button>
            <div className={styles.picture} data-picture={id} onClick={() => show(i)}><img {...pictures[id]} loading="lazy" decoding="async" /></div>
          </li>
        ))}
      </ul>
      <EarlierProjects projects={earlier} onAsk={onAsk} />
      {open && <ProjectPage key={open.at} project={featured[open.at]} from={open.from} closing={open.closing} onClose={close} onClosed={() => setOpen(null)} onNext={next} onAsk={onAsk} />}
    </section>
  );
}
