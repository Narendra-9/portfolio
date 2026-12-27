import { useEffect, useRef, useState } from 'react';
import { awards } from '../data/portfolio';
import shared from '../App.module.css';
import styles from './Awards.module.css';

const steps = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** One picture at a time, marked up the way computer vision would do it. */
export default function Awards() {
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState(false);
  const stage = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: .45 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const pick = (index, tab) => {
    setCurrent(index);
    // On phones the names scroll sideways, so bring the chosen one to the middle
    const list = tab.parentElement;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  };

  const move = (event) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + awards.length) % awards.length;
    const tab = event.currentTarget.children[next];
    pick(next, tab);
    tab.focus({ preventScroll: true });
  };

  return (
    <section className={shared.section} id="awards" aria-labelledby="awards-title">
      <h2 id="awards-title">Awards and certificates</h2>
      <div className={styles.stage}>
        {/* All of them are laid on top of each other, so the page keeps its height when they change */}
        <div ref={stage} className={styles.panels} data-seen={seen}>
          {awards.map(({ id, title, text, image, size, alt, sees, drawn }, i) => (
            <div key={id} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab`} data-current={i === current}>
              <div className={styles.picture} style={{ aspectRatio: size.join(' / ') }}>
                <img src={image} alt={alt} data-drawn={drawn} width={size[0]} height={size[1]} loading="lazy" />
                {sees.map(([words, [left, top, width, height], place = ''], n) => (
                  <span
                    key={words}
                    className={styles.box}
                    data-place={place}
                    style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, '--n': n }}
                  >
                    <span>{words}</span>
                  </span>
                ))}
              </div>
              <h3>{title}</h3>
              <p className={shared.soft}>
                {text}
                {!drawn && <> <a className={shared.link} href={image} target="_blank" rel="noreferrer">See the original</a></>}
              </p>
            </div>
          ))}
        </div>
        <div className={styles.names} role="tablist" aria-label="Awards and certificates" onKeyDown={move}>
          {awards.map(({ id, short, image }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${id}-tab`}
              aria-selected={i === current}
              aria-controls={`${id}-panel`}
              tabIndex={i === current ? 0 : -1}
              onClick={(event) => pick(i, event.currentTarget)}
            >
              <img src={image} alt="" loading="lazy" />
              {short}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
