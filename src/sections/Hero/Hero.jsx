import { useEffect, useRef, useState } from 'react';
import SkyButton from '../../scene/controls/SkyButton';
import TimeSwitch from '../../scene/controls/TimeSwitch';
import styles from './Hero.module.css';

const asides = {
  morning: 'AI me is already up.',
  afternoon: 'The real me is in a meeting.',
  evening: 'I’ve logged off. AI me hasn’t.',
  night: 'I’m asleep. AI me isn’t.',
};

/** `at` is the sky the sun or moon rests in; `away` hides the button while it travels. */
export default function Hero({ onAsk, time, onTime, at, away }) {
  const words = useRef(null);
  const foot = useRef(null);
  const [met, setMet] = useState(false);

  // The sun or moon stays put while the page moves, so its button leaves before the page slides over it
  useEffect(() => {
    const look = () => setMet(scrollY > 48 && foot.current.getBoundingClientRect().top < words.current.getBoundingClientRect().bottom + 12);
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', look);
    return () => {
      removeEventListener('scroll', look);
      removeEventListener('resize', look);
    };
  }, [at]);

  return (
    <section className={styles.hero} id="home" aria-labelledby="intro">
      <div className={styles.copy}>
        <h1 id="intro">
          I’m Narendra, a machine learning engineer. I make AI reliable enough for people to trust,
          from the retrieval underneath to the interface on top, with tests to prove it.
        </h1>
      </div>
      <SkyButton at={at} away={away || met} words={words} aside={asides[at]} onClick={() => onAsk('chat')} />
      <div ref={foot} className={styles.foot}>
        <p>Currently at Endava</p>
        <TimeSwitch time={time} onChange={onTime} />
        <p>Bengaluru, India</p>
      </div>
    </section>
  );
}
