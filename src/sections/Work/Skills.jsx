import styles from './Skills.module.css';

export default function Skills({ stack }) {
  return <ul className={styles.skills} aria-label="Skills">{stack.map((skill) => <li key={skill}>{skill}</li>)}</ul>;
}
