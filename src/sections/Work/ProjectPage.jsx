import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TbArrowLeft, TbArrowRight } from 'react-icons/tb';
import AskButton from '../../components/AskButton/AskButton';
import { anchor } from '../../lib/anchor';
import { call } from '../../scene/call';
import Decisions from './Decisions';
import ProjectLinks from './ProjectLinks';
import Skills from './Skills';
import { demos } from './demos/demos';
import styles from './ProjectPage.module.css';

const SMOOTH = 'cubic-bezier(.5, 0, .14, 1)';
const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pictureOf = ({ id }) => document.querySelector(`[data-picture="${id}"]`);
// Appears between two points of the opening, each from 0 to 1
const appear = (start, end) => [{ opacity: 0 }, { opacity: 0, offset: start, easing: 'ease-in-out' }, { opacity: 1, offset: end }, { opacity: 1 }];

/** The picture grows into the example's place and melts into its panel, and then the example and the words appear. */
function grow({ page, frame, copy, picture, from }) {
  const to = frame.getBoundingClientRect();
  const size = to.width / from.width;
  const timing = { duration: 950, easing: SMOOTH, fill: 'backwards' };
  const even = { ...timing, easing: 'linear' };
  const taller = Math.max(0, to.height - from.height * size);
  const shorter = Math.max(0, from.height - to.height / size);
  return [
    copy.animate([{ transform: 'none' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${size})` }], timing),
    copy.animate([{ opacity: 1 }, { opacity: 1, offset: .22, easing: 'ease-in-out' }, { opacity: 0, offset: .62 }, { opacity: 0 }], even),
    picture.animate([{ height: `${from.height}px` }, { height: `${from.height - shorter}px` }], timing),
    frame.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${1 / size})`, clipPath: `inset(0 0 ${taller}px round 26px)` },
      { transform: 'none', clipPath: 'inset(0 round 26px)' },
    ], timing),
    ...[...frame.firstElementChild.children].map((part) => part.animate(appear(.5, .85), even)),
    ...[...page.querySelectorAll('[data-words]')].map((words) => words.animate(appear(.4, .8), even)),
  ];
}

/**
 * One project over the whole screen, with the landscape still behind it. `from` is where its picture was on the page, if it should grow from there.
 * `onClose` asks for it to close, `closing` plays the way out, and `onClosed` says that it is gone.
 */
export default function ProjectPage({ project, from, closing, onClose, onClosed, onNext, onAsk }) {
  const page = useRef(null);
  const frame = useRef(null);
  const copy = useRef(null);
  const moves = useRef([]); // what opened it, to play backwards
  const [reading, setReading] = useState(false);
  const Demo = demos[project.id];

  useLayoutEffect(() => {
    const dialog = page.current;
    const root = document.documentElement;
    const picture = pictureOf(project);
    const scrolling = root.style.overflow;
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    root.dataset.project = ''; // the page steps aside, and the sky dims behind the words
    call.changed();
    root.style.overflow = 'hidden';

    let opening = [];
    if (!isStill() && from) {
      const twin = picture.cloneNode(true);
      Object.assign(twin.querySelector('img'), { loading: 'eager', decoding: 'sync' }); // no empty frame while the copy loads
      copy.current.replaceChildren(twin);
      picture.style.visibility = 'hidden'; // there is only ever one of it
      opening = grow({ page: dialog, frame: frame.current, copy: copy.current, picture: twin, from });
      moves.current = opening;
    } else if (!isStill()) {
      opening = [...dialog.children].slice(1, -1).map((part) => part.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }));
    }
    return () => {
      opening.forEach((move) => move.cancel());
      picture.style.visibility = '';
      root.style.overflow = scrolling;
      delete root.dataset.project;
      call.changed();
      dialog.close();
    };
  }, [from, project]);

  const leave = useEffectEvent(() => {
    const dialog = page.current;
    const root = document.documentElement;
    const done = () => {
      dialog.close();
      document.getElementById(anchor(project.label)).focus({ preventScroll: true });
      onClosed();
    };
    if (isStill()) return done();

    // The words leave first, then the page comes back
    document.getElementById('main').animate([{ opacity: 0 }, { opacity: 1 }], { delay: 250, duration: 420, easing: 'ease-out', fill: 'backwards' });
    delete root.dataset.project;
    const scrolled = dialog.scrollTop;
    const now = pictureOf(project).getBoundingClientRect();
    const isThere = from && ['top', 'left', 'width'].every((side) => Math.abs(now[side] - from[side]) < 2);
    if (!isThere || scrolled > 240) { // nothing to shrink back to, or the example is out of view
      dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-out', fill: 'forwards' }).onfinish = done;
      return undefined;
    }
    dialog.scrollTo({ top: 0, behavior: 'instant' });
    if (scrolled) {
      for (const part of [...dialog.children].slice(1, -1)) {
        part.animate([{ translate: `0 ${-scrolled}px` }, { translate: `0 ${part === frame.current ? 0 : -scrolled}px` }], { duration: 500, easing: 'ease-in-out', fill: 'forwards' });
      }
    }
    moves.current.forEach((move) => {
      move.updatePlaybackRate(-1.35);
      move.play();
    });
    moves.current[0].onfinish = done;
    return undefined;
  });
  useEffect(() => {
    if (closing) leave();
  }, [closing]);

  const next = () => {
    if (isStill()) return onNext();
    const [fade] = [...page.current.children].slice(1, -1).map((part) => part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }));
    fade.onfinish = onNext;
    return undefined;
  };

  return createPortal(
    <dialog
      ref={page}
      className={styles.page}
      aria-label={project.label}
      tabIndex={-1}
      onScroll={({ currentTarget }) => !closing && setReading(currentTarget.scrollTop > 30)}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClose={({ currentTarget }) => !currentTarget.open && onClose()} // a browser may insist on closing it
    >
      <nav className={styles.top} data-reading={reading} data-words aria-label="Projects">
        <button type="button" onClick={onClose}><TbArrowLeft aria-hidden="true" />All projects</button>
        <b aria-hidden="true">{project.label}</b>
        <button type="button" onClick={next}>Next project<TbArrowRight aria-hidden="true" /></button>
      </nav>
      <div className={styles.intro} data-words>
        <p className={styles.name}>{project.label}<span>{project.badge}</span></p>
        <h3>{project.headline}</h3>
        <p className={styles.pitch}>{project.pitch}</p>
        <div className={styles.actions}>
          <AskButton onClick={() => onAsk('chat', project.question)}>Ask my AI</AskButton>
          <ProjectLinks {...project} />
        </div>
      </div>
      <div ref={frame} className={styles.frame}><Demo onAsk={onAsk} /></div>
      <div className={styles.story} data-words>
        <h4>How {project.team ? 'we' : 'I'} built it</h4>
        <dl>
          {project.story.map(([part, ...text]) => <div key={part}><dt>{part}</dt><dd>{text.length > 1 && <strong>{text[0]}</strong>}{text.at(-1)}</dd></div>)}
        </dl>
        {project.decisions && <Decisions {...project} />}
        {project.stack && <Skills stack={project.stack} />}
      </div>
      <div ref={copy} className={styles.copy} style={from ? { top: from.top, left: from.left, width: from.width, height: from.height } : { display: 'none' }} aria-hidden="true" />
    </dialog>,
    document.body,
  );
}
