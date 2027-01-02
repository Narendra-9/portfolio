import { useEffect, useRef, useState } from 'react';
import { TbMenu2 } from 'react-icons/tb';
import { resume } from '../../data/links';
import AskButton from '../AskButton/AskButton';
import Glass from './Glass';
import styles from './Header.module.css';

/** `current` is the section being read. `canAsk` says whether the AI needs a button here. */
export default function Header({ sections, current, canAsk, onAsk }) {
  const top = useRef(null);
  const menu = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span ref={top} className={styles.top} />
      <header className={styles.header} data-scrolled={scrolled}>
        <Glass className={styles.glass} />
        <a className={styles.name} href="#home">Narendra Vanapalli</a>
        <nav aria-label="Sections">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} data-label={label} aria-current={id === current ? 'location' : undefined}>{label}</a>)}
        </nav>
        <div className={styles.end}>
          {canAsk && <AskButton className={styles.ask} onClick={() => onAsk('chat')}>Talk to my AI</AskButton>}
          <a className={styles.resume} href={resume} target="_blank" rel="noreferrer">Resume</a>
          <button type="button" className={styles.menuButton} popoverTarget="menu" aria-label="Menu"><TbMenu2 aria-hidden="true" /></button>
        </div>
      </header>
      <nav id="menu" ref={menu} className={styles.menu} popover="auto" aria-label="Sections">
        {sections.map(({ id, label }) => <a key={id} href={`#${id}`} onClick={() => menu.current.hidePopover()}>{label}</a>)}
        <a href={resume} target="_blank" rel="noreferrer">Resume</a>
      </nav>
    </>
  );
}
