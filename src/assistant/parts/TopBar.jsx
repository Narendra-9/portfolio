import { TbX } from 'react-icons/tb';
import styles from '../assistant.module.css';

/** Says that this is AI, and closes it. */
export default function TopBar({ note, onClose, children }) {
  return (
    <header className={styles.top}>
      <p>{note}</p>
      {children}
      <button className={styles.round} type="button" onClick={onClose} aria-label="Close"><TbX aria-hidden="true" /></button>
    </header>
  );
}
