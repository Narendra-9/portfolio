import { bodyAt } from '../skies';
import styles from './SkyButton.module.css';

/** The sun or moon as a button. `at` is the sky it rests in, `words` gives the size of its label to the page. */
export default function SkyButton({ at, away, aside, words, onClick }) {
  const { x, y, tallX, tallY, size } = bodyAt(at);
  return (
    <button
      type="button"
      className={styles.sky}
      style={{ '--x': x, '--y': y, '--tall-x': tallX, '--tall-y': tallY, '--size': size }}
      data-away={away}
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <i /><i /><i />
      <span ref={words} className={styles.words}>Talk to AI me <small>{aside}</small></span>
    </button>
  );
}
