import { useEffect, useId, useRef, useState } from 'react';
import { ink, size, strokes } from '../data/signature';
import styles from './Signature.module.css';

const SPEED = 2500; // drawing units a second
const LIFT = .05; // seconds the pen is off the paper

let clock = 0;
const timed = strokes.map(([d, length, width]) => {
  const stroke = { d, width, delay: clock, time: Math.max(length / SPEED, .05) };
  clock += stroke.time + LIFT;
  return stroke;
});

/** The ink never changes. A mask follows the pen over it, once, when the signature comes into view. */
export default function Signature() {
  const id = useId();
  const box = useRef(null);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSigned(true);
      watcher.disconnect();
    }, { threshold: .9 });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <svg ref={box} className={styles.signature} viewBox={`0 0 ${size.join(' ')}`} role="img" aria-label="Narendra Vanapalli" data-signed={signed}>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={size[0]} height={size[1]}>
        {timed.map(({ d, width, delay, time }) => (
          <path key={d} d={d} pathLength="1" strokeWidth={width} style={{ '--delay': `${delay.toFixed(2)}s`, '--time': `${time.toFixed(2)}s` }} />
        ))}
      </mask>
      <path d={ink} fill="currentColor" fillRule="evenodd" mask={`url(#${id})`} />
    </svg>
  );
}
