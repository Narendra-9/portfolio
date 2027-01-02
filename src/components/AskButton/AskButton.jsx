import Orb from './Orb';
import styles from './AskButton.module.css';

/** Opens the AI. The orb in it is a WebGL canvas, and browsers keep only a few, so leave it out while the button is hidden. */
export default function AskButton({ orb = true, className = '', onClick, children }) {
  return (
    <button type="button" className={`${styles.ask} ${className}`} aria-haspopup="dialog" onClick={onClick}>
      {orb && <Orb />}
      <span>{children}</span>
    </button>
  );
}
