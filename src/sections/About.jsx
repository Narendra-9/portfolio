import { useEffect, useRef, useState } from 'react';
import { links } from '../data/portfolio';
import shared from '../App.module.css';
import Grain from './Grain';
import styles from './About.module.css';

const resume = links.find(({ label }) => label === 'Resume').href;

const story = [
  ['Electronics came first.', 'I studied circuits, then found I liked writing code more than wiring boards. So I took up programming and data science through IIT Madras.'],
  ['Then I learned the hard way, on purpose.', 'I built my first apps by hand, no AI. Slow, but now I can tell when AI writes bad code.'],
  ['Now I build AI for a living.', 'From intern in 2024 to ML engineer today. I like the unglamorous part best: taking something that works once and making it work every time.'],
  ['Away from the screen,', 'it’s travelling, long rides and console games.'],
];

// Turns true once, when the element comes into view
function useSeen() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      watcher.disconnect();
    }, { rootMargin: '0px 0px -25% 0px' });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  return [ref, seen];
}

export default function About() {
  const [photo, photoSeen] = useSeen();
  const [text, textSeen] = useSeen();
  const [loaded, setLoaded] = useState(false);
  const [grainy, setGrainy] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);

  return (
    <section className={shared.section} id="about" aria-labelledby="about-title">
      <h2 id="about-title">About</h2>
      <div className={styles.about}>
        <div className={styles.photo} ref={photo}>
          <img
            src="/portrait-mono.jpg"
            alt="Narendra Vanapalli"
            width="1254"
            height="1254"
            ref={(img) => { if (img?.complete) setLoaded(true); }}
            onLoad={() => setLoaded(true)}
            onError={() => setGrainy(false)}
          />
          {grainy && <Grain clear={photoSeen && loaded} />}
        </div>
        <div className={styles.text} ref={text} data-seen={textSeen}>
          <h3>I took the long way into AI.</h3>
          {story.map(([lead, rest], i) => (
            <p key={lead} style={{ '--i': i }}><b>{lead}</b> {rest}</p>
          ))}
          <a className={shared.link} href={resume} target="_blank" rel="noreferrer">Read my resume</a>
        </div>
      </div>
    </section>
  );
}
