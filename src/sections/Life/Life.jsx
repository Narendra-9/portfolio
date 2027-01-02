import { useEffect, useRef } from 'react';
import shared from '../../styles/shared.module.css';
import { useTrail } from './useTrail';
import styles from './Life.module.css';

const photos = [
  { src: 'lake', width: 900, height: 1124, alt: 'Narendra by a lake at dusk, a red shirt over one shoulder', caption: 'Pretending not to see the camera.' },
  { src: 'wander', width: 1083, height: 722, alt: 'Narendra on a walk among trees, jacket collar up and earbuds in', caption: 'Lost, but confidently.' },
  { src: 'hills', width: 720, height: 1152, alt: 'Narendra from behind, looking out over green hills', caption: 'Best view I’ve had in clogs.' },
  { src: 'games', width: 800, height: 800, alt: 'Narendra playing a console game in a room lit blue', caption: 'Late shift, different screen.' },
  { src: 'summit', width: 1080, height: 718, alt: 'Narendra in front of the AWS Summit Bengaluru screen, wearing an event badge', caption: 'Off the clock, still at a tech event.' },
];

/** With a mouse, photos appear along its path. Phones swipe through them, and anything else gets a collage. */
export default function Life() {
  const row = useRef(null);
  useTrail(row);

  useEffect(() => {
    const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, intersectionRatio }) => {
      target.dataset.front = intersectionRatio > .85;
    }), { root: row.current, threshold: .85 });
    [...row.current.children].forEach((photo) => watcher.observe(photo));
    return () => watcher.disconnect();
  }, []);

  return (
    <section className={shared.section} id="life" aria-labelledby="life-title">
      <h2 id="life-title">Off the clock</h2>
      <div className={styles.space}>
        <p className={styles.hint}>Travelling, long rides and console games. <span>Move your mouse around here.</span></p>
        <ul ref={row} className={styles.row} tabIndex={0} aria-labelledby="life-title">
          {photos.map(({ src, width, height, alt, caption }) => (
            <li key={src}>
              <figure>
                <div className={styles.photo}><img src={`/life/${src}.jpg`} alt={alt} width={width} height={height} loading="lazy" /></div>
                <figcaption>{caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
