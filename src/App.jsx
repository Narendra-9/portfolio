import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { TbMenu2 } from 'react-icons/tb';
import Glass from './components/Glass';
import Orb from './components/Orb';
import Scene from './components/Scene';
import { useTimeOfDay } from './components/useTimeOfDay';
import About from './sections/About';
import Awards from './sections/Awards';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import Hero from './sections/Hero';
import Life from './sections/Life';
import Tools from './sections/Tools';
import Work from './sections/Work';
import { links } from './data/portfolio';
import styles from './App.module.css';

// The voice and video SDKs are heavy, so they load on the first question.
const PortfolioAssistant = lazy(() => import('./components/PortfolioAssistant/PortfolioAssistant'));

const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
];

const resume = links.find((link) => link.label === 'Resume').href;

export default function App() {
  const [request, setRequest] = useState(null);
  const [time, setTime] = useTimeOfDay();
  // Where the sun or moon last came to rest, and whether it is there now
  const [sky, setSky] = useState({ at: time, resting: true });
  const [current, setCurrent] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [ended, setEnded] = useState(false); // the sky has cleared again at the foot of the page
  const top = useRef(null);
  const menu = useRef(null);
  const ask = (view, question, send) => setRequest({ view, question, send });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(top.current);
    // The section crossing the middle of the screen is the current one
    const middle = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setCurrent(entry.target.id);
    }), { rootMargin: '-45% 0px -54%' });
    ['home', 'tools', 'life', ...sections.map(({ id }) => id)].forEach((id) => middle.observe(document.getElementById(id)));
    return () => {
      observer.disconnect();
      middle.disconnect();
    };
  }, []);

  const begun = Boolean(current) && current !== 'home'; // past the opening screen
  const travelling = !sky.resting || sky.at !== time;

  return (
    <>
      <a className={styles.skip} href="#main">Skip to content</a>
      <Scene time={time} birds={9} onSky={(at) => setSky((last) => ({ at: at ?? last.at, resting: Boolean(at) }))} />
      <span ref={top} className={styles.top} />
      <header className={styles.header} data-scrolled={scrolled}>
        <Glass className={styles.glass} />
        <a className={styles.name} href="#home">Narendra Vanapalli</a>
        <nav aria-label="Sections">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} data-label={label} aria-current={id === current ? 'location' : undefined}>{label}</a>)}
        </nav>
        <div className={styles.headerEnd}>
          {/* On the opening and closing screens the sun or moon has this job */}
          {begun && !ended && <button type="button" className={styles.orb} aria-haspopup="dialog" onClick={() => ask('voice')}><Orb /><span>Talk to my AI</span></button>}
          <a className={styles.resume} href={resume} target="_blank" rel="noreferrer">Resume</a>
          <button type="button" className={styles.menuButton} popoverTarget="menu" aria-label="Menu"><TbMenu2 aria-hidden="true" /></button>
        </div>
      </header>
      <nav id="menu" ref={menu} className={styles.menu} popover="auto" aria-label="Sections">
        {sections.map(({ id, label }) => <a key={id} href={`#${id}`} onClick={() => menu.current.hidePopover()}>{label}</a>)}
        <a href={resume} target="_blank" rel="noreferrer">Resume</a>
      </nav>
      <main id="main">
        <Hero onAsk={ask} time={time} onTime={setTime} at={sky.at} away={begun || travelling} />
        <About />
        <Experience />
        <Work onAsk={ask} />
        <Tools />
        <Awards />
        <Life />
        <Contact onAsk={ask} time={time} onTime={setTime} at={sky.at} away={!ended || travelling} onArrive={setEnded} />
      </main>
      <Suspense fallback={null}>
        {request && <PortfolioAssistant request={request} />}
      </Suspense>
    </>
  );
}
