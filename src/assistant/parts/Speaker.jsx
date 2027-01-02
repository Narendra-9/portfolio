import styles from '../assistant.module.css';

/** Who is talking, for screen readers. Everyone else sees it from the side the words are on. */
export default function Speaker({ role }) {
  return <span className={styles.srOnly}>{role === 'user' ? 'You: ' : 'Narendra: '}</span>;
}
