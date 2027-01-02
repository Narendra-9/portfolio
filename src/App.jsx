import { lazy, Suspense, useEffect, useState } from 'react';
import Header from './components/Header/Header';
import Scene from './scene/Scene';
import { useTimeOfDay } from './scene/useTimeOfDay';
import About from './sections/About/About';
import Awards from './sections/Awards/Awards';
import Contact from './sections/Contact/Contact';
import Experience from './sections/Experience/Experience';
import Hero from './sections/Hero/Hero';
import Life from './sections/Life/Life';
import Tools from './sections/Tools/Tools';
import Work from './sections/Work/Work';

// The voice and video SDKs are heavy, so they load on the first question.
const PortfolioAssistant = lazy(() => import('./assistant/PortfolioAssistant'));

const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
];
const unlisted = ['home', 'tools', 'life'];

export default function App() {
  const [request, setRequest] = useState(null);
  const [time, setTime] = useTimeOfDay();
  // Where the sun or moon last came to rest, and whether it is there now
  const [sky, setSky] = useState({ at: time, resting: true });
  const [current, setCurrent] = useState(null);
  const [ended, setEnded] = useState(false); // the sky has cleared again at the foot of the page
  // Opens the AI as 'chat', 'voice' or 'video'. A question is asked right away.
  const ask = (view, question = '') => setRequest({ view, question });

  useEffect(() => {
    // The section crossing the middle of the screen is the current one
    const middle = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setCurrent(entry.target.id);
    }), { rootMargin: '-45% 0px -54%' });
    [...unlisted, ...sections.map(({ id }) => id)].forEach((id) => middle.observe(document.getElementById(id)));
    return () => middle.disconnect();
  }, []);

  const begun = Boolean(current) && current !== 'home'; // past the opening screen
  const travelling = !sky.resting || sky.at !== time;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Scene time={time} birds={9} onSky={(at) => setSky((last) => ({ at: at ?? last.at, resting: Boolean(at) }))} />
      {/* On the opening and closing screens the sun or moon is the button for the AI */}
      <Header sections={sections} current={current} canAsk={begun && !ended} onAsk={ask} />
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
