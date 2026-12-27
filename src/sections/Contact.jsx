import { useEffect, useRef } from 'react';
import SkyButton from '../components/SkyButton';
import TimeSwitch from '../components/TimeSwitch';
import { email, links } from '../data/portfolio';
import styles from '../App.module.css';

/** The page ends as it began, with the sun or moon to talk to. `onArrive` says whether the sky is clear for it. */
export default function Contact({ onAsk, time, onTime, at, away, onArrive }) {
  const section = useRef(null);
  const copy = useRef(null);
  const words = useRef(null);

  // The sky stays put while the page moves, so wait until the page has all but landed and its text is out of the way
  useEffect(() => {
    const look = () => {
      const landed = section.current.getBoundingClientRect().top < innerHeight * .22;
      const text = copy.current.getBoundingClientRect();
      const label = words.current.getBoundingClientRect();
      const body = words.current.parentElement.getBoundingClientRect();
      onArrive(landed && (text.right < label.left || text.bottom < body.top));
    };
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', look);
    return () => {
      removeEventListener('scroll', look);
      removeEventListener('resize', look);
    };
  }, [at, onArrive]);

  return (
    <section ref={section} className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div>
        <div ref={copy} className={styles.contactCopy}>
          <h2 id="contact-title">Get in touch</h2>
          <p><a className={styles.link} href={`mailto:${email}`}>{email}</a></p>
        </div>
      </div>
      <SkyButton at={at} away={away} words={words} aside="Replies faster than my email." onClick={() => onAsk('voice')} />
      <footer>
        <nav aria-label="Profiles">
          {links.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}
        </nav>
        <TimeSwitch time={time} onChange={onTime} />
      </footer>
    </section>
  );
}
